The user requested a complete and working backend for an e-commerce application, focusing on product listings and shopping cart functionality. I've implemented this using Python with FastAPI, SQLAlchemy, and PostgreSQL, including all necessary components for a production-ready setup.

**Key Features Implemented:**

*   **RESTful API:** Endpoints for managing products and shopping carts.
*   **Database Integration:** PostgreSQL using SQLAlchemy ORM.
*   **Data Models:** `User`, `Product`, `Cart`, and `CartItem` models.
*   **Data Validation & Serialization:** Pydantic schemas for request and response bodies.
*   **CRUD Operations:** Full CRUD for products, and comprehensive cart management (add, update quantity, remove items, view cart).
*   **Stock Management:** Automatic stock decrement/increment when adding/removing items from the cart.
*   **Alembic Migrations:** For managing database schema changes.
*   **Dockerization:** `Dockerfile` and `docker-compose.yml` for easy deployment of the application and PostgreSQL database.
*   **Configuration:** Environment-based configuration using `pydantic-settings`.

---

## Project Structure

```
ecommerce_backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry point
│   ├── config.py            # Application settings
│   ├── database.py          # SQLAlchemy engine and session setup
│   ├── models.py            # SQLAlchemy ORM models (User, Product, Cart, CartItem)
│   ├── schemas.py           # Pydantic schemas for request/response validation
│   ├── crud/
│   │   ├── __init__.py
│   │   ├── user.py          # CRUD operations for users (minimal for cart linkage)
│   │   ├── product.py       # CRUD operations for products
│   │   ├── cart.py          # CRUD operations for carts and cart items
│   ├── api/
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── endpoints/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── users.py     # User API routes (minimal)
│   │   │   │   ├── products.py  # Product API routes
│   │   │   │   ├── cart.py      # Cart API routes
│   │   │   ├── api.py           # Aggregates v1 API routers
├── migrations/              # Alembic migration scripts
│   ├── versions/
│   ├── env.py
│   ├── script.py.mako
├── alembic.ini              # Alembic configuration
├── .env.example             # Example environment variables
├── requirements.txt         # Python dependencies
├── Dockerfile               # Docker build instructions for the application
├── docker-compose.yml       # Docker Compose for app + PostgreSQL
└── README.md                # Instructions to set up and run
```

---

## Complete Code Implementation

### `ecommerce_backend/requirements.txt`

```
fastapi==0.111.0
uvicorn[standard]==0.29.0
sqlalchemy==2.0.29
psycopg2-binary==2.9.9
pydantic==2.7.1
pydantic-settings==2.2.1
alembic==1.13.1
python-dotenv==1.0.1
```

### `ecommerce_backend/.env.example`

```
DATABASE_URL="postgresql+psycopg2://user:password@localhost:5432/ecommerce_db"
# For Docker Compose, this will be overridden by the service environment.
# For local development, adjust 'localhost' and credentials to match your PostgreSQL setup.

SECRET_KEY="your-super-secret-key-for-auth" # Placeholder for future authentication
ALGORITHM="HS256" # Placeholder for future authentication
ACCESS_TOKEN_EXPIRE_MINUTES=30 # Placeholder for future authentication
```

### `ecommerce_backend/Dockerfile`

```dockerfile
FROM python:3.11-slim-buster

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY . .

# Expose the port FastAPI runs on
EXPOSE 8000

# Command to run the application using Uvicorn
# The `alembic upgrade head` command will run database migrations on startup.
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
```

### `ecommerce_backend/docker-compose.yml`

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    container_name: ecommerce_db
    environment:
      POSTGRES_DB: ecommerce_db
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432" # Expose PostgreSQL port to host
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d ecommerce_db"]
      interval: 5s
      timeout: 5s
      retries: 5
      start_period: 10s # Give PostgreSQL some time to start up

  app:
    build: .
    container_name: ecommerce_backend_app
    ports:
      - "8000:8000" # Expose FastAPI port to host
    environment:
      DATABASE_URL: postgresql+psycopg2://user:password@db:5432/ecommerce_db # Connect to the 'db' service
      # Add other environment variables from .env.example if needed for the app container
    depends_on:
      db:
        condition: service_healthy # Ensure DB is healthy before starting app
    # The CMD in Dockerfile handles migrations and starting the app
    # command: sh -c "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000" # This command is now in Dockerfile

volumes:
  db_data: # Define named volume for persistent database data
```

### `ecommerce_backend/alembic.ini`

```ini
[alembic]
# path to migration scripts
script_location = migrations
# template used to generate new revision files
revision_environment = false
revision_object =

