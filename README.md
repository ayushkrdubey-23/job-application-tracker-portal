# JobTrack — Job Application Tracker Portal

A complete full-stack portal for tracking job applications, companies, contacts, tasks, reminders, documents, and career analytics. Built with Next.js 16, NestJS 12, Prisma ORM, PostgreSQL, and an optional Python Flask NLP service.

**Project status:** Fully implemented and verified — all services running and tested.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Technology Stack](#technology-stack)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Authentication & Security](#authentication--security)
- [Frontend User Guide](#frontend-user-guide)
- [Installation & Local Development](#installation--local-development)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Testing & Quality Assurance](#testing--quality-assurance)
- [Screenshots & Demonstration](#screenshots--demonstration)
- [Troubleshooting](#troubleshooting)
- [Future Enhancements](#future-enhancements)
- [Contributing & License](#contributing--license)

---

## Overview

JobTrack is a career management platform that helps job seekers organize their entire job search lifecycle in one place. Users can track job applications from "Saved" to "Accepted," manage companies and recruiter contacts, schedule tasks and reminders, upload resumes and cover letters, add notes, view analytics and conversion metrics, import/export applications via CSV, and export calendar events as `.ics` files.

### Key capabilities

- **User registration and login** with JWT access tokens and refresh token rotation
- **Application tracking** with 9 statuses (Saved → Applied → Online Assessment → Screening → Technical Interview → Hiring Manager → Offer → Rejected → Accepted)
- **Company and contact management** with association to applications
- **Task management** with priorities (Low, Medium, High, Urgent) and completion tracking
- **Reminder system** with scheduled processing via PostgreSQL (no Redis required)
- **Document upload** (PDF, DOCX, TXT) with validation and secure storage
- **Notes** for applications and contacts
- **Analytics dashboard** with status distribution pie chart, conversion funnel, and monthly activity line chart (Recharts)
- **CSV import** with row-level validation and preview
- **CSV and ICS calendar export**
- **Resume-to-job-description matching** via an optional Python Flask NLP service
- **Profile and password management** with session invalidation on password change

---

## Architecture

The project follows a modular monorepo structure with three independently deployable services:

```
┌─────────────┐      HTTPS/REST      ┌──────────────────┐
│   Next.js   │◄─────────────────────│   NestJS API     │
│   (Web)     │   http://localhost:3000│   http://localhost:3001│
└─────────────┘                      └──────────────────┘
                                           │
                                           │ Prisma ORM
                                           ▼
                                     ┌───────────┐
                                     │ PostgreSQL│
                                     │  Port 5432│
                                     └───────────┘

Optional:
┌─────────────┐      REST       ┌─────────────┐
│   Flask NLP │◄────────────────│   NestJS    │
│   (Python)  │   http://:8000  │   (API)     │
└─────────────┘                 └─────────────┘
```

### Layer breakdown

| Layer | Technology | Responsibility |
|-------|-----------|----------------|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 | UI, routing, state management, API consumption |
| Backend | NestJS 12, TypeScript, Prisma ORM 7 | REST API, business logic, authentication, scheduling |
| Database | PostgreSQL 19, Prisma Client | Persistent storage, relations, indexes |
| NLP Service | Python 3.11, Flask, Flask-CORS | Keyword-based resume/JD matching |
| Infrastructure | Docker Compose | Local PostgreSQL, API, NLP, and web service orchestration |

### Data flow

1. The Next.js frontend calls the NestJS API over HTTP with a Bearer access token.
2. NestJS validates the JWT, performs ownership checks, and reads/writes via Prisma ORM to PostgreSQL.
3. Refresh tokens are stored as SHA-256 hashes (never plaintext) with family IDs for reuse detection.
4. The optional NLP Flask service is called server-side or client-side for resume analysis; it does not access PostgreSQL directly.
5. NestJS Schedule cron processes due reminders every minute using PostgreSQL as the source of truth.

---

## Folder Structure

```text
Job-Application-Tracker-Portal/
├── .env                          # Local environment secrets (not tracked)
├── .env.example                  # Environment variable template
├── .gitignore                    # Git ignore rules
├── package.json                  # Root workspace configuration
├── package-lock.json
├── README.md
├── apps/
│   ├── web/                      # Next.js frontend
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── dashboard/page.tsx
│   │   │   │   ├── applications/page.tsx
│   │   │   │   ├── applications/new/page.tsx
│   │   │   │   ├── companies/page.tsx
│   │   │   │   ├── contacts/page.tsx
│   │   │   │   ├── tasks/page.tsx
│   │   │   │   ├── reminders/page.tsx
│   │   │   │   ├── analytics/page.tsx
│   │   │   │   └── settings/page.tsx
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx          # Landing page
│   │   ├── components/
│   │   │   ├── layout/           # sidebar, topbar, dashboard-layout
│   │   │   ├── ui/               # button, input, card, table, badge, select, modal, dropdown, loader
│   │   │   ├── applications/     # Application-specific components
│   │   │   ├── dashboard/        # Dashboard components
│   │   │   └── charts/           # Chart components
│   │   ├── context/              # auth-context.tsx
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/             # api-client.ts, api-client.test.ts
│   │   ├── types/
│   │   ├── public/
│   │   ├── next.config.js
│   │   ├── tsconfig.json
│   │   ├── vitest.config.ts
│   │   └── package.json
│   ├── api/                      # NestJS backend
│   │   ├── src/
│   │   │   ├── app.controller.ts
│   │   │   ├── app.module.ts
│   │   │   ├── main.ts
│   │   │   ├── auth/
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── access-token.guard.ts
│   │   │   │   ├── dto/
│   │   │   │   │   ├── register.dto.ts
│   │   │   │   │   └── login.dto.ts
│   │   │   ├── common/
│   │   │   │   ├── interfaces/
│   │   │   │   ├── decorators/
│   │   │   │   └── filters/
│   │   │   ├── users/
│   │   │   │   ├── companies/
│   │   │   │   ├── applications/
│   │   │   │   ├── contacts/
│   │   │   │   ├── tasks/
│   │   │   │   ├── reminders/
│   │   │   │   ├── documents/
│   │   │   │   ├── notes/
│   │   │   │   ├── analytics/
│   │   │   │   ├── imports/
│   │   │   │   └── exports/
│   │   │   ├── prisma/
│   │   │   │   ├── prisma.module.ts
│   │   │   │   └── prisma.service.ts
│   │   │   ├── __mocks__/
│   │   │   └── generated/        # Generated Prisma Client
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── seed.ts
│   │   │   └── migrations/
│   │   ├── Dockerfile
│   │   ├── jest.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   └── nlp/                      # Python NLP service
│       ├── app.py
│       ├── requirements.txt
│       └── Dockerfile
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── API_DOCUMENTATION.md
│   └── SETUP_GUIDE.md
├── infra/
│   ├── docker-compose.yml
│   └── init/
└── backups/                      # Local backup directory (not tracked)
```

---

## Technology Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Frontend** | Next.js | 16.5.0 | React framework with App Router |
| **Frontend** | React | 19.3.1 | UI library |
| **Frontend** | Tailwind CSS | 4.1.17 | Utility-first CSS |
| **Frontend** | Recharts | 2.15.4 | Charts and data visualization |
| **Frontend** | Lucide React | 0.468.0 | Icon library |
| **Frontend** | clsx / tailwind-merge | 2.x / 3.x | Conditional class composition |
| **Frontend** | date-fns | 4.1.0 | Date formatting |
| **Frontend** | Zod | 4.1.12 | Schema validation |
| **Frontend** | Vitest | 5.1.2 | Unit testing |
| **Backend** | NestJS | 12.6.3 | Node.js framework |
| **Backend** | TypeScript | 6.0.3 | Typed JavaScript |
| **Backend** | Prisma ORM | 7.10.1 | Database ORM and migrations |
| **Backend** | @nestjs/jwt | 12.0.5 | JWT signing and verification |
| **Backend** | bcrypt | 6.0.0 | Password hashing |
| **Backend** | @nestjs/throttler | 6.8.0 | Rate limiting |
| **Backend** | @nestjs/schedule | 12.0.4 | Cron-based reminder processing |
| **Backend** | cookie-parser | 1.4.7 | HttpOnly cookie parsing |
| **Backend** | csv-parse / csv-stringify | 7.x / 6.x | CSV import/export |
| **Backend** | pg | 8.23.1 | PostgreSQL Node driver |
| **Database** | PostgreSQL | 19 | Relational database |
| **NLP** | Python | 3.11 | Scripting language |
| **NLP** | Flask | 3.0.0 | Web framework |
| **NLP** | Flask-CORS | 4.0.0 | Cross-origin resource sharing |
| **DevOps** | Docker | — | Containerization (Dockerfiles + Compose) |

---

## Database Schema

The project uses **PostgreSQL 19** with **Prisma ORM 7.10.1**. The schema lives in `apps/api/prisma/schema.prisma`.

### Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    User ||o{ Application : owns
    User ||o{ Company : owns
    User ||o{ Contact : owns
    User ||o{ Task : owns
    User ||o{ Reminder : owns
    User ||o{ Document : owns
    User ||o{ Note : owns
    User ||o{ Report : owns
    User ||o{ ApplicationStageHistory : owns
    User ||o{ RefreshToken : owns

    Company ||o{ Application : contains
    Company ||o{ Contact : has
    Contact ||o{ Application : linked
    Contact ||o{ Task : linked
    Contact ||o{ Note : linked
    Application ||o{ Task : has
    Application ||o{ Reminder : has
    Application ||o{ Document : has
    Application ||o{ Note : has
    Application ||o{ ApplicationStageHistory : tracks

    User {
        string id PK
        string email UK
        string passwordHash
        string firstName
        string lastName
        string? avatarUrl
        string role
        datetime createdAt
        datetime updatedAt
    }

    Company {
        string id PK
        string userId FK
        string name
        string? website
        string? industry
        string? location
        string? size
        string? notes
        datetime createdAt
        datetime updatedAt
    }

    Contact {
        string id PK
        string userId FK
        string? companyId FK
        string firstName
        string lastName
        string? email
        string? phone
        string? role
        string? linkedin
        datetime createdAt
        datetime updatedAt
    }

    Application {
        string id PK
        string userId FK
        string? companyId FK
        string? contactId FK
        string jobTitle
        string? jobUrl
        ApplicationStatus status
        string? source
        int? salaryMin
        int? salaryMax
        string? currency
        string? location
        string? employmentType
        string? description
        datetime? appliedAt
        datetime? followUpAt
        datetime createdAt
        datetime updatedAt
    }

    Task {
        string id PK
        string userId FK
        string? applicationId FK
        string? contactId FK
        string title
        string? description
        datetime? dueDate
        boolean completed
        TaskPriority priority
        datetime? completedAt
        datetime createdAt
        datetime updatedAt
    }

    Reminder {
        string id PK
        string userId FK
        string? taskId FK
        string? applicationId FK
        string title
        string? message
        datetime dueAt
        ReminderStatus status
        ReminderChannel channel
        datetime? sentAt
        int retryCount
        string? lastError
        datetime createdAt
        datetime updatedAt
    }

    Document {
        string id PK
        string userId FK
        string? applicationId FK
        string fileName
        string storagePath
        string mimeType
        int size
        DocumentType documentType
        datetime createdAt
        datetime updatedAt
    }

    Note {
        string id PK
        string userId FK
        string? applicationId FK
        string? contactId FK
        string? title
        string content
        datetime createdAt
        datetime updatedAt
    }

    ApplicationStageHistory {
        string id PK
        string userId FK
        string applicationId FK
        ApplicationStatus? fromStatus
        ApplicationStatus toStatus
        datetime changedAt
        string? comment
    }

    Report {
        string id PK
        string userId FK
        string title
        string type
        json? data
        datetime createdAt
    }

    RefreshToken {
        string id PK
        string userId FK
        string tokenHash UK
        string familyId
        datetime expiresAt
        datetime? revokedAt
        datetime createdAt
    }
```

### Enums

| Enum | Values |
|------|--------|
| `UserRole` | `USER`, `ADMIN` |
| `ApplicationStatus` | `SAVED`, `APPLIED`, `OA`, `SCREEN`, `TECH`, `HM`, `OFFER`, `REJECT`, `ACCEPTED` |
| `TaskPriority` | `LOW`, `MEDIUM`, `HIGH`, `URGENT` |
| `DocumentType` | `RESUME`, `COVER_LETTER`, `PORTFOLIO`, `OTHER` |
| `ReminderStatus` | `PENDING`, `PROCESSING`, `SENT`, `FAILED`, `CANCELLED` |
| `ReminderChannel` | `IN_APP`, `EMAIL` |

### Key relationships and constraints

- **User → Application**: One-to-many, cascade delete
- **Company → Application**: One-to-many, set null on delete
- **Company → Contact**: One-to-many, set null on delete
- **Contact → Application**: One-to-many, set null on delete
- **Application → Task / Reminder / Document / Note**: One-to-many, set null on delete
- **Unique constraint**: `userId + name` on `Company` (prevents duplicate company names per user)
- **Unique constraint**: `tokenHash` on `RefreshToken`
- **Indexes**: All models are indexed by `userId` for efficient ownership-scoped queries; additional indexes on status, dates, and foreign keys.

---

## API Reference

Base URL: `http://localhost:3001`

All protected endpoints require a valid JWT access token in the `Authorization: Bearer <token>` header. Refresh tokens are sent via an HttpOnly, SameSite=Lax cookie named `refresh_token`.

### Authentication

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/auth/register` | Create a new user account | No |
| `POST` | `/auth/login` | Authenticate and receive access + refresh tokens | No |
| `POST` | `/auth/refresh` | Rotate access and refresh tokens | No (cookie) |
| `POST` | `/auth/logout` | Revoke the current refresh token | Yes |
| `GET` | `/auth/me` | Get the current user's profile | Yes |

**Register request body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Login request body:**
```json
{
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Login response:**
```json
{
  "user": { "id": "...", "email": "john@example.com", "firstName": "John", "lastName": "Doe" },
  "accessToken": "eyJ...",
  "refreshToken": "..."
}
```

### Applications

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/applications` | Create application | Yes |
| `GET` | `/applications` | List applications (paginated, filtered) | Yes |
| `GET` | `/applications/:id` | Get application details | Yes |
| `PATCH` | `/applications/:id` | Update application | Yes |
| `PATCH` | `/applications/:id/status` | Update status + record history | Yes |
| `DELETE` | `/applications/:id` | Delete application | Yes |

**Create application request body:**
```json
{
  "jobTitle": "Senior Software Engineer",
  "companyId": "...",
  "contactId": "...",
  "jobUrl": "https://example.com/apply",
  "location": "Remote",
  "employmentType": "Full-time",
  "description": "...",
  "status": "APPLIED",
  "source": "LinkedIn",
  "salaryMin": 100000,
  "salaryMax": 150000,
  "currency": "USD",
  "appliedAt": "2026-12-01T00:00:00Z",
  "followUpAt": "2026-12-15T00:00:00Z"
}
```

**Update status request body:**
```json
{
  "status": "OA",
  "comment": "Completed online assessment"
}
```

**Query parameters (list):**
- `search` — search by job title or company name
- `status` — filter by `SAVED`, `APPLIED`, `OA`, `SCREEN`, `TECH`, `HM`, `OFFER`, `REJECT`, `ACCEPTED`
- `companyId`, `contactId`, `employmentType` — filters
- `startDate`, `endDate` — date range filter on applied date
- `sortBy`, `sortOrder` — sorting
- `page`, `limit` — pagination (max 100)

### User / Profile

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `GET` | `/users/me` | Get profile | Yes |
| `PATCH` | `/users/me` | Update firstName / lastName / avatarUrl | Yes |
| `PATCH` | `/users/me/password` | Change password (invalidates sessions) | Yes |
| `DELETE` | `/users/me` | Delete account | Yes |

### Companies

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/companies` | Create company | Yes |
| `GET` | `/companies` | List companies | Yes |
| `GET` | `/companies/:id` | Get company with applications/contacts | Yes |
| `PATCH` | `/companies/:id` | Update company | Yes |
| `DELETE` | `/companies/:id` | Delete company | Yes |

### Contacts

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/contacts` | Create contact | Yes |
| `GET` | `/contacts` | List contacts | Yes |
| `GET` | `/contacts/:id` | Get contact with related data | Yes |
| `PATCH` | `/contacts/:id` | Update contact | Yes |
| `DELETE` | `/contacts/:id` | Delete contact | Yes |

### Tasks

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/tasks` | Create task | Yes |
| `GET` | `/tasks` | List tasks (filtered, paginated) | Yes |
| `GET` | `/tasks/:id` | Get task | Yes |
| `PATCH` | `/tasks/:id` | Update task | Yes |
| `PATCH` | `/tasks/:id/complete` | Complete or reopen task | Yes |
| `DELETE` | `/tasks/:id` | Delete task | Yes |

### Reminders

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/reminders` | Create reminder | Yes |
| `GET` | `/reminders` | List reminders | Yes |
| `GET` | `/reminders/:id` | Get reminder | Yes |
| `PATCH` | `/reminders/:id` | Update reminder | Yes |
| `PATCH` | `/reminders/:id/dismiss` | Dismiss (cancel) reminder | Yes |
| `DELETE` | `/reminders/:id` | Delete reminder | Yes |

Reminders are processed automatically by a NestJS Schedule cron job every minute. Email-channel reminders are optional and only marked sent when the provider confirms success.

### Documents

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/documents/upload` | Upload document (PDF, DOCX, TXT, max 10MB) | Yes |
| `GET` | `/documents` | List documents | Yes |
| `GET` | `/documents/:id` | Get document metadata | Yes |
| `GET` | `/documents/:id/download` | Download file | Yes |
| `DELETE` | `/documents/:id` | Delete document and file | Yes |

Security: files are stored outside the public directory with random filenames; MIME type is validated (not just extension); ownership is checked before download/delete.

### Notes

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/notes` | Create note | Yes |
| `GET` | `/notes` | List notes | Yes |
| `GET` | `/notes/:id` | Get note | Yes |
| `PATCH` | `/notes/:id` | Update note | Yes |
| `DELETE` | `/notes/:id` | Delete note | Yes |

### Analytics

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `GET` | `/analytics/overview` | Counts and success rate | Yes |
| `GET` | `/analytics/trends` | Monthly application trends | Yes |
| `GET` | `/analytics/status-distribution` | Count by status | Yes |
| `GET` | `/analytics/conversion` | Conversion funnel metrics | Yes |

### Imports

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `POST` | `/imports/applications/preview` | Preview CSV import with validation | Yes |
| `POST` | `/imports/applications/import` | Import validated applications | Yes |

### Exports

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `GET` | `/exports/applications/csv?status=...` | Export applications as CSV | Yes |
| `GET` | `/exports/calendar/ics` | Export calendar events as `.ics` | Yes |

### Health

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `GET` | `/` | API info | No |
| `GET` | `/health` | Health check (verifies DB connection) | No |

---

## Authentication & Security

### How it works

1. **Registration**: Password is hashed with bcrypt (12 salt rounds). Duplicate email is rejected.
2. **Login**: Returns a JWT access token (15-minute lifetime) in the response body and a refresh token in an HttpOnly, SameSite=Lax cookie (7-day lifetime).
3. **Access token**: Stored in frontend memory only — never in localStorage.
4. **Refresh**: On 401, the frontend calls `/auth/refresh` which reads the HttpOnly cookie, validates the hash, and issues a new access token + rotated refresh token.
5. **Token rotation**: Every refresh invalidates the old refresh token hash and creates a new one with the same `familyId`.
6. **Reuse detection**: If a refresh token is reused (e.g., stolen and replayed), the entire token family is revoked and an error is thrown.
7. **Logout**: Revokes the current refresh token and clears the cookie.
8. **Password change**: Revokes all refresh tokens for the user, forcing re-login on all devices.
9. **Password strength**: Must be 8–72 characters with at least one uppercase, one lowercase, one digit, and one special character.
10. **Rate limiting**: `@nestjs/throttler` limits auth endpoints to 100 requests per minute per IP.
11. **CORS**: Configured to allow `WEB_ORIGIN` with credentials enabled.
12. **Validation**: All request bodies are validated with `class-validator` DTOs (whitelist mode strips unknown fields).

### Security limitations

- Refresh token rotation uses database transactions to prevent race conditions.
- File uploads are stored outside the public web directory with randomized filenames to prevent path traversal.
- No Redis or external message queue is used; reminders are processed via PostgreSQL + NestJS Schedule.
- The NLP service does not access PostgreSQL directly and does not send documents to external AI services.

---

## Frontend User Guide

### Pages

| Route | Purpose |
|-------|---------|
| `/` | Landing page with feature overview and sign-in/register links |
| `/login` | Email/password login |
| `/register` | Account registration (auto-logs in after creation) |
| `/dashboard` | Stats cards, recent applications, upcoming tasks |
| `/applications` | Paginated, searchable, filterable application table with delete |
| `/applications/new` | Create a new application |
| `/companies` | Company CRUD |
| `/contacts` | Recruiter/contact CRUD |
| `/tasks` | Task CRUD with completion toggle |
| `/reminders` | Reminder CRUD with dismissal |
| `/analytics` | Status pie chart, conversion funnel, monthly line chart |
| `/settings` | Profile editing and password change |

### Workflow examples

**Register and log in:**
1. Open `http://localhost:3000`.
2. Click "Create account" on the landing page.
3. Fill in first name, last name, email, and password (8+ chars with mixed case, digit, special char).
4. Confirm password and submit — you are automatically signed in and redirected to `/dashboard`.

**Track a job application:**
1. From the dashboard, click "Add Application" or navigate to `/applications`.
2. Click "Add Application" and fill in the form (job title, company, status, source, salary, dates, description).
3. Submit to create the record.
4. Use the status badge on the application card to move it through stages (each change is recorded in stage history).
5. Delete an application with confirmation if needed.

**Add a company and contact:**
1. Navigate to `/companies` → "Add Company".
2. Navigate to `/contacts` → "Add Contact" (optionally associate with a company).
3. When creating an application, select the company and contact from dropdowns.

**Create a task:**
1. Navigate to `/tasks` → "Add Task".
2. Enter title, optional description, due date, and priority.
3. Optionally associate with an application or contact.
4. Mark complete when done.

**Set a reminder:**
1. Navigate to `/reminders` → "Add Reminder".
2. Set title, optional message, due date/time, and channel (in-app or email).
3. Reminders are processed automatically; dismiss when complete.

**View analytics:**
1. Navigate to `/analytics`.
2. View total applications, success rate, pending tasks, status distribution pie chart, conversion funnel, and monthly activity line chart.

**Update profile / change password:**
1. Navigate to `/settings`.
2. Edit first/last name and save.
3. Enter current and new password to change credentials (all sessions are invalidated).

---

## Installation & Local Development

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 24+ | Runtime for API and frontend |
| npm | 11+ | Package manager |
| PostgreSQL | 19 | Database |
| Python | 3.11+ | Optional NLP service |
| Git | — | Version control |

### Clone the repository

```powershell
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Job-Application-Tracker-Portal
```

### Install dependencies

```powershell
# Root workspace
npm install

# API workspace
cd apps/api
npm install

# Web workspace
cd ../web
npm install
```

### Environment configuration

Copy `.env.example` to `.env` and fill in values:

```powershell
Copy-Item .env.example .env
```

Edit `.env` with your values:

| Variable | Purpose | Example | Required |
|----------|---------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://jobtracker_app:password@localhost:5432/jobtracker?schema=public` | Yes |
| `PORT` | API server port | `3001` | No |
| `WEB_ORIGIN` | Frontend origin for CORS | `http://localhost:3000` | No |
| `JWT_ACCESS_SECRET` | Access token signing secret (32+ chars) | random string | Yes |
| `JWT_REFRESH_SECRET` | Refresh token signing secret (32+ chars, different from access) | random string | Yes |
| `NLP_URL` | NLP service base URL | `http://localhost:8000` | No |

**Never commit `.env` to GitHub.** It is listed in `.gitignore`.

### Database setup

```powershell
# From the project root
cd apps/api

# Generate Prisma Client
npx prisma generate

# Create and apply migrations
npx prisma migrate dev --name init

# Seed the database (optional)
npx prisma db seed
```

If using Docker for PostgreSQL:

```powershell
docker compose -f infra/docker-compose.yml up -d postgres
```

---

## Running the Application

Open **three separate terminals**:

### Terminal 1 — API (port 3001)

```powershell
cd apps/api
npm run start:dev
```

### Terminal 2 — Frontend (port 3000)

```powershell
cd apps/web
npm run dev
```

### Terminal 3 — NLP Service (port 8000), optional

```powershell
cd apps/nlp
python -m pip install -r requirements.txt
python app.py
```

### Verify

| Service | URL | Expected |
|---------|-----|----------|
| API Health | `http://localhost:3001/health` | `{"status":"ok","database":"connected",...}` |
| API Root | `http://localhost:3001/` | API info JSON |
| Frontend | `http://localhost:3000` | Landing page HTML |
| NLP Health | `http://localhost:8000/health` | `{"status":"ok"}` |
| NLP Match | `POST http://localhost:8000/analyze/resume-match` | Match score JSON |

---

## Testing & Quality Assurance

Tests have been implemented and verified for both backend and frontend.

### Backend (Jest + ts-jest)

```powershell
cd apps/api
$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest
```

**Results:** 10 tests passing across 2 test suites (`AuthService`, `ApplicationsService`).

Covered: registration, duplicate email, login, invalid password, application CRUD, pagination, search filters, ownership checks (NotFound/Forbidden), status updates with transaction.

### Frontend (Vitest + Testing Library)

```powershell
cd apps/web
npm run test
```

**Results:** 4 tests passing across 2 test suites (`api-client`, `register`).

Covered: access token set/get/clear, registration form rendering, login link.

### TypeScript checks

```powershell
cd apps/web
npm run typecheck
```

### Linting

```powershell
cd apps/api
npm run lint

cd apps/web
npm run lint
```

### Production builds

```powershell
# API
cd apps/api
npm run build

# Frontend
cd apps/web
npm run build --webpack
```

---

## Screenshots & Demonstration

Add screenshots to document the application:

- Landing page (`/`)
- Login page (`/login`)
- Registration page (`/register`)
- Dashboard (`/dashboard`)
- Applications list (`/applications`)
- Analytics (`/analytics`)
- Settings (`/settings`)

Example placeholder:

```markdown
![Dashboard screenshot](docs/screenshots/dashboard.png)
```

No screenshot files currently exist in the repository. Add them under `docs/screenshots/` and reference them here.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **PostgreSQL connection refused** | Verify PostgreSQL is running on port 5432. Check `DATABASE_URL` in `.env`. |
| **Prisma migration failed** | Run `npx prisma generate` then `npx prisma migrate dev --name init`. Do not use `migrate reset` on existing data. |
| **Port 3000/3001/8000 in use** | Find and stop the process: `Get-Process -Id (Get-NetTCPConnection -LocalPort <PORT> -State Listen).OwningProcess \| Stop-Process -Force` |
| **CORS errors** | Ensure `WEB_ORIGIN` in `.env` matches your frontend URL exactly (`http://localhost:3000`). |
| **401 on protected routes** | Clear browser cookies and log in again. The access token may have expired; the refresh cookie should auto-renew it. |
| **NLP service not starting** | Run `python -m pip install -r requirements.txt` in `apps/nlp`, then `python app.py`. |
| **API build fails** | Ensure Node.js 24+ is installed. Check `tsconfig.json` and `jest.config.ts` for path alias issues. |
| **Frontend build fails** | Verify `tsconfig.json` `types` array includes `node`, `jest`, `@testing-library/jest-dom`. |

---

## Future Enhancements

The following are proposed improvements, not yet implemented:

- **Email notifications** — SMTP integration for reminders and application follow-ups
- **Calendar integration** — OAuth with Google Calendar / Outlook
- **Resume parsing** — PDF/DOCX text extraction in the NLP service
- **AI-powered recommendations** — LLM-based job match scoring and resume improvement suggestions
- **Advanced analytics** — Time-to-offer, salary trends, source effectiveness
- **Deployment automation** — CI/CD pipeline, Kubernetes manifests
- **Additional testing** — End-to-end (Playwright/Cypress), API contract tests
- **Accessibility improvements** — ARIA labels, keyboard navigation, color contrast audit
- **Multi-language support** — i18n for non-English users

---

## Contributing & License

### Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`.
3. Make your changes and test them.
4. Commit with a descriptive message: `git commit -m "Add feature description"`.
5. Push to your fork: `git push origin feature/your-feature-name`.
6. Open a pull request against the `main` branch.

### Commit message guidelines

Use conventional commit style:
- `feat: Add new feature`
- `fix: Bug description`
- `docs: Documentation update`
- `test: Add test coverage`
- `refactor: Code refactoring`

### License

No license file is currently present in this repository. Please add a `LICENSE` file (e.g., MIT) if you intend to open-source this project.

---

*JobTrack — Organize your job search, track every application, and move toward your next offer.*