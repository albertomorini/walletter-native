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
