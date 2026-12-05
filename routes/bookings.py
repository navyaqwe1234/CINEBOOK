from datetime import datetime, timedelta

from flask import (
    Blueprint,
    abort,
    current_app,
    flash,
    jsonify,
    redirect,
    render_template,
    request,
    url_for,
)
from flask_login import current_user, login_required

from extensions import db
from models import BookedSeat, Booking, Showtime
from services.email import send_booking_confirmation
from services.payment import (
    create_razorpay_order,
    is_razorpay_enabled,
    verify_razorpay_payment,
)
from services.qr import generate_qr_base64

bookings_bp = Blueprint("bookings", __name__)

ACTIVE_STATUSES = ("confirmed", "pending_payment")


def get_booked_seats(showtime_id):
    rows = (
        db.session.query(BookedSeat.row, BookedSeat.col)
        .join(Booking)
        .filter(
            Booking.showtime_id == showtime_id,
            Booking.status.in_(ACTIVE_STATUSES),
        )
        .all()
    )
    return [{"row": r, "col": c} for r, c in rows]


def confirm_booking(booking):
    booking.status = "confirmed"
    booking.payment_status = "paid"
    db.session.commit()
    send_booking_confirmation(booking)


@bookings_bp.route("/showtimes/<int:showtime_id>/seats")
@login_required
def seat_selection(showtime_id):
    showtime = Showtime.query.get_or_404(showtime_id)
    booked = get_booked_seats(showtime_id)
    return render_template(
        "bookings/seat_selection.html",
        showtime=showtime,
        booked_seats=booked,
    )


@bookings_bp.route("/showtimes/<int:showtime_id>/book", methods=["POST"])
@login_required
def book(showtime_id):
    showtime = Showtime.query.get_or_404(showtime_id)
    seats_raw = request.form.get("seats", "")

    if not seats_raw:
        flash("Please select at least one seat.", "error")
        return redirect(url_for("bookings.seat_selection", showtime_id=showtime_id))

    selected = []
    for part in seats_raw.split(","):
        part = part.strip()
        if not part:
            continue
        try:
            row, col = part.split("-")
            selected.append((int(row), int(col)))
        except ValueError:
            flash("Invalid seat selection.", "error")
            return redirect(url_for("bookings.seat_selection", showtime_id=showtime_id))

    if not selected:
        flash("Please select at least one seat.", "error")
        return redirect(url_for("bookings.seat_selection", showtime_id=showtime_id))

    screen = showtime.screen
    for row, col in selected:
        if row < 1 or row > screen.total_rows or col < 1 or col > screen.total_cols:
            flash("Invalid seat coordinates.", "error")
            return redirect(url_for("bookings.seat_selection", showtime_id=showtime_id))

    booked_set = {(s["row"], s["col"]) for s in get_booked_seats(showtime_id)}
    for seat in selected:
        if seat in booked_set:
            flash("One or more seats are already booked. Please try again.", "error")
            return redirect(url_for("bookings.seat_selection", showtime_id=showtime_id))

    total = len(selected) * showtime.price
    booking = Booking(
        user_id=current_user.id,
        showtime_id=showtime_id,
        total_amount=total,
        status="pending_payment",
        payment_status="pending",
    )
    db.session.add(booking)
    db.session.flush()

    for row, col in selected:
        db.session.add(BookedSeat(booking_id=booking.id, row=row, col=col))

    db.session.commit()
    return redirect(url_for("bookings.payment", booking_id=booking.id))


@bookings_bp.route("/bookings/<int:booking_id>/payment")
@login_required
def payment(booking_id):
    booking = Booking.query.get_or_404(booking_id)
    if booking.user_id != current_user.id:
        abort(403)
    if booking.status != "pending_payment":
        return redirect(url_for("bookings.confirmation", booking_id=booking.id))

    razorpay_order = None
    if is_razorpay_enabled():
        if not booking.razorpay_order_id:
            order = create_razorpay_order(booking)
            if order:
                booking.razorpay_order_id = order["id"]
                db.session.commit()
                razorpay_order = order
        else:
            razorpay_order = {"id": booking.razorpay_order_id, "amount": int(booking.total_amount * 100)}

    return render_template(
        "bookings/payment.html",
        booking=booking,
        razorpay_enabled=is_razorpay_enabled(),
        razorpay_key=current_app.config.get("RAZORPAY_KEY_ID", ""),
        razorpay_order=razorpay_order,
    )


