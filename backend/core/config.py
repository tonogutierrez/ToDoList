import os
from dotenv import load_dotenv

load_dotenv()

# All settings live here so the rest of the app never reads os.environ directly.
DATABASE_URL = os.environ["DATABASE_URL"]
SECRET_KEY = os.environ["SECRET_KEY"]  # used to sign JWT tokens, never share it
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
AI_MODEL = os.getenv("AI_MODEL", "claude-opus-5-5")
