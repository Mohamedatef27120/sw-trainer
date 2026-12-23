-- Independent training data. SQLite syntax. Run in a disposable database only.
PRAGMA foreign_keys=ON;
CREATE TABLE customers(id INTEGER PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE);
CREATE TABLE products(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price NUMERIC NOT NULL,stock INTEGER NOT NULL,active INTEGER NOT NULL);
CREATE TABLE orders(id INTEGER PRIMARY KEY,customer_id INTEGER REFERENCES customers(id),status TEXT NOT NULL);
CREATE TABLE order_items(order_id INTEGER REFERENCES orders(id),product_id INTEGER REFERENCES products(id),quantity INTEGER NOT NULL,unit_price NUMERIC NOT NULL,PRIMARY KEY(order_id,product_id));
INSERT INTO customers VALUES(1,'Nour','nour@example.test'),(2,'Ali','ali@example.test'),(3,'Mona','mona@example.test');
INSERT INTO products VALUES(1,'Notebook',45,12,1),(2,'Headphones',250,4,1),(3,'Pen',15,20,1),(4,'Cable',90,0,1),(5,'Archived bag',100,5,0);
INSERT INTO orders VALUES(101,1,'Paid'),(102,2,'Cancelled'),(103,1,'Pending');
INSERT INTO order_items VALUES(101,1,2,45),(101,3,1,15),(102,2,1,250),(103,3,3,15);
