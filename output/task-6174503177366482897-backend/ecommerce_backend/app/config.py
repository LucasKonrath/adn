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
