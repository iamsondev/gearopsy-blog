# Gearopsy

> **Gear, decoded.** — A US-focused English tech buying-advice blog about smart home gadgets and charging/tech accessories.

## Monorepo Structure

- `apps/web` — Next.js (App Router, TypeScript, Tailwind CSS, shadcn/ui)
- `packages/db` — Shared Prisma client (`@repo/db`)

## Setup

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and any optional Cloudinary/analytics keys.

3. **Generate Prisma client & run migrations:**
   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

4. **Start the development server:**
   ```bash
   pnpm dev
   ```
