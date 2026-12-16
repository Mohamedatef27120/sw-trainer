# ShopLab API contract
Base: http://127.0.0.1:8765 ; JSON; browser/Postman maintain session cookie `sid` after login. Use Content-Type: application/json on POST/PATCH. Error JSON includes `error` string. No real credentials.

| Method / path | Auth | Input | Expected |
|---|---|---|---|
| GET /api/products | No | optional q, sort=asc or desc | 200 {products:[{id,name,price,stock}]} |
| POST /api/login | No | {email,password} | 200 {message}; Set-Cookie sid; 400 invalid fields, 401 invalid credentials |
| POST /api/logout | Yes | {} | 200; session invalidated, cookie cleared |
| GET /api/session | No | none | 200 {authenticated: boolean} |
| GET /api/cart | Yes | none | 200 {items:[{id,name,price,quantity,line_total}],subtotal,discount,total,coupon} |
| POST /api/cart | Yes | {id,quantity} | 200 updated cart; 400 invalid quantities/items |
| PATCH /api/cart | Yes | {id,quantity} | 200 updated cart; 400 invalid quantities/items |
| DELETE /api/cart/{id} | Yes | none | 200 updated cart; 404 missing line |
| POST /api/coupon | Yes | {code} | 200 updated cart; 400 invalid coupon |
| POST /api/checkout | Yes | {name,address} | 201 {order_id,total}; 400 invalid input, empty cart or insufficient stock |
| GET /api/orders | Yes | none | 200 {orders:[{order_id,total}]} |

Protected endpoints without valid session: 401. Unknown path: 404. Malformed JSON: 400. Business behavior: REQUIREMENTS.md.

Postman setup: create collection ShopLab; variable base_url = http://127.0.0.1:8765; use {{base_url}}/api/products. Login with demo account, verify status, JSON and cookie; then request cart using same host/cookie jar. Start with own assertions, not copied solutions. Restart server to reset lab. SQLite file `shoplab.sqlite` is reset at server startup by design; no real data.
