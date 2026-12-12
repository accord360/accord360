FROM rust:1.98.1-bookworm AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY apps/accord360-api apps/accord360-api
COPY packages/catalog/products.json packages/catalog/
RUN cargo build --locked --release -p accord360-api

FROM debian:bookworm-slim
COPY --from=build /app/target/release/accord360-api /usr/local/bin/
ENV ACCORD360_BIND=0.0.0.0:3001
USER 65532:65532
EXPOSE 3001
CMD ["accord360-api"]
