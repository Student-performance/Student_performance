## Six canonical tables
accounts, sessions, datasets, student_rows, runs, prediction_results.
sessions stores sid/expired/sess for connect-sqlite3; it has no account FK because the serialized session holds the user ID.

Accounts (1) -> (N) Datasets -> (N) StudentRows
Datasets (1) -> (N) Runs -> (N) PredictionResults
StudentRows (1) -> (N) PredictionResults across runs; UNIQUE(run_id, student_row_id) within each run.

# Database Invariants
- SQLite PRAGMA foreign_keys = ON enforced on every connection.
- Cascade deletions on accounts -> datasets -> student_rows.
- Unique constraint on (dataset_id, row_identifier).
- Role column defaults to 'student'.

## Enforced by SQLite
- Foreign keys: a dataset needs an existing account, a row needs an existing dataset, a run needs an existing dataset and account, and a result needs an existing run and student row.
- `ON DELETE CASCADE`: deleting an account removes its datasets, rows, runs and results; deleting a dataset removes its rows, runs and results.
- `UNIQUE(dataset_id, row_identifier)`: the same source row cannot appear twice in one dataset.
- `UNIQUE(run_id, student_row_id)`: a run gives at most one result per student row.
- `NOT NULL`, unique email/username (case-insensitive) and default values.
- On insert only (migration 002 triggers): `risk_score` between 0 and 1, a result's student row in the same dataset as its run, and a run's account equal to its dataset's owner. Updates made later are not covered.

## Enforced by the service, not by SQLite
- `features_json` is stored as plain text. The import service must validate it against the frozen schema.
- Input rules such as username format and password length (8-72 bytes) are checked in the routes.
- Ownership: every query must filter by the logged-in account, otherwise one user could read another user's datasets.
- Before writing a run, `saveCompletedRun` checks that the dataset belongs to the account and that the result IDs match the dataset's records exactly, so the caller gets a clear error. The migration 002 triggers are a second barrier.
- `role` has no CHECK constraint, so the service must only write valid values.
- The `sessions` table belongs to connect-sqlite3 and has no foreign key; the user ID lives inside the serialized `sess` column.

## Prediction runs (Sprint 3)
- A run is stored only when complete. `saveCompletedRun` validates everything first, then inserts the run and all its results in one transaction. There is no running/failed lifecycle.
- Chosen failure behaviour: all-or-none. If any write fails (for example the second result), the transaction rolls back and no run or result rows remain.
- `model_version`, `schema_version`, `threshold` and `created_at` are copied onto each run. Models and thresholds change over time, so an old score cannot be interpreted without the version and threshold that produced it.
- Enforced by SQLite: `UNIQUE(run_id, student_row_id)`, foreign keys with cascade, and (migration 002, on insert) score between 0 and 1, result record in the same dataset as its run, and run account equal to the dataset owner.
- Enforced by the service: result IDs match the dataset records exactly (no missing, duplicate or unknown IDs); `total_records` and `at_risk_count` are computed from the saved results; `risk_flag` is `risk_score >= threshold`; reads are filtered by account and return null for runs owned by someone else.
- Limit: the migration 002 triggers cover inserts only, not later updates.

## Entity-relationship diagram (Sprint 4)

```mermaid
erDiagram
    accounts ||--o{ datasets : owns
    accounts ||--o{ runs : owns
    datasets ||--o{ student_rows : contains
    datasets ||--o{ runs : "is scored by"
    runs ||--o{ prediction_results : produces
    student_rows ||--o{ prediction_results : "is scored in"
    accounts {
        text id PK
        text email UK
        text username UK
        text password_hash
        text role
        datetime created_at
    }
    datasets {
        text id PK
        text account_id FK
        text filename
        int row_count
        int g1_count
        real g1_mean
        real g1_min
        real g1_max
        datetime created_at
    }
    student_rows {
        text id PK
        text dataset_id FK
        int row_index
        text row_identifier "unique per dataset"
        text features_json
        int g1
    }
    runs {
        text id PK
        text dataset_id FK
        text account_id FK
        text model_version
        text schema_version
        real threshold
        int total_records
        int at_risk_count
        datetime created_at
    }
    prediction_results {
        text id PK
        text run_id FK
        text student_row_id FK
        real risk_score
        int risk_flag
        datetime created_at
    }
    sessions {
        text sid PK
        int expired
        text sess
    }
```

`sessions` is managed by connect-sqlite3 and has no foreign key. The `_migrations` table (id, applied_at) is managed by the migration runner and is not drawn. Setup and reset steps: [database-setup.md](database-setup.md).