@bookings_bp.route("/bookings/<int:booking_id>/pay/demo", methods=["POST"])
@login_required
def pay_demo(booking_id):
    booking = Booking.query.get_or_404(booking_id)
    if booking.user_id != current_user.id:
        abort(403)
    if booking.status != "pending_payment":
        return redirect(url_for("bookings.confirmation", booking_id=booking.id))

    booking.payment_id = f"demo_pay_{booking.id}_{int(datetime.utcnow().timestamp())}"
    confirm_booking(booking)
    flash("Payment successful! Ticket sent to your email.", "success")
    return redirect(url_for("bookings.confirmation", booking_id=booking.id))


@bookings_bp.route("/bookings/<int:booking_id>/pay/verify", methods=["POST"])
@login_required
def pay_verify(booking_id):
    booking = Booking.query.get_or_404(booking_id)
    if booking.user_id != current_user.id:
        abort(403)
    if booking.status != "pending_payment":
        return redirect(url_for("bookings.confirmation", booking_id=booking.id))

    order_id = request.form.get("razorpay_order_id", "")
    payment_id = request.form.get("razorpay_payment_id", "")
    signature = request.form.get("razorpay_signature", "")

    if not verify_razorpay_payment(order_id, payment_id, signature):
        flash("Payment verification failed. Please try again.", "error")
        return redirect(url_for("bookings.payment", booking_id=booking.id))

    booking.payment_id = payment_id
    booking.razorpay_order_id = order_id
    confirm_booking(booking)
    flash("Payment successful! Ticket sent to your email.", "success")
    return redirect(url_for("bookings.confirmation", booking_id=booking.id))


@bookings_bp.route("/bookings/<int:booking_id>")
@login_required
def confirmation(booking_id):
    booking = Booking.query.get_or_404(booking_id)
    if booking.user_id != current_user.id and not current_user.is_admin:
        abort(403)
    if booking.status == "pending_payment":
        return redirect(url_for("bookings.payment", booking_id=booking.id))

    qr_data = None
    if booking.status == "confirmed" and booking.qr_token:
        verify_url = url_for("bookings.verify_ticket", token=booking.qr_token, _external=True)
        qr_data = generate_qr_base64(verify_url)

    return render_template(
        "bookings/confirmation.html",
        booking=booking,
        qr_data=qr_data,
        cancellation_hours=current_app.config.get("CANCELLATION_HOURS", 2),
    )


@bookings_bp.route("/bookings/verify/<token>")
def verify_ticket(token):
    booking = Booking.query.filter_by(qr_token=token).first_or_404()
    valid = booking.status == "confirmed" and booking.payment_status == "paid"
    return render_template("bookings/verify.html", booking=booking, valid=valid)


@bookings_bp.route("/bookings/<int:booking_id>/cancel", methods=["POST"])
@login_required
def cancel(booking_id):
    booking = Booking.query.get_or_404(booking_id)
    if booking.user_id != current_user.id:
        abort(403)

    hours = current_app.config.get("CANCELLATION_HOURS", 2)
    if not booking.can_cancel(hours):
        flash(f"Cannot cancel this booking (must be at least {hours} hours before showtime).", "error")
        return redirect(url_for("bookings.my_bookings"))

    booking.status = "cancelled"
    booking.payment_status = "refunded"
    booking.cancelled_at = datetime.utcnow()
    db.session.commit()
    flash("Booking cancelled. Refund will be processed within 5–7 business days.", "info")
    return redirect(url_for("bookings.my_bookings"))


@bookings_bp.route("/my-bookings")
@login_required
def my_bookings():
    bookings = (
        Booking.query.filter_by(user_id=current_user.id)
        .order_by(Booking.booked_at.desc())
        .all()
    )
    return render_template(
        "bookings/my_bookings.html",
        bookings=bookings,
        cancellation_hours=current_app.config.get("CANCELLATION_HOURS", 2),
    )


@bookings_bp.route("/api/showtimes/<int:showtime_id>/seats")
def api_booked_seats(showtime_id):
    Showtime.query.get_or_404(showtime_id)
    return jsonify(get_booked_seats(showtime_id))
