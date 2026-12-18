<div align="center">

# MediSync

**Hospital management and appointment scheduling, in one connected platform.**

A full-stack healthcare management prototype connecting patients, doctors and hospital administrators through a unified digital experience.

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-222222?style=flat-square&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Status](https://img.shields.io/badge/Status-Development-64748B?style=flat-square)

[Overview](#01--overview) · [Features](#02--features) · [Architecture](#03--architecture) · [Getting started](#05--getting-started) · [Roadmap](#09--roadmap)

</div>

---

## 01 — Overview

MediSync is a web-based hospital management system built to simplify the process of finding doctors, viewing consultation availability and organizing healthcare services. It combines a patient-facing interface with backend workflows for doctors and hospital administration.

The project demonstrates a database-driven approach to healthcare software, with separate presentation, application and data layers. PostgreSQL runs in a Docker container for a reproducible local development environment.

> **Project status:** Development and demonstration prototype. Not intended for clinical use or the storage of real patient information. Public deployment and complete end-to-end validation have not been confirmed.

## 02 — Features

| Module | Functional scope |
| :--- | :--- |
| **Patient portal** | Registration, authentication, doctor discovery and consultation booking |
| **Doctor directory** | Search by name or specialty; view profiles, biographies and consultation fees |
| **Appointment scheduling** | Doctor-specific availability, database-backed slots and booking records |
| **Doctor portal** | Doctor access and availability management |
| **Hospital services** | Service listings and service booking records |
| **Administration** | Role-based access and hospital administration workflows |
| **Billing & records** | Invoice, prescription and audit-log data models |

The doctor directory and consultation interface have been observed in local development. The remaining workflows describe the application's intended scope and should be independently tested before release.

### Appointment workflow

```mermaid
flowchart LR
    A[Discover doctors] --> B[View profile]
    B --> C[Check availability]
    C --> D[Select a slot]
    D --> E[Authenticate if required]
    E --> F[Submit booking]
    F --> G[(Appointment record)]
```

The local demo can generate future consultation slots in Indian Standard Time. The database enforces uniqueness for each doctor and start time.

## 03 — Architecture

```mermaid
flowchart TD
    P[Patient] --> UI
    D[Doctor] --> UI
    A[Administrator] --> UI
    UI[React + Vite] <-->|HTTP API| API[Node.js + Express]
    API --> AUTH[Authentication and authorization]
    API --> LOGIC[Hospital application logic]
    AUTH --> DB
    LOGIC --> DB[(PostgreSQL)]
    subgraph Local database environment
        DB
    end
```

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| Presentation | React, Vite, CSS | User interface and client-side interactions |
| Application | Node.js, Express | API, validation and business logic |
| Data | PostgreSQL | Relational records, constraints and persistence |
| Infrastructure | Docker Compose | Local database environment |
| Tooling | npm, Git, GitHub | Dependencies and version control |

## 04 — Repository structure

```text
medisync/
├── client/                 # React + Vite frontend
├── server/
│   ├── db.js               # Database connection and helpers
│   ├── index.js            # Backend entry point
│   ├── schema.sql          # PostgreSQL schema
│   ├── seed.js             # Local demo accounts and profiles
│   ├── demo-slots.sql      # Demo consultation availability
│   ├── .env.example        # Environment configuration template
│   └── package.json
├── compose.yaml            # Docker Compose configuration
├── package.json            # npm workspace scripts
├── package-lock.json
├── .gitignore
└── README.md
```

## 05 — Getting started

### Prerequisites

- Git
- A supported Node.js LTS version compatible with the project dependencies, and npm
- Docker Desktop with Docker Compose
- A web browser

### 1. Clone and install

Copy the HTTPS clone URL from this repository's **Code** menu, then run the following commands, replacing the placeholder URL with that URL.

```bash
git clone <repository-url> medisync
cd medisync
npm install
```

On Windows PowerShell, use `npm.cmd` in place of `npm` if script execution restrictions prevent npm from running.

### 2. Configure the environment

Create `server/.env` from the provided template.

**Windows (PowerShell)**

```powershell
Copy-Item server/.env.example server/.env
```

**macOS / Linux**

```bash
cp server/.env.example server/.env
```

Example local development configuration (match the database settings in `compose.yaml`):

```dotenv
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/medisync
PORT=4000
APP_ORIGIN=http://localhost:5173
NODE_ENV=development
DEMO_SEED=true
```

The example database credentials are for local development only. Never commit the actual `.env` file or use these credentials in a public deployment. Set `DEMO_SEED=false` when demo seeding is not required.

### 3. Start PostgreSQL

From the project root, with Docker running:

```bash
docker compose up -d
docker compose ps
docker compose exec db pg_isready -U postgres
```

For a fresh local database, check whether the schema is already initialized:

```bash
docker compose exec db psql -U postgres -d medisync -c "\dt"
```

If the application tables are absent, initialize the schema using the appropriate shell command below. Do not reinitialize a populated database without reviewing the schema and backing up the data.

**Windows (PowerShell)**

```powershell
Get-Content .\server\schema.sql -Raw | docker compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d medisync
```

**macOS / Linux**

```bash
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d medisync < server/schema.sql
```

### 4. Add demonstration data (optional)

Only perform this step against a disposable local demo database. Review `seed.js` and `demo-slots.sql` before executing them; do not seed production environments.

```bash
cd server
node --env-file=.env seed.js
cd ..
```

Generate future consultation availability from the project root:

**Windows (PowerShell)**

```powershell
Get-Content .\server\demo-slots.sql -Raw | docker compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d medisync
```

**macOS / Linux**

```bash
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d medisync < server/demo-slots.sql
```

Demo profiles and availability are recreated from the scripts, not copied from the author's running database. Keep the slot script's doctor filters consistent with the demo account identifiers when changing names or emails. Generated slots are date-relative; regenerate them when needed.

### 5. Run the application

From the project root:

```bash
npm run dev
```

| Service | Default local address |
| :--- | :--- |
| Frontend | [http://localhost:5173](http://localhost:5173) |
| Backend | `http://localhost:4000` |
| PostgreSQL | `localhost:5432` |
| Doctor directory | [http://localhost:5173/doctors](http://localhost:5173/doctors) |

Keep the development server running while using the application. If Vite selects a different port, ensure `APP_ORIGIN` matches the actual frontend origin and restart the backend.

## 06 — Database design

The relational schema separates user accounts, clinical workflows, service bookings and billing records.

| Table | Responsibility |
| :--- | :--- |
| `users` | Patient, doctor and administrator accounts |
| `sessions` | Authentication sessions |
| `doctors` | Doctor profiles |
| `slots` | Consultation availability |
| `appointments` | Appointment booking records |
| `prescriptions` | Prescription records |
| `services` | Hospital service catalog |
| `service_bookings` | Service booking records |
| `invoices` | Billing records |
| `audit_logs` | Activity records |

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : has
    USERS ||--o| DOCTORS : has_profile
    DOCTORS ||--o{ SLOTS : offers
    SLOTS ||--o{ APPOINTMENTS : associated_with
    USERS ||--o{ APPOINTMENTS : books
    SERVICES ||--o{ SERVICE_BOOKINGS : includes
```

*Selected relationships for an architectural overview. See `server/schema.sql` for the authoritative constraints and complete schema.*

## 07 — Development and verification

Use fictional accounts and records for all local testing.

| Workflow | Verification target |
| :--- | :--- |
| Registration and login | Valid users can authenticate; invalid requests are rejected |
| Doctor discovery | Updated names, specialties and biographies appear correctly |
| Availability | Future slots are associated with the correct doctors |
| Appointment booking | Eligible slots can be booked without duplicate active bookings |
| Access control | Users cannot access unauthorized role-specific operations |
| Services and billing | Records remain consistent across related workflows |

These are verification targets, not a claim that an automated test suite or production certification has been completed.

<details>
<summary><strong>Local troubleshooting</strong></summary>

<br>

| Issue | Suggested action |
| :--- | :--- |
| `Missing script: dev` | Run the command from the project root containing `package.json`. |
| `Invalid request origin` | Match `APP_ORIGIN` to the actual frontend scheme, host and port; restart the backend. |
| `No available appointments` | Check whether future records exist in the `slots` table and whether they pass the availability query. |
| Demo seeding is disabled | Confirm `DEMO_SEED=true` and a non-production `NODE_ENV` in the local environment. |
| Database connection fails | Check Docker status, PostgreSQL readiness and `DATABASE_URL`. |
| Doctor updates not visible | Verify the seed upsert logic updates existing profiles and refresh the browser. |

</details>

## 08 — Security and deployment

MediSync is currently documented as a local development prototype. GitHub hosts the source code; it does not itself run the Node.js backend or PostgreSQL database.

Before deploying to a public environment:

- Configure a production API host, frontend build and persistent PostgreSQL instance.
- Use HTTPS, strong credentials and restricted database access.
- Keep `.env`, secrets, database dumps and actual patient records out of version control.
- Disable demo seeding and remove shared demo credentials from production access.
- Verify server-side role checks, input validation, session protection and origin validation.
- Establish backup, monitoring, audit and data-retention procedures.
- Complete security, privacy and applicable healthcare compliance assessments before any clinical use.

## 09 — Roadmap

- [ ] Complete end-to-end verification of all role-based workflows.
- [ ] Add automated API and integration tests.
- [ ] Improve doctor availability and appointment management interfaces.
- [ ] Enhance accessibility and responsive layout testing.
- [ ] Configure production hosting and continuous integration.
- [ ] Establish monitoring, security review and backup procedures.

## 10 — Contributing

Suggestions and improvements are welcome. For proposed changes, create a dedicated branch, keep changes focused, verify the affected workflows and submit a pull request. Never include real patient information, credentials or local database exports.

---

<div align="center">

**MediSync** · Full-stack healthcare management project

Built with React, Node.js, PostgreSQL and Docker.

*Designed for learning, demonstration and continued development.*

</div>
#   M e d i S y n c  
 #   M e d i S y n c  
 