"""SQLAlchemy model for the INVENTORY table."""

from sqlalchemy import CheckConstraint, ForeignKey, func
from extensions import db


class InventoryTransaction(db.Model):
    """Audit log entry for every stock-in and stock-out movement."""

    __tablename__ = "inventory"
    __table_args__ = (
        CheckConstraint(
            "transaction_type IN ('STOCK_IN', 'STOCK_OUT')",
            name="ck_inventory_tx_type",
        ),
        CheckConstraint("quantity > 0", name="ck_inventory_quantity_positive"),
        CheckConstraint("previous_stock >= 0", name="ck_inventory_prev_stock_non_negative"),
        CheckConstraint("updated_stock >= 0", name="ck_inventory_updated_stock_non_negative"),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    product_id = db.Column(
        db.Integer,
        ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    transaction_type = db.Column(db.String(20), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    previous_stock = db.Column(db.Integer, nullable=False)
    updated_stock = db.Column(db.Integer, nullable=False)
    transaction_date = db.Column(db.DateTime, nullable=False, server_default=func.now())

    product = db.relationship("Product", back_populates="transactions")

    def to_dict(self) -> dict:
        """Serialize inventory transaction into JSON-safe dictionary."""
        return {
            "id": self.id,
            "product_id": self.product_id,
            "product_name": self.product.product_name if self.product else None,
            "sku": self.product.sku if self.product else None,
            "category": self.product.category if self.product else None,
            "transaction_type": self.transaction_type,
            "quantity": self.quantity,
            "previous_stock": self.previous_stock,
            "updated_stock": self.updated_stock,
            "transaction_date": (
                self.transaction_date.isoformat() if self.transaction_date else None
            ),
        }
