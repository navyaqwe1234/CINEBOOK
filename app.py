from datetime import date, datetime, timedelta

from flask import Flask

from config import Config
from extensions import db, login_manager
from models import BookedSeat, Booking, Movie, Screen, Showtime, Theater, User


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    login_manager.init_app(app)

    from routes.admin import admin_bp
    from routes.auth import auth_bp
    from routes.bookings import bookings_bp
    from routes.movies import movies_bp

    app.register_blueprint(movies_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(bookings_bp)
    app.register_blueprint(admin_bp)

    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))

    with app.app_context():
        import os

        os.makedirs(app.instance_path, exist_ok=True)
        db.create_all()
        from utils.db_migrate import migrate_database

        migrate_database()
        seed_database()

    return app


def seed_database():
    if User.query.first():
        return

    admin = User(username="admin", email="admin@cinema.com", is_admin=True)
    admin.set_password("admin123")
    db.session.add(admin)

    demo = User(username="demo", email="demo@cinema.com")
    demo.set_password("demo123")
    db.session.add(demo)

    movies_data = [
        {
            "title": "Interstellar",
            "description": "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
            "genre": "Sci-Fi",
            "duration": 169,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400",
            "release_date": date(2014, 11, 7),
        },
        {
            "title": "The Dark Knight",
            "description": "Batman raises the stakes in his war on crime with the help of Lt. Gordon and District Attorney Harvey Dent.",
            "genre": "Action",
            "duration": 152,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1531259683007-016a7b628fc3?w=400",
            "release_date": date(2008, 7, 18),
        },
        {
            "title": "Inception",
            "description": "A thief who steals corporate secrets through dream-sharing technology is offered a chance at redemption.",
            "genre": "Thriller",
            "duration": 148,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400",
            "release_date": date(2010, 7, 16),
        },
        {
            "title": "La La Land",
            "description": "A jazz pianist falls for an aspiring actress in Los Angeles.",
            "genre": "Romance",
            "duration": 128,
            "rating": "U",
            "poster_url": "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=400",
            "release_date": date(2016, 12, 9),
        },
        {
            "title": "K.G.F: Chapter 1",
            "description": "In the 1970s, a fierce rebel named Rocky rises against brutal oppressors in the gold fields of Kolar.",
            "genre": "Action",
            "duration": 156,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400",
            "release_date": date(2018, 12, 21),
        },
        {
            "title": "K.G.F: Chapter 2",
            "description": "The blood-soaked land of Kolar Gold Fields has a new overlord now - Rocky, who defends his empire against fierce rivals.",
            "genre": "Action",
            "duration": 168,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400",
            "release_date": date(2022, 4, 14),
        },
        {
            "title": "Kantara",
            "description": "A passionate rebel defends his village and sacred forest against ruthless land encroachers by invoking divine ancestral spirits.",
            "genre": "Action",
            "duration": 148,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400",
            "release_date": date(2022, 9, 30),
        },
        {
            "title": "Kantara: Chapter 1",
            "description": "An epic prequel revealing the legendary origins of the Kadamba Dynasty and the mystical Daiva belief system.",
            "genre": "Action",
            "duration": 160,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=400",
            "release_date": date(2026, 10, 2),
        },
        {
            "title": "RRR",
            "description": "A fictional story about two Indian revolutionaries, Alluri Sitarama Raju and Komaram Bheem, fighting against British colonial rule.",
            "genre": "Action",
            "duration": 187,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1531259683007-016a7b628fc3?w=400",
            "release_date": date(2022, 3, 25),
        },
        {
            "title": "Baahubali: The Beginning",
            "description": "An adventurous youth learns of his royal heritage and sets out to liberate his kingdom Mahishmati from a tyrannical ruler.",
            "genre": "Action",
            "duration": 159,
            "rating": "UA",
            "poster_url": "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400",
            "release_date": date(2015, 7, 10),
        },
        {
            "title": "Dangal",
            "description": "Former wrestler Mahavir Singh Phogat trains his daughters Geeta and Babita to become world-class wrestling champions for India.",
            "genre": "Drama",
            "duration": 161,
            "rating": "U",
            "poster_url": "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400",
            "release_date": date(2016, 12, 23),
        },
    ]

    movies = []
    for data in movies_data:
        movie = Movie(**data)
        db.session.add(movie)
        movies.append(movie)

    db.session.flush()

    theater = Theater(name="PVR Phoenix", location="Lower Parel", city="Mumbai")
    db.session.add(theater)
    db.session.flush()

    screen1 = Screen(theater_id=theater.id, name="Screen 1 - IMAX", total_rows=8, total_cols=10)
    screen2 = Screen(theater_id=theater.id, name="Screen 2 - Dolby", total_rows=6, total_cols=8)
    db.session.add_all([screen1, screen2])
    db.session.flush()

    base = datetime.now().replace(minute=0, second=0, microsecond=0) + timedelta(hours=2)
    times = [base, base + timedelta(hours=3), base + timedelta(hours=6), base + timedelta(days=1, hours=1)]

    for i, movie in enumerate(movies):
        screen = screen1 if i % 2 == 0 else screen2
        for j, start in enumerate(times[:2]):
            showtime = Showtime(
                movie_id=movie.id,
                screen_id=screen.id,
                start_time=start + timedelta(hours=j),
                price=250.0 if screen.id == screen1.id else 180.0,
            )
            db.session.add(showtime)

    db.session.commit()


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True)
