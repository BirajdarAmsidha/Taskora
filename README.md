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
