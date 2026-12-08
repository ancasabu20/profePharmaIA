"""
Centralized environment and application settings for Clinical Dispatch API.
"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "ProfeFarma AI — Clinical Dispatch API"
    API_V1_PREFIX: str = "/api/v1"
    MONGO_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "profefarma_enterprise"
    OPENAI_API_KEY: str = ""
    INVIMA_CUM_ENDPOINT: str = "https://www.datos.gov.co/resource/i7cb-raxc.json"
    INVIMA_SHORTAGE_ENDPOINT: str = "https://www.datos.gov.co/resource/sdmr-tfmf.json"

    class Config:
        env_file = ".env"


settings = Settings()
