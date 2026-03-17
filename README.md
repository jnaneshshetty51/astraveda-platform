# Astraveda

A multi-tenant SaaS platform for fitness and wellness studio management. Astraveda helps studio owners manage clients, schedules, attendance, payments, and staff — all from a single dashboard with a companion mobile app for instructors.

## Project Structure

```
astraveda/
├── apps/
│   ├── web/          # Next.js 14 web dashboard
│   └── mobile/       # Expo React Native mobile app
├── prisma/
│   └── schema.prisma # PostgreSQL database schema
├── src/
│   └── lib/          # Shared utilities (tenant resolution, etc.)
└── middleware.ts      # Next.js middleware for multi-tenant routing
```

This is a **pnpm monorepo** with two apps sharing a common Prisma schema and utility library.

## Tech Stack

| Layer | Technology |
|---|---|
| Web App | Next.js 14, React 18, TypeScript |
| Mobile App | Expo 50, React Native 0.73, Expo Router |
| Database | PostgreSQL via Prisma ORM |
| Validation | Zod |
| Auth tokens | jose (JWT) |
| File Storage | AWS S3 |
| Package Manager | pnpm 9 (workspaces) |

## Key Features

- **Multi-tenancy** — Subdomain-based tenant resolution; every resource is scoped to a tenant
- **Role-based access** — Owner, Manager, Instructor, and Staff roles per tenant
- **Client management** — Profiles, health notes, emergency contacts, status tracking
- **Class scheduling** — Recurring schedules, capacity limits, instructor assignment
- **Enrollment & attendance** — Waitlisting, auto-present, manual overrides with audit trail
- **Payment tracking** — Cash, Card, UPI, Bank; plan-linked payments with receipt support
- **Client plans** — Monthly, weekly, session, and custom plan types with dues tracking
- **Notifications** — In-app, Email, Push, WhatsApp webhook, with per-tenant templates
- **File management** — Signed S3 URLs for client docs, receipts, and certifications
- **Audit logs** — Actor, action, entity, IP, and user-agent recorded per event

## Getting Started

### Prerequisites

- Node.js >= 18.18.0
- pnpm 9
- PostgreSQL database
- AWS S3 bucket (for file storage)

### Installation

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp apps/web/.env.example apps/web/.env.local
# Edit .env.local with your DATABASE_URL, JWT secret, AWS credentials, etc.

# Run database migrations
pnpm --filter astraveda-web prisma:migrate

# Generate Prisma client
pnpm --filter astraveda-web prisma:generate
```

### Development

```bash
# Run the web app (http://localhost:3000)
pnpm dev:web

# Run the mobile app
pnpm dev:mobile

# Type-check
pnpm typecheck
```

### Build

```bash
pnpm build:web
```

## Multi-Tenant Architecture

Each request to the web API resolves a tenant from the subdomain (e.g. `studiox.astraveda.com`) or a fallback header (`x-astraveda-tenant`). The resolved slug is injected as a trusted header (`x-astraveda-tenant`) for all downstream API routes via Next.js middleware.

## Database Schema Overview

```
Tenant → Memberships (Users + Roles)
       → Clients → ClientPlans → Payments
       → ClassTypes → ClassSchedules → Enrollments → Attendance
       → Notifications / NotificationTemplates
       → FileObjects, AuditLogs, OtpTokens
```

## Plans & Tiers

Tenants are on one of three plan tiers: **Starter**, **Growth**, or **Enterprise**, with configurable limits on clients and instructors.

## License

Private — All rights reserved.
