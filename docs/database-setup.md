# Local database setup and demo reset

## What is stored
- Accounts (email, username, password hash), datasets (filename, row count, G1 statistics), the 31 approved features of each row, and complete prediction runs with their results. Login sessions live in the same file (`sessions` table).
- Not stored: the raw uploaded file (it is read in memory and discarded), G2/G3, and any student identifier beyond the synthetic row IDs (ROW-001, ROW-002, ...).

## Where the database file lives
- Local default: `data/app.sqlite`. `src/db/index.js` and the session store in `server.js` both use it unless `DATABASE_PATH` is set.
- Docker: `/app/data/app.db` (set in the `Dockerfile`).
- Git ignores `*.sqlite`, `*.db` and their `-wal`/`-shm` files.
- If you create a `.env`, set `DATABASE_PATH` to a path that Git ignores, such as `./data/app.sqlite`. Never commit `.env` or a database file.

## Prerequisites
- Node.js 24 (see `engines` in `package.json`). From the repository root run `npm install` once before the commands below.
- Python is not needed for the database steps.

## Create a fresh database

    npm run migrate   # applies migrations/*.sql in order and records them in _migrations
    npm run seed      # creates the synthetic demo account admin / password123

- Migrations: `001_initial_schema.sql` (tables) and `002_run_integrity.sql` (insert-time integrity triggers).
- Both commands are safe to repeat: a second `migrate` applies nothing and a second `seed` creates no duplicate account.
- Starting the server (`npm start`) also applies pending migrations, but it does not run the seed.
- The Docker image is different: its start command is `npm run seed && npm start`, so the demo account is created (or kept) at every container start.

## Demo reset (disposable synthetic data only)
A reset is a deliberate manual recreation of the database. Use it only on a disposable database that holds synthetic data. Never use it on real student data or on someone else's work.
1. Stop the server.
2. Delete the database file and its `-wal` and `-shm` files. Delete only those files: `data/` also contains tracked CSV files.
3. Run `npm run migrate` and then `npm run seed`.

What is lost: every account (including registered ones), dataset, stored row, prediction run and result, and every login session (everyone is logged out). A deleted database cannot be recovered; there is no in-app delete and no restore procedure.
What is kept: code, migrations, the CSV files in `data/` and the model files.

Docker: the database lives inside the container. Removing the container discards it, unless a volume is mounted when the container is run.
