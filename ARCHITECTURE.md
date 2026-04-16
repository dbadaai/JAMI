# JAMI - Architecture & Core Strategy

JAMI (جامع) is a hybrid, AI-enabled modular enterprise ecosystem. This document outlines the foundational architectural decisions and the security-governance model for the platform.

## Core Technology Stack
- **Frontend**: Next.js (TypeScript, App Router, Tailwind CSS)
- **Backend**: NestJS (TypeScript, Modular Monolith)
- **Database**: PostgreSQL
- **ORM**: Prisma 6.2.1

## Multi-Tenancy Strategy
All business data in JAMI is isolated by `tenantId` and `companyId`.

### Tenant Resolution (Development vs. Production)
> [!WARNING]
> **Development Lifecycle**: In the current MVP scaffolding, tenant resolution is facilitated through client-supplied headers (`x-tenant-id`, `x-company-id`) for rapid development and testing.

> [!IMPORTANT]
> **Production Context**: For production deployments, tenant resolution **must not** rely on client headers. It must be resolved server-side from authenticated session data or JWT claims. The `TenantContext` decorator is currently a placeholder for this logic.

## Canonical Data Model
Foundational entities are shared across all business modules to ensure data integrity and consistent reporting.

### Organization Hierarchy
- **Tenant**: Maximum logical isolation boundary.
- **Company**: Specific legal or business entity under a tenant.
- **BusinessUnit**: High-level division within a company.
- **Department**: Operational unit within a business unit.
- **Site**: Physical location belonging to a company.
- **Team**: Smallest collaborative unit within a department.

### Identity
- **Person**: Foundational record for any individual.
- **User**: The digital identity used for system access, linked optionally to a `Person` record.
- **Role**: RBAC container for permissions within a tenant.

## Security Controls
Changes to the following areas require manual review and explicit approval by the lead architect:
1. Security architecture and permission model.
2. Canonical data model schemas.
3. Production secrets and vault integration.
4. Critical workflow approval logic.

## AI Integration Philosophy
- **Assistive Logic**: AI is used to summarize, classify, and recommend actions.
- **Human-in-the-Loop**: AI cannot autonomously approve critical records or alter official audit paths without explicit human interaction.
- **Centralized Gateway**: All AI interactions must bypass the internal `ai` module gateway for consistent logging and throttling.
