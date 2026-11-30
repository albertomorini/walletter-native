"""Entry point: `python run.py` from the server/ directory."""

import uvicorn

from app import config

if __name__ == "__main__":
    kwargs = {
        "app": "app.main:app",
        "host": "0.0.0.0",
        "port": config.SERVER_PORT,
        "log_level": "info",
    }
    if config.USE_HTTPS:
        kwargs["ssl_certfile"] = config.SSL_CERT_FILE
        kwargs["ssl_keyfile"] = config.SSL_KEY_FILE
        print(f"Server (HTTPS) started at port: {config.SERVER_PORT}")
    else:
        print(f"Server (HTTP) started at port: {config.SERVER_PORT}")
    uvicorn.run(**kwargs)
