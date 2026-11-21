from decimal import Decimal, ROUND_HALF_UP


def total(prices):
    values = [Decimal(str(p)) for p in prices]
    if any(not p.is_finite() or p < 0 for p in values):
        raise ValueError("prices must be finite and non-negative")
    amount = sum(values, Decimal("0"))
    return amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
