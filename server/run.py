"""Entry point: `python run.py` from the server/ directory."""

import uvicorn

from app import config

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=config.SERVER_PORT,
        log_level="info",
        reload=config.DEBUG,
        ssl_certfile=config.SSL_CERT_FILE if config.USE_HTTPS else None,
        ssl_keyfile=config.SSL_KEY_FILE if config.USE_HTTPS else None,
    )