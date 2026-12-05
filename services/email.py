import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from flask import current_app, url_for

logger = logging.getLogger(__name__)


def _build_ticket_email(booking, verify_url):
    seats = ", ".join(booking.seat_labels())
    showtime = booking.showtime
    return f"""
<html>
<body style="font-family: Arial, sans-serif; color: #222;">
  <h2 style="color: #e50914;">CineBook — Ticket Confirmation</h2>
  <p>Hi {booking.user.username},</p>
  <p>Your booking is confirmed! Here are your ticket details:</p>
  <table style="border-collapse: collapse; margin: 16px 0;">
    <tr><td style="padding: 6px 12px; font-weight: bold;">Booking ID</td><td style="padding: 6px 12px;">#{booking.id}</td></tr>
    <tr><td style="padding: 6px 12px; font-weight: bold;">Movie</td><td style="padding: 6px 12px;">{showtime.movie.title}</td></tr>
    <tr><td style="padding: 6px 12px; font-weight: bold;">Showtime</td><td style="padding: 6px 12px;">{showtime.start_time.strftime('%a, %d %b %Y at %I:%M %p')}</td></tr>
    <tr><td style="padding: 6px 12px; font-weight: bold;">Theater</td><td style="padding: 6px 12px;">{showtime.screen.theater.name} — {showtime.screen.name}</td></tr>
    <tr><td style="padding: 6px 12px; font-weight: bold;">Seats</td><td style="padding: 6px 12px;">{seats}</td></tr>
    <tr><td style="padding: 6px 12px; font-weight: bold;">Amount Paid</td><td style="padding: 6px 12px;">₹{booking.total_amount:.0f}</td></tr>
  </table>
  <p>Show this QR code at the theater entrance:</p>
  <p><a href="{verify_url}">{verify_url}</a></p>
  <p style="color: #666; font-size: 13px;">Enjoy your movie!</p>
</body>
</html>
"""


def send_booking_confirmation(booking):
    verify_url = url_for("bookings.verify_ticket", token=booking.qr_token, _external=True)
    subject = f"CineBook Ticket — {booking.showtime.movie.title} (#{booking.id})"
    html_body = _build_ticket_email(booking, verify_url)
    recipient = booking.user.email

    mail_user = current_app.config.get("MAIL_USERNAME", "")
    if not mail_user:
        logger.info(
            "EMAIL (dev mode) To: %s | Subject: %s | Verify: %s",
            recipient,
            subject,
            verify_url,
        )
        print(f"\n--- EMAIL (dev mode) ---\nTo: {recipient}\nSubject: {subject}\nVerify: {verify_url}\n---\n")
        return True

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = current_app.config["MAIL_DEFAULT_SENDER"]
    msg["To"] = recipient
    msg.attach(MIMEText(html_body, "html"))

    try:
        with smtplib.SMTP(
            current_app.config["MAIL_SERVER"], current_app.config["MAIL_PORT"]
        ) as server:
            if current_app.config.get("MAIL_USE_TLS"):
                server.starttls()
            server.login(mail_user, current_app.config["MAIL_PASSWORD"])
            server.sendmail(msg["From"], [recipient], msg.as_string())
        return True
    except Exception as exc:
        logger.error("Failed to send email: %s", exc)
        return False
