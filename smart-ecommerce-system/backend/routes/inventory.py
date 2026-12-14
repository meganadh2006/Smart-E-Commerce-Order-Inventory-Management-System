"""REST API routes for Inventory Management (/api/inventory)."""

from flask import Blueprint, jsonify, request
from sqlalchemy import desc
from sqlalchemy.exc import SQLAlchemyError

from extensions import db
from models.inventory import InventoryTransaction
from models.product import Product

inventory_bp = Blueprint("inventory", __name__, url_prefix="/api/inventory")


def _parse_stock_movement_payload(data: dict):
    """Validate product_id and positive integer quantity for stock movements."""
    if not isinstance(data, dict):
        raise ValueError("Request body must be valid JSON.")

    raw_id = data.get("product_id")
    raw_qty = data.get("quantity")

    if isinstance(raw_id, bool) or raw_id is None:
        raise ValueError("product_id is required and must be a positive integer.")
    if isinstance(raw_qty, bool) or raw_qty is None:
        raise ValueError("quantity is required and must be a positive integer.")

    try:
        product_id = int(raw_id)
        quantity = int(raw_qty)
    except (TypeError, ValueError) as exc:
        raise ValueError("product_id and quantity must be valid integers.") from exc

    if product_id <= 0:
        raise ValueError("product_id must be greater than zero.")
    if quantity <= 0:
        raise ValueError("quantity must be greater than zero.")

    return product_id, quantity


def _execute_stock_transaction(tx_type: str):
    """Atomically apply STOCK_IN or STOCK_OUT and record audit transaction."""
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"status": "error", "error": "Invalid or missing JSON payload."}), 400

    try:
        product_id, quantity = _parse_stock_movement_payload(data)
    except ValueError as exc:
        return jsonify({"status": "error", "error": str(exc)}), 400

    try:
        # Row-level lock when supported by the storage engine (InnoDB in MySQL)
        product = (
            db.session.query(Product)
            .filter(Product.id == product_id)
            .with_for_update()
            .first()
        )
        if not product:
            db.session.rollback()
            return jsonify({"status": "error", "error": f"Product #{product_id} not found."}), 404

        previous_stock = product.stock_quantity
        if tx_type == "STOCK_OUT":
            if previous_stock < quantity:
                db.session.rollback()
                return (
                    jsonify(
                        {
                            "status": "error",
                            "error": (
                                f"Insufficient stock for '{product.product_name}': "
                                f"requested {quantity}, only {previous_stock} available."
                            ),
                        }
                    ),
                    400,
                )
            updated_stock = previous_stock - quantity
        else:
            updated_stock = previous_stock + quantity

        product.stock_quantity = updated_stock
        transaction = InventoryTransaction(
            product_id=product.id,
            transaction_type=tx_type,
            quantity=quantity,
            previous_stock=previous_stock,
            updated_stock=updated_stock,
        )
        db.session.add(transaction)
        db.session.commit()
    except SQLAlchemyError as exc:
        db.session.rollback()
        return jsonify({"status": "error", "error": f"Database transaction failed: {exc}"}), 500

    return (
        jsonify(
            {
                "status": "success",
                "message": (
                    f"{'Added' if tx_type == 'STOCK_IN' else 'Dispatched'} "
                    f"{quantity} units for '{product.product_name}'."
                ),
                "product": product.to_dict(),
                "transaction": transaction.to_dict(),
                "low_stock_alert": product.is_low_stock,
            }
        ),
        200,
    )


@inventory_bp.get("")
def get_inventory():
    """Return live inventory summary, SKU stock levels, and recent transactions."""
    products = Product.query.order_by(Product.id.desc()).all()
    transactions = (
        InventoryTransaction.query.order_by(
            desc(InventoryTransaction.transaction_date),
            desc(InventoryTransaction.id),
        )
        .limit(50)
        .all()
    )

    total_stock_quantity = sum(p.stock_quantity for p in products)
    total_inventory_value = round(sum(float(p.price) * p.stock_quantity for p in products), 2)
    low_stock_count = sum(1 for p in products if p.stock_quantity <= p.minimum_stock)
    out_of_stock_count = sum(1 for p in products if p.stock_quantity <= 0)

    return (
        jsonify(
            {
                "status": "success",
                "summary": {
                    "total_products": len(products),
                    "total_stock_quantity": total_stock_quantity,
                    "total_inventory_value": total_inventory_value,
                    "low_stock_count": low_stock_count,
                    "out_of_stock_count": out_of_stock_count,
                },
                "items": [p.to_dict() for p in products],
                "transactions": [t.to_dict() for t in transactions],
            }
        ),
        200,
    )


@inventory_bp.get("/low-stock")
def get_low_stock():
    """Retrieve products at or below their minimum_stock threshold."""
    low_items = (
        Product.query.filter(Product.stock_quantity <= Product.minimum_stock)
        .order_by(Product.stock_quantity.asc(), Product.id.asc())
        .all()
    )

    return (
        jsonify(
            {
                "status": "success",
                "count": len(low_items),
                "low_stock_products": [p.to_dict() for p in low_items],
            }
        ),
        200,
    )


@inventory_bp.post("/stock-in")
def stock_in():
    """Increase product stock and record STOCK_IN transaction."""
    return _execute_stock_transaction("STOCK_IN")


@inventory_bp.post("/stock-out")
def stock_out():
    """Decrease product stock (preventing negative inventory) and record STOCK_OUT."""
    return _execute_stock_transaction("STOCK_OUT")
