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

## Netlify deployment

Netlify is a static-site and serverless-hosting platform. It cannot run this Flask
application directly, which is why an upload of the repository may return Netlify's
404 page. Deploy Taskora to a Python-capable host instead.

### Render

1. Push this repository to GitHub.
2. In Render, select **New > Blueprint**.
3. Select the repository containing `render.yaml`.
4. Deploy the `taskora` web service.

The included `render.yaml` installs dependencies, starts Gunicorn, enables secure
cookies, and mounts persistent SQLite storage at `/var/data/taskora.db`.

Use a PostgreSQL database if you need multiple web instances or horizontal scaling;
this blueprint is configured for a single Taskora instance.

Do not publish `frontend/templates` or `frontend/assets` as a Netlify static directory
because Jinja templates and Flask API routes require the Python server.

## Netlify static demo

This repository includes a Netlify build pipeline for a frontend-only Taskora demo:

```bash
python netlify_build.py
```

The generated `.netlify-static` directory is published by `netlify.toml`. The demo
stores profile and task data in browser `localStorage`; it does not provide Flask
authentication, SQLite persistence, or the REST API.

## Render deployment

Render is the deployment target for the complete Flask application.

1. Push all project files to GitHub.
2. Open Render and choose **New > Blueprint**.
3. Select this repository. Render reads `render.yaml` automatically.
4. Wait for the build to finish, then open the generated Taskora URL.

Render runs the app with Gunicorn and serves the Jinja templates, CSS, JavaScript,
REST endpoints, Flask sessions, authentication, and SQLite database together.

The blueprint:

- installs `requirements.txt`
- uses `/healthz` for health checks
- generates `SECRET_KEY`
- enables secure session cookies
- stores SQLite data persistently on `/var/data/taskora.db`
- starts Gunicorn on Render's `$PORT`
