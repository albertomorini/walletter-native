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

| Endpoint | Body | Response |
|---|---|---|
| `POST /getAuth` | `{Email, Password}` | `{"usr": {email, premium, token} \| null}` |
| `POST /user` | `{Email, Password}` (sign up) | `{"usr": {..., token}}` or `500 {"usr": null}` if exists |

All other endpoints need `Authorization: Bearer <jwt>`:

| Endpoint | Body | Response |
|---|---|---|
| `POST /transaction` | `{Amount, Date, IsOutcome, Reference, id?}` | `{"transaction": {...}}` (insert if `id` null, update otherwise) |
| `POST /deleteTransaction` | `{idTransaction}` | `{"deleteTransaction": {"deletedCount": n}}` |
| `POST /getAllTransaction` | `{}` | `{"transactions": [...]}` |
| `POST /getExistingReferences` | `{}` | `{"singleReferences": [...]}` |
| `POST /getExport` | `{}` | JSON file download `{"transactions": [...]}` |
| `POST /doImport` | `{DataB64}` (data-url of a backup JSON) | `{"insertedCount": n}` |
| `GET /` | — | 302 redirect to `locationWebApp` |
| `GET /health` | — | `{"status": "ok"}` |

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
