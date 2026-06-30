# GeoVision Enterprise

**Portfolio Project by Rahmat Hidayat**

Geoscientist turned Technology Professional - building tools at the intersection of earth science and software engineering.

Available for **freelance**, **consulting**, **contract**, and **full-time** opportunities.

- **Email**: rahmat6hidayat@gmail.com
- **LinkedIn**: [linkedin.com/in/rahmat6hidayat](https://www.linkedin.com/in/rahmat6hidayat)
- **Location**: Jakarta, Indonesia

---

## Overview

**GeoVision Enterprise** is a production-ready, cloud-native geospatial operations platform built in 2025. It combines interactive GIS mapping, asset lifecycle management, field operations, and executive analytics into one unified system targeting energy, mining, infrastructure, and environmental organizations.

The project addresses a real gap in how geospatial-heavy industries manage location-tied data. Asset records live in spreadsheets. Inspection reports exist as PDFs. Well production data sits in legacy SCADA systems. Maps require expensive desktop GIS tools that don't talk to each other. GeoVision replaces all of that with a single platform built on modern web technology and a proper spatial database.

This project demonstrates full-stack software engineering applied to geoscience and O&G domain problems - from PostGIS spatial queries and multi-tenant API design to interactive map rendering and executive analytics dashboards.

---

## What It Does in Practice

- A field engineer opens the GIS workspace and sees all assets, wells, and pipelines clustered on an interactive map. They click a well to pull up its production history, completion record, and recent inspections.
- A GIS analyst uploads a GeoJSON file, creates a new styled layer, and attaches it to a project for team review.
- An inspector submits a field checklist with photo evidence and GPS coordinates captured automatically from the map.
- An executive opens the dashboard and sees live KPI cards: operational asset rate, critical inspection count, pipeline status, and recent survey activity.

---

## Features

| Module                        | Description                                                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Interactive GIS Workspace** | MapLibre GL map with clustered markers, multiple basemaps, layer controls, spatial search, and point-in-polygon queries |
| **Asset Management**          | Full lifecycle tracking with GPS coordinates, maintenance logs, photo documentation, and change history                 |
| **Well Management**           | Oil, gas, water, and disposal wells with production history, completion records, and directional survey data            |
| **Pipeline Infrastructure**   | Pipeline networks with segment-level status, material, diameter, pressure, and GIS rendering                            |
| **Mining Operations**         | Mining sites with drillhole logging, orientation data, assay results, and interval samples                              |
| **Environmental Monitoring**  | Sampling points, analytical results with exceedance flags, monitoring stations, and time-series sensor readings         |
| **Field Surveys**             | Survey planning, field observation capture with coordinates, and completion workflows                                   |
| **Inspections**               | Scheduled inspections with pass/fail checklists, photo evidence, scoring, and severity tracking                         |
| **Geofencing**                | Polygon and circular alert zones with PostGIS point-in-polygon checks for proximity alerts                              |
| **Executive Analytics**       | Real-time KPI dashboards with asset status distribution, project breakdown, and inspection trend charts                 |
| **Audit Trail**               | Full change log with user, timestamp, entity type, action, and field-level diff tracking                                |
| **Multi-Tenant RBAC**         | 7-tier role hierarchy (SUPER_ADMIN to VIEWER) with organization-scoped data isolation                                   |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Nginx Reverse Proxy                     │
│         Rate limiting · SSL termination · Static cache          │
└──────────────────┬──────────────────────┬───────────────────────┘
                   │                      │
        ┌──────────▼──────────┐  ┌────────▼──────────────────┐
        │   Next.js 14 App    │  │   NestJS REST API         │
        │   (Port 3000)       │  │   (Port 3001)             │
        │                     │  │                           │
        │  MapLibre GL        │  │  21 Business Modules      │
        │  Recharts           │  │  130+ Endpoints           │
        │  Zustand            │  │  Swagger Docs             │
        │  React Query        │  │  JWT + RBAC               │
        │  shadcn/ui          │  │  Prisma ORM               │
        └─────────────────────┘  └──────────┬────────────────┘
                                            │
              ┌─────────────────────────────┼─────────────────┐
              │                             │                 │
    ┌─────────▼──────────┐  ┌───────────────▼──┐  ┌───────────▼──┐
    │  PostgreSQL 15     │  │  Redis 7         │  │  MinIO       │
    │  + PostGIS 3.4     │  │  Cache + BullMQ  │  │  S3 Storage  │
    │  40+ Tables        │  └──────────────────┘  └──────────────┘
    │  Spatial Indexes   │
    └────────────────────┘
```

---

## Tech Stack

| Layer              | Technology                    | Version  |
| ------------------ | ----------------------------- | -------- |
| Frontend Framework | Next.js                       | 14.1     |
| UI Language        | TypeScript                    | 5.3      |
| Styling            | Tailwind CSS                  | 3.4      |
| Component Library  | shadcn/ui (Radix UI)          | Latest   |
| State Management   | Zustand + Immer               | 4.5      |
| Server State       | TanStack React Query          | 5.24     |
| Mapping            | MapLibre GL                   | 4.1      |
| 3D Visualization   | Deck.gl                       | 8.9      |
| Charts             | Recharts                      | 2.12     |
| Forms              | React Hook Form + Zod         | 7.51     |
| Animations         | Framer Motion                 | 11       |
| Backend Framework  | NestJS                        | 10       |
| ORM                | Prisma                        | 5.10     |
| Database           | PostgreSQL + PostGIS          | 15 + 3.4 |
| Cache / Queue      | Redis + BullMQ                | 7        |
| File Storage       | MinIO (S3-compatible)         | Latest   |
| Authentication     | JWT (access + refresh tokens) | -        |
| API Documentation  | Swagger / OpenAPI 3.0         | -        |
| Reverse Proxy      | Nginx                         | 1.25     |
| Containerization   | Docker + Docker Compose       | -        |
| CI/CD              | GitHub Actions                | -        |

---

## Quick Start

### Prerequisites

- Docker Desktop 4.x or later
- Docker Compose v2.x
- Git

### Setup

```bash
git clone https://github.com/rahmat6hidayat/geovision-enterprise.git
cd geovision-enterprise
cp .env.example .env
```

**Start all services:**

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
```

**Wait ~20 seconds for the database, then run migrations:**

```bash
docker compose exec backend npx prisma migrate deploy
```

**Seed demo data:**

```bash
docker compose exec backend npx prisma db seed
```

### Access Points

| Service         | URL                            |
| --------------- | ------------------------------ |
| Web Application | http://localhost:3000          |
| REST API        | http://localhost:3001/api/v1   |
| Swagger Docs    | http://localhost:3001/api/docs |
| MinIO Console   | http://localhost:9001          |

### Demo Accounts

| Role           | Email                | Password   |
| -------------- | -------------------- | ---------- |
| Org Admin      | admin@geovision.io   | Admin@123! |
| GIS Analyst    | analyst@geovision.io | Admin@123! |
| Field Engineer | field@geovision.io   | Admin@123! |

---

## Environment Variables

Copy `.env.example` to `.env`. Key variables:

```bash
# Database
DATABASE_URL=postgresql://geovision_user:geovision_pass@localhost:5432/geovision

# JWT (use strong random secrets in production)
JWT_SECRET=your-secret-minimum-32-characters-long
JWT_REFRESH_SECRET=your-refresh-secret-minimum-32-chars
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Redis
REDIS_URL=redis://localhost:6379

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin123

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## API Reference

Full Swagger documentation is at `http://localhost:3001/api/docs` when the backend is running.

### Authentication

```bash
# Login and get token
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@geovision.io","password":"Admin@123!"}'

# Use token in subsequent requests
curl http://localhost:3001/api/v1/organizations/:orgId/assets \
  -H "Authorization: Bearer <accessToken>"
```

### Response Format

```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 150, "totalPages": 8 },
  "timestamp": "2025-06-30T10:30:00.000Z"
}
```

### Endpoint Groups

| Group         | Base Path                                          |
| ------------- | -------------------------------------------------- |
| Auth          | `/api/v1/auth`                                     |
| Organizations | `/api/v1/organizations`                            |
| Projects      | `/api/v1/organizations/:orgId/projects`            |
| Layers        | `/api/v1/organizations/:orgId/layers`              |
| Assets        | `/api/v1/organizations/:orgId/assets`              |
| Wells         | `/api/v1/organizations/:orgId/wells`               |
| Pipelines     | `/api/v1/organizations/:orgId/pipelines`           |
| Mining        | `/api/v1/organizations/:orgId/mining-sites`        |
| Geothermal    | `/api/v1/organizations/:orgId/geothermal-sites`    |
| Environmental | `/api/v1/organizations/:orgId/environmental-sites` |
| Surveys       | `/api/v1/organizations/:orgId/surveys`             |
| Inspections   | `/api/v1/organizations/:orgId/inspections`         |
| Spatial       | `/api/v1/organizations/:orgId/spatial`             |
| Analytics     | `/api/v1/organizations/:orgId/analytics`           |
| Geofencing    | `/api/v1/organizations/:orgId/geofences`           |
| Notifications | `/api/v1/organizations/:orgId/notifications`       |
| Audit         | `/api/v1/organizations/:orgId/audit-logs`          |
| Admin         | `/api/v1/admin`                                    |

---

## Project Structure

```
geovision-enterprise/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma           # 40+ table schema with PostGIS
│   │   └── seed.ts                 # Demo data seeder
│   └── src/
│       ├── admin/
│       ├── analytics/
│       ├── assets/
│       ├── audit/
│       ├── auth/
│       │   ├── dto/
│       │   └── strategies/
│       ├── common/
│       │   ├── decorators/
│       │   ├── dto/
│       │   ├── filters/
│       │   ├── guards/
│       │   └── interceptors/
│       ├── config/
│       ├── environmental/
│       ├── files/
│       ├── geofencing/
│       ├── geothermal/
│       ├── inspections/
│       ├── layers/
│       ├── mining/
│       ├── notifications/
│       ├── organizations/
│       ├── pipelines/
│       ├── projects/
│       ├── queue/
│       ├── spatial/
│       ├── surveys/
│       ├── users/
│       ├── wells/
│       ├── app.module.ts
│       └── main.ts
├── frontend/
│   └── src/
│       ├── app/                    # Next.js App Router pages
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── map/
│       │   ├── assets/
│       │   ├── wells/
│       │   ├── pipelines/
│       │   ├── mining/
│       │   ├── geothermal/
│       │   ├── environmental/
│       │   ├── surveys/
│       │   ├── inspections/
│       │   ├── analytics/
│       │   └── layers/
│       ├── components/
│       │   ├── layout/
│       │   └── ui/                 # shadcn/ui components
│       ├── hooks/                  # React Query data hooks
│       ├── lib/                    # API client, utilities
│       ├── store/                  # Zustand auth store
│       └── types/                  # TypeScript definitions
├── database/
│   └── init/                       # PostGIS initialization SQL
├── nginx/
│   └── nginx.conf
├── .github/
│   └── workflows/
│       └── ci.yml                  # GitHub Actions CI/CD
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example
├── Makefile
└── README.md
```

---

## Database Schema

40+ tables organized across functional groups:

**Identity and Access** - Organization, User, OrganizationUser, Invitation, RefreshToken, ApiKey

**Projects and Layers** - Project, ProjectMember, Layer, ProjectLayer, LayerFeature, LayerVersion

**Assets** - Asset, AssetHistory, AssetPhoto, AssetDocument, MaintenanceLog

**Energy Infrastructure** - Well, WellProduction, WellCompletion, Pipeline, PipelineSegment

**Mining** - MiningSite, Drillhole, DrillholeSample

**Geothermal and Environmental** - GeothermalSite, EnvironmentalSite, SamplingPoint, EnvironmentalSample, MonitoringStation, StationReading

**Field Operations** - Survey, SurveyObservation, Inspection, InspectionItem, InspectionPhoto

**Platform** - Geofence, GeofenceAlert, Annotation, SavedMapView, FileUpload, Notification, AuditLog, BackgroundJob, SystemSetting

All tables use UUID primary keys, soft deletes (`deletedAt`), and `createdAt`/`updatedAt` timestamps.

---

## Security Model

**Authentication** - JWT access tokens (15 min) with refresh token rotation (7 days). Refresh tokens are hashed with bcrypt before storage.

**Authorization** - Role-based access control enforced at controller level with NestJS guards. 7-tier hierarchy: SUPER_ADMIN, ORG_ADMIN, PROJECT_MANAGER, GIS_ANALYST, FIELD_ENGINEER, INSPECTOR, VIEWER.

**Organization Isolation** - Every query includes `organizationId` from the route parameter, validated against the authenticated user's memberships before execution.

**Rate Limiting** - Nginx enforces 100 req/min for API endpoints and 20 req/min for auth endpoints.

**Input Validation** - class-validator DTOs with ValidationPipe strip unknown properties and transform types on all request bodies.

---

## Deployment

```bash
# Production
docker compose up -d
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx prisma db seed
```

The GitHub Actions workflow in `.github/workflows/ci.yml` handles type checking, test runs against a live PostGIS database, Docker image builds, and SSH deployment on merge to main.

---

## Development Commands

```bash
# Start dev services with hot reload
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# Run migrations
docker compose exec backend npx prisma migrate deploy

# Open Prisma Studio
docker compose exec backend npx prisma studio

# Follow logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop everything
docker compose down
```

---

## About the Author

**Rahmat Hidayat** is a Jakarta-based professional with a background in geoscience and oil and gas who transitioned into technology. He brings domain expertise in subsurface interpretation and O&G project management alongside software delivery experience across enterprise and government accounts in Indonesia.

**GeoVision Enterprise** reflects a straightforward idea: that domain knowledge combined with software engineering produces tools that are genuinely useful, not just technically correct. The data models here are built around how geoscientists and field engineers actually work. The well schema matches the data produced by logging tools. The inspection workflow matches how safety audits run on site. The spatial queries reflect the kinds of questions operations teams actually ask.

Open to freelance projects, consulting engagements, contract roles, and full-time opportunities in geoscience technology, digital transformation, data analytics, and software delivery.

- **Email**: rahmat6hidayat@gmail.com
- **LinkedIn**: [linkedin.com/in/rahmat6hidayat](https://www.linkedin.com/in/rahmat6hidayat)

---

## Disclaimer

This repository is presented for portfolio and demonstration purposes only. The sample data included in the seed file is entirely synthetic and does not represent any real well, field, asset, or subsurface data. No proprietary or confidential data from any company or project has been used. All rights to third-party libraries and tools belong to their respective owners. If you would like to discuss similar projects, consulting opportunities, or full-time positions, feel free to reach out through the contact information above.
