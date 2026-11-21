from decimal import Decimal, ROUND_HALF_UP


def total(prices, *, discount_percent="0"):
    discount = Decimal(str(discount_percent))
    if not discount.is_finite() or not Decimal("0") <= discount <= Decimal("100"):
        raise ValueError("discount must be finite and between 0 and 100")
    values = [Decimal(str(p)) for p in prices]
    if any(not p.is_finite() or p < 0 for p in values):
        raise ValueError("prices must be finite and non-negative")
    amount = sum(values, Decimal("0"))
    amount = amount * (Decimal("1") - discount / Decimal("100"))
    return amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
