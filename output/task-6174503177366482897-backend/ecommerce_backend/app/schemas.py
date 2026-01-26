from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

# --- User Schemas (Minimal) ---
class UserBase(BaseModel):
    username: str = Field(..., example="testuser")

class UserCreate(UserBase):
    pass

class UserInDB(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True # Enable ORM mode for Pydantic v2

# --- Product Schemas ---
class ProductBase(BaseModel):
    name: str = Field(..., example="Laptop Pro")
    description: Optional[str] = Field(None, example="Powerful laptop for professionals.")
    price: float = Field(..., gt=0, example=1200.00)
    stock: int = Field(..., ge=0, example=50)
    image_url: Optional[str] = Field(None, example="http://example.com/images/laptop.jpg")

class ProductCreate(ProductBase):
    pass

class ProductUpdate(ProductBase):
    # All fields optional for update
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[int] = None
    image_url: Optional[str] = None

class ProductInDB(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Cart Item Schemas ---
class CartItemBase(BaseModel):
    product_id: int = Field(..., example=1)
    quantity: int = Field(..., gt=0, example=2)

class CartItemCreate(CartItemBase):
    pass

class CartItemUpdate(BaseModel):
    # Only quantity can be updated for an existing item
    quantity: int = Field(..., gt=0, example=1)

class CartItemProductDetails(BaseModel):
    # Schema to embed product details within a cart item
    id: int
    name: str
    price: float
    image_url: Optional[str] = None

    class Config:
        from_attributes = True

class CartItemInDB(CartItemBase):
    id: int
    cart_id: int
    product: CartItemProductDetails # Include product details
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Cart Schemas ---
class CartBase(BaseModel):
    user_id: int

class CartInDB(CartBase):
    id: int
    items: List[CartItemInDB] = [] # List of cart items with product details
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
