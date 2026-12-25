# Sweety
A blood glucose diary: Node.js + Express API, PostgreSQL, React (Vite).

## Install
You need Node.js (LTS) and PostgreSQL.

    cd server
    npm install
    cd ../client
    npm install

## Database
1. Create a PostgreSQL database named `sweety`.
2. Copy `server/.env.example` to `server/.env` and set your password and a JWT secret.
3. In `server/`: `npm run setup-db`, then `npm run seed`.

Demo login: `demo@example.com` / `demo123`

## Run
- Server (in `server/`): `npm run dev` on http://localhost:4000
- Client (in `client/`): `npm run dev` on http://localhost:5173

The client uses http://localhost:4000 by default. To change it, copy `client/.env.example` to `client/.env`.

## Test
In `server/`: `npm test` (validation rules and report date ranges).

## API
- `POST /auth/register`, `POST /auth/login`
- `GET`, `POST /readings`; `PUT`, `DELETE /readings/:id` (login required)
- `GET /reports?date=YYYY-MM-DD` (login required)

Bonus done: pagination (`GET /readings?page=1&limit=20`) and a monthly line chart (Recharts).

## Screenshots
See the `screenshots` folder.

## Notes
Assumptions
- "Today" follows the computer's local time.
- Login lasts 1 day. Passwords need at least 6 characters.
- One reading per slot (a database rule) also limits a day to 4 readings.

With more time
- API and React form tests.
- Docker setup.
- Safer token storage (httpOnly cookie) and login rate limiting.
