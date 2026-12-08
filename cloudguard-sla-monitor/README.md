# CloudGuard — Managed Hosting SLA & Telemetry Monitor

A polyglot cloud observability and incident management platform combining a **Next.js** operations console, a **NestJS (TypeScript)** ingestion & alerting API, and a **Python** host-metrics collector agent.

## Why This Architecture?
Directly mirrors modern managed cloud & security operations:
1. **Python Telemetry Agent (`telemetry-agent/`):** Collects CPU, memory, disk I/O, and TLS certificate expiry telemetry and ships batched JSON payloads with retry backoff.
2. **NestJS Ingestion & SLA Engine (`api-gateway/`):** Validates incoming metrics via `class-validator`, evaluates SLA breach thresholds, persists time-series events in SQL/PostgreSQL, and exposes paginated incident endpoints.
3. **Next.js Operations Console (`dashboard/`):** Real-time SLA compliance dashboard with severity filtering, acknowledgment workflows, and accessible status indicators.

## Quick Start

### 1. Start NestJS API Gateway
```bash
cd api-gateway
npm install
npm run start:dev
```
Runs at `http://localhost:4001`.

### 2. Start Python Telemetry Agent (Simulates 3 Managed Hosts)
```bash
cd telemetry-agent
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python agent.py
```

### 3. Start Next.js Operations Dashboard
```bash
cd dashboard
npm install
npm run dev
```
Runs at `http://localhost:3001`.

## Running Tests
```bash
cd api-gateway
npm test
```
