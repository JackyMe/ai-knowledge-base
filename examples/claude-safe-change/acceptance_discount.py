import unittest
from decimal import Decimal
from totals import total

class DiscountAcceptance(unittest.TestCase):
    def test_zero(self): self.assertEqual(total(["12.30"], discount_percent="0"), Decimal("12.30"))
    def test_full(self): self.assertEqual(total(["12.30"], discount_percent="100"), Decimal("0.00"))
    def test_round_once(self): self.assertEqual(total(["0.05", "0.05"], discount_percent="10"), Decimal("0.09"))
    def test_invalid_discount(self):
        for value in ["-1", "101", "NaN", "Infinity"]:
            with self.subTest(value=value), self.assertRaises(ValueError): total(["1"], discount_percent=value)
