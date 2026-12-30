from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "ALIWOOG Atelier API"
    whatsapp_phone: str = "237696855988"
    admin_username: str = ""
    admin_password: str = ""
    jwt_secret: str = ""
    jwt_algorithm: str = "HS256"
    jwt_expire_hours: int = 24
    database_url: str = "sqlite:///./aliwoog.db"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()