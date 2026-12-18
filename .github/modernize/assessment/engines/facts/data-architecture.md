# Data Architecture & Persistence Layer

The API owns eight PostgreSQL entities managed through Prisma, with Neon as the hosted database. Work metadata is stable across revisions, while each numbered work version carries its own publication state and reader content.

## Database Configuration

| Service/Module | DB Type | Profile | Driver | Connection | Migration Tool |
|---|---|---|---|---|---|
| `apps/api` runtime | PostgreSQL on Neon | Development and production | Prisma Client with the Neon adapter | Pooled connection through `DATABASE_URL` | Prisma Migrate; the initial migration exists and this versioning change has no migration yet |
| Prisma CLI | PostgreSQL on Neon | Development tooling | Prisma CLI | Direct connection through `DIRECT_URL` | Prisma Migrate; direct URL is intended for migration and introspection commands |

Both URLs are supplied through the local environment and are absent from versioned configuration. The schema can be validated and the client generated without applying a migration. Runtime startup explicitly queries the database before listening. The existing public health response is unchanged; a separate database probe is available only outside production.

## Data Ownership per Service

| Service | Tables Owned | ORM Framework | Caching | Notes |
|---|---|---|---|---|
| `apps/api` | User, AuthorProfile, Work, WorkVersion, Volume, Chapter, EditorialReviewAssignment, EditorialReview | Prisma | None configured | Owns the relational model; health and works repositories perform read-only queries, with no write or CRUD endpoints |

The frontend contains demonstrative content only and does not own or access these tables.

## Entity Model

The schema is in `apps/api/prisma/schema.prisma`.

- **User** stores the unique Firebase UID and timestamps. It contains no password, Firebase credential, or email field.
- **AuthorProfile** is a one-to-one extension point for a user. Public presentation fields are not currently defined.
- **Work** owns stable author and title/description metadata, an optional pointer to its current published version, and `archivedAt` for global work archival. It no longer stores publication status or publication date.
- **WorkVersion** belongs to one work and has a positive-by-contract sequential number, one of the approved statuses (`DRAFT`, `PENDING_REVIEW`, `CHANGES_REQUESTED`, `PUBLISHED`, `REJECTED`, `ARCHIVED`), an optional publication date, and its content/review relations. `(workId, versionNumber)` is unique. The application must allocate the next version number transactionally and ensure the current pointer targets a `PUBLISHED` version of that same work.
- **Volume** belongs to a work version. Its position is unique within that version.
- **Chapter** belongs to a work version and may optionally belong to a volume in that same version. Direct chapters have an independent position sequence per version; chapters in volumes have a separate position sequence per volume. Partial unique indexes enforce these two scopes.
- **EditorialReviewAssignment** belongs to a work version and records reviewer, assignment time, optional end time, optional assigning user, and optional predecessor assignment. A reassignment remains a distinct row.
- **EditorialReview** records a decision and timestamp for an assignment. The decision remains a string because its allowed values have not been defined.

The approved archival distinction is represented directly: `Work.archivedAt` archives the work globally, while historical versions previously published remain `PUBLISHED`. `WorkVersionStatus.ARCHIVED` is retained in the enum but does not replace a historical published status or define an implemented transition. State transitions, pointer updates, reviewer authorization, and version-number allocation are not implemented in this schema-only change.

All foreign-key relations use restrictive deletion behavior to protect content and editorial history. The `currentPublishedVersion` relation uses a composite reference to `(WorkVersion.workId, WorkVersion.id)`, preventing a work from pointing at another work's version.

<!-- mermaid-checked: every attribute is `<type> <name> [<key>] ["<description>"]` with at most one of PK/FK/UK, no \n in descriptions, no {} in descriptions, every relationship label is double-quoted -->
```mermaid
erDiagram
    User ||--o| AuthorProfile : "has profile"
    AuthorProfile ||--o{ Work : "authors"
    Work ||--o{ WorkVersion : "owns versions"
    Work ||--o| WorkVersion : "points to current version"
    WorkVersion ||--o{ Volume : "contains"
    WorkVersion ||--o{ Chapter : "contains"
    Volume |o--o{ Chapter : "groups chapters"
    WorkVersion ||--o{ EditorialReviewAssignment : "has assignments"
    User ||--o{ EditorialReviewAssignment : "is assigned as reviewer"
    User |o--o{ EditorialReviewAssignment : "creates assignment"
    EditorialReviewAssignment |o--o| EditorialReviewAssignment : "is reassigned from"
    EditorialReviewAssignment ||--o{ EditorialReview : "has review history"
    User {
        string id PK
        string firebaseUid UK
        datetime createdAt
        datetime updatedAt
    }
    AuthorProfile {
        string id PK
        string userId FK "unique"
        datetime createdAt
        datetime updatedAt
    }
    Work {
        string id PK
        string authorProfileId FK
        string currentPublishedVersionId FK "nullable composite reference"
        string title
        text description
        datetime archivedAt "optional"
        datetime createdAt
        datetime updatedAt
    }
    WorkVersion {
        string id PK
        string workId FK
        int versionNumber
        string publicationStatus
        datetime publishedAt "optional"
        datetime createdAt
        datetime updatedAt
    }
    Volume {
        string id PK
        string workVersionId FK
        string title
        int position
    }
    Chapter {
        string id PK
        string workVersionId FK
        string volumeId FK "optional"
        string title
        int position
        text content
    }
    EditorialReviewAssignment {
        string id PK
        string workVersionId FK
        string reviewerId FK
        string assignedByUserId FK "optional"
        string reassignedFromId FK "optional unique"
        datetime assignedAt
        datetime endedAt "optional"
    }
    EditorialReview {
        string id PK
        string assignmentId FK
        string decision
        datetime createdAt
    }
```

