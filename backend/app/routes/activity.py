from flask import Blueprint, jsonify
from flask_login import current_user, login_required

from ..models import ActivityLog


activity_bp = Blueprint("activity", __name__)


@activity_bp.route("/api/activity")
@login_required
def recent_activity():
    logs = (
        ActivityLog.query
        .filter_by(user_id=current_user.id)
        .order_by(ActivityLog.created_at.desc())
        .limit(8)
        .all()
    )
    return jsonify([
        {
            "id": log.id,
            "action": log.action,
            "description": log.description,
            "created_at": log.created_at.isoformat(),
        }
        for log in logs
    ])
