mod mail;
use axum::{Json, Router, routing::get};
use serde_json::Value;

fn catalog() -> Value {
    serde_json::from_str(include_str!("../../../packages/catalog/products.json"))
        .expect("invalid catalog JSON")
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let (client, connection) =
        tokio_postgres::connect(&std::env::var("DATABASE_URL")?, tokio_postgres::NoTls).await?;
    tokio::spawn(async move {
        let _ = connection.await;
        eprintln!("PostgreSQL disconnected");
        std::process::exit(1);
    });
    client
        .batch_execute(
            "CREATE TABLE IF NOT EXISTS inquiries (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name text NOT NULL, email text NOT NULL, product text NOT NULL,
        message text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS product_interest (
        email text NOT NULL,
        product text NOT NULL CHECK(product IN ('Auth360','Relay360','Agent360')),
        locale text NOT NULL CHECK(locale IN ('en','hi')),
        consent_version text NOT NULL,
        consented_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY(product,email)
    );
    CREATE TABLE IF NOT EXISTS mail_queue (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        recipient text NOT NULL, subject text NOT NULL, body text NOT NULL,
        attempts integer DEFAULT 0 NOT NULL, due timestamptz NOT NULL DEFAULT now()
    )",
        )
        .await?;
    let client = std::sync::Arc::new(client);
    mail::start(client.clone())?;
    let data = catalog();
    let app = Router::new()
        .route("/v1/interest", axum::routing::post(register))
        .route("/v1/contact", axum::routing::post(submit))
        .with_state(client)
        .route("/health", get(async || "ok"))
        .route("/v1/catalog", get(async move || Json(data)));
    let address = std::env::var("ACCORD360_BIND").unwrap_or_else(|_| "127.0.0.1:3001".into());
    let listener = tokio::net::TcpListener::bind(address).await?;
    axum::serve(listener, app).await?;
    Ok(())
}

#[test]
fn catalog_contains_each_product() {
    let data = catalog();
    for key in ["identity", "email", "agents"] {
        assert!(data[key]["summary"].is_string());
    }
}

use axum::{extract::State, http::StatusCode};

#[derive(serde::Deserialize)]
struct Inquiry {
    name: String,
    email: String,
    product: String,
    message: String,
    #[serde(default)]
    locale: Option<String>,
}

impl Inquiry {
    fn valid(&self) -> bool {
        let email = self.email.trim();
        matches!(self.locale.as_deref(), None | Some("en" | "hi"))
            && valid_email(email)
            && !self.name.trim().is_empty()
            && self.name.chars().count() <= 100
            && matches!(
                self.product.as_str(),
                "Auth360" | "Relay360" | "Agent360" | "Accord360"
            )
            && self.message.chars().count() <= 2000
    }
}

async fn submit(
    State(db): State<std::sync::Arc<tokio_postgres::Client>>,
    Json(input): Json<Inquiry>,
) -> StatusCode {
    if !input.valid() {
        return StatusCode::BAD_REQUEST;
    }
    let (subject, body) = contact_confirmation(&input.product, input.locale.as_deref());
    match db
        .execute(
            "WITH saved AS (INSERT INTO inquiries(name,email,product,message)
              VALUES ($1,$2,$3,$4) RETURNING *)
            INSERT INTO mail_queue(recipient,subject,body)
            SELECT 'admin@accord360cloud.com','Accord360 contact request',
                concat_ws(chr(10),product,name,email,message) FROM saved
            UNION ALL SELECT email,$5::text,$6::text FROM saved",
            &[
                &input.name.trim(),
                &input.email.trim(),
                &input.product,
                &input.message.trim(),
                &subject,
                &body,
            ],
        )
        .await
    {
        Ok(_) => StatusCode::CREATED,
        Err(_) => StatusCode::SERVICE_UNAVAILABLE,
    }
}

fn contact_confirmation(product: &str, locale: Option<&str>) -> (String, String) {
    if locale == Some("hi") {
        (
            format!("{product} के बारे में आपका संदेश मिल गया है"),
            format!(
                "नमस्ते,\n\nसंपर्क करने के लिए धन्यवाद। हमारी टीम {product} के बारे में आपका संदेश पढ़ेगी और इसी ईमेल पते पर जवाब देगी।\n\nAccord360 टीम"
            ),
        )
    } else {
        (
            format!("We received your message about {product}"),
            format!(
                "Hello,\n\nThank you for contacting us about {product}. Our team will review your message and reply to this email address.\n\nThe Accord360 team"
            ),
        )
    }
}

