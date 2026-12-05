from flask import current_app


def is_razorpay_enabled():
    return bool(
        current_app.config.get("RAZORPAY_KEY_ID")
        and current_app.config.get("RAZORPAY_KEY_SECRET")
    )


def get_razorpay_client():
    if not is_razorpay_enabled():
        return None
    import razorpay

    return razorpay.Client(
        auth=(
            current_app.config["RAZORPAY_KEY_ID"],
            current_app.config["RAZORPAY_KEY_SECRET"],
        )
    )


def create_razorpay_order(booking):
    client = get_razorpay_client()
    if not client:
        return None

    amount_paise = int(booking.total_amount * 100)
    order = client.order.create(
        {
            "amount": amount_paise,
            "currency": "INR",
            "receipt": f"booking_{booking.id}",
            "notes": {
                "booking_id": str(booking.id),
                "user_id": str(booking.user_id),
            },
        }
    )
    return order


def verify_razorpay_payment(order_id, payment_id, signature):
    client = get_razorpay_client()
    if not client:
        return False

    try:
        client.utility.verify_payment_signature(
            {
                "razorpay_order_id": order_id,
                "razorpay_payment_id": payment_id,
                "razorpay_signature": signature,
            }
        )
        return True
    except Exception:
        return False