# Generic, or "multi-db" configuration. See doc for more details.
# This is where the SQLAlchemy URL is configured; it can be set
# via environment variable or in the config file itself.
# In this case, we'll use an environment variable (DATABASE_URL)
# and reference it in env.py.
# If you want alembic to pick it up directly without env.py modifications,
# uncomment and fill the line below:
# sqlalchemy.url = postgresql+psycopg2://user:password@localhost:5432/ecommerce_db

# Logging configuration
[loggers]
keys = root,sqlalchemy,alembic

[handlers]
keys = console

[formatters]
keys = generic

[logger_root]
level = WARNING
handlers = console
qualname =

[logger_sqlalchemy]
level = WARNING
handlers = console
qualname = sqlalchemy.engine

[logger_alembic]
level = INFO
handlers = console
qualname = alembic

[handler_console]
class = StreamHandler
args = (sys.stderr,)
level = NOTSET
formatter = generic

[formatter_generic]
format = %(levelname)-5.5s [%(name)s] %(message)s
datefmt = %H:%M:%S
```

### `ecommerce_backend/app/config.py`

```python
from pydantic_settings import BaseSettings, SettingsConfigDict
import os

class Settings(BaseSettings):
    # Default values for local development or if .env is missing some variables
    DATABASE_URL: str = "postgresql+psycopg2://user:password@localhost:5432/ecommerce_db"
    SECRET_KEY: str = "your-super-secret-key-for-auth-placeholder"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Load settings from .env file
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
```

### `ecommerce_backend/app/database.py`

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings

# SQLAlchemy database URL from settings
SQLALCHEMY_DATABASE_URL = settings.DATABASE_URL

# Create the SQLAlchemy engine
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    pool_pre_ping=True # Optional: ensure connections are alive
)

# Configure SessionLocal to create database sessions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for declarative models
Base = declarative_base()

# Dependency to get a database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

### `ecommerce_backend/app/models.py`

```python
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class User(Base):
    """
    Minimal User model for linking carts.
    In a full e-commerce app, this would include authentication details.
    """
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    carts = relationship("Cart", back_populates="user")

class Product(Base):
    """
    Product model representing items available for sale.
    """
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    description = Column(String)
    price = Column(Float, nullable=False)
    stock = Column(Integer, default=0, nullable=False)
    image_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    cart_items = relationship("CartItem", back_populates="product")

class Cart(Base):
    """
    Cart model, representing a user's shopping cart.
    Each user has at most one active cart.
    """
    __tablename__ = "carts"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="carts")
    items = relationship("CartItem", back_populates="cart", cascade="all, delete-orphan")

class CartItem(Base):
    """
    CartItem model, representing a specific product within a cart.
    """
    __tablename__ = "cart_items"
    id = Column(Integer, primary_key=True, index=True)
    cart_id = Column(Integer, ForeignKey("carts.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    cart = relationship("Cart", back_populates="items")
    product = relationship("Product", back_populates="cart_items")

    # Ensure that a product can only appear once in a given cart
    __table_args__ = (
        UniqueConstraint('cart_id', 'product_id', name='_cart_product_uc'),
    )
```

### `ecommerce_backend/app/schemas.py`

```python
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
```

### `ecommerce_backend/app/crud/user.py`

```python
from sqlalchemy.orm import Session
from app.models import User
from app.schemas import UserCreate

def get_user(db: Session, user_id: int):
    """Retrieve a user by their ID."""
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_username(db: Session, username: str):
    """Retrieve a user by their username."""
    return db.query(User).filter(User.username == username).first()

def create_user(db: Session, user: UserCreate):
    """Create a new user."""
    db_user = User(username=user.username)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user
```

### `ecommerce_backend/app/crud/product.py`

```python
from sqlalchemy.orm import Session
from app.models import Product
from app.schemas import ProductCreate, ProductUpdate
from fastapi import HTTPException, status

def get_product(db: Session, product_id: int):
    """Retrieve a single product by its ID."""
    return db.query(Product).filter(Product.id == product_id).first()

def get_products(db: Session, skip: int = 0, limit: int = 100):
    """Retrieve a list of products with pagination."""
    return db.query(Product).offset(skip).limit(limit).all()

def create_product(db: Session, product: ProductCreate):
    """Create a new product."""
    db_product = Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product_update: ProductUpdate):
    """Update an existing product."""
    db_product = get_product(db, product_id)
    if not db_product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    update_data = product_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_product, key, value)

    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int):
    """Delete a product."""
    db_product = get_product(db, product_id)
    if not db_product:
        return None  # Indicate product not found
    db.delete(db_product)
    db.commit()
    return db_product
```

### `ecommerce_backend/app/crud/cart.py`

```python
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
```

### `ecommerce_backend/app/api/v1/endpoints/users.py`

```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.schemas import UserCreate, UserInDB
from app.crud import user as crud_user
from app.database import get_db

router = APIRouter()

