# EquipTrack

A full-stack equipment tracking system for teams that share expensive gear such as cameras, drones and test equipment. Users can see what's available, reserve items for a date range, check gear out and return it. Admins manage the inventory, users and maintenance, and can export reports.

## Features

- **Equipment inventory:** asset tags, serial numbers, locations, purchase info and a status for each item (available, reserved, checked out, maintenance, decommissioned)
- **Reservations with conflict detection:** an item can't be booked for dates that overlap an existing confirmed reservation or checkout
- **Check-out and return** of equipment
- **Maintenance logs and alerts:** service history per item, with alerts for upcoming or overdue service
- **Dashboard** summarizing inventory status and upcoming activity
- **Reports** viewable in the app and exportable as CSV
- **Authentication and roles:** JWT login with separate Admin and User permissions (Spring Security)
- **Interactive API docs** with Swagger / OpenAPI

## Tech

| Layer | Stack |
|-------|-------|
| Front end | React 18, React Router, Vite, Vitest + Testing Library |
| Back end | Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA, Flyway, springdoc-openapi |
| Database | PostgreSQL 16 |
| DevOps | Docker, Docker Compose, Render blueprint (`render.yaml`) |

## Run it with Docker (recommended)

```bash
cp .env.example .env        # optional: change the passwords/secret
docker compose up --build
```

- Web app: http://localhost:5173
- API: http://localhost:8080/api
- API docs: http://localhost:8080/swagger-ui.html

In development the app seeds demo data and two accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@equiptrack.local` | `Admin123!` |
| User | `user@equiptrack.local` | `User123!` |

## Run without Docker

**Back end** (needs a running PostgreSQL; connection settings come from `DATABASE_URL`, `DATABASE_USERNAME` and `DATABASE_PASSWORD`):

```bash
cd backend
mvn spring-boot:run
```

**Front end:**

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests
```

## Deployment

The root `Dockerfile` builds the React app and packages it inside the Spring Boot jar, so the whole system ships as one container. `render.yaml` sets that container up on Render with a managed PostgreSQL database. Demo data is turned off in the `prod` profile; set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` to create the first admin account.

## Project structure

```
backend/
  controller/    REST endpoints (auth, equipment, reservations, checkouts, maintenance, reports, users, dashboard)
  service/       Business logic, including the pluggable AvailabilityPolicy
  security/      JWT issuing and request filtering
  model/         JPA entities and enums
  repository/    Spring Data repositories
  resources/db/migration/   Flyway schema migrations
frontend/
  src/pages/       One page per feature
  src/components/  Shared UI (layout, modal, status badge, ...)
  src/context/     Auth state
Dockerfile           Single-container production build
docker-compose.yml   Local stack: Postgres + API + web
render.yaml          Render deployment blueprint
```
