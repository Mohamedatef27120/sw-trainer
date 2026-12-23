# Assignment A — Booking service (design-only, unseen exercise)
All dates/times are synthetic. No real service supplied. Design and reason; execution is Not Run unless an implementation is later explicitly provided.

- B01: An authenticated customer may reserve 1–4 seats for an open slot, not exceeding availability. Quantity integer; invalid operations never change availability.
- B02: A successful reservation creates unique booking ID, reduces availability and returns status Confirmed. Cancel once returns seats and changes status to Cancelled; repeated cancellation fails without state change.
- B03: A customer may view and cancel own bookings only. Unauthenticated calls return 401, another user's booking returns 403. Unknown ID returns 404 for authenticated owner-scoped lookup when no record exists.
- B04: Closed slot cannot accept bookings. Reopening policy unspecified. Price/payment out of scope.
- API: GET /slots -> 200 list; POST /bookings {slot_id,quantity} -> 201 {booking_id,status}; 400 invalid quantity/closed/insufficient; POST /bookings/{id}/cancel -> 200 {status}, 400 repeated cancellation; GET /bookings/{id} -> 200 {booking_id,slot_id,quantity,status}. Auth rules B03. Don't guess unspecified response fields.
- Dataset: Customers (1,Nour),(2,Ali),(3,Mona); Slots (10,Open,4),(11,Closed,8),(12,Open,1); Bookings (101,1,10,2,Confirmed),(102,2,11,1,Cancelled). Column order slots(id,state,available), bookings(id,customer_id,slot_id,quantity,status). Snapshot availability already reflects reservations.

Tasks: ask PO questions; risk list; EP/BVA incl quantities/availability; decision table and transitions; 8–12 cases, expected result and RTM; API assertions and state checks; SQL: list confirmed bookings with customer names, customers with no bookings, sum confirmed quantities by slot. Clearly mark design-only. Change request for week 7: maximum seats per reservation changed from 4 to 3; identify impacted artifacts, regression and unresolved treatment of prior bookings.
