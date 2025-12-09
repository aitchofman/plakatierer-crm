# Plakatierer CRM - Copilot Instructions

German-language poster campaign management CRM built with Next.js 16, Prisma 7, and NextAuth 5 (beta).

## Architecture Overview

**Business Domain**: Manages poster campaign lifecycle from customer quotes (Angebote) → orders (Aufträge) → weekly planning (Wochenplanung) → contractor settlements (Abrechnungen).

**Data Flow**: `Kunde → Angebot → Auftrag → WochenPlanung → WochenZuweisung → PlakatiererAbrechnung`

**Status Workflows**:
- Angebot: `ENTWURF → GESENDET → ANGENOMMEN/ABGELEHNT/ABGELAUFEN`
- Auftrag: `OFFEN → IN_BEARBEITUNG → ABGESCHLOSSEN/STORNIERT`
- WochenStatus: `GEPLANT → IN_ARBEIT → ABGESCHLOSSEN → ABGERECHNET`

## Project Structure

```
src/
├── app/
│   ├── api/           # REST API routes (Next.js Route Handlers)
│   ├── dashboard/     # Protected UI pages (Server Components by default)
│   └── login/         # Auth pages
├── lib/
│   ├── auth.ts        # NextAuth 5 config with credentials provider
│   └── db.ts          # Prisma client singleton with pg adapter
└── generated/prisma/  # Generated Prisma client (DO NOT EDIT)
```

## Key Conventions

### Database & Prisma
- **Client Location**: Import from `@/generated/prisma` (not `@prisma/client`)
- **DB Instance**: Import as `db` from `@/lib/db` (aliased as `prisma` in some API routes)
- **Adapter**: Uses `@prisma/adapter-pg` with connection pooling for Postgres
- **Migrations**: Run via `npx prisma migrate dev` (uses `prisma.config.ts` for adapter setup)
- **Seeding**: `npx tsx prisma/seed.ts` creates admin user (`admin@plakatierer.de`/`admin123`)

### Authentication
- **Auth Export**: Import `auth`, `signIn`, `signOut` from `@/lib/auth`
- **Session Check**: All API routes must call `await auth()` and return 401 if null
- **Dashboard Protection**: `dashboard/layout.tsx` redirects unauthenticated users
- **User Roles**: `ADMIN`, `MANAGER`, `MITARBEITER`, `BUCHHALTER` (enum in schema)

### API Routes Pattern
```typescript
// Standard API route structure (src/app/api/[resource]/route.ts)
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }
  // ... implementation
}
```

### Page Components
- **Server Components**: Default for data fetching pages (use `async` functions directly)
- **Client Components**: Use `'use client'` for interactive forms/actions (see `actions.tsx` pattern)
- **Params in Next.js 16**: Dynamic params are Promises: `{ params }: { params: Promise<{ id: string }> }`

### Naming Conventions
- **German UI Text**: All user-facing strings, error messages, and labels are in German
- **Number Formats**: Format as `de-DE` locale for currency and dates
- **ID Generation**: Uses CUID (`@default(cuid())`) for all primary keys
- **Numbering**: Sequential numbers like `AN00001` (Angebot), `AU00001` (Auftrag)

## Development Commands

```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build
npm run lint         # ESLint check
npx prisma studio    # Database GUI
npx prisma db push   # Sync schema without migration
```

## Important Files Reference

| Purpose | File |
|---------|------|
| Schema definitions | `prisma/schema.prisma` |
| Auth configuration | `src/lib/auth.ts` |
| DB client singleton | `src/lib/db.ts` |
| Dashboard layout & nav | `src/app/dashboard/layout.tsx` |
| Angebot→Auftrag conversion | `src/app/api/angebote/[id]/auftrag/route.ts` |
| Client-side actions pattern | `src/app/dashboard/angebote/[id]/actions.tsx` |
