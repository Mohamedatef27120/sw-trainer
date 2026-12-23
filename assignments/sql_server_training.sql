-- SQL Server/T-SQL training schema. Run only in a dedicated disposable database you created for this exercise.
-- Does not create/drop a database or overwrite existing tables. If names exist, use a new empty training database.
CREATE TABLE dbo.QA_Customers (id INT PRIMARY KEY, name NVARCHAR(100) NOT NULL, email NVARCHAR(150) NOT NULL UNIQUE);
CREATE TABLE dbo.QA_Products (id INT PRIMARY KEY, name NVARCHAR(100) NOT NULL, price DECIMAL(10,2) NOT NULL CHECK(price >= 0), stock INT NOT NULL CHECK(stock >= 0), active BIT NOT NULL);
CREATE TABLE dbo.QA_Orders (id INT PRIMARY KEY, customer_id INT NOT NULL REFERENCES dbo.QA_Customers(id), status NVARCHAR(20) NOT NULL);
CREATE TABLE dbo.QA_OrderItems (order_id INT NOT NULL REFERENCES dbo.QA_Orders(id), product_id INT NOT NULL REFERENCES dbo.QA_Products(id), quantity INT NOT NULL CHECK(quantity > 0), unit_price DECIMAL(10,2) NOT NULL, PRIMARY KEY(order_id,product_id));
INSERT INTO dbo.QA_Customers VALUES (1,N'Nour',N'nour@example.test'),(2,N'Ali',N'ali@example.test'),(3,N'Mona',N'mona@example.test');
INSERT INTO dbo.QA_Products VALUES (1,N'Notebook',45,12,1),(2,N'Headphones',250,4,1),(3,N'Pen',15,20,1),(4,N'Cable',90,0,1),(5,N'Archived bag',100,5,0);
INSERT INTO dbo.QA_Orders VALUES (101,1,N'Paid'),(102,2,N'Cancelled'),(103,1,N'Pending');
INSERT INTO dbo.QA_OrderItems VALUES (101,1,2,45),(101,3,1,15),(102,2,1,250),(103,3,3,15);
-- Exercises are in curriculum/WEEK_05.md; no answer key here. Use explicit BEGIN TRAN / ROLLBACK for modification practice.
