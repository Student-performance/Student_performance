# Student Performance — Course Demonstration

> Retrospective educational experiment for student performance risk analysis using Express, EJS, local SQLite, and a bounded Python prediction CLI.
> *Note: Run all commands from this repository root.*

---

## Routes & Scope

| Feature / Route | Status | Description |
|---|---|---|
| `GET /` | Complete | Redirects guests to `/login` and authenticated users to `/datasets` |
| `GET /register`, `POST /register` | Complete | CSRF protection, password confirmation & strength checks, bcrypt hashing |
| `GET /login`, `POST /login` | Complete | Session regeneration upon login, failed attempt rejection |
| `POST /logout` | Complete | CSRF-protected session destruction |
| `GET /datasets`, `GET /datasets/:id` | Complete | Owner-scoped dataset list, paginated student rows, and G1 summary stats |
| `GET /datasets/upload`, `POST /datasets/upload` | Complete | Atomic CSV ingestion extracting 31 canonical features (strips `G2`/`G3`) |
| `POST /datasets/:id/predict`, `GET /runs/:id` | Complete | Bounded Python CLI inference (`student_risk_v1`, threshold `0.5`), atomic run persistence, paginated owner-scoped results |
| `GET /evaluation` | Complete | Read-only offline held-out evaluation loaded from `ml/artifacts/heldout_evaluation.json` (`N=60`) |
| `GET /help` | Complete | Authenticated help guide and plain-language model glossary |

---

## Prerequisites

- **Node.js**: `>= 24 < 25` (run `nvm use` if using NVM; `.nvmrc` is included)
- **Python**: `3.12.x` (required: the frozen model verifies pinned package versions from `requirements.txt`)
- **Git** & terminal shell (Bash, Zsh, or PowerShell 7+)

---

## Installation & Setup

Clone the repository and navigate into the directory:

```bash
git clone https://github.com/Student-performance/Student_performance.git
cd Student_performance
```

### 1. Install Dependencies & Create Virtual Environment

#### Linux / macOS (Bash / Zsh)
```bash
npm ci
if [ ! -f .env ]; then cp .env.example .env; fi

python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

#### Windows (PowerShell 7+)
```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true

npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }

if (-not (Test-Path .venv/Scripts/python.exe)) { python -m venv .venv }
& .venv/Scripts/python.exe -m pip install -r requirements.txt
```

### 2. Configure Local Environment (`.env`)

Generate a secure random secret for `SESSION_SECRET`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Configure `.env` with:

| Variable | Description & Recommended Setting |
|---|---|
| `PORT` | Local port for Express (default: `3000`) |
| `SESSION_SECRET` | Random 32+ character secret generated above |
| `DATABASE_PATH` | Path to SQLite database file (default fallback: `./data/app.sqlite` in both `src/db/index.js` and `server.js`) |
| `PYTHON_PATH` | Path to the virtualenv Python binary (`.venv/bin/python` on Linux/macOS or `.venv\Scripts\python.exe` on Windows). Wrap in quotes if the path contains spaces. |

> [!WARNING]
> Never commit `.env`, local SQLite database files, `.venv`, or `node_modules`. Each developer configures their own local paths.

---

## Migrations, Seeding & Verification

Run migrations and seeding twice to verify idempotency (the second run applies 0 new migrations and creates no duplicate accounts):

```bash
# 1. Verify idempotent migrations
npm run migrate
npm run migrate

# 2. Seed synthetic demo credentials (admin / password123)
npm run seed
npm run seed

# 3. Run the Node test suite
npm test

