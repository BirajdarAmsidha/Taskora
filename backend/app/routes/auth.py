from flask import Blueprint, jsonify, redirect, render_template, request, url_for
from flask_login import current_user, login_required, login_user, logout_user

from ..extensions import db
from ..models import ActivityLog, User


auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/")
def index():
    if current_user.is_authenticated:
        return redirect(url_for("dashboard.dashboard"))
    return redirect(url_for("auth.login"))


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        if current_user.is_authenticated:
            return redirect(url_for("dashboard.dashboard"))
        return render_template("login.html")

    data = request.get_json(silent=True) or request.form
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password."}), 401

    login_user(user, remember=True)
    return jsonify({"message": "Login successful.", "redirect": url_for("dashboard.dashboard")})


@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "GET":
        if current_user.is_authenticated:
            return redirect(url_for("dashboard.dashboard"))
        return render_template("register.html")

    data = request.get_json(silent=True) or request.form
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if len(name) < 2:
        return jsonify({"error": "Name must be at least 2 characters."}), 422
    if "@" not in email or "." not in email:
        return jsonify({"error": "Enter a valid email address."}), 422
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters."}), 422
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    user = User(name=name, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.flush()
    db.session.add(ActivityLog(
        user_id=user.id,
        action="account_created",
        description=f"{name} created a Taskora account",
    ))
    db.session.commit()
    login_user(user, remember=True)
    return jsonify({"message": "Account created.", "redirect": url_for("dashboard.dashboard")})


@auth_bp.route("/api/auth/logout", methods=["POST"])
@login_required
def api_logout():
    logout_user()
    return jsonify({"message": "Logged out."})


@auth_bp.route("/logout")
@login_required
def logout():
    logout_user()
    return redirect(url_for("auth.login"))


@auth_bp.route("/api/auth/register", methods=["POST"])
def api_register():
    return register()


@auth_bp.route("/api/auth/login", methods=["POST"])
def api_login():
    return login()


@auth_bp.route("/api/profile", methods=["GET", "PATCH"])
@login_required
def profile():
    if request.method == "GET":
        return jsonify({"name": current_user.name, "email": current_user.email})

    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    if len(name) < 2:
        return jsonify({"error": "Name must be at least 2 characters."}), 422
    if "@" not in email or "." not in email:
        return jsonify({"error": "Enter a valid email address."}), 422
    existing = User.query.filter(User.email == email, User.id != current_user.id).first()
    if existing:
        return jsonify({"error": "That email is already in use."}), 409

    current_user.name = name
    current_user.email = email
    db.session.commit()
    return jsonify({"name": name, "email": email, "message": "Profile updated."})
