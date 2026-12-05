from flask import Blueprint, redirect, render_template, request, url_for
from flask_login import current_user

from extensions import db
from models import Movie

movies_bp = Blueprint("movies", __name__)


@movies_bp.route("/")
def index():
    if not current_user.is_authenticated:
        return redirect(url_for("auth.login"))

    query = Movie.query
    search = request.args.get("q", "").strip()
    genre = request.args.get("genre", "").strip()
    rating = request.args.get("rating", "").strip()

    if search:
        like = f"%{search}%"
        query = query.filter(
            (Movie.title.ilike(like))
            | (Movie.description.ilike(like))
            | (Movie.genre.ilike(like))
        )
    if genre:
        query = query.filter(Movie.genre.ilike(genre))
    if rating:
        query = query.filter(Movie.rating == rating)

    movies = query.order_by(Movie.title).all()
    all_genres = [g[0] for g in db.session.query(Movie.genre).distinct().order_by(Movie.genre).all()]
    all_ratings = [r[0] for r in db.session.query(Movie.rating).distinct().order_by(Movie.rating).all()]

    return render_template(
        "movies/index.html",
        movies=movies,
        search=search,
        selected_genre=genre,
        selected_rating=rating,
        all_genres=all_genres,
        all_ratings=all_ratings,
    )


@movies_bp.route("/movies/<int:movie_id>")
def detail(movie_id):
    from models import Showtime

    movie = Movie.query.get_or_404(movie_id)
    showtimes = (
        Showtime.query.filter_by(movie_id=movie_id)
        .order_by(Showtime.start_time)
        .all()
    )
    return render_template("movies/detail.html", movie=movie, showtimes=showtimes)
