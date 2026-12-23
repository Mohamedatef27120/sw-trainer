# ShopLab QA — Requirements v1.0 (training contract)
Fictional shop, amounts in EGP. Test locally only. Implementation intentionally may disagree with this contract. The contract is the oracle; do not use source code or guess the seeded bugs.

## Authentication
- REQ-A01: Login with the demo email `tester@example.test` and password `Test1234!` succeeds, displays Products, and creates a session. Email comparison is case-insensitive; password comparison is case-sensitive.
- REQ-A02: Both fields required. Empty fields or malformed email must not create a session; show a useful error. Invalid credentials return a generic error; no disclosure of whether the account exists.
- REQ-A03: Leading/trailing whitespace in email is trimmed; password is not trimmed.
- REQ-A04: Logout destroys the current session; cart/checkout API requires a valid session. Logged-out users cannot access cart/checkout operations.
- REQ-A05: A browser refresh while logged in preserves the session and cart; closing tab or session lifetime beyond refresh is unspecified.

## Products and cart
- REQ-P01: Product list shows only active items, with name, price, stock. Product search is a case-insensitive substring match on product name.
- REQ-P02: Sort price low-to-high or high-to-low numerically. Equal price ordering unspecified.
- REQ-C01: Authenticated users can add active, in-stock products. Quantity must be an integer 1–5 inclusive and cannot exceed available stock. Invalid attempts do not change cart.
- REQ-C02: Adding the same product again increases its quantity, subject to same total line limits. Removing a product removes that line entirely.
- REQ-C03: Line total = unit price × quantity. Cart subtotal is the sum of line totals. No tax or shipping in this lab.
- REQ-C04: Coupon SAVE10 (exact uppercase) gives 10% off subtotal, rounded to two decimals. Invalid coupon must return error and not change previous coupon. Empty coupon removes discount.
- REQ-C05: Cart and coupon persist on refresh within same authenticated session.

## Checkout
- REQ-O01: Non-empty cart, non-empty customer name and address (after trimming) required. A failed checkout does not change cart, stock or order history.
- REQ-O02: Successful checkout creates exactly one order, decreases product stocks by ordered quantities, empties cart, clears coupon, and returns unique order ID and final total.
- REQ-O03: Out-of-stock or insufficient-stock checkout fails without partial changes. An immediate second checkout with empty cart must fail and must not create another order.

Scope exclusions: real payments, password reset, registration, distributed concurrency, tax/shipping, persistent customer accounts. UI style, browser compatibility beyond local browser, and unspecified validation rules may be reported as questions, not automatic defects.