#[test]
fn validates_contact() {
    let mut input = Inquiry {
        name: "Visitor".into(),
        email: "visitor@example.test".into(),
        product: "Agent360".into(),
        message: String::new(),
        locale: None,
    };
    assert!(input.valid());
    assert_eq!(
        contact_confirmation("Agent360", None),
        contact_confirmation("Agent360", Some("en"))
    );
    assert!(
        contact_confirmation("Agent360", Some("hi"))
            .1
            .contains("नमस्ते")
    );
    input.locale = Some("fr".into());
    assert!(!input.valid());
    input.locale = Some("hi".into());
    assert!(input.valid());
    input.email = "invalid".into();
    assert!(!input.valid());
}

fn valid_email(email: &str) -> bool {
    let Some((local, domain)) = email.split_once('@') else {
        return false;
    };
    email.len() <= 254
        && !local.is_empty()
        && local.len() <= 64
        && !local.starts_with('.')
        && !local.ends_with('.')
        && !local.contains("..")
        && local
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b".!#$%&'*+/=?^_`{|}~-".contains(&b))
        && domain.contains('.')
        && domain.split('.').all(|part| {
            !part.is_empty()
                && part.len() <= 63
                && !part.starts_with('-')
                && !part.ends_with('-')
                && part.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
        })
}

#[derive(serde::Deserialize)]
struct Interest {
    email: String,
    products: Vec<String>,
    consent: bool,
    locale: String,
}

impl Interest {
    fn valid(&self) -> bool {
        self.consent
            && valid_email(self.email.trim())
            && matches!(self.locale.as_str(), "en" | "hi")
            && (1..=3).contains(&self.products.len())
            && self
                .products
                .iter()
                .all(|p| matches!(p.as_str(), "Auth360" | "Relay360" | "Agent360"))
    }
}

async fn register(
    State(db): State<std::sync::Arc<tokio_postgres::Client>>,
    Json(input): Json<Interest>,
) -> StatusCode {
    if !input.valid() {
        return StatusCode::BAD_REQUEST;
    }
    let email = input.email.trim().to_ascii_lowercase();
    match db
        .execute(
            "WITH added AS (INSERT INTO product_interest(email,product,locale,consent_version)
 SELECT DISTINCT $1, product, $3, 'launch-v1' FROM unnest($2::text[]) AS products(product)
 ORDER BY product ON CONFLICT (product,email) DO NOTHING RETURNING email, product, locale)
 INSERT INTO mail_queue(recipient,subject,body)
 SELECT email,
    CASE WHEN locale='hi' THEN 'Accord360 के लॉन्च अपडेट के लिए आपका पंजीकरण हो गया है'
         ELSE 'You’re signed up for Accord360 launch updates' END,
    CASE WHEN locale='hi' THEN
        E'नमस्ते,\\n\\nआपकी रुचि के लिए धन्यवाद। इन उत्पादों के लॉन्च की जानकारी हम आपको ईमेल से भेजेंगे।\\n\\n'
        || string_agg('• ' || product, E'\\n' ORDER BY product)
        || E'\\n\\nAccord360 टीम'
    ELSE
        E'Hello,\\n\\nThanks for your interest in Accord360. We’ll email you when the following products launch.\\n\\n'
        || string_agg('• ' || product, E'\\n' ORDER BY product)
        || E'\\n\\nThe Accord360 team'
    END
 FROM added GROUP BY email,locale",
            &[&email, &input.products, &input.locale],
        )
        .await
    {
        Ok(_) => StatusCode::NO_CONTENT,
        Err(_) => StatusCode::SERVICE_UNAVAILABLE,
    }
}

#[test]
fn launch_signup_requires_consent_and_known_products() {
    let mut signup = Interest {
        email: "visitor+test@example.test".into(),
        products: vec!["Agent360".into()],
        consent: false,
        locale: "hi".into(),
    };
    assert!(!signup.valid());
    signup.consent = true;
    assert!(signup.valid());
    signup.products.push("Accord360".into());
    assert!(!signup.valid());
    signup.products.clear();
    assert!(!signup.valid());
}
