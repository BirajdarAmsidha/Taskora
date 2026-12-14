from backend.app import create_app
from backend.app.extensions import db
from backend.app.models import User


def test_task_crud_and_user_isolation():
    app = create_app({
        "TESTING": True,
        "WTF_CSRF_ENABLED": False,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        "SECRET_KEY": "test-secret",
    })
    with app.app_context():
        db.drop_all()
        db.create_all()
        client = app.test_client()
        client.post("/api/auth/register", json={
            "name": "Owner",
            "email": "owner@example.com",
            "password": "password123",
        })
        created = client.post("/api/tasks", json={
            "title": "Private task",
            "description": "Owner only",
            "priority": "High",
            "status": "To Do",
            "due_date": "2027-01-20",
        })
        assert created.status_code == 201
        task_id = created.get_json()["id"]

        client.post("/api/auth/logout")
        client.post("/api/auth/register", json={
            "name": "Other",
            "email": "other@example.com",
            "password": "password123",
        })
        assert client.get(f"/api/tasks/{task_id}").status_code == 404
