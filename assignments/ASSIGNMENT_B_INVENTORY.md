# Assignment B — Inventory transfer (design-only independent challenge)
Synthetic system, no supplied implementation. Use for capstone design and advanced QA exercises. Do not mark as executed. ShopLab is the executable capstone alternative.
- I01: Operator may transfer an integer quantity 1–20 between different warehouses for the same SKU, no more than source stock. Viewer can read but not transfer.
- I02: Successful transfer creates unique transfer ID, decreases source and increases destination exactly once, preserving total stock for that SKU. Failure changes neither stock nor history.
- I03: A repeated request with the same idempotency key and identical body returns original transfer result, no additional change; same key with changed body returns 409 and no change.
- I04: Unknown warehouse/SKU returns 404; invalid quantity/same warehouse/insufficient stock returns 400; no credentials 401, viewer transfer 403. Successful POST /transfers returns 201 initially, repeat identical 200. GET /stock?sku=... returns 200 balances for authorized operator/viewer.
- I05: UI must show meaningful validation and display final stock balances. Audit history includes actor, SKU, source, destination and quantity; timestamp precision and sorting unspecified.
- Dataset: W1 SKU-A 30, W2 SKU-A 5, W3 SKU-A 0; W1 SKU-B 1, W2 SKU-B 8. Actors operator and viewer (dummy roles only).

Deliverables: risk plan, traceability, state/decision tests, request/response expectations, SQL reconciliation checks and synthetic data, idempotency variants, nonfunctional checklist. AI extension: propose missing tests, verify each against contract, record unsupported assumptions. Security extension: design role-negative tests only. Capstone: pair this design with actual ShopLab execution or another explicitly authorized runnable target. No fabricated results.
