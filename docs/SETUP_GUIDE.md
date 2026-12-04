# Setup Guide

1. Copy `.env.example` to `.env` and fill in values.
2. Start infrastructure: `docker compose -f infra/docker-compose.yml up -d`
3. Run migrations: `cd apps/api && npx prisma migrate dev && npx prisma generate`
4. Seed: `cd apps/api && npx ts-node prisma/seed.ts`
5. Start API: `cd apps/api && npm run start:dev`
6. Start web: `cd apps/web && npm run dev`
