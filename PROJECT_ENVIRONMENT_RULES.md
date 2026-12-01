# PROJECT ENVIRONMENT

Project Name: DIVAPARADISES.COM

## Development Environment

This project is developed on Windows.

Root Project Location:

E:\Divaparadises

All project files, source code, documentation, database configurations, and development resources must remain inside:

E:\Divaparadises

Do not create project files outside this directory unless explicitly instructed.

---

## Infrastructure

This project DOES NOT use:

- Podman
- Docker
- Kubernetes
- Container-based development

Do not suggest or implement Podman.

Do not suggest or implement Docker.

Do not generate Dockerfiles unless explicitly requested.

Do not generate docker-compose files unless explicitly requested.

Do not design container-based architecture.

---

## Database Strategy

Development Database:

- Local PostgreSQL Database
- Installed on local machine

Primary ORM:

- Prisma ORM

Database Location:

- Local Development Environment

Do not replace local database with containerized solutions.

---

## Supabase

Supabase is used as:

- Managed PostgreSQL Platform
- Authentication Services (when required)
- Storage Services (when required)

Prefer Supabase integration over self-hosted alternatives when cloud services are needed.

---

## Deployment

Production Deployment Platform:

- Vercel

All deployment recommendations should target:

- Vercel Hosting
- Vercel Environment Variables
- Vercel Build Process
- Vercel Production Configuration

Avoid recommendations that conflict with Vercel.

---

## Source Control

Repository Platform:

- GitHub

Always assume:

- GitHub Repository
- GitHub Branch Workflow
- GitHub Pull Requests

Never recommend alternative source control systems unless explicitly requested.

---

## Preferred Technology Stack

Frontend:

- Next.js
- React
- TypeScript
- Tailwind CSS v4
- Framer Motion

Backend:

- Next.js API Routes
- Server Actions

Database:

- PostgreSQL
- Prisma ORM
- Supabase

Hosting:

- Vercel

Source Control:

- GitHub

---

## AI Development Rules

Before making changes:

Read:

- README.md
- PROJECT_CANON.md
- AI_RULES.md

Understand existing architecture first.

Analyze before coding.

Create a plan before implementation.

Explain risks and impacts.

Wait for approval before making major changes.

Never create duplicate systems.

Never create duplicate folders.

Never create duplicate components.

Never create duplicate database models.

Reuse existing architecture whenever possible.

When uncertain:

STOP

Analyze

Ask

Do not guess