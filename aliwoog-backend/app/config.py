# app/config.py
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "ALIWOOG Atelier API"
    whatsapp_phone: str = "237696855988"
    admin_username: str = ""
    admin_password: str = ""
    jwt_secret: str = "Ch8rdMvz7uvxdNb70C0AKrTWoZi-1rsWMKBe5fhXZM37ZsTBA4kdJ1KuvcFFqYjo"
    jwt_algorithm: str = "HS256"
    jwt_expire_hours: int = 24
    database_url: str = "sqlite:///./aliwoog.db"
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://localhost",
        "https://aliwoog-project.vercel.app",
    ]

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @model_validator(mode="after")
    def validate_and_normalize(self):
        if self.database_url.startswith("postgres://"):
            self.database_url = self.database_url.replace("postgres://", "postgresql://", 1)
        if len(self.jwt_secret) < 32:
            raise ValueError("JWT_SECRET doit contenir au moins 32 caractères.")
        return self


settings = Settings()