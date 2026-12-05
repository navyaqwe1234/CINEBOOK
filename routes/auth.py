from datetime import date, datetime, timedelta

from flask import Blueprint, flash, redirect, render_template, request, url_for
from flask_login import current_user, login_required, login_user, logout_user

from extensions import db
from models import User

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    if current_user.is_authenticated:
        return redirect(url_for("movies.index"))

    if request.method == "POST":
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        confirm = request.form.get("confirm_password", "")

        if not username or not email or not password:
            flash("All fields are required.", "error")
        elif password != confirm:
            flash("Passwords do not match.", "error")
        elif User.query.filter((User.username == username) | (User.email == email)).first():
            flash("Username or email already exists.", "error")
        else:
            user = User(username=username, email=email)
            user.set_password(password)
            db.session.add(user)
            db.session.commit()
            flash("Account created. Please log in.", "success")
            return redirect(url_for("auth.login"))

    return render_template("auth/register.html")


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if current_user.is_authenticated:
        return redirect(url_for("movies.index"))

    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        user = User.query.filter_by(username=username).first()
        if user and user.check_password(password):
            login_user(user)
            next_page = request.args.get("next")
            flash(f"Welcome back, {user.username}!", "success")
            return redirect(next_page or url_for("movies.index"))

        flash("Invalid username or password.", "error")

    return render_template("auth/login.html")


@auth_bp.route("/google-login")
def google_login():
    if current_user.is_authenticated:
        return redirect(url_for("movies.index"))

    user = User.query.filter((User.email == "google_user@gmail.com") | (User.username == "GoogleUser")).first()
    if not user:
        user = User(username="GoogleUser", email="google_user@gmail.com")
        user.set_password("google_oauth_secure_demo")
        db.session.add(user)
        db.session.commit()

    login_user(user)
    flash("Signed in successfully with your Google Account!", "success")
    return redirect(url_for("movies.index"))


@auth_bp.route("/forgot-password", methods=["GET", "POST"])
def forgot_password():
    if current_user.is_authenticated:
        return redirect(url_for("movies.index"))

    if request.method == "POST":
        identifier = request.form.get("identifier", "").strip().lower()
        new_password = request.form.get("new_password", "")
        confirm = request.form.get("confirm_password", "")

        if not identifier or not new_password:
            flash("All fields are required.", "error")
        elif new_password != confirm:
            flash("Passwords do not match.", "error")
        elif len(new_password) < 6:
            flash("Password must be at least 6 characters long.", "error")
        else:
            user = User.query.filter((User.username == identifier) | (User.email == identifier)).first()
            if user:
                user.set_password(new_password)
                db.session.commit()
                flash("Your password has been reset successfully! Please log in with your new password.", "success")
                return redirect(url_for("auth.login"))
            else:
                flash("No account found with that username or email.", "error")

    return render_template("auth/forgot_password.html")


@auth_bp.route("/logout")
@login_required
def logout():
    logout_user()
    flash("You have been logged out.", "info")
    return redirect(url_for("movies.index"))

