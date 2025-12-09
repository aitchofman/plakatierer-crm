# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Start development server:**
```bash
npm run dev
```

**Build the application:**
```bash
npm run build
```

**Start production server:**
```bash
npm run start
```

**Lint code:**
```bash
npm run lint
```

**Run tests:**
```bash
npm test  # Note: Uses Vitest based on package.json config
```

**Database operations:**
```bash
npx prisma db push     # Push schema changes to database
npx prisma generate    # Generate Prisma client
npx prisma studio      # Open Prisma Studio
```

## Architecture Overview

This is a Next.js 16 application for a German poster management CRM ("Plakatierer CRM") built with:

- **Framework:** Next.js 16 with App Router
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** NextAuth v5 with credential-based auth
- **UI:** TailwindCSS, Lucide React icons
- **State Management:** React Query for server state
- **Forms:** React Hook Form with Zod validation

### Database Architecture

The system manages poster advertising campaigns with these core entities:

- **Kunden (Customers):** Company information, contact details, billing settings
- **Angebote (Quotes):** Project quotes with multiple poster format positions
- **Aufträge (Orders):** Confirmed orders from accepted quotes
- **WochenPlanung (Weekly Planning):** Week-by-week execution planning
- **Plakatierer (Poster Workers):** Workers who put up posters with regional assignments
- **Abrechnungen (Billing):** Monthly billing for poster workers
- **Rechnungen (Invoices):** Customer invoicing

### Key Configuration

- **Prisma client generates to:** `src/generated/prisma/` (non-standard location)
- **Authentication:** Custom credential provider with bcrypt password hashing
- **Database adapter:** Uses `@prisma/adapter-pg` with connection pooling
- **TypeScript paths:** `@/*` maps to `src/*`

### App Structure

- `src/app/` - Next.js App Router pages
  - `api/` - API routes for all entities (CRUD operations)
  - `dashboard/` - Protected admin interface with nested routes
  - `login/` - Authentication page
- `src/lib/` - Shared utilities (auth config, database client)
- `prisma/` - Database schema and migrations

### Authentication Flow

Protected routes use `auth()` from `src/lib/auth.ts`. Dashboard layout checks session and redirects to `/login` if unauthenticated. User roles include ADMIN, MANAGER, MITARBEITER, BUCHHALTER.

### Important Conventions

- All text is in German (business domain language)
- API routes follow RESTful patterns with status endpoints for state changes
- Prisma models use German names with English technical patterns
- Date handling uses `date-fns` library
- Decimal precision for currency: `@db.Decimal(12, 2)` for amounts, `@db.Decimal(10, 2)` for per-unit prices