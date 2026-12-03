# 📄 E‑Commerce Backend Platform – Technical Design Document

**Version:** 1.0 **Date:** 24 Oct 2026 **Prepared by:** *Your Name – Backend Engineering Lead*

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Project Overview](#project-overview)
3. [Technology Stack](#technology-stack)
4. [Service Catalog & Responsibilities](#service-catalog--responsibilities)
5. [API Specification](#api-specification)
   - 5.1 Auth Service
   - 5.2 Product Service
   - 5.3 Order Service
   - 5.4 Search Service
   - 5.5 Payment Service
   - 5.6 Notification Service
   - 5.7 Analytics Service
6. [Data Model Summary](#data-model-summary)
7. [High‑Level Application Flow (Diagram)](#high-level-application-flow-diagram)
8. [Observability, Security & Governance](#observability-security--governance)
9. [Deployment & Ops](#deployment--ops)
10. [Glossary](#glossary)
11. [Appendix A – OpenAPI Snippet (YAML)](#appendix-a---openapi-snippet-yaml)

---

## Executive Summary
The **E‑Commerce Backend Platform** is a micro‑service‑based system that powers a modern, responsive online store. It demonstrates a **dual‑language** architecture – **Java Spring Boot** for the product‑catalog and order domains, and **Node.js (NestJS)** for payment processing and notification delivery.

All services are containerised, communicate through **Kafka**, employ **Redis** for caching, session management and real‑time pub/sub, and persist core data in **PostgreSQL**.

| Goal | How it is achieved |
|------|-------------------|
| **Scalable** | Event‑driven decoupling via Kafka; stateless services behind an API‑gateway. |
| **Resilient** | Idempotent Kafka consumers, Redis‑based distributed locks, circuit‑breaker patterns. |
| **Observable** | Prometheus metrics, Grafana dashboards, Loki logs, OpenTelemetry tracing. |
| **Secure** | **OAuth2 / OpenID Connect** (Keycloak) **+ JWT** for authentication and authorization, rate‑limiting, TLS termination. |
| **Maintainable** | Clear bounded contexts, versioned APIs, CI/CD pipelines, comprehensive documentation. |

---

## Project Overview
The platform delivers a **complete e‑commerce flow**:

1. **Browsing** – Users view a searchable product catalog (React SPA).
2. **Cart & Checkout** – The cart lives in Redis for speed; checkout creates an immutable order record.
3. **Payment** – Asynchronous payment orchestration via a Node service that integrates with external providers (Stripe/PayPal).
4. **Confirmation & Notifications** – Email & push notifications are sent, and the UI receives real‑time order‑status updates through WebSockets.
5. **Analytics** – Real‑time dashboards (orders‑per‑minute, top‑selling items) are fed by a Kafka‑Streams analytics micro‑service.

All functional requirements are exposed through **RESTful JSON APIs**; non‑functional concerns (caching, throttling, tracing) are handled by shared infrastructure components.

---

## Technology Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| **Backend (Core)** | Java 21 + Spring Boot 3 | Strong typing, rich JPA/Transaction support, mature Kafka & Redis clients. |
| **Backend (Payments/Notifications)** | Node 20 + NestJS (TypeScript) | Event‑driven async processing, lightweight workers (BullMQ), excellent SDKs for payment gateways. |
| **API Gateway** | NGINX (TLS) **or** Spring Cloud Gateway | Central ingress, request throttling, JWT validation. |
| **Database** | PostgreSQL 15 | ACID guarantees for orders & inventory. |
| **Search** | Elasticsearch 8 | Full‑text, faceted product search. |
| **Cache / Pub‑Sub** | Redis 7 | Low‑latency cache, distributed lock, rate‑limit buckets, WebSocket channel. |
| **Message Bus** | Apache Kafka 3.x | Durable event log, replayability, decoupling. |
| **Background Workers** | BullMQ (Node) | Redis‑backed job queue, built‑in retries. |
| **Observability** | Prometheus + Grafana + Loki + Jaeger (OpenTelemetry) | Industry‑standard metrics, dashboards, log aggregation, distributed tracing. |
| **Identity Provider** | Keycloak (OpenID Connect) | Centralised auth, role‑based access control, token revocation. |
| **Frontend** | React 18 + Vite | Modern SPA, fast HMR, easy integration with WebSockets. |
| **Containerisation** | Docker‑Compose (dev); Helm on K8s (prod) | Reproducible environments, easy CI/CD. |
| **CI/CD** | GitHub Actions + Docker Hub | Automated lint, test, build, push, optional staging deployment. |

---

## Service Catalog & Responsibilities

| Service | Language / Framework | Core Responsibilities | Owned Data | Kafka Topics (produced / consumed) |
|---------|----------------------|----------------------|-----------|-----------------------------------|
| **Auth Service** | Java Spring Boot (Keycloak) | User registration, login, token issuance & revocation, MFA (future). | `users`, `roles`, `user_roles`, `refresh_tokens` | – |
| **Product Service** | Java Spring Boot | CRUD of catalog items, inventory management, price rules. | `products`, `product_images`, `inventory` | `product.created`, `product.updated`, `product.deleted` (produce) |
| **Order Service** | Java Spring Boot | Cart handling, order lifecycle (create, cancel, status), inventory lock. | `carts`, `orders`, `order_items`, `order_status` | `order.placed`, `order.cancelled`, `order.paid` (produce) ; `payment.succeeded`, `payment.failed` (consume) |
| **Search Service** | Java Spring Boot | Indexing / querying of products in Elasticsearch. | – (read‑only from `products`) | Consumes `product.*` events |
| **Payment Service** | Node NestJS | Integration with external payment providers, idempotent payment execution, refund handling. | `payments`, `payment_attempts` (own DB) | Consumes `order.placed`, `order.cancelled`; produces `payment.succeeded`, `payment.failed`, `payment.refunded` |
| **Notification Service** | Node NestJS + BullMQ | Email & push notifications, templating, WebSocket broadcast via Redis. | `notifications`, `email_templates` | Consumes `payment.succeeded`, `order.cancelled`, `order.shipped`, `payment.failed` |
| **Analytics Service** | Java Spring Boot (Kafka Streams) | Real‑time aggregates for dashboards, materialised views. | `order_stats` (materialised) | Consumes `order.*` & `payment.*` |
| **Gateway** | NGINX / Spring Cloud Gateway | TLS termination, JWT validation, request routing, rate‑limit enforcement (Redis). | – | – |
| **Observability** | Prometheus / Grafana / Loki / Jaeger | Metrics exposition, alerting, log aggregation, tracing. | – | – |

---

## API Specification
All public endpoints are versioned under `/api/v1/`. Responses follow the **Problem‑Details** (`application/problem+json`) error format for non‑2xx status codes. All payloads are JSON; timestamps are ISO‑8601 UTC strings.

### 5.1 Auth Service (JWT)

| Method | Endpoint | Request Body | Success Response | Error |
|--------|----------|--------------|------------------|-------|
| **POST** | `/api/v1/auth/register` | `{ "email":"jane@example.com","password":"P@ssw0rd!","firstName":"Jane","lastName":"Doe" }` | `201 Created`<br>`{ "userId":"…","accessToken":"<jwt>","refreshToken":"<jwt>" }` | `400` – Validation error |
| **POST** | `/api/v1/auth/login` | `{ "email":"jane@example.com","password":"P@ssw0rd!" }` | `200 OK` (same payload as register) | `401` – Invalid credentials |
| **POST** | `/api/v1/auth/refresh` | `{ "refreshToken":"<jwt>" }` | `200 OK`<br>`{ "accessToken":"<jwt>","refreshToken":"<jwt>" }` | `401` – Token revoked/expired |
| **POST** | `/api/v1/auth/logout` | – | `204 No Content` | `401` – Missing/invalid token |
| **GET** | `/api/v1/auth/me` | – | `200 OK`<br>`{ "userId":"…","email":"jane@example.com","firstName":"Jane","lastName":"Doe","roles":["CUSTOMER"] }` | `401` – Unauthorized |

> **JWT Usage** – All API calls **except** `/auth/register` and `/auth/login` must include the header:
>
> ```
> Authorization: Bearer <access-token>
> ```
>
> The gateway validates the token signature against the public key published by **Keycloak** and checks the token’s `exp`, `iat`, and optional `scope` claims.

---

### 5.2 Product Service

| Method | Endpoint | Request Body | Success Response | Error |
|--------|----------|--------------|------------------|-------|
| **GET** | `/api/v1/products` | Query: `page`, `size`, `sort` | `200 OK`<br>`{ "items":[ProductDTO], "total":123 }` | `400` – Bad pagination |
| **GET** | `/api/v1/products/{id}` | – | `200 OK`<br>`ProductDTO` | `404` – Not found |
| **POST** | `/api/v1/products` | `ProductCreateDTO` (admin only) | `201 Created`<br>`ProductDTO` | `403` – Forbidden |
| **PUT** | `/api/v1/products/{id}` | `ProductUpdateDTO` | `200 OK`<br>`ProductDTO` | `404` – Not found |
| **DELETE** | `/api/v1/products/{id}` | – | `204 No Content` | `404` – Not found |
| **GET** | `/api/v1/products/search` | Query: `q`, `category`, `priceMin`, `priceMax`, `page`, `size` | `200 OK`<br>`SearchResultDTO` | `400` – Invalid query |

**ProductCreateDTO (example)**
```json
{
  "sku":"ABC-1234",
  "name":"Wireless Headphones",
  "description":"Noise‑cancelling over‑ear headphones.",
  "price":149.99,
  "stock":250,
  "imageUrls":[
    "https://cdn.example.com/img/abc-1234-1.jpg",
    "https://cdn.example.com/img/abc-1234-2.jpg"
  ]
}
```

### 5.3 Order Service
| Method | Endpoint | Request Body | Success Response | Error |
|--------|----------|--------------|------------------|-------|
| **POST** | `/api/v1/carts` | `{ "userId":"c1f4…","items":[{"productId":"e8f5…","qty":2}, …] }` | `201 Created`<br>`{ "cartId":"c7a9…","items":[…] }` | `400` – Validation |
| **GET** | `/api/v1/carts/{userId}` | – | `200 OK`<br>`CartDTO` | `404` – No cart |
| **POST** | `/api/v1/orders` | `OrderCreateDTO` | `201 Created`<br>`OrderDTO` (status = PENDING) | `409` – Stock conflict |
| **GET** | `/api/v1/orders/{orderId}` | – | `200 OK`<br>`OrderDTO` | `404` – Not found |
| **PUT** | `/api/v1/orders/{orderId}/cancel` | – | `200 OK`<br>`OrderDTO` (status = CANCELLED) | `400` – Not cancellable |
| **GET** | `/api/v1/orders/user/{userId}` | Query: page, size | `200 OK`<br>`{ "orders":[OrderDTO],"total":n }` | – |
| **GET** | `/api/v1/orders/{orderId}/receipt` | – | `200 OK` (PDF stream, `Content-Type: application/pdf`) | `404` – Not found |

**OrderCreateDTO example**
```json
{
  "userId":"c1f4a9e2-…",
  "items":[
    {"productId":"e8f5c7a9-…","qty":2},
    {"productId":"a1b2c3d4-…","qty":1}
  ],
  "shipping":{
    "addressLine1":"123 Main St",
    "city":"San Francisco",
    "state":"CA",
    "postalCode":"94105",
    "country":"US"
  },
  "paymentMethod":{
    "type":"CARD",
    "token":"tok_1Hh2K2..."
  }
}
```

### 5.4 Search Service
| Method | Endpoint | Query Params | Success Response |
|--------|----------|--------------|------------------|
| **GET** | `/api/v1/search/products` | `q, category, priceMin, priceMax, page, size` | `200 OK`<br>`SearchResultDTO` containing hits, highlights, and facet aggregations. |

### 5.5 Payment Service (Node)
| Method | Endpoint | Request Body | Success Response | Notes |
|--------|----------|--------------|------------------|-------|
| **POST** | `/api/v1/payments/webhook` | Provider‑specific JSON (Stripe/PayPal) | `200 OK` `{ "status":"processed" }` | Validated with `X-Signature` HMAC header. |
| **GET** | `/api/v1/payments/{orderId}` | – | `200 OK`<br>`PaymentStatusDTO` | Retrieves latest payment state. |

**PaymentStatusDTO example**
```json
{
  "orderId":"f2d3e4b5-…",
  "status":"PAID",
  "amount":449.97,
  "currency":"USD",
  "processedAt":"2026-10-23T14:25:30Z",
  "gatewayReference":"pi_1Hh3L4..."
}
```

### 5.6 Notification Service (Node + BullMQ)
| Method | Endpoint | Request Body | Success Response |
|--------|----------|--------------|------------------|
| **POST** | `/api/v1/notifications/email` | `{ "to":"jane@example.com","templateId":"order-confirm","variables":{ "orderId":"f2d3…","total":"449.97" } }` | `202 Accepted` `{ "jobId":"5f2c9e1b-…" }` |
| **GET** | `/api/v1/notifications/user/{userId}` | Query: page, size | `200 OK`<br>`{ "notifications":[{ "id":"…","type":"EMAIL","sentAt":"…","status":"DELIVERED" }],"total":12 }` |

**Consumers**
- `payment.succeeded` → order‑confirmation email & WebSocket `order_updates`.
- `order.cancelled` → cancellation email.
- `order.shipped` → shipping‑tracking email.

All jobs are persisted in Redis (BullMQ) enabling retries, delays and UI monitoring.

### 5.7 Analytics Service (Kafka Streams)
| Method | Endpoint | Query Params | Success Response |
|--------|----------|--------------|------------------|
| **GET** | `/api/v1/analytics/orders-per-minute` | `from, to` (ISO‑8601) | `200 OK`<br>`{ "buckets":[{ "minute":"2026-10-23T14:00:00Z","count":12 }, … ] }` |
| **GET** | `/api/v1/analytics/top-products` | `limit` (default 10) | `200 OK`<br>`{ "products":[{ "productId":"e8f5…","sales":342 }, … ] }` |
| **GET** | `/api/v1/analytics/revenue` | `from, to` | `200 OK`<br>`{ "totalRevenue":124567.89,"currency":"USD" }` |

The service materialises aggregates into a local RocksDB store; endpoints expose them as read‑only JSON.

---

## Data Model Summary
| Table / Collection | Primary Key | Important Columns | Relationships |
|--------------------|-------------|-------------------|---------------|
| `users` | `id` (UUID) | `email`, `passwordHash`, `firstName`, `lastName`, `createdAt` | 1‑N → `user_roles` |
| `roles` | `id` | `name` (CUSTOMER, ADMIN) | N‑M ↔ `user_roles` |
| `products` | `id` | `sku`, `name`, `description`, `price`, `stock`, `createdAt` | – |
| `inventory` | `product_id` (FK) | `stockAvailable` | 1‑1 → `products` |
| `carts` | `id` | `userId`, `expiresAt` | 1‑N → `cart_items` |
| `cart_items` | `(cart_id, product_id)` | `qty` | – |
| `orders` | `id` | `userId`, `status`, `totalAmount`, `currency`, `createdAt` | 1‑N → `order_items` |
| `order_items` | `(order_id, product_id)` | `sku`, `name`, `unitPrice`, `qty`, `lineTotal` | – |
| `payments` | `id` | `orderId`, `status`, `gatewayReference`, `amount`, `currency`, `processedAt` | – |
| `notifications` | `id` | `userId`, `type`, `templateId`, `sentAt`, `status` | – |
| `order_stats` (materialised view) | `window_start` | `orderCount`, `revenue` | – |

All tables use UUID primary keys, proper foreign‑key constraints, and indexes on the most‑queried columns (e.g., `email`, `sku`, `orderStatus`).

---

## High‑Level Application Flow (Diagram)

![E‑Commerce Platform – High‑Level Architecture Diagram](hld.png)

---

## Observability, Security & Governance
| Concern | Implementation Detail |
|---------|---------------------|
| **Metrics** | Each service registers a Prometheus client (micrometer‑registry‑prometheus for Java, `prom-client` for Node). Endpoints: `/actuator/prometheus` or `/metrics`. |
| **Logging** | Structured JSON logs (Logback for Java, Winston for Node). Logs are shipped to Loki via Docker logging driver (`--log-driver=loki`). |
| **Tracing** | OpenTelemetry SDKs in both languages; spans exported to Jaeger. The gateway propagates `traceparent` headers. |
| **Rate Limiting** | Redis Lua script implements a token‑bucket per API‑key/IP (`rate_limit:{key}`). The gateway checks the script before routing. |
| **JWT Revocation** | Refresh‑token identifiers stored in Redis with TTL; blacklist entries for access tokens on logout. |
| **Secrets Management** | All secrets (DB passwords, Kafka SASL, API keys) are injected at runtime via Docker secrets or Kubernetes External Secrets. |
| **Compliance** | GDPR‑compatible data‑deletion endpoint (`DELETE /api/v1/users/{id}`) that anonymises personal fields and marks orders as “archived”. |
| **Alerting** | Prometheus alerts for:<br>• API latency > 500 ms (5‑min window)<br>• Kafka consumer lag > 5 000 msgs<br>• Redis memory > 80 % |

---

## Deployment & Ops
| Environment | Orchestration | Key Artifacts |
|------------|--------------|--------------|
| Development | Docker‑Compose (single‑node) | `docker-compose.yml`, `local.env` |
| Staging | Kubernetes (Kind or managed GKE/EKS) | Helm chart (`charts/ecommerce/`), CI pipeline to push images to GHCR |
| Production | Kubernetes (HA) | Helm values with replica counts, podDisruptionBudgets, HPA (CPU‑based) |

**CI/CD (GitHub Actions – simplified)**
```yaml
name: CI/CD

on:
  push:
    branches: [main, develop]

jobs:
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: [auth, product, order, payment, notification, analytics, search]

    steps:
      - uses: actions/checkout@v4
      - name: Set up JDK 21
        if: ${{ matrix.service == 'auth' || matrix.service == 'product' || matrix.service == 'order' || matrix.service == 'analytics' || matrix.service == 'search' }}
        uses: actions/setup-java@v3
        with:
          java-version: '21'
          distribution: 'temurin'
      - name: Set up Node
        if: ${{ matrix.service == 'payment' || matrix.service == 'notification' }}
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Lint & Test
        run: |
          cd services/${{ matrix.service }}
          if [ -f pom.xml ]; then mvn -B verify; fi
          if [ -f package.json ]; then npm ci && npm test; fi
      - name: Build Docker image
        run: |
          IMAGE=ghcr.io/yourorg/ecommerce-${{ matrix.service }}:${{ github.sha }}
          docker build -t $IMAGE services/${{ matrix.service }}
          echo ${{ secrets.GITHUB_TOKEN }} | docker login ghcr.io -u ${{ github.actor }} --password-stdin
          docker push $IMAGE
```

The pipeline runs unit tests, builds Docker images, pushes them to GitHub Container Registry, and can trigger a Helm upgrade via a separate release job.

---

## Glossary
| Term | Definition |
|------|------------|
| **API Gateway** | Entry point that terminates TLS, validates JWTs, and routes requests to internal services. |
| **JWT** | JSON Web Token used for stateless authentication (signed with RS256 by Keycloak). |
| **CQRS** | Command‑Query Responsibility Segregation – read side (Search Service) is separate from write side (Product Service). |
| **Idempotency Key** | Unique identifier stored in Redis to guarantee that repeated Kafka consumer deliveries do not cause duplicate side‑effects. |
| **Materialised View** | Pre‑computed aggregation stored locally (Analytics Service) for low‑latency query. |
| **Rate‑Limit Bucket** | Token‑bucket algorithm stored in Redis; protects against abusive traffic. |
| **Service‑to‑Service JWT** | Short‑lived token minted by the Gateway for internal calls, not exposed to clients. |
| **WebSocket channel (order_updates)** | Redis Pub/Sub topic that carries `{orderId, status, timestamp}` messages to all subscribed front‑ends. |

---

## Appendix A – OpenAPI Snippet (YAML)
```yaml
openapi: 3.1.0
info:
  title: E‑Commerce Backend API
  version: 1.0.0
  description: Public REST API for the e‑commerce platform.
servers:
  - url: https://api.example.com/api/v1
    description: Production gateway
security:
  - bearerAuth: []
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  schemas:
    # -------------------- Auth ---------------------------------
    AuthRegisterRequest:
      type: object
      required: [email, password, firstName, lastName]
      properties:
        email:
          type: string
          format: email
        password:
          type: string
          format: password
        firstName:
          type: string
        lastName:
          type: string
    AuthTokenResponse:
      type: object
      properties:
        userId:
          type: string
          format: uuid
        accessToken:
          type: string
        refreshToken:
          type: string
    # -------------------- Product -----------------------------
    ProductCreateDTO:
      type: object
      required: [sku, name, price, stock]
      properties:
        sku:
          type: string
        name:
          type: string
        description:
          type: string
        price:
          type: number
          format: double
        stock:
          type: integer
        imageUrls:
          type: array
          items:
            type: string
            format: uri
    ProductDTO:
      allOf:
        - $ref: '#/components/schemas/ProductCreateDTO'
        - type: object
          properties:
            id:
              type: string
              format: uuid
            createdAt:
              type: string
              format: date-time
            updatedAt:
              type: string
              format: date-time
    # -------------------- Order -------------------------------
    OrderItemDTO:
      type: object
      properties:
        productId:
          type: string
          format: uuid
        sku:
          type: string
        name:
          type: string
        unitPrice:
          type: number
          format: double
        qty:
          type: integer
        lineTotal:
          type: number
          format: double
    OrderCreateDTO:
      type: object
      required: [userId, items, shipping, paymentMethod]
      properties:
        userId:
          type: string
          format: uuid
        items:
          type: array
          items:
            $ref: '#/components/schemas/OrderItemDTO'
        shipping:
          type: object
          required: [addressLine1, city, state, postalCode, country]
          properties:
            addressLine1:
              type: string
            addressLine2:
              type: string
            city:
              type: string
            state:
              type: string
            postalCode:
              type: string
            country:
              type: string
        paymentMethod:
          type: object
          required: [type, token]
          properties:
            type:
              type: string
              enum: [CARD, PAYPAL, APPLE_PAY]
            token:
              type: string
    OrderDTO:
      type: object
      properties:
        orderId:
          type: string
          format: uuid
        userId:
          type: string
          format: uuid
        status:
          type: string
          enum: [PENDING, PAID, CANCELLED, SHIPPED, REFUNDED]
        totalAmount:
          type: number
          format: double
        currency:
          type: string
          example: USD
        items:
          type: array
          items:
            $ref: '#/components/schemas/OrderItemDTO'
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time
    # -------------------- Payment -----------------------------
    PaymentStatusDTO:
      type: object
      properties:
        orderId:
          type: string
          format: uuid
        status:
          type: string
          enum: [PAID, FAILED, PENDING, REFUNDED]
        amount:
          type: number
          format: double
        currency:
          type: string
        processedAt:
          type: string
          format: date-time
        gatewayReference:
          type: string
paths:
  /auth/register:
    post:
      summary: Register a new user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/AuthRegisterRequest'
      responses:
        '201':
          description: User created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AuthTokenResponse'
  /auth/login:
    post:
      summary: Authenticate and obtain JWTs
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/AuthRegisterRequest'   # reuse fields (email,password)
      responses:
        '200':
          description: Successful authentication
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AuthTokenResponse'
  /products:
    get:
      summary: List products (catalog)
      parameters:
        - in: query
          name: page
          schema:
            type: integer
            default: 0
        - in: query
          name: size
          schema:
            type: integer
            default: 20
      responses:
        '200':
          description: Paginated list of products
          content:
            application/json:
              schema:
                type: object
                properties:
                  items:
                    type: array
                    items:
                      $ref: '#/components/schemas/ProductDTO'
                  total:
                    type: integer
    post:
      summary: Create a new product (admin)
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ProductCreateDTO'
      responses:
        '201':
          description: Product created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ProductDTO'
  /orders:
    post:
      summary: Place a new order
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/OrderCreateDTO'
      responses:
        '201':
          description: Order accepted
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/OrderDTO'
  /payments/{orderId}:
    get:
      summary: Retrieve payment status for an order
      security:
        - bearerAuth: []
      parameters:
        - name: orderId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Payment status
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PaymentStatusDTO'
```
