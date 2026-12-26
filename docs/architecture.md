# System Architecture: Student Performance MVP

```text
Browser (HTML5 / EJS / Donezo Forest Green CSS)
    <--> Express.js (server.js, localhost:3000)
           |--> SQLite Database (better-sqlite3 + connect-sqlite3)
           |      Tables: accounts, sessions, datasets, student_rows, runs, prediction_results
           |--> Bounded Subprocess Adapter (src/services/predictionAdapter.js)
           |      child_process.spawn (shell: false), 15s timeout, 5 MiB stdout cap, single-job lock
           |      |--> Frozen Python CLI (ml/predict.py --model ml/models/student_risk_v1.pkl --threshold 0.5)
           |             Validates schema-v1, checks SHA-256 against ml/models/model_metadata.json
           |--> Static Evaluation Artifact (read-only)
                  ml/artifacts/heldout_evaluation.json -> GET /evaluation
```

## Core Boundaries

- **Authentication & CSRF:** Sessions are stored in SQLite (`sessions` table via `connect-sqlite3`, `HttpOnly`, `SameSite=Lax`). All state-changing `POST` routes enforce CSRF tokens (`csurf`), and every dataset/run query is scoped to `req.session.userId`.
- **Atomic Persistence:** CSV ingestion (`src/services/dataset.js`) and prediction saving (`src/services/predictionRuns.js`) validate all rows up front and commit inside a single SQLite transaction. Migration `002_run_integrity.sql` enforces score bounds `[0, 1]`, same-dataset results, and owner matching at the database level.
- **ML Isolation:** The web server never trains or refits models. `src/services/predictionValidator.js` verifies the returned `schema_version`, `model_version`, frozen `0.5` threshold, row identifiers, scores, and flags before saving.

## Route Map

- `GET /` -> Redirect to `/datasets` (authenticated) or `/login` (guest)
- `GET /register`, `POST /register` -> Account registration (bcrypt hashing + CSRF)
- `GET /login`, `POST /login` -> Session authentication with session ID rotation
- `POST /logout` -> CSRF-protected session destruction
- `GET /datasets` -> Owner-scoped paginated dataset list and recent prediction runs
- `GET /datasets/upload`, `POST /datasets/upload` -> Validated, atomic CSV upload (1–500 rows, <= 1 MiB, 31 canonical features, strips `G2`/`G3`)
- `GET /datasets/:id` -> Owner-scoped dataset G1 statistics and paginated student rows
- `POST /datasets/:id/predict` -> Trigger bounded Python CLI inference and save run atomically
- `GET /runs/:id` -> Owner-scoped paginated prediction results with G1 grades and risk badges
- `GET /evaluation` -> Read-only offline held-out evaluation transparency (`ml/artifacts/heldout_evaluation.json`)
- `GET /help` -> Usage guide and plain-language model glossary
- `GET /samples/student_sample.csv` -> Downloadable 5-row synthetic sample CSV (`src/routes/samples.js`)
