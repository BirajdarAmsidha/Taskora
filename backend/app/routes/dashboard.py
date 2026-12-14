from datetime import date, datetime, timedelta, timezone

from flask import Blueprint, jsonify, render_template
from flask_login import current_user, login_required

from ..extensions import db
from ..models import Task


dashboard_bp = Blueprint("dashboard", __name__)


def task_queryset():
    return Task.query.filter_by(user_id=current_user.id)


@dashboard_bp.route("/dashboard")
@login_required
def dashboard():
    return render_template("dashboard.html")


@dashboard_bp.route("/api/dashboard/stats")
@login_required
def stats():
    today = date.today()
    tasks = task_queryset().all()
    total = len(tasks)
    completed = sum(task.status == "Completed" for task in tasks)
    pending = sum(task.status == "To Do" for task in tasks)
    in_progress = sum(task.status == "In Progress" for task in tasks)
    overdue = sum(
        task.status != "Completed"
        and task.due_date is not None
        and task.due_date < today
        for task in tasks
    )
    completion_rate = round((completed / total * 100) if total else 0)
    return jsonify({
        "total": total,
        "completed": completed,
        "pending": pending,
        "in_progress": in_progress,
        "overdue": overdue,
        "completion_rate": completion_rate,
    })