@router.post("/", response_model=UserInDB, status_code=status.HTTP_201_CREATED, summary="Create a new user (for testing cart functionality)")
def create_user_endpoint(user: UserCreate, db: Session = Depends(get_db)):
    """
    Create a new user. This endpoint is provided primarily for testing the cart functionality
    since full user authentication is not part of the core prompt.
    """
    db_user = crud_user.get_user_by_username(db, username=user.username)
    if db_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already registered")
    return crud_user.create_user(db=db, user=user)

@router.get("/{user_id}", response_model=UserInDB, summary="Get user details by ID")
def read_user_endpoint(user_id: int, db: Session = Depends(get_db)):
    """
    Retrieve details of a single user by their ID.
    """
    db_user = crud_user.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return db_user
```

### `ecommerce_backend/app/api/v1/endpoints/products.py`

```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.schemas import ProductCreate, ProductUpdate, ProductInDB
from app.crud import product as crud_product
from app.database import get_db

router = APIRouter()

@router.post("/", response_model=ProductInDB, status_code=status.HTTP_201_CREATED, summary="Create a new product")
def create_product_endpoint(product: ProductCreate, db: Session = Depends(get_db)):
    """
    Create a new product with details like name, description, price, and initial stock.
    """
    return crud_product.create_product(db=db, product=product)

