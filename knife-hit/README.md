# KNIFE HIT — Full-Stack 2D Arcade Game

A production-quality **Knife Hit** 2D arcade game featuring an HTML5 Canvas rotating wooden log, knife sticking & angular collision detection, 3/3 lives system, **5 Worlds & 100 Levels** (with Bosses every 10th level), apples & power-ups, and a separate Admin Panel.

## Project Structure

```
knife-hit/
├── knife-hit-backend/    # Java 21 + Spring Boot 3 + MongoDB + JWT + OpenAPI (Port 8080)
├── knife-hit-frontend/   # React + Vite + HTML5 Canvas + Tailwind + Zustand (Port 5173)
├── knife-hit-admin/      # React + Tailwind Admin Panel (Port 5174)
├── docker-compose.yml
└── .env.example
```

## Quick Start (Docker Compose)

```bash
cp .env.example .env
docker compose up --build
```

- Player Game: `http://localhost:5173`
- Admin Panel: `http://localhost:5174`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

## Test Commands

```bash
# Backend JUnit 5 Tests
cd knife-hit-backend && ./mvnw test

# Frontend Vitest Tests & Builds
cd knife-hit-frontend && npm install && npm test && npm run build
cd ../knife-hit-admin && npm install && npm run build
```
