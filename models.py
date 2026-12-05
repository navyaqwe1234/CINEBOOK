import uuid
from datetime import datetime

from flask_login import UserMixin
from werkzeug.security import check_password_hash, generate_password_hash

from extensions import db

ROW_LABELS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def format_seat(row, col):
    label = ROW_LABELS[row - 1] if row <= len(ROW_LABELS) else str(row)
    return f"{label}{col}"


class User(UserMixin, db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    bookings = db.relationship("Booking", backref="user", lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class Movie(db.Model):
    __tablename__ = "movies"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    genre = db.Column(db.String(100), nullable=False)
    duration = db.Column(db.Integer, nullable=False)
    rating = db.Column(db.String(10), default="UA")
    poster_url = db.Column(db.String(500))
    release_date = db.Column(db.Date, nullable=True)

    showtimes = db.relationship("Showtime", backref="movie", lazy=True, cascade="all, delete-orphan")


class Theater(db.Model):
    __tablename__ = "theaters"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    location = db.Column(db.String(200), nullable=False)
    city = db.Column(db.String(100), nullable=False)

    screens = db.relationship("Screen", backref="theater", lazy=True, cascade="all, delete-orphan")


class Screen(db.Model):
    __tablename__ = "screens"

    id = db.Column(db.Integer, primary_key=True)
    theater_id = db.Column(db.Integer, db.ForeignKey("theaters.id"), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    total_rows = db.Column(db.Integer, default=8)
    total_cols = db.Column(db.Integer, default=10)

    showtimes = db.relationship("Showtime", backref="screen", lazy=True)


class Showtime(db.Model):
    __tablename__ = "showtimes"

    id = db.Column(db.Integer, primary_key=True)
    movie_id = db.Column(db.Integer, db.ForeignKey("movies.id"), nullable=False)
    screen_id = db.Column(db.Integer, db.ForeignKey("screens.id"), nullable=False)
    start_time = db.Column(db.DateTime, nullable=False)
    price = db.Column(db.Float, nullable=False)

    bookings = db.relationship("Booking", backref="showtime", lazy=True)


class Booking(db.Model):
    __tablename__ = "bookings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    showtime_id = db.Column(db.Integer, db.ForeignKey("showtimes.id"), nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default="pending_payment")
    payment_status = db.Column(db.String(20), default="pending")
    payment_id = db.Column(db.String(100))
    razorpay_order_id = db.Column(db.String(100))
    qr_token = db.Column(db.String(36), unique=True, default=lambda: str(uuid.uuid4()))
    booked_at = db.Column(db.DateTime, default=datetime.utcnow)
    cancelled_at = db.Column(db.DateTime)

    seats = db.relationship("BookedSeat", backref="booking", lazy=True, cascade="all, delete-orphan")

    def seat_labels(self):
        return [format_seat(s.row, s.col) for s in self.seats]

    def can_cancel(self, hours_before=2):
        if self.status != "confirmed":
            return False
        cutoff = self.showtime.start_time
        return datetime.utcnow() < cutoff and (
            cutoff - datetime.utcnow()
        ).total_seconds() > hours_before * 3600

    def is_paid(self):
        return self.payment_status == "paid" and self.status == "confirmed"


class BookedSeat(db.Model):
    __tablename__ = "booked_seats"

    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey("bookings.id"), nullable=False)
    row = db.Column(db.Integer, nullable=False)
    col = db.Column(db.Integer, nullable=False)

    __table_args__ = (db.UniqueConstraint("booking_id", "row", "col", name="uq_booking_seat"),)