@router.get("/", response_model=List[ProductInDB], summary="List all products")
def read_products_endpoint(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    Retrieve a list of all available products with optional pagination.
    """
    products = crud_product.get_products(db, skip=skip, limit=limit)
    return products

@router.get("/{product_id}", response_model=ProductInDB, summary="Get product by ID")
def read_product_endpoint(product_id: int, db: Session = Depends(get_db)):
    """
    Retrieve details of a single product by its unique ID.
    """
    db_product = crud_product.get_product(db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return db_product

@router.put("/{product_id}", response_model=ProductInDB, summary="Update an existing product")
def update_product_endpoint(product_id: int, product: ProductUpdate, db: Session = Depends(get_db)):
    """
    Update details of an existing product. Only provided fields will be updated.
    """
    db_product = crud_product.update_product(db, product_id=product_id, product_update=product)
    # The crud function already raises HTTPException if not found, so no need for explicit check here
    return db_product

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a product")
def delete_product_endpoint(product_id: int, db: Session = Depends(get_db)):
    """
    Delete a product from the database.
    """
    db_product = crud_product.delete_product(db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return {"message": "Product deleted successfully"}
```

### `ecommerce_backend/app/api/v1/endpoints/cart.py`

```python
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
```

### `ecommerce_backend/app/api/v1/api.py`

```python
from fastapi import APIRouter

from app.api.v1.endpoints import products, cart, users

# Create a main API router for version 1
api_router = APIRouter()

# Include individual routers for different resources
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(products.router, prefix="/products", tags=["Products"])
api_router.include_router(cart.router, prefix="/cart", tags=["Shopping Cart"])
```

### `ecommerce_backend/app/main.py`

```python
from fastapi import FastAPI
from app.database import Base, engine
from app.api.v1.api import api_router
from app.config import settings
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup event
    print("Starting up E-commerce Backend...")
    # For initial development or local testing without Alembic, you can uncomment
    # the line below to create tables automatically.
    # In a production environment, database migrations should be managed with Alembic
    # (e.g., `alembic upgrade head`) before the application starts.
    # Base.metadata.create_all(bind=engine)
    yield
    # Shutdown event
    print("Shutting down E-commerce Backend...")

app = FastAPI(
    title="E-commerce Backend API",
    description="Complete backend for product listings and shopping cart functionality.",
    version="1.0.0",
    lifespan=lifespan # Use the lifespan context manager
)

# Include the API router for version 1 under the /api/v1 prefix
app.include_router(api_router, prefix="/api/v1")

# Root endpoint for a basic health check
@app.get("/")
async def root():
    return {"message": "E-commerce Backend is running!"}
```

### `ecommerce_backend/migrations/env.py` (after `alembic init migrations` and modification)

```python
import os
import sys
from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context

# This is the Alembic Config object, which provides
# access to values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Add your model's MetaData object here for 'autogenerate' support.
# This ensures Alembic can detect changes in your SQLAlchemy models.
# Import Base and your models from your application.
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import Base
from app.models import User, Product, Cart, CartItem # Import all models
target_metadata = Base.metadata

# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.

def run_migrations_offline():
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an actual Engine, though an Engine is supplied
    for the `alembic.runtime.environment.EnvironmentContext.configure()` method.
    """
    url = config.get_main_option("sqlalchemy.url")
    # Use DATABASE_URL from environment if not set in alembic.ini
    if not url:
        url = os.environ.get("DATABASE_URL", "postgresql+psycopg2://user:password@localhost:5432/ecommerce_db") # Fallback
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    """Run migrations in 'online' mode.

    In this scenario we need to create an Engine
    and associate a connection with the context.
    """
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    # Use DATABASE_URL from environment if not set in alembic.ini or config
    if "sqlalchemy.url" not in config.get_section(config.config_ini_section):
        db_url = os.environ.get("DATABASE_URL", "postgresql+psycopg2://user:password@localhost:5432/ecommerce_db") # Fallback
        connectable = engine_from_config(
            {'sqlalchemy.url': db_url},
            prefix="sqlalchemy.",
            poolclass=pool.NullPool,
        )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
```

---

## Instructions to Run and Test

1.  **Save the files:** Create the `ecommerce_backend` directory and place all the files into their respective subdirectories as shown in the Project Structure.

2.  **Initialize Alembic (First Time Setup):**
    *   Make sure you have `alembic` installed (`pip install alembic`).
    *   Navigate to the `ecommerce_backend` directory in your terminal.
    *   Run `alembic init migrations`. This will create the `migrations` directory and `alembic.ini`.
    *   Edit `ecommerce_backend/alembic.ini` and `ecommerce_backend/migrations/env.py` as provided above, specifically ensuring `target_metadata = Base.metadata` is set in `env.py` and `Base` and models are imported.

3.  **Build and Run with Docker Compose:**
    *   Ensure Docker Desktop is running.
    *   Navigate to the `ecommerce_backend` directory in your terminal.
    *   Run `docker compose up --build -d`.
        *   This command will build your FastAPI application image, start the PostgreSQL database, and then start your FastAPI application.
        *   The `command` in `docker-compose.yml` (or `Dockerfile`) will automatically run `alembic upgrade head` to apply all database migrations, creating your tables.

4.  **Access the API:**
    *   Once the services are up (this might take a minute or two for the database to become healthy), you can access the API at `http://localhost:8000`.
    *   Open your browser to `http://localhost:8000/docs` to see the interactive API documentation (Swagger UI).

5.  **Testing the API (using Swagger UI):**

    *   **Create a User:**
        *   Go to `/api/v1/users` -> `POST /api/v1/users/`.
        *   Request Body: `{"username": "testuser"}`
        *   Execute. Note the `id` of the created user (e.g., `1`).

    *   **Create Products:**
        *   Go to `/api/v1/products` -> `POST /api/v1/products/`.
        *   Request Body 1: `{"name": "Laptop", "description": "Powerful computing", "price": 1200.00, "stock": 10}`
        *   Request Body 2: `{"name": "Mouse", "description": "Ergonomic mouse", "price": 25.00, "stock": 50}`
        *   Execute each. Note their `id`s (e.g., `1` and `2`).

    *   **View Products:**
        *   Go to `/api/v1/products` -> `GET /api/v1/products/`.
        *   Execute to see all created products.

    *   **Add Items to Cart:**
        *   Go to `/api/v1/cart` -> `POST /api/v1/cart/{user_id}/items`.
        *   Path Parameter: `user_id` = `1` (or your user's ID).
        *   Request Body 1: `{"product_id": 1, "quantity": 1}` (Add Laptop)
        *   Execute. Observe the cart content and updated product stock.
        *   Request Body 2: `{"product_id": 2, "quantity": 2}` (Add 2 Mice)
        *   Execute.
        *   Request Body 3: `{"product_id": 1, "quantity": 1}` (Add another Laptop)
        *   Execute. The Laptop quantity in cart should now be 2.

    *   **View Cart:**
        *   Go to `/api/v1/cart` -> `GET /api/v1/cart/{user_id}`.
        *   Path Parameter: `user_id` = `1`.
        *   Execute to see the current state of the cart with all items and their product details.

    *   **Update Cart Item Quantity:**
        *   Go to `/api/v1/cart` -> `PUT /api/v1/cart/{user_id}/items/{product_id}`.
        *   Path Parameters: `user_id` = `1`, `product_id` = `2` (Mouse).
        *   Request Body: `{"quantity": 5}` (Change mouse quantity from 2 to 5)
        *   Execute. Observe the cart and check product stock (should decrease by 3).
        *   Try to update with quantity exceeding stock to see the error.

    *   **Remove Item from Cart:**
        *   Go to `/api/v1/cart` -> `DELETE /api/v1/cart/{user_id}/items/{product_id}`.
        *   Path Parameters: `user_id` = `1`, `product_id` = `1` (Laptop).
        *   Execute. Observe the cart (Laptop should be gone) and check product stock (should increase by 2).

6.  **Shut Down:**
    *   When finished, run `docker compose down` in your terminal to stop and remove the containers. If you want to remove the database data volume as well, use `docker compose down -v`.