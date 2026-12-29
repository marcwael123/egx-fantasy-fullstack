# EGX Fantasy Full Stack

Play a fantasy stock market game with Egyptian Exchange data, a web frontend and a PostgreSQL-backed API.

## Getting started

Create a PostgreSQL database and apply `backend/schema.sql`. Copy `backend/.env.example` to `backend/.env` and fill in the database settings and API key. Run `npm ci` and `npm run dev` in each of `backend` and `frontend` in separate terminals. For the market data script, install the root Python requirements with `python -m pip install -r requirements.txt` and set `API_KEY` in the shell before running `python fetch_egx_data.py`.
