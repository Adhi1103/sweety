# Sweety
Blood glucose diary: Node.js + Express, PostgreSQL, React.

## Server setup
1. Create a PostgreSQL database named `sweety`.
2. In `server/`, copy `.env.example` to `.env` and fill in your values.
3. `npm install`
4. `npm run setup-db`
5. `npm run dev`

## Notes (assumptions)
- Login uses a JWT that expires after 1 day.
- Passwords need at least 6 characters.
