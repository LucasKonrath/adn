from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.schemas import CartInDB, CartItemCreate, CartItemUpdate
from app.crud import cart as crud_cart
from app.database import get_db

router = APIRouter()

@router.get("/{user_id}", response_model=CartInDB, summary="Get user's shopping cart")
def get_user_cart_endpoint(user_id: int, db: Session = Depends(get_db)):
    """
    Retrieve the shopping cart for a specific user. If the user doesn't have a cart,
    an empty one will be created and returned.
    """
    # get_or_create_cart handles user existence and cart creation
    cart = crud_cart.get_or_create_cart(db, user_id=user_id)
    return cart

@router.post("/{user_id}/items", response_model=CartInDB, status_code=status.HTTP_201_CREATED, summary="Add item to cart")
def add_item_to_user_cart_endpoint(user_id: int, item: CartItemCreate, db: Session = Depends(get_db)):
    """
    Add a product to the user's cart. If the product is already in the cart,
    its quantity will be updated. Stock availability is checked.
    """
    try:
        updated_cart = crud_cart.add_item_to_cart(db, user_id=user_id, item=item)
        return updated_cart
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.put("/{user_id}/items/{product_id}", response_model=CartInDB, summary="Update item quantity in cart")
def update_item_in_user_cart_endpoint(user_id: int, product_id: int, item_update: CartItemUpdate, db: Session = Depends(get_db)):
    """
    Update the quantity of a specific product already in the user's cart.
    Stock availability is checked for increases.
    """
    try:
        updated_cart = crud_cart.update_cart_item_quantity(db, user_id=user_id, product_id=product_id, item_update=item_update)
        return updated_cart
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.delete("/{user_id}/items/{product_id}", response_model=CartInDB, summary="Remove item from cart")
def remove_item_from_user_cart_endpoint(user_id: int, product_id: int, db: Session = Depends(get_db)):
    """
    Remove a specific product from the user's cart. The product's stock will be returned.
    """
    try:
        updated_cart = crud_cart.remove_item_from_cart(db, user_id=user_id, product_id=product_id)
        return updated_cart
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