## Key Repository Methods

| Service | Repository | Notable Methods | Purpose |
|---|---|---|---|
| `apps/api` | `health.repository.ts` | `pingDatabase()` | Runs a read-only `SELECT 1` for the development database health check |
| `apps/api` | `works.repository.ts` | `findPublicWorks()`, `findPublicWorkById()`, `findPublishedWorkForReading()` | Select public work metadata or the current published version and its content; no writes |

## Caching Strategy

No application cache, query cache, or second-level ORM cache is configured. The model currently reads and writes through Prisma to PostgreSQL.

## Data Ownership Boundaries

All eight entities are owned by `apps/api` in the same PostgreSQL database. The frontend has no direct database access; the works module exposes read-only queries through the API. No separate Feed entity or cross-service persistence pattern is defined. The schema uses foreign keys to maintain relationships within the API-owned data model.

### Data Classification & Sensitivity

| Entity | Sensitive Fields | Classification | Controls in Place |
|---|---|---|---|
| User | `firebaseUid` | Pseudonymous account identifier; potentially PII when linkable | Unique constraint only; no field-level encryption or masking is defined in the schema |
| AuthorProfile | `userId` | Linkable account identifier | One-to-one foreign key; profile fields and access controls are pending |
| Work, Chapter | Description and chapter content | User-generated text may contain personal data; exact classification is not defined | No field-level encryption, masking, or content access policy is defined in the schema |
| EditorialReviewAssignment, EditorialReview | Reviewer and assignment references; decision | Internal editorial records | Foreign keys preserve referential integrity; role-based access controls are not modeled |

## Versioning Migration Plan

This plan describes a future migration only. No migration for versioning has been generated or applied, and no database was queried or changed as part of this modeling task.

1. **Read-only inventory before migration authoring:** inspect every distinct legacy `Work.publicationStatus` value, counts by value, `publishedAt` nullability, and counts/relationships for works, volumes, chapters, assignments, and reviews. Record results for review without exporting credentials or personal content.
2. **Approve legacy mapping:** explicitly map every observed legacy publication status to an approved `WorkVersionStatus`, and decide how any legacy archived state should map to `Work.archivedAt`. Unknown or unmapped values must block the migration; do not infer mappings from frontend demo labels or default unknown values to `DRAFT`.
3. **Prepare a recoverable staging copy:** take an approved backup and rehearse the migration against a staging copy. Preserve existing `Work`, `Volume`, `Chapter`, `EditorialReviewAssignment`, and `EditorialReview` identifiers and content.
4. **Create one initial version per work:** create version number `1` for each existing work, with status and `publishedAt` derived only from the approved mapping. Preserve a null legacy publication date as null; do not fabricate one.
5. **Reassign dependent records:** set each volume, chapter, and review assignment's new `workVersionId` to that work's initial version. Editorial reviews remain attached to their existing assignments.
6. **Set current pointers only when justified:** populate `Work.currentPublishedVersionId` only for a version explicitly mapped to `PUBLISHED` and not globally archived under the approved mapping. Leave it null otherwise.
7. **Validate before constraints/production:** compare pre/post row counts, verify every child maps to the correct work version, verify chapter and volume sequences and review history, verify status/date mapping and pointer invariants, then apply constraints. Production execution requires a separately approved migration window and rollback plan.

The existing schema has no `archivedAt` or version history, so historical revisions cannot be reconstructed. This migration plan can create only one initial version per existing work and preserve the data currently represented. The status mapping and any archived-state interpretation remain explicit blockers until the inventory is reviewed and approved.
