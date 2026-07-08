from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    groq_api_key: str = ""
    groq_model: str = "gemma2-9b-it"
    database_url: str = "sqlite:///./hcp_crm.db"


settings = Settings()
