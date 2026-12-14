-- ============================================================================
-- Smart E-Commerce Order & Inventory Management System
-- Safe MySQL Schema & Initial Sample Seed (Non-Destructive)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS smart_ecommerce_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_ecommerce_db;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(160) NOT NULL,
  sku VARCHAR(64) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  minimum_stock INT NOT NULL DEFAULT 10,
  image_url VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_products_sku (sku),
  KEY idx_products_category (category),
  CONSTRAINT ck_products_price_non_negative CHECK (price >= 0),
  CONSTRAINT ck_products_stock_non_negative CHECK (stock_quantity >= 0),
  CONSTRAINT ck_products_min_stock_non_negative CHECK (minimum_stock >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inventory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  transaction_type VARCHAR(20) NOT NULL,
  quantity INT NOT NULL,
  previous_stock INT NOT NULL,
  updated_stock INT NOT NULL,
  transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_inventory_product_id (product_id),
  CONSTRAINT fk_inventory_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE,
  CONSTRAINT ck_inventory_tx_type CHECK (transaction_type IN ('STOCK_IN', 'STOCK_OUT')),
  CONSTRAINT ck_inventory_quantity_positive CHECK (quantity > 0),
  CONSTRAINT ck_inventory_prev_stock_non_negative CHECK (previous_stock >= 0),
  CONSTRAINT ck_inventory_updated_stock_non_negative CHECK (updated_stock >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Safe non-destructive sample insert (ignores duplicates by SKU)
INSERT IGNORE INTO products
  (product_name, sku, category, description, price, stock_quantity, minimum_stock, image_url)
VALUES
  ('Keychron Pro Mechanical Keyboard', 'NX-KB-104', 'Peripherals', 'Wireless hot-swappable aluminum mechanical keyboard.', 169.00, 3, 20, 'assets/images/product-keyboard.svg'),
  ('Studio ANC Wireless Headphones', 'NX-AU-208', 'Audio', 'Active noise-cancelling over-ear studio reference headphones.', 249.00, 0, 15, 'assets/images/product-headphones.svg'),
  ('Thunderbolt 4 Pro Dock 140W', 'NX-CN-312', 'Connectivity', '14-port Thunderbolt 4 hub with 140W USB-C power delivery.', 219.00, 64, 18, 'assets/images/product-dock.svg'),
  ('AeroMesh Ergonomic Chair', 'NX-FN-401', 'Furniture', 'Breathable lumbar-support ergonomic studio chair.', 489.00, 9, 12, 'assets/images/product-chair.svg'),
  ('4K Pro Studio Webcam', 'NX-PR-118', 'Peripherals', 'Ultra-HD streaming webcam with dual beamforming mics.', 149.00, 0, 15, 'assets/images/product-webcam.svg'),
  ('Lumen Bar Smart Desk Lamp', 'NX-WS-509', 'Workspace', 'Auto-dimming asymmetric monitor light bar.', 89.00, 82, 25, 'assets/images/product-lamp.svg'),
  ('NVMe Extreme Portable SSD 2TB', 'NX-ST-604', 'Storage', 'Rugged 2000MB/s USB-C NVMe external solid state drive.', 199.00, 7, 20, 'assets/images/product-ssd.svg'),
  ('Anodized Dual Monitor Stand', 'NX-WS-514', 'Workspace', 'CNC aluminum dual monitor riser with cable management.', 129.00, 5, 15, 'assets/images/product-stand.svg'),
  ('GaN 140W Multi-Port Charger', 'NX-CN-325', 'Connectivity', 'Compact 3-port GaN USB-C fast wall charger.', 79.00, 112, 30, 'assets/images/product-dock.svg'),
  ('Acoustic Felt Desk Mat XL', 'NX-WS-522', 'Workspace', 'Sound-dampening wool felt workstation desk mat.', 49.00, 148, 35, 'assets/images/product-stand.svg');
