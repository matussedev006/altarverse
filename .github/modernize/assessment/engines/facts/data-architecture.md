# Data Architecture & Persistence Layer

The API defines seven PostgreSQL entities through Prisma, using Neon for hosted PostgreSQL. The schema establishes identity, authoring, content structure, and editorial-history relations without applying a database migration.

## Database Configuration

| Service/Module | DB Type | Profile | Driver | Connection | Migration Tool |
|---|---|---|---|---|---|
| `apps/api` runtime | PostgreSQL on Neon | Development and production | Prisma Client with the Neon adapter | Pooled connection through `DATABASE_URL` | Prisma Migrate is configured; no migration exists or was applied |
| Prisma CLI | PostgreSQL on Neon | Development tooling | Prisma CLI | Direct connection through `DIRECT_URL` | Prisma Migrate; direct URL is needed for migration and introspection commands |

Both URLs are supplied through the local environment and are absent from versioned configuration. The schema can be validated and the client generated without a live database URL. Runtime startup explicitly queries the database before listening. The existing public health response is unchanged; a separate database probe is available only outside production.

## Data Ownership per Service

| Service | Tables Owned | ORM Framework | Caching | Notes |
|---|---|---|---|---|
| `apps/api` | User, AuthorProfile, Work, Volume, Chapter, EditorialReviewAssignment, EditorialReview | Prisma | None configured | Owns the relational model; the health module has a read-only connectivity repository, with no business repositories or CRUD endpoints |

The frontend contains demonstrative content only and does not own or access these tables.

## Entity Model

The schema is in `apps/api/prisma/schema.prisma`.

- **User** stores the unique Firebase UID and timestamps. It contains no password, Firebase credential, or email field.
- **AuthorProfile** is a one-to-one extension point for a user. Its profile-specific fields are intentionally absent until they are defined.
- **Work** belongs to one author profile and stores its title, description, required publication-status string, optional publication date, and timestamps.
- **Volume** belongs to one work. Its position is unique within that work.
- **Chapter** belongs to one work and may optionally belong to a volume. Its position is unique across that work; a composite foreign key ensures an attached volume belongs to the same work.
- **EditorialReviewAssignment** records a work, reviewer, assignment time, optional end time, optional assigning user, and optional predecessor assignment. A null assigning user represents an automatic assignment; reassignments are represented by a new row linked to the preceding assignment.
- **EditorialReview** records a decision and timestamp for an assignment. The decision is a string because its allowed values have not been defined.

All foreign-key relations use restrictive deletion behavior to prevent accidental cascades from removing content or editorial history. The `publicationStatus` and `decision` columns remain strings without defaults or enumerated values until the approved state sets are defined.

<!-- mermaid-checked: every attribute is `<type> <name> [<key>] ["<description>"]` with at most one of PK/FK/UK, no \n in descriptions, no {} in descriptions, every relationship label is double-quoted -->
```mermaid
erDiagram
    User ||--o| AuthorProfile : "has profile"
    AuthorProfile ||--o{ Work : "authors"
    Work ||--o{ Volume : "contains"
    Work ||--o{ Chapter : "contains"
    Volume |o--o{ Chapter : "groups chapters"
    Work ||--o{ EditorialReviewAssignment : "has assignments"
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
        string title
        text description
        string publicationStatus
        datetime publishedAt "optional"
        datetime createdAt
        datetime updatedAt
    }
    Volume {
        string id PK
        string workId FK
        string title
        int position
    }
    Chapter {
        string id PK
        string workId FK
        string volumeId FK "optional"
        string title
        int position
        text content
    }
    EditorialReviewAssignment {
        string id PK
        string workId FK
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
| `apps/api` | `health.repository.ts` | `pingDatabase()` | Runs a read-only `SELECT 1` for the development database health check; no domain repository methods are implemented |

## Caching Strategy

No application cache, query cache, or second-level ORM cache is configured. The model currently reads and writes through Prisma to PostgreSQL.

## Data Ownership Boundaries

All seven entities are owned by `apps/api` in the same PostgreSQL database. The frontend has no direct database access, and no separate Feed entity or cross-service persistence pattern is defined. The schema uses foreign keys to maintain relationships within the API-owned data model.

### Data Classification & Sensitivity

| Entity | Sensitive Fields | Classification | Controls in Place |
|---|---|---|---|
| User | `firebaseUid` | Pseudonymous account identifier; potentially PII when linkable | Unique constraint only; no field-level encryption or masking is defined in the schema |
| AuthorProfile | `userId` | Linkable account identifier | One-to-one foreign key; profile fields and access controls are pending |
| Work, Chapter | Description and chapter content | User-generated text may contain personal data; exact classification is not defined | No field-level encryption, masking, or content access policy is defined in the schema |
| EditorialReviewAssignment, EditorialReview | Reviewer and assignment references; decision | Internal editorial records | Foreign keys preserve referential integrity; role-based access controls are not modeled |

## Decisions Pending

- Author-profile fields and the completeness rule that activates an author profile.
- The set and representation of account roles and permissions. The reader default is not persisted until those roles are defined.
- Allowed work-publication states and review-decision values. The current string columns do not constrain these values.
- Authorization rules for reviewers and administrators, including the rule that one approval is sufficient to permit publication; these belong to a later business/API layer.
- The stored content format for chapter text.

No migration was generated or applied. A first migration should only be created after the pending domain values and profile fields have been agreed.
