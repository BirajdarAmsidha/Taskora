from datetime import date, datetime, timedelta, timezone
from collections import Counter

from flask import Blueprint, jsonify, render_template
from flask_login import current_user, login_required

from ..models import Task


analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.route("/analytics")
@login_required
def analytics_page():
    return render_template("analytics.html")


@analytics_bp.route("/calendar")
@login_required
def calendar_page():
    return render_template("calendar.html")


@analytics_bp.route("/profile")
@login_required
def profile_page():
    return render_template("profile.html")


@analytics_bp.route("/api/analytics")
@login_required
def analytics():
    tasks = Task.query.filter_by(user_id=current_user.id).all()
    today = date.today()

    weekly_labels = []
    weekly_completed = []
    weekly_created = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        weekly_labels.append(day.strftime("%a"))
        weekly_completed.append(sum(
            task.completed_at is not None
            and task.completed_at.date() == day
            for task in tasks
        ))
        weekly_created.append(sum(
            task.created_at.date() == day
            for task in tasks
        ))

    status_counts = Counter(task.status for task in tasks)
    priority_counts = Counter(task.priority for task in tasks)
    return jsonify({
        "weekly": {
            "labels": weekly_labels,
            "completed": weekly_completed,
            "created": weekly_created,
        },
        "status": {
            "labels": ["To Do", "In Progress", "Completed"],
            "values": [
                status_counts["To Do"],
                status_counts["In Progress"],
                status_counts["Completed"],
            ],
        },
        "priority": {
            "labels": ["High", "Medium", "Low"],
            "values": [
                priority_counts["High"],
                priority_counts["Medium"],
                priority_counts["Low"],
            ],
        },
    })
