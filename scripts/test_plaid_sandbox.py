"""Offline unit tests: no provider credentials or requests."""
import unittest
from plaid_sandbox import cents, spending_report

def txn(amount, *, pending=False, currency="USD", primary="FOOD_AND_DRINK", detailed="", merchant="Demo", day="2026-12-01"):
    return {"amount": amount, "pending": pending, "iso_currency_code": currency,
            "personal_finance_category": {"primary": primary, "detailed": detailed},
            "merchant_name": merchant, "date": day}

class SandboxAnalysisTests(unittest.TestCase):
    def test_decimal_rounding(self):
        self.assertEqual(cents("1.005"), 101)

    def test_excludes_non_expense_and_other_currencies(self):
        rows = [txn("10.01"), txn("2.50"), txn(100, primary="TRANSFER_OUT"),
                txn(500, detailed="LOAN_PAYMENTS_CREDIT_CARD_PAYMENT"),
                txn(30, pending=True), txn(-20), txn(45, currency="BRL")]
        report = spending_report(rows)
        self.assertEqual(report["paidExpenseUsdCents"], 1251)
        self.assertEqual(report["paidExpenseCount"], 2)
        self.assertEqual(report["patterns"]["frequentMerchants"][0]["count"], 2)

    def test_empty_results(self):
        report = spending_report([])
        self.assertEqual(report["paidExpenseUsdCents"], 0)
        self.assertEqual(report["patterns"]["highestCategories"], [])

    def test_grouped_patterns(self):
        report = spending_report([txn(15, merchant="A"), txn(20, merchant="B", day="2026-12-02"),
                                  txn(10, merchant="A", day="2026-12-02")])
        self.assertEqual(report["patterns"]["frequentMerchants"][0]["label"], "A")
        self.assertEqual(report["patterns"]["highestSpendingDays"][0]["amountUsdCents"], 3000)

if __name__ == "__main__":
    unittest.main()
