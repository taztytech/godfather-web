# Tazty Godfather Web

Owner-only operations dashboard for `godfather.tazty.in`.

## Local run

1. Copy `.env.example` to `.env`.
2. Run `npm install`.
3. Run `npm run dev`.

The API must allow `http://localhost:5173` as `WEB_ORIGIN` during local development.

## Dokploy

- Build type: Dockerfile
- Container port: `80`
- Domain: `godfather.tazty.in`
- Health path: `/health`
- Build argument: `VITE_API_BASE_URL=https://api.godfather.tazty.in/api/v1`

No secrets belong in this frontend. The only build-time value is the public Godfather API URL.

