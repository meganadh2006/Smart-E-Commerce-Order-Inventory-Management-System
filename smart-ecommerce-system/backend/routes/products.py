"""REST API routes for Product Management (/api/products)."""

from decimal import Decimal, InvalidOperation
from flask import Blueprint, jsonify, request
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from extensions import db
from models.inventory import InventoryTransaction
from models.product import Product

products_bp = Blueprint("products", __name__, url_prefix="/api/products")

CATEGORY_DEFAULT_IMAGES = {
    "Peripherals": "assets/images/product-keyboard.svg",
    "Audio": "assets/images/product-headphones.svg",
    "Connectivity": "assets/images/product-dock.svg",
    "Furniture": "assets/images/product-chair.svg",
    "Storage": "assets/images/product-ssd.svg",
    "Workspace": "assets/images/product-stand.svg",
}


def _parse_non_negative_int(value, field_name: str):
    """Validate and parse an integer >= 0 (rejecting booleans)."""
    if isinstance(value, bool):
        raise ValueError(f"{field_name} must be an integer.")
    try:
        parsed = int(value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"{field_name} must be a valid integer.") from exc
    if parsed < 0:
        raise ValueError(f"{field_name} cannot be negative.")
    return parsed


def _parse_non_negative_price(value):
    """Validate and parse decimal price >= 0."""
    if isinstance(value, bool):
        raise ValueError("price must be a valid number.")
    try:
        dec = Decimal(str(value)).quantize(Decimal("0.01"))
    except (InvalidOperation, TypeError, ValueError) as exc:
        raise ValueError("price must be a valid decimal number.") from exc
    if dec < Decimal("0.00"):
        raise ValueError("price cannot be negative.")
    return dec


def _validate_product_payload(data: dict, partial: bool = False) -> dict:
    """Validate product input payload for create or update."""
    if not isinstance(data, dict):
        raise ValueError("Request body must be valid JSON.")

    cleaned = {}

    if not partial or "product_name" in data:
        name = str(data.get("product_name", "")).strip()
        if not name:
            raise ValueError("product_name is required and cannot be empty.")
        if len(name) > 160:
            raise ValueError("product_name cannot exceed 160 characters.")
        cleaned["product_name"] = name

    if not partial or "sku" in data:
        sku = str(data.get("sku", "")).strip().upper()
        if not sku:
            raise ValueError("sku is required and cannot be empty.")
        if len(sku) > 64:
            raise ValueError("sku cannot exceed 64 characters.")
        cleaned["sku"] = sku

    if not partial or "category" in data:
        category = str(data.get("category", "")).strip()
        if not category:
            raise ValueError("category is required and cannot be empty.")
        if len(category) > 80:
            raise ValueError("category cannot exceed 80 characters.")
        cleaned["category"] = category

    if "description" in data:
        desc = data.get("description")
        cleaned["description"] = str(desc).strip() if desc is not None else ""
    elif not partial:
        cleaned["description"] = ""

    if not partial or "price" in data:
        if data.get("price") is None:
            raise ValueError("price is required.")
        cleaned["price"] = _parse_non_negative_price(data.get("price"))

    if not partial or "stock_quantity" in data:
        raw_stock = data.get("stock_quantity", 0 if not partial else None)
        cleaned["stock_quantity"] = _parse_non_negative_int(raw_stock, "stock_quantity")

    if not partial or "minimum_stock" in data:
        raw_min = data.get("minimum_stock", 10 if not partial else None)
        cleaned["minimum_stock"] = _parse_non_negative_int(raw_min, "minimum_stock")

    if "image_url" in data:
        img = str(data.get("image_url") or "").strip()
        cleaned["image_url"] = img[:255] if img else None
    elif not partial:
        cleaned["image_url"] = CATEGORY_DEFAULT_IMAGES.get(
            cleaned.get("category", ""), "assets/images/product-stand.svg"
        )

    return cleaned


