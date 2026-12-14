"""Safe, idempotent database initializer for smart_ecommerce_db.

Creates the MySQL database if absent, initializes SQLAlchemy tables if missing,
and inserts sample products ONLY when the products table is empty.
Existing database records are never erased.
"""

import os
from pathlib import Path
import pymysql
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

from app import create_app  # noqa: E402
from extensions import db  # noqa: E402
from models.inventory import InventoryTransaction  # noqa: E402
from models.product import Product  # noqa: E402

SAMPLE_PRODUCTS = [
    {
        "product_name": "Keychron Pro Mechanical Keyboard",
        "sku": "NX-KB-104",
        "category": "Peripherals",
        "description": "Wireless hot-swappable aluminum mechanical keyboard.",
        "price": 169.00,
        "stock_quantity": 3,
        "minimum_stock": 20,
        "image_url": "assets/images/product-keyboard.svg",
    },
    {
        "product_name": "Studio ANC Wireless Headphones",
        "sku": "NX-AU-208",
        "category": "Audio",
        "description": "Active noise-cancelling over-ear studio reference headphones.",
        "price": 249.00,
        "stock_quantity": 0,
        "minimum_stock": 15,
        "image_url": "assets/images/product-headphones.svg",
    },
    {
        "product_name": "Thunderbolt 4 Pro Dock 140W",
        "sku": "NX-CN-312",
        "category": "Connectivity",
        "description": "14-port Thunderbolt 4 hub with 140W USB-C power delivery.",
        "price": 219.00,
        "stock_quantity": 64,
        "minimum_stock": 18,
        "image_url": "assets/images/product-dock.svg",
    },
    {
        "product_name": "AeroMesh Ergonomic Chair",
        "sku": "NX-FN-401",
        "category": "Furniture",
        "description": "Breathable lumbar-support ergonomic studio chair.",
        "price": 489.00,
        "stock_quantity": 9,
        "minimum_stock": 12,
        "image_url": "assets/images/product-chair.svg",
    },
    {
        "product_name": "4K Pro Studio Webcam",
        "sku": "NX-PR-118",
        "category": "Peripherals",
        "description": "Ultra-HD streaming webcam with dual beamforming mics.",
        "price": 149.00,
        "stock_quantity": 0,
        "minimum_stock": 15,
        "image_url": "assets/images/product-webcam.svg",
    },
    {
        "product_name": "Lumen Bar Smart Desk Lamp",
        "sku": "NX-WS-509",
        "category": "Workspace",
        "description": "Auto-dimming asymmetric monitor light bar.",
        "price": 89.00,
        "stock_quantity": 82,
        "minimum_stock": 25,
        "image_url": "assets/images/product-lamp.svg",
    },
    {
        "product_name": "NVMe Extreme Portable SSD 2TB",
        "sku": "NX-ST-604",
        "category": "Storage",
        "description": "Rugged 2000MB/s USB-C NVMe external solid state drive.",
        "price": 199.00,
        "stock_quantity": 7,
        "minimum_stock": 20,
        "image_url": "assets/images/product-ssd.svg",
    },
    {
        "product_name": "Anodized Dual Monitor Stand",
        "sku": "NX-WS-514",
        "category": "Workspace",
        "description": "CNC aluminum dual monitor riser with cable management.",
        "price": 129.00,
        "stock_quantity": 5,
        "minimum_stock": 15,
        "image_url": "assets/images/product-stand.svg",
    },
    {
        "product_name": "GaN 140W Multi-Port Charger",
        "sku": "NX-CN-325",
        "category": "Connectivity",
        "description": "Compact 3-port GaN USB-C fast wall charger.",
        "price": 79.00,
        "stock_quantity": 112,
        "minimum_stock": 30,
        "image_url": "assets/images/product-dock.svg",
    },
    {
        "product_name": "Acoustic Felt Desk Mat XL",
        "sku": "NX-WS-522",
        "category": "Workspace",
        "description": "Sound-dampening wool felt workstation desk mat.",
        "price": 49.00,
        "stock_quantity": 148,
        "minimum_stock": 35,
        "image_url": "assets/images/product-stand.svg",
    },
]


def ensure_mysql_database():
    """Create smart_ecommerce_db in MySQL if it does not already exist."""
    if os.getenv("DATABASE_URL"):
        return

    host = os.getenv("DB_HOST", "127.0.0.1")
    port = int(os.getenv("DB_PORT", "3306"))
    user = os.getenv("DB_USER", "root")
    password = os.getenv("DB_PASSWORD", "")
    db_name = os.getenv("DB_NAME", "smart_ecommerce_db")

    conn = pymysql.connect(host=host, port=port, user=user, password=password, autocommit=True)
    try:
        with conn.cursor() as cursor:
            safe_name = db_name.replace("`", "")
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{safe_name}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
            )
            print(f"[OK] Database `{safe_name}` verified/created on {host}:{port}.")
    finally:
        conn.close()


def init_database():
    """Initialize tables and safely seed initial products when table is empty."""
    ensure_mysql_database()
    app = create_app()
    with app.app_context():
        db.create_all()
        print("[OK] Tables `products` and `inventory` verified/created.")

        existing_count = Product.query.count()
        if existing_count > 0:
            print(f"[SKIP] Found {existing_count} existing products. Preserving existing database records.")
            return

        for item in SAMPLE_PRODUCTS:
            product = Product(**item)
            db.session.add(product)
            db.session.flush()

            if product.stock_quantity > 0:
                tx = InventoryTransaction(
                    product_id=product.id,
                    transaction_type="STOCK_IN",
                    quantity=product.stock_quantity,
                    previous_stock=0,
                    updated_stock=product.stock_quantity,
                )
                db.session.add(tx)

        db.session.commit()
        print(f"[OK] Seeded {len(SAMPLE_PRODUCTS)} initial sample products into MySQL.")


if __name__ == "__main__":
    init_database()