# 4. Verify the frozen prediction CLI
# Linux / macOS:
.venv/bin/python ml/check_sprint3_cli.py
# Windows (PowerShell):
& .venv/Scripts/python.exe ml/check_sprint3_cli.py
```

> [!NOTE]
> Local demo credentials: `admin / password123`. Register separate accounts to verify dataset and run ownership isolation. Use only disposable course data.

---

## Start & End-to-End Check

### Terminal A (Start Application)
```bash
npm start
```

### Terminal B (Run Automated Auth & Security Check)
```bash
node scripts/check_sprint1_auth.js
```

This script verifies:
- Unauthenticated redirect to `/login`
- CSRF enforcement and missing-token rejection (HTTP `403`)
- Weak password, mismatched confirmation, duplicate username/email, and failed login rejection (HTTP `400`)
- Session rotation on login and invalidation of old session IDs
- Authenticated `/datasets` access (HTTP `200`) and CSRF-protected `/logout`

Open [http://localhost:3000](http://localhost:3000) in a browser to verify registration, CSV upload, prediction runs, and ownership isolation manually. Stop Terminal A with `Ctrl+C` when finished.

---

## ML Artifacts & Interface Contract

- **Dataset**: UCI Mathematics dataset `data/student-mat.csv` (395 records; 276 training, 59 validation, 60 held-out test, seed `42`).
- **Features**: A raw UCI CSV contains 33 columns; ingestion extracts exactly 31 canonical features (`G1` included) and strips target columns `G2` and `G3`.
- **Schemas**: Validated via `ml/schemas/schema-v1.json`, `ml/contract.py`, and fixtures under `ml/examples/`.
- **Envelope Protocol**: Bare input arrays return row-result arrays; `{ schema_version, rows }` envelopes return run metadata and risk scores. `src/services/predictionAdapter.js` sends the envelope format.
- **Frozen Model**: `student_risk_v1` (`ml/models/student_risk_v1.pkl` + `ml/models/model_metadata.json`), a Random Forest selected on validation F1 (with Logistic Regression favored within `0.001`) at threshold `0.5`. See `docs/frozen-cli-handoff.md` and `docs/reports/sprint-03-freeze-report.md`.
- **Scope**: Only aggregate measured evaluation is shown. Never tune on held-out test results. No live intervention, consequential decision-making, or cryptographic signature claims are supported.

If frozen artifacts are already committed, verify the CLI with `ml/check_sprint3_cli.py` and verify the held-out metrics with `ml/verify_metrics.py`; do **not** retrain or overwrite the frozen model or held-out evaluation. To reproduce candidate training, freezing, and held-out evaluation from scratch on a clean checkout without artifacts:

```bash
.venv/bin/python ml/download_data.py
.venv/bin/python ml/split_data.py
.venv/bin/python ml/train_candidates.py
.venv/bin/python ml/predict_val_lr.py
.venv/bin/python ml/train_forest.py
.venv/bin/python ml/predict_val_rf.py
.venv/bin/python ml/audit_validation_s3.py
# Review docs/reports/sprint-03-freeze-report.md before freezing:
.venv/bin/python ml/freeze_model.py
.venv/bin/python ml/evaluate_heldout.py
.venv/bin/python ml/verify_metrics.py
```

Never tune on held-out test results. On Windows PowerShell, replace `.venv/bin/python` with `.venv/Scripts/python.exe`.

---

## Cookie & Security Settings

For local HTTP development:
- Session cookies use `HttpOnly` and `SameSite=Lax`.
- Cookies do **not** set the `Secure` flag over local HTTP.
- Hosted deployment is out of scope for this local MVP; any future HTTPS deployment requires `Secure` cookies, reverse-proxy trust configuration, and a security review.

---

## Release Checklist & Troubleshooting

- **Release**: Commit all reviewed source code, lockfiles, documentation, approved frozen model/metadata, and aggregate evaluation artifacts before creating an annotated `v1.0.0` tag on the final merge commit. Exclude local SQLite databases, `.env`, `.venv`, `node_modules`, and temporary validation data.
- **Missing Python / `ModuleNotFoundError`**: Ensure `PYTHON_PATH` in `.env` points to the `.venv` Python binary (`pip install -r requirements.txt` installed with Python 3.12).
- **Missing Node Modules**: Run `npm ci` from the repository root.
- **Connection Refused in Terminal B**: Ensure Terminal A is running `npm start`.
- **Non-Default Port**: Set `APP_URL` in Terminal B (e.g., `APP_URL=http://localhost:4000 node scripts/check_sprint1_auth.js`).


