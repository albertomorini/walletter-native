import json
import os

_CONFIG_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config.json"
)

with open(_CONFIG_PATH) as f:
    CONFIG = json.load(f)

# env vars override the config file (handy for dev/tests)
SERVER_PORT = int(os.environ.get("SERVER_PORT", CONFIG.get("ServerPort", 1999)))
LOCATION_WEB_APP = os.environ.get(
    "LOCATION_WEB_APP", CONFIG.get("locationWebApp", "http://localhost:8081")
)
DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    CONFIG.get(
        "DatabaseUrl", "postgresql+asyncpg://postgres:postgres@localhost:5432/walletter"
    ),
)
JWT_SECRET = os.environ.get(
    "JWT_SECRET", CONFIG.get("JwtSecret", "dev-secret-change-me")
)
TOKEN_EXPIRE_MINUTES = int(
    os.environ.get("TOKEN_EXPIRE_MINUTES", CONFIG.get("TokenExpireMinutes", 43200))
)
USE_HTTPS = bool(CONFIG.get("useHttps", False))
SSL_CERT_FILE = CONFIG.get("sslCertFile", "./certs/cert.pem")
SSL_KEY_FILE = CONFIG.get("sslKeyFile", "./certs/key.pem")

DEBUG = 1
