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
    )",
        )
        .await?;
    let data = catalog();
    let app = Router::new()
        .route("/v1/interest", axum::routing::post(register))
        .route("/v1/contact", axum::routing::post(submit))
        .with_state(std::sync::Arc::new(client))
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
}

impl Inquiry {
    fn valid(&self) -> bool {
        let email = self.email.trim();
        valid_email(email)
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
    match db
        .execute(
            "INSERT INTO inquiries(name,email,product,message) VALUES ($1,$2,$3,$4)",
            &[
                &input.name.trim(),
                &input.email.trim(),
                &input.product,
                &input.message.trim(),
            ],
        )
        .await
    {
        Ok(_) => StatusCode::CREATED,
        Err(_) => StatusCode::SERVICE_UNAVAILABLE,
    }
}

#[test]
fn validates_interest() {
    let mut input = Inquiry {
        name: "Visitor".into(),
        email: "visitor@example.test".into(),
        product: "Agent360".into(),
        message: String::new(),
    };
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
            "INSERT INTO product_interest(email,product,locale,consent_version)
 SELECT DISTINCT $1, product, $3, 'launch-v1' FROM unnest($2::text[]) AS products(product)
 ORDER BY product ON CONFLICT (product,email) DO NOTHING",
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
