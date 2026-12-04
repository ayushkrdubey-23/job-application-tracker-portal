# Architecture

## Monorepo layout

- `apps/web` — Next.js frontend
- `apps/api` — NestJS backend
- `apps/nlp` — Python resume parsing service
- `infra` — Docker Compose and DB init scripts

## Data flow

Client → Next.js API routes / REST → NestJS → Prisma → PostgreSQL
