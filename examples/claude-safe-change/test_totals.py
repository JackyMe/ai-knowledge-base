import unittest
from decimal import Decimal
from totals import total

class Baseline(unittest.TestCase):
    def test_empty(self): self.assertEqual(total([]), Decimal("0.00"))
    def test_sum(self): self.assertEqual(total(["12.30", "7.70"]), Decimal("20.00"))
    def test_invalid_price(self):
        for value in ["-1", "NaN", "Infinity"]:
            with self.subTest(value=value), self.assertRaises(ValueError): total([value])
