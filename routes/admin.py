from datetime import datetime

from flask import Blueprint, flash, redirect, render_template, request, url_for
from flask_login import current_user, login_required

from extensions import db
from models import Movie, Screen, Showtime, Theater

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")


def admin_required():
    if not current_user.is_authenticated or not current_user.is_admin:
        flash("Admin access required.", "error")
        return False
    return True


@admin_bp.route("/")
@login_required
def dashboard():
    if not admin_required():
        return redirect(url_for("movies.index"))

    stats = {
        "movies": Movie.query.count(),
        "theaters": Theater.query.count(),
        "showtimes": Showtime.query.count(),
        "screens": Screen.query.count(),
    }
    return render_template("admin/dashboard.html", stats=stats)


@admin_bp.route("/movies", methods=["GET", "POST"])
@login_required
def manage_movies():
    if not admin_required():
        return redirect(url_for("movies.index"))

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        description = request.form.get("description", "").strip()
        genre = request.form.get("genre", "").strip()
        duration = request.form.get("duration", type=int)
        rating = request.form.get("rating", "UA").strip()
        poster_url = request.form.get("poster_url", "").strip()

        if not all([title, description, genre, duration]):
            flash("Title, description, genre, and duration are required.", "error")
        else:
            movie = Movie(
                title=title,
                description=description,
                genre=genre,
                duration=duration,
                rating=rating,
                poster_url=poster_url or None,
            )
            db.session.add(movie)
            db.session.commit()
            flash(f'Movie "{title}" added.', "success")
            return redirect(url_for("admin.manage_movies"))

    movies = Movie.query.order_by(Movie.title).all()
    return render_template("admin/movies.html", movies=movies)


@admin_bp.route("/movies/<int:movie_id>/delete", methods=["POST"])
@login_required
def delete_movie(movie_id):
    if not admin_required():
        return redirect(url_for("movies.index"))

    movie = Movie.query.get_or_404(movie_id)
    db.session.delete(movie)
    db.session.commit()
    flash(f'Movie "{movie.title}" deleted.', "info")
    return redirect(url_for("admin.manage_movies"))


@admin_bp.route("/theaters", methods=["GET", "POST"])
@login_required
def manage_theaters():
    if not admin_required():
        return redirect(url_for("movies.index"))

    if request.method == "POST":
        action = request.form.get("action", "add_theater")

        if action == "add_theater":
            name = request.form.get("name", "").strip()
            location = request.form.get("location", "").strip()
            city = request.form.get("city", "").strip()
            if not all([name, location, city]):
                flash("Theater name, location, and city are required.", "error")
            else:
                db.session.add(Theater(name=name, location=location, city=city))
                db.session.commit()
                flash(f'Theater "{name}" added.', "success")

        elif action == "add_screen":
            theater_id = request.form.get("theater_id", type=int)
            screen_name = request.form.get("screen_name", "").strip()
            total_rows = request.form.get("total_rows", type=int, default=8)
            total_cols = request.form.get("total_cols", type=int, default=10)
            theater = Theater.query.get(theater_id)
            if not theater or not screen_name:
                flash("Valid theater and screen name are required.", "error")
            else:
                db.session.add(
                    Screen(
                        theater_id=theater.id,
                        name=screen_name,
                        total_rows=total_rows or 8,
                        total_cols=total_cols or 10,
                    )
                )
                db.session.commit()
                flash(f'Screen "{screen_name}" added to {theater.name}.', "success")

        return redirect(url_for("admin.manage_theaters"))

    theaters = Theater.query.order_by(Theater.city, Theater.name).all()
    return render_template("admin/theaters.html", theaters=theaters)


@admin_bp.route("/theaters/<int:theater_id>/delete", methods=["POST"])
@login_required
def delete_theater(theater_id):
    if not admin_required():
        return redirect(url_for("movies.index"))

    theater = Theater.query.get_or_404(theater_id)
    db.session.delete(theater)
    db.session.commit()
    flash(f'Theater "{theater.name}" deleted.', "info")
    return redirect(url_for("admin.manage_theaters"))


@admin_bp.route("/screens/<int:screen_id>/delete", methods=["POST"])
@login_required
def delete_screen(screen_id):
    if not admin_required():
        return redirect(url_for("movies.index"))

    screen = Screen.query.get_or_404(screen_id)
    theater_id = screen.theater_id
    db.session.delete(screen)
    db.session.commit()
    flash(f'Screen "{screen.name}" deleted.', "info")
    return redirect(url_for("admin.manage_theaters"))


@admin_bp.route("/showtimes", methods=["GET", "POST"])
@login_required
def manage_showtimes():
    if not admin_required():
        return redirect(url_for("movies.index"))

    if request.method == "POST":
        movie_id = request.form.get("movie_id", type=int)
        screen_id = request.form.get("screen_id", type=int)
        start_time_str = request.form.get("start_time", "").strip()
        price = request.form.get("price", type=float)

        if not all([movie_id, screen_id, start_time_str, price]):
            flash("All showtime fields are required.", "error")
        else:
            try:
                start_time = datetime.fromisoformat(start_time_str)
            except ValueError:
                flash("Invalid date/time format.", "error")
            else:
                showtime = Showtime(
                    movie_id=movie_id,
                    screen_id=screen_id,
                    start_time=start_time,
                    price=price,
                )
                db.session.add(showtime)
                db.session.commit()
                flash("Showtime added.", "success")
                return redirect(url_for("admin.manage_showtimes"))

    showtimes = Showtime.query.order_by(Showtime.start_time.desc()).all()
    movies = Movie.query.order_by(Movie.title).all()
    screens = Screen.query.all()
    return render_template(
        "admin/showtimes.html",
        showtimes=showtimes,
        movies=movies,
        screens=screens,
    )


@admin_bp.route("/showtimes/<int:showtime_id>/delete", methods=["POST"])
@login_required
def delete_showtime(showtime_id):
    if not admin_required():
        return redirect(url_for("movies.index"))

    showtime = Showtime.query.get_or_404(showtime_id)
    db.session.delete(showtime)
    db.session.commit()
    flash("Showtime deleted.", "info")
    return redirect(url_for("admin.manage_showtimes"))
