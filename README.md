# Taskora – Smart Task Management System

Taskora is a responsive Flask task management application with authentication, task CRUD, Kanban drag-and-drop, calendar deadlines, analytics, activity logs, CSV export, and user-level data isolation.

## Setup

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

Open `http://127.0.0.1:5000`.

## Test

```bash
pytest backend/tests
```

The SQLite database is created automatically in Flask's instance directory.

## Vercel deployment

Vercel runs the complete Flask application as a Python serverless function.

1. Push the project to GitHub.
2. Import the repository in Vercel.
3. Keep the Framework Preset as **Other**.
4. Add environment variables:
   - `SECRET_KEY`: a long random value
   - `SESSION_COOKIE_SECURE`: `true`
   - `DATABASE_URL`: a persistent PostgreSQL connection string
5. Deploy.

Vercel serves `api/index.py` and routes every URL to the Flask app.

For SQLite-only testing, the fallback database is `/tmp/taskora.db`. `/tmp` is
temporary and serverless instances do not share it. For a working production
application, set `DATABASE_URL` to PostgreSQL, for example from Neon or Vercel
Postgres. The app automatically converts legacy `postgres://` URLs.
