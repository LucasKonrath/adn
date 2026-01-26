from fastapi import APIRouter

from app.api.v1.endpoints import products, cart, users

# Create a main API router for version 1
api_router = APIRouter()

# Include individual routers for different resources
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(products.router, prefix="/products", tags=["Products"])
api_router.include_router(cart.router, prefix="/cart", tags=["Shopping Cart"])
