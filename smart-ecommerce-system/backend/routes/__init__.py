"""API Blueprints registration package."""

from routes.inventory import inventory_bp
from routes.products import products_bp

__all__ = ["products_bp", "inventory_bp"]
