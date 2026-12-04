CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  price INT NOT NULL
);

INSERT INTO products (name, price) VALUES
  ('Kopi Gula Aren', 22000),
  ('Cold Brew Berry', 25000);