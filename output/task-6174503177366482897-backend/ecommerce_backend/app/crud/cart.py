from sqlalchemy.orm import Session, joinedload
from app.models import User, Product, Cart, CartItem
from app.schemas import CartItemCreate, CartItemUpdate
from fastapi import HTTPException, status

def get_or_create_user(db: Session, user_id: int):
    """
    Retrieves a user by ID, or creates a dummy user if not found.
    This simplifies cart operations for the example; in a real app, users would be authenticated.
    """
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        # Create a dummy user. In a real application, this would typically involve
        # user registration/authentication and the user_id would come from a token.
        db_user = User(id=user_id, username=f"user_{user_id}")
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    return db_user

def get_or_create_cart(db: Session, user_id: int):
    """
    Retrieves a user's cart, or creates a new empty cart if none exists.
    Includes eager loading of cart items and their product details.
    """
    # Ensure user exists (or create a dummy one for this example's simplicity)
    db_user = get_or_create_user(db, user_id)

    db_cart = db.query(Cart).filter(Cart.user_id == user_id).options(
        joinedload(Cart.items).joinedload(CartItem.product)
    ).first()
    if not db_cart:
        db_cart = Cart(user_id=user_id)
        db.add(db_cart)
        db.commit()
        db.refresh(db_cart)
    return db_cart

def get_cart_by_user_id(db: Session, user_id: int):
    """
    Retrieves a user's cart, including all items and their product details.
    """
    return db.query(Cart).filter(Cart.user_id == user_id).options(
        joinedload(Cart.items).joinedload(CartItem.product)
    ).first()

def add_item_to_cart(db: Session, user_id: int, item: CartItemCreate):
    """
    Adds a product to the user's cart or updates its quantity if already present.
    Handles stock checks and updates product stock.
    """
    db_cart = get_or_create_cart(db, user_id)
    db_product = db.query(Product).filter(Product.id == item.product_id).first()

    if not db_product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    if db_product.stock < item.quantity:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Not enough stock for {db_product.name}. Available: {db_product.stock}")

    db_cart_item = db.query(CartItem).filter(
        CartItem.cart_id == db_cart.id,
        CartItem.product_id == item.product_id
    ).first()

    if db_cart_item:
        # Item already in cart, update quantity
        current_quantity = db_cart_item.quantity
        quantity_to_add = item.quantity
        
        if db_product.stock < quantity_to_add:
             raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Not enough stock for {db_product.name}. Available: {db_product.stock}")

        db_cart_item.quantity += quantity_to_add
        db_product.stock -= quantity_to_add # Decrement stock by the added quantity
    else:
        # Add new item to cart
        db_cart_item = CartItem(cart_id=db_cart.id, product_id=item.product_id, quantity=item.quantity)
        db.add(db_cart_item)
        db_product.stock -= item.quantity # Decrement stock

    db.add(db_product) # Save product stock change
    db.commit()
    db.refresh(db_cart_item)
    return get_cart_by_user_id(db, user_id) # Return the entire updated cart

def update_cart_item_quantity(db: Session, user_id: int, product_id: int, item_update: CartItemUpdate):
    """
    Updates the quantity of a specific product in the user's cart.
    Handles stock checks and updates product stock accordingly.
    """
    db_cart = get_cart_by_user_id(db, user_id)
    if not db_cart:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart not found for this user")

    db_cart_item = db.query(CartItem).filter(
        CartItem.cart_id == db_cart.id,
        CartItem.product_id == product_id
    ).first()

    if not db_cart_item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found in cart")

    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    old_quantity = db_cart_item.quantity
    new_quantity = item_update.quantity
    quantity_change = new_quantity - old_quantity

    if quantity_change > 0:
        # If increasing quantity, check available stock
        if db_product.stock < quantity_change:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Not enough stock for {db_product.name}. Available: {db_product.stock}")
        db_product.stock -= quantity_change
    elif quantity_change < 0:
        # If decreasing quantity, return stock
        db_product.stock -= quantity_change # Subtracting a negative number adds to stock
    
    db_cart_item.quantity = new_quantity
    
    db.add(db_product)
    db.add(db_cart_item)
    db.commit()
    db.refresh(db_cart_item)
    return get_cart_by_user_id(db, user_id) # Return the entire updated cart

def remove_item_from_cart(db: Session, user_id: int, product_id: int):
    """
    Removes a specific product from the user's cart.
    Returns the stock to the product.
    """
    db_cart = get_cart_by_user_id(db, user_id)
    if not db_cart:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart not found for this user")

    db_cart_item = db.query(CartItem).filter(
        CartItem.cart_id == db_cart.id,
        CartItem.product_id == product_id
    ).first()

    if not db_cart_item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found in cart")

    db_product = db.query(Product).filter(Product.id == product_id).first()
    if db_product: # Product might have been deleted, handle gracefully
        db_product.stock += db_cart_item.quantity # Return stock
        db.add(db_product)

    db.delete(db_cart_item)
    db.commit()
    return get_cart_by_user_id(db, user_id) # Return the entire updated cart
