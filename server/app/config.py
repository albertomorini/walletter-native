import json
import os

_CONFIG_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config.json"
)

# config.json opzionale: in Docker si configura tutto via env var
CONFIG = {}
if os.path.exists(_CONFIG_PATH):
    with open(_CONFIG_PATH) as f:
        CONFIG = json.load(f)

def _bool(v):
    return str(v).lower() in ("1", "true", "yes", "on")

SERVER_PORT = int(os.environ.get("SERVER_PORT", CONFIG.get("ServerPort", 8000)))
LOCATION_WEB_APP = os.environ.get("LOCATION_WEB_APP", CONFIG.get("locationWebApp", "http://localhost:8080"))
DATABASE_URL = os.environ.get("DATABASE_URL", CONFIG.get("DatabaseUrl", ""))
JWT_SECRET = os.environ.get("JWT_SECRET", CONFIG.get("JwtSecret", "dev-secret-change-me"))
TOKEN_EXPIRE_MINUTES = int(os.environ.get("TOKEN_EXPIRE_MINUTES", CONFIG.get("TokenExpireMinutes", 43200)))
USE_HTTPS = _bool(os.environ.get("USE_HTTPS", CONFIG.get("useHttps", False)))
SSL_CERT_FILE = os.environ.get("SSL_CERT_FILE", CONFIG.get("sslCertFile", "./certs/cert.pem"))
SSL_KEY_FILE = os.environ.get("SSL_KEY_FILE", CONFIG.get("sslKeyFile", "./certs/key.pem"))

DEBUG = 1