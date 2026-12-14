"""SQLAlchemy model for the PRODUCTS table."""

from sqlalchemy import CheckConstraint, func
from extensions import db


class Product(db.Model):
    """Represents a catalog product tracked across inventory transactions."""

    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint("price >= 0", name="ck_products_price_non_negative"),
        CheckConstraint("stock_quantity >= 0", name="ck_products_stock_non_negative"),
        CheckConstraint("minimum_stock >= 0", name="ck_products_min_stock_non_negative"),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    product_name = db.Column(db.String(160), nullable=False)
    sku = db.Column(db.String(64), unique=True, nullable=False, index=True)
    category = db.Column(db.String(80), nullable=False, index=True)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    stock_quantity = db.Column(db.Integer, nullable=False, default=0)
    minimum_stock = db.Column(db.Integer, nullable=False, default=10)
    image_url = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, server_default=func.now())
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    transactions = db.relationship(
        "InventoryTransaction",
        back_populates="product",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="desc(InventoryTransaction.transaction_date)",
    )

    @property
    def is_low_stock(self) -> bool:
        return self.stock_quantity <= self.minimum_stock

    @property
    def stock_status(self) -> str:
        if self.stock_quantity <= 0:
            return "OUT_OF_STOCK"
        if self.stock_quantity <= self.minimum_stock:
            return "LOW_STOCK"
        return "IN_STOCK"

    def to_dict(self) -> dict:
        """Serialize product into JSON-safe dictionary."""
        return {
            "id": self.id,
            "product_name": self.product_name,
            "sku": self.sku,
            "category": self.category,
            "description": self.description or "",
            "price": float(self.price),
            "stock_quantity": self.stock_quantity,
            "minimum_stock": self.minimum_stock,
            "image_url": self.image_url or "assets/images/product-stand.svg",
            "is_low_stock": self.is_low_stock,
            "stock_status": self.stock_status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
