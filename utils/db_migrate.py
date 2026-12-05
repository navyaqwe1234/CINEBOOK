from sqlalchemy import inspect, text

from extensions import db


def migrate_database():
    """Add new columns to existing SQLite tables without Alembic."""
    inspector = inspect(db.engine)
    if "bookings" not in inspector.get_table_names():
        return

    existing = {col["name"] for col in inspector.get_columns("bookings")}
    additions = {
        "payment_status": "VARCHAR(20) DEFAULT 'pending'",
        "payment_id": "VARCHAR(100)",
        "razorpay_order_id": "VARCHAR(100)",
        "qr_token": "VARCHAR(36)",
        "cancelled_at": "DATETIME",
    }

    with db.engine.connect() as conn:
        for column, col_type in additions.items():
            if column not in existing:
                conn.execute(text(f"ALTER TABLE bookings ADD COLUMN {column} {col_type}"))
        conn.commit()

    # Backfill confirmed bookings from older schema
    from models import Booking

    for booking in Booking.query.filter(Booking.status == "confirmed").all():
        if not booking.payment_status or booking.payment_status == "pending":
            booking.payment_status = "paid"
        if not booking.qr_token:
            import uuid

            booking.qr_token = str(uuid.uuid4())

    for booking in Booking.query.filter(Booking.status == "pending_payment").all():
        if not booking.qr_token:
            import uuid

            booking.qr_token = str(uuid.uuid4())

    db.session.commit()
