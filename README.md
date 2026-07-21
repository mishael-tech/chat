# Chat API

A high-performance, real-time chat backend built with Node.js, Fastify, and Socket.IO. It uses PostgreSQL for persistent storage with Drizzle ORM, and Redis for pub/sub scaling across multiple server instances.

## Features

* **Core Framework:** Fastify (v5) for high-speed HTTP routing.
* **Real-time Engine:** Socket.IO with `@socket.io/redis-adapter` for multi-node scalability.
* **Database:** PostgreSQL managed via Drizzle ORM.
* **Validation:** End-to-end type safety and schema validation using Zod.
* **Authentication:** JWT-based auth (`@fastify/jwt`) with cookie support (`@fastify/cookie`) and password hashing (`bcrypt`).
* **Documentation:** Auto-generated OpenAPI/Swagger documentation (`@fastify/swagger-ui`).
* **Logging:** Structured and pretty logging with Pino.

---

## Prerequisites

Before running this project, ensure you have the following installed and running:
* **Node.js** (v20+ recommended)
* **PostgreSQL** database
* **Redis** server

---

## Getting Started

### 1. Install Dependencies
```bash
npm install