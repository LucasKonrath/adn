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