@products_bp.get("")
def get_products():
    """Retrieve all products with optional search and category filtering."""
    search = request.args.get("search", "").strip()
    category = request.args.get("category", "").strip()

    query = Product.query
    if category and category.lower() != "all":
        query = query.filter(Product.category == category)

    if search:
        like_term = f"%{search}%"
        query = query.filter(
            or_(
                Product.product_name.ilike(like_term),
                Product.sku.ilike(like_term),
                Product.category.ilike(like_term),
            )
        )

    products = query.order_by(Product.id.desc()).all()
    return jsonify(
        {
            "status": "success",
            "count": len(products),
            "products": [p.to_dict() for p in products],
        }
    ), 200


@products_bp.get("/<int:product_id>")
def get_product(product_id: int):
    """Retrieve a single product by ID."""
    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"status": "error", "error": f"Product #{product_id} not found."}), 404

    return jsonify({"status": "success", "product": product.to_dict()}), 200


@products_bp.post("")
def create_product():
    """Add a new product and record initial stock if quantity > 0."""
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"status": "error", "error": "Invalid or missing JSON payload."}), 400

    try:
        cleaned = _validate_product_payload(data, partial=False)
    except ValueError as exc:
        return jsonify({"status": "error", "error": str(exc)}), 400

    if Product.query.filter_by(sku=cleaned["sku"]).first():
        return (
            jsonify(
                {
                    "status": "error",
                    "error": f"Duplicate SKU: '{cleaned['sku']}' already exists.",
                }
            ),
            409,
        )

    try:
        product = Product(**cleaned)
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
    except IntegrityError:
        db.session.rollback()
        return jsonify({"status": "error", "error": "SKU already exists."}), 409
    except SQLAlchemyError as exc:
        db.session.rollback()
        return jsonify({"status": "error", "error": f"Database error: {exc}"}), 500

    return (
        jsonify(
            {
                "status": "success",
                "message": f"Product '{product.product_name}' created.",
                "product": product.to_dict(),
            }
        ),
        201,
    )


@products_bp.put("/<int:product_id>")
def update_product(product_id: int):
    """Update an existing product safely."""
    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"status": "error", "error": f"Product #{product_id} not found."}), 404

    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"status": "error", "error": "Invalid or missing JSON payload."}), 400

    try:
        cleaned = _validate_product_payload(data, partial=True)
    except ValueError as exc:
        return jsonify({"status": "error", "error": str(exc)}), 400

    if not cleaned:
        return jsonify({"status": "error", "error": "No valid fields provided for update."}), 400

    if "sku" in cleaned and cleaned["sku"] != product.sku:
        existing = Product.query.filter(
            Product.sku == cleaned["sku"], Product.id != product.id
        ).first()
        if existing:
            return (
                jsonify(
                    {
                        "status": "error",
                        "error": f"Duplicate SKU: '{cleaned['sku']}' already exists.",
                    }
                ),
                409,
            )

    prev_stock = product.stock_quantity
    try:
        for key, value in cleaned.items():
            setattr(product, key, value)

        if "stock_quantity" in cleaned and cleaned["stock_quantity"] != prev_stock:
            diff = cleaned["stock_quantity"] - prev_stock
            tx = InventoryTransaction(
                product_id=product.id,
                transaction_type="STOCK_IN" if diff > 0 else "STOCK_OUT",
                quantity=abs(diff),
                previous_stock=prev_stock,
                updated_stock=cleaned["stock_quantity"],
            )
            db.session.add(tx)

        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"status": "error", "error": "Duplicate SKU conflict."}), 409
    except SQLAlchemyError as exc:
        db.session.rollback()
        return jsonify({"status": "error", "error": f"Database error: {exc}"}), 500

    return (
        jsonify(
            {
                "status": "success",
                "message": f"Product '{product.product_name}' updated.",
                "product": product.to_dict(),
            }
        ),
        200,
    )


@products_bp.delete("/<int:product_id>")
def delete_product(product_id: int):
    """Delete a product and its associated inventory history safely."""
    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"status": "error", "error": f"Product #{product_id} not found."}), 404

    name = product.product_name
    try:
        db.session.delete(product)
        db.session.commit()
    except SQLAlchemyError as exc:
        db.session.rollback()
        return jsonify({"status": "error", "error": f"Database error: {exc}"}), 500

    return (
        jsonify(
            {
                "status": "success",
                "message": f"Product '{name}' deleted.",
                "deleted_id": product_id,
            }
        ),
        200,
    )
