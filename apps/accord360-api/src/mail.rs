use reqwest::{Client, Url, redirect::Policy};
use std::{env, sync::Arc, time::Duration};
use tokio_postgres::{Client as Database, Row};

pub fn start(db: Arc<Database>) -> Result<(), Box<dyn std::error::Error>> {
    if env::var_os("RELAY360_SERVICE_KEY_FILE").is_none()
        && env::var_os("RELAY360_SENDER_ID").is_none()
    {
        eprintln!("Relay360 queue only, no delivery key configured");
        return Ok(());
    }
    let key = std::fs::read_to_string(
        env::var_os("RELAY360_SERVICE_KEY_FILE")
            .unwrap_or_else(|| "/var/run/relay360/service_key".into()),
    )?;
    let key = key.trim().to_owned();
    let endpoint = Url::parse(&env::var("RELAY360_ENDPOINT")?)?;
    let sender = env::var("RELAY360_SENDER_ID")?;
    let local = env::var("RELAY360_LOCAL").as_deref() == Ok("true")
        && endpoint.as_str() == "http://relay360:8080/";
    if (!local && endpoint.scheme() != "https")
        || endpoint.host_str().is_none()
        || !endpoint.username().is_empty()
        || endpoint.password().is_some()
        || endpoint.query().is_some()
        || endpoint.fragment().is_some()
        || endpoint.path() != "/"
        || sender.is_empty()
        || sender.len() > 128
        || !sender
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.'))
        || !(32..=4096).contains(&key.len())
        || !key.bytes().all(|b| b.is_ascii_graphic())
    {
        return Err("Invalid Relay360 settings".into());
    }
    let url = endpoint.join("/v1/messages")?;
    let client = Client::builder()
        .no_proxy()
        .redirect(Policy::none())
        .retry(reqwest::retry::never())
        .connect_timeout(Duration::from_secs(2))
        .timeout(Duration::from_secs(5))
        .build()?;
    tokio::spawn(async move {
        loop {
            let job = db
                .query_opt(
                    "UPDATE mail_queue SET attempts=attempts+1,
                due=now()+ interval '30 seconds' * power(2,least(attempts,7))
                WHERE id=(SELECT id FROM mail_queue WHERE due<=now() AND attempts<24
                ORDER BY due LIMIT 1 FOR UPDATE SKIP LOCKED)
                RETURNING id::text,recipient,subject,body",
                    &[],
                )
                .await;
            match job {
                Ok(Some(row)) => {
                    let id: &str = row.get(0);
                    let request = client
                        .post(url.clone())
                        .bearer_auth(&key)
                        .header("Idempotency-Key", format!("accord360-{id}"))
                        .json(&payload(&sender, &row));
                    if accepted(request).await {
                        if db
                            .execute("DELETE FROM mail_queue WHERE id=$1::text::uuid", &[&id])
                            .await
                            .is_err()
                        {
                            eprintln!("Mail acknowledgement failed");
                        }
                    } else {
                        eprintln!("Relay360 handoff failed");
                    }
                }
                result => {
                    if result.is_err() {
                        eprintln!("Mail queue read failed");
                    }
                    tokio::time::sleep(Duration::from_secs(3)).await;
                }
            }
        }
    });
    Ok(())
}

fn payload(sender: &str, row: &Row) -> serde_json::Value {
    serde_json::json!({"channel":"email","sender_id":sender,"to":row.get::<_,&str>(1),
        "purpose":"transactional","subject":row.get::<_,&str>(2),
        "content":{"type":"text","body":row.get::<_,&str>(3)}})
}

async fn accepted(request: reqwest::RequestBuilder) -> bool {
    let Ok(mut response) = request.send().await else {
        return false;
    };
    if response.status() != reqwest::StatusCode::ACCEPTED
        || response
            .headers()
            .get(reqwest::header::CONTENT_TYPE)
            .and_then(|value| value.to_str().ok())
            .and_then(|value| value.split(';').next())
            .is_none_or(|mime| !mime.trim().eq_ignore_ascii_case("application/json"))
    {
        return false;
    }
    let mut bytes = Vec::new();
    loop {
        match response.chunk().await {
            Ok(Some(chunk)) if bytes.len() + chunk.len() <= 4096 => bytes.extend_from_slice(&chunk),
            Ok(None) => break,
            _ => return false,
        }
    }
    let Ok(receipt) = serde_json::from_slice::<serde_json::Value>(&bytes) else {
        return false;
    };
    receipt["status"] == "queued"
        && receipt["message_id"].as_str().is_some_and(|id| {
            !id.is_empty() && id.len() <= 128 && id.bytes().all(|b| b.is_ascii_graphic())
        })
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{Json, Router, routing::post};

    #[tokio::test]
    async fn only_queued_receipts_acknowledge_jobs() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let address = listener.local_addr().unwrap();
        let app = Router::new().route(
            "/v1/messages",
            post(async |Json(receipt): Json<serde_json::Value>| {
                (axum::http::StatusCode::ACCEPTED, Json(receipt))
            }),
        );
        let server = tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
        for (status, id, expected) in [
            ("queued", "id", true),
            ("queued", "", false),
            ("queued", " ", false),
            ("failed", "id", false),
        ] {
            let request = Client::new()
                .post(format!("http://{address}/v1/messages"))
                .json(&serde_json::json!({"status":status,"message_id":id}));
            assert_eq!(accepted(request).await, expected);
        }
        server.abort();
    }
}
