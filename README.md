# CineBook — Movie Ticket Booking App

A full-stack movie ticket booking application built with **Python (Flask)**, **HTML/CSS**, and **SQLite**.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Python 3 + Flask                    |
| Frontend | HTML, CSS, JavaScript (Jinja2 templates) |
| Database | SQLite (via Flask-SQLAlchemy)       |
| Auth     | Flask-Login (session-based)         |
| Payments | Razorpay (with demo mode fallback)  |

## Features

- **User authentication** — Register, login, logout
- **Movie browsing** — View all movies with details
- **Search & filters** — Search by title/description; filter by genre and rating
- **Showtime selection** — Pick date, time, and screen
- **Interactive seat picker** — Select seats on a visual grid
- **Payment integration** — Razorpay checkout (or demo mode without API keys)
- **Email confirmation** — Ticket details emailed after payment (console log in dev)
- **QR code tickets** — Scannable QR on confirmation page for theater entry
- **Booking cancellation** — Cancel up to 2 hours before showtime
- **My Bookings** — View, pay pending, or cancel bookings
- **Admin panel** — Manage movies, theaters, screens, and showtimes

## Project Structure

```
movie ticket booking app/
├── app.py              # Flask app entry point + seed data
├── config.py           # Configuration (Razorpay, email, etc.)
├── models.py           # Database models
├── extensions.py       # Flask extensions
├── requirements.txt    # Python dependencies
├── .env.example        # Environment variables template
├── routes/
│   ├── auth.py         # Login / register
│   ├── movies.py       # Movie listing, search, details
│   ├── bookings.py     # Seats, payment, QR, cancellation
│   └── admin.py        # Admin CRUD
├── services/
│   ├── payment.py      # Razorpay integration
│   ├── email.py        # Ticket confirmation emails
│   └── qr.py           # QR code generation
├── templates/          # HTML (Jinja2)
├── static/
│   ├── css/style.css
│   └── js/seat-picker.js
└── instance/
    └── movies.db       # SQLite database (auto-created)
```

## Setup & Run

### 1. Create a virtual environment

```bash
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure environment (optional)

Copy `.env.example` to `.env` and set values:

```bash
# Razorpay (optional — app uses demo payment if not set)
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_secret

# Email (optional — logs to console if not set)
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your_app_password
```

### 4. Run the app

```bash
python app.py
```

Open **http://127.0.0.1:5000** in your browser.

## Demo Accounts

| Role  | Username | Password  |
|-------|----------|-----------|
| User  | demo     | demo123   |
| Admin | admin    | admin123  |

## User Flow

1. Browse or search movies on the home page
2. Click **Book Now** → view showtimes
3. Login (required to book)
4. Select seats on the interactive grid
5. **Pay** via Razorpay or demo mode
6. Receive email confirmation (or console log in dev)
7. View ticket with **QR code** on confirmation page
8. Cancel from **My Bookings** if needed (2+ hours before show)

## Admin Flow

1. Login as `admin`
2. Go to **Admin** in the navbar
3. **Manage Movies** — add/delete movies
4. **Manage Theaters** — add theaters and screens
5. **Manage Showtimes** — schedule movie screenings

## New Features Guide

### 1. Payment (Razorpay)
- Without API keys: **Pay Now (Demo Mode)** simulates payment
- With keys: Razorpay checkout opens on payment page

### 2. Email Confirmation
- Sent automatically after successful payment
- Without `MAIL_USERNAME`: email content prints to terminal

### 3. Search & Filters
- Home page search bar filters by title, description, genre
- Dropdown filters for genre and age rating (U, UA, A)

### 4. Theater Management
- Admin → Manage Theaters
- Add/delete theaters and screens with custom row/column layouts

### 5. Booking Cancellation
- Available from My Bookings or ticket page
- Must be at least 2 hours before showtime (`CANCELLATION_HOURS` in config)

### 6. QR Code Tickets
- Displayed on confirmation page after payment
- Scanning opens `/bookings/verify/<token>` for theater staff validation

## License

MIT — free to use for learning and projects.
