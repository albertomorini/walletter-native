#!/bin/bash
# Walletter native edition — start API + app
# Prerequisite: the postgres database must exist (the server only creates its tables):
#   psql -U postgres -c "CREATE DATABASE walletter;"

cd "$(dirname "$0")/server"
pip install -r requirements.txt
python3 run.py &

cd ../app
npm install
npx expo start
