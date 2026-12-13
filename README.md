# WIP 


To generate client request API (from openapi.json provided by FastAPI Python back
```tsx
import { defineConfig } from 'orval';

export default defineConfig({
    api: {
        input: 'http://10.0.0.3:12349/openapi.json',
        output: {
            client: 'fetch',   // ← questo
            target: './src/api/generated.ts',
            override: {
                mutator: { path: './src/api/orvalFetch.ts', name: 'orvalFetch' },
            },
        },
    },
});
```
Create the module orvalFetch

```sh
npx orval # without params to take the confi
npx orval --input http://10.0.0.3:12349/openapi.json --output src/api/generated.ts
```
To generate classes and objects from PostgreSQL 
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


## PostgreSQL via Podman

sudo podman run -d --name postgres \
  -e POSTGRES_USER=alby \
  -e POSTGRES_PASSWORD=  \
  -e POSTGRES_DB=mydb \
  -p 5432:5432 \
  -v pgdata:/var/lib/postgresql/data \
   docker.io/library/postgres:16

--------------------
# Walletter — native edition

Duplicate of [walletter](../walletter), without Ionic: the app is **React Native (Expo) styled with Tamagui**, and the server is **Python FastAPI + PostgreSQL with JWT auth**.

A transaction is still the same metadata: `Amount`, `Date`, `IsOutcome` (outcome/income), `Reference`. The user owns the transactions; auth is a JWT sent as `Authorization: Bearer <token>`.

```
walletter-native/
├── server/   FastAPI + SQLAlchemy(asyncpg) + PyJWT
└── app/      Expo (React Native) + Tamagui + react-navigation
```

## Database

PostgreSQL. The database itself is **not** created by the server — create it once, the server only creates its tables at startup:

```bash
psql -U postgres -c "CREATE DATABASE walletter;"
```

Tables (created automatically at startup if missing):

```sql
WT_USERS        (id serial pk, email unique, psw text, premium boolean, created_at timestamp)
WT_TRANSACTIONS (id varchar(32) pk, "Email" text, "Amount" float, "Date" date, "IsOutcome" boolean, "Reference" text)
```

Connection string and JWT secret live in `server/config.json` (env vars `DATABASE_URL`, `JWT_SECRET`, `SERVER_PORT` override them).

## API

Auth endpoints take email/password in the body and return a JWT:

| Endpoint        | Body                          | Response                                                 |
| --------------- | ----------------------------- | -------------------------------------------------------- |
| `POST /getAuth` | `{Email, Password}`           | `{"usr": {email, premium, token} \| null}`               |
| `POST /user`    | `{Email, Password}` (sign up) | `{"usr": {..., token}}` or `500 {"usr": null}` if exists |

All other endpoints need `Authorization: Bearer <jwt>`:

| Endpoint                      | Body                                        | Response                                                         |
| ----------------------------- | ------------------------------------------- | ---------------------------------------------------------------- |
| `POST /transaction`           | `{Amount, Date, IsOutcome, Reference, id?}` | `{"transaction": {...}}` (insert if `id` null, update otherwise) |
| `POST /deleteTransaction`     | `{idTransaction}`                           | `{"deleteTransaction": {"deletedCount": n}}`                     |
| `POST /getAllTransaction`     | `{}`                                        | `{"transactions": [...]}`                                        |
| `POST /getExistingReferences` | `{}`                                        | `{"singleReferences": [...]}`                                    |
| `POST /getExport`             | `{}`                                        | JSON file download `{"transactions": [...]}`                     |
| `POST /doImport`              | `{DataB64}` (data-url of a backup JSON)     | `{"insertedCount": n}`                                           |
| `GET /`                       | —                                           | 302 redirect to `locationWebApp`                                 |
| `GET /health`                 | —                                           | `{"status": "ok"}`                                               |

Transactions keep the original Mongo shape in responses: `{_id, Email, Amount, Date, IsOutcome, Reference}`.

## Run the server

```bash
cd server
pip install -r requirements.txt
python3 run.py          # http://0.0.0.0:1999
```

Set `"useHttps": true` in `server/config.json` to serve HTTPS with the bundled self-signed certs (like the original Node server).

## Run the app

```bash
cd app
npm install
# set your server address in src/config.ts (for a device: your machine's LAN IP)
npx expo start
```

## App structure

- `src/screens/LoginScreen.tsx` — login/sign up (JWT stored in AsyncStorage if "remember me")
- `src/screens/DashboardScreen.tsx` — the 4 widgets + Sankey, FAB to add a transaction
- `src/screens/FullScreenScreen.tsx` — fullscreen widget view (stack screen)
- `src/components/TransactionSheet.tsx` — add/edit transaction with reference autocomplete
- `src/components/ProfileSheet.tsx` — export / import backup / logout
- `src/components/widgets/` — ListTransactions, MonthlyCalendar, MonthlyRecap, GroupReference, Sankey (echarts in a WebView)

## starter.sh

`./starter.sh` installs server deps, starts the API, then `npm install` + `expo start` for the app.
