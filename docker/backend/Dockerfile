FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /srv/walletter

# dependencies first for layer caching
COPY server/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# application code only — server/.venv, certs and the local config.json
# (gitignored, contains real credentials) are excluded by the root .dockerignore
COPY server/app ./app

# container-safe default config: every value is overridden by env vars at
# runtime (see app/config.py), so this file never holds real secrets
RUN printf '%s\n' \
    '{' \
    '  "locationWebApp": "http://localhost:8080",' \
    '  "ServerPort": 12349,' \
    '  "DatabaseUrl": "postgresql+asyncpg://walletter:walletter@walletter_data:5432/walletter",' \
    '  "JwtSecret": "container-default-change-me",' \
    '  "TokenExpireMinutes": 43200,' \
    '  "useHttps": false' \
    '}' > config.json

EXPOSE 12349

# uvicorn directly (not run.py) to avoid the dev-only --reload flag
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port \"${SERVER_PORT:-12349}\" --log-level info"]
