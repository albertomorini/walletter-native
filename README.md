# Walletter (Native)

> A extremely simple financial tool for cash flow

Duplicate of [walletter](../walletter), without Ionic: the app is **React Native (Expo) styled with Tamagui**, and the server is **Python FastAPI + PostgreSQL with JWT auth**.

## Stack

- FrontEnd: ReactNative and Expo (for web)
- BackEnd: Python FASTAPI 
- Data: PostgreSQL

### Automation

The database table created in PostgreSQL are automatically transformed in class by a script with SQLAlchemy.

```sh
#!/bin/bash
# setup.sh - setup ambiente + generazione classi SQLAlchemy
set -e
cd "$(dirname "$0")"

DB_URL="postgresql+psycopg://alberto:Atlante1999%21@localhost:5432/walletter"

# 1. venv se non esiste
if [ ! -d .venv ]; then
    echo ">>> creo venv"
    python -m venv .venv
fi

# 2. attiva
source .venv/bin/activate

# 3. dipendenze (idempotente: rilancia pure quante volte vuoi)
echo ">>> installo dipendenze"
pip install -q "sqlacodegen" "sqlalchemy[asyncio]" "psycopg[binary]" asyncpg alembic

# 4. genera le classi
echo ">>> genero models_db.py"
sqlacodegen "$DB_URL" --outfile models_db.py

# 5. congela le dipendenze
pip freeze > requirements.txt

echo ">>> fatto: models_db.py pronto"

```

The endpoint created and respectively the documentationa available at `urlBackend/docs`, transformed into function by **Orval** package

```tsx
import { defineConfig } from 'orval';

export default defineConfig({
    api: {
        input: 'http://10.0.0.3:12349/openapi.json',
        output: {
            client: 'fetch',   // use fetch NOT axios
            target: './src/api/generated.ts',
            override: {
                mutator: { path: './src/api/orvalFetch.ts', name: 'orvalFetch' },
            },
        },
    },
});
```
And run with

```sh
npx orval # without params to take the confi
npx orval --input http://10.0.0.3:12349/openapi.json --output src/api/generated.ts
```

## Installation

### Docker

### Dockerfile frontend
### Dockerfile backend
### Dockerfile datalayer

```sh
sudo podman compose build
sudo podman compose up -d
```


### Script

#### Front-End WEB

```bash
cd app
npm install
# set your server address in src/config.ts (for a device: your machine's LAN IP)
npx expo start
```

#### Server

```bash
cd server
pip install -r requirements.txt
python3 run.py          # http://0.0.0.0:1999
```

Set `"useHttps": true` in `server/config.json` to serve HTTPS with the bundled self-signed certs (like the original Node server).

#### PostgreSQL via Podman

sudo podman run -d --name postgres \
  -e POSTGRES_USER=alby \
  -e POSTGRES_PASSWORD=  \
  -e POSTGRES_DB=mydb \
  -p 5432:5432 \
  -v pgdata:/var/lib/postgresql/data \
   docker.io/library/postgres:16
