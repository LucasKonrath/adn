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
