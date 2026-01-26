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
