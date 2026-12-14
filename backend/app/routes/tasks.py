from datetime import datetime, timezone
from io import StringIO
import csv

from flask import Blueprint, jsonify, render_template, request, Response
from flask_login import current_user, login_required

from ..extensions import db
from ..models import ActivityLog, Task


tasks_bp = Blueprint("tasks", __name__)
VALID_PRIORITIES = {"High", "Medium", "Low"}
VALID_STATUSES = {"To Do", "In Progress", "Completed"}


def log_activity(action, description, task=None):
    db.session.add(ActivityLog(
        user_id=current_user.id,
        task_id=task.id if task else None,
        action=action,
        description=description,
    ))


def parse_date(value):
    if not value:
        return None
    try:
        return datetime.strptime(str(value), "%Y-%m-%d").date()
    except ValueError:
        return None


def validate_task(data, existing=None):
    title = str(data.get("title", "")).strip()
    priority = str(data.get("priority", "Medium"))
    status = str(data.get("status", "To Do"))
    start_date = parse_date(data.get("start_date"))
    due_date = parse_date(data.get("due_date"))

    if len(title) < 2:
        return None, "Task title must be at least 2 characters.", 422
    if priority not in VALID_PRIORITIES:
        return None, "Invalid priority.", 422
    if status not in VALID_STATUSES:
        return None, "Invalid status.", 422
    if data.get("start_date") and start_date is None:
        return None, "Invalid start date.", 422
    if data.get("due_date") and due_date is None:
        return None, "Invalid due date.", 422
    if start_date and due_date and due_date < start_date:
        return None, "Due date cannot be before start date.", 422

    return {
        "title": title,
        "description": str(data.get("description", "")).strip(),
        "category": str(data.get("category", "General")).strip() or "General",
        "priority": priority,
        "status": status,
        "start_date": start_date,
        "due_date": due_date,
    }, None, None


@tasks_bp.route("/tasks")
@login_required
def tasks_page():
    return render_template("tasks.html")


@tasks_bp.route("/kanban")
@login_required
def kanban_page():
    return render_template("kanban.html")


@tasks_bp.route("/tasks/<int:task_id>")
@login_required
def task_details(task_id):
    task = Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()
    return render_template("task_details.html", task=task)


@tasks_bp.route("/api/tasks", methods=["GET"])
@login_required
def list_tasks():
    query = Task.query.filter_by(user_id=current_user.id)
    search = request.args.get("search", "").strip()
    priority = request.args.get("priority")
    status = request.args.get("status")
    category = request.args.get("category")
    sort = request.args.get("sort", "newest")

    if search:
        query = query.filter(Task.title.ilike(f"%{search}%"))
    if priority:
        query = query.filter_by(priority=priority)
    if status:
        query = query.filter_by(status=status)
    if category:
        query = query.filter_by(category=category)

    if sort == "oldest":
        query = query.order_by(Task.created_at.asc())
    elif sort == "deadline":
        query = query.order_by(Task.due_date.asc().nullslast())
    elif sort == "priority":
        order = db.case(
            (Task.priority == "High", 1),
            (Task.priority == "Medium", 2),
            else_=3,
        )
        query = query.order_by(order)
    else:
        query = query.order_by(Task.created_at.desc())

    return jsonify([task.to_dict() for task in query.all()])


@tasks_bp.route("/api/tasks", methods=["POST"])
@login_required
def create_task():
    data = request.get_json(silent=True) or {}
    clean, error, code = validate_task(data)
    if error:
        return jsonify({"error": error}), code

    task = Task(user_id=current_user.id, **clean)
    if task.status == "Completed":
        task.completed_at = datetime.now(timezone.utc)
    db.session.add(task)
    db.session.flush()
    log_activity("task_created", f"Created task '{task.title}'", task)
    db.session.commit()
    return jsonify(task.to_dict()), 201


@tasks_bp.route("/api/tasks/<int:task_id>", methods=["GET"])
@login_required
def get_task(task_id):
    task = Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()
    return jsonify(task.to_dict())


@tasks_bp.route("/api/tasks/<int:task_id>", methods=["PUT"])
@login_required
def update_task(task_id):
    task = Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()
    data = request.get_json(silent=True) or {}
    clean, error, code = validate_task(data)
    if error:
        return jsonify({"error": error}), code

    old_status = task.status
    for key, value in clean.items():
        setattr(task, key, value)
    if task.status == "Completed" and old_status != "Completed":
        task.completed_at = datetime.now(timezone.utc)
    elif task.status != "Completed":
        task.completed_at = None
    log_activity("task_updated", f"Updated task '{task.title}'", task)
    db.session.commit()
    return jsonify(task.to_dict())


@tasks_bp.route("/api/tasks/<int:task_id>", methods=["DELETE"])
@login_required
def delete_task(task_id):
    task = Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()
    title = task.title
    db.session.delete(task)
    log_activity("task_deleted", f"Deleted task '{title}'")
    db.session.commit()
    return jsonify({"message": "Task deleted."})


@tasks_bp.route("/api/tasks/<int:task_id>/status", methods=["PATCH"])
@login_required
def update_status(task_id):
    task = Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()
    status = str((request.get_json(silent=True) or {}).get("status", "")).strip()
    if status not in VALID_STATUSES:
        return jsonify({"error": "Invalid status."}), 422
    task.status = status
    task.completed_at = datetime.now(timezone.utc) if status == "Completed" else None
    log_activity("status_changed", f"Moved '{task.title}' to {status}", task)
    db.session.commit()
    return jsonify(task.to_dict())


@tasks_bp.route("/api/tasks/<int:task_id>/duplicate", methods=["POST"])
@login_required
def duplicate_task(task_id):
    source = Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()
    task = Task(
        user_id=current_user.id,
        title=f"{source.title} (Copy)",
        description=source.description,
        category=source.category,
        priority=source.priority,
        status="To Do",
        start_date=source.start_date,
        due_date=source.due_date,
    )
    db.session.add(task)
    db.session.flush()
    log_activity("task_duplicated", f"Duplicated task '{source.title}'", task)
    db.session.commit()
    return jsonify(task.to_dict()), 201


@tasks_bp.route("/api/tasks/export", methods=["GET"])
@login_required
def export_tasks():
    tasks = Task.query.filter_by(user_id=current_user.id).order_by(Task.created_at.desc()).all()
    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(["Title", "Description", "Category", "Priority", "Status", "Start Date", "Due Date"])
    for task in tasks:
        writer.writerow([
            task.title,
            task.description or "",
            task.category or "",
            task.priority,
            task.status,
            task.start_date.isoformat() if task.start_date else "",
            task.due_date.isoformat() if task.due_date else "",
        ])
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=taskora_tasks.csv"},
    )
