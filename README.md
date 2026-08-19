# Kalki Ride Sharing Dashboard

React + Vite admin console for Kalki Care (Kalki Sena). Talks to the NestJS API in `kalkiridesharing-backend`.

## Quick start

```bash
cp .env.example .env
npm install
npm run dev
```

App: `http://localhost:5173`

Sign in with `admin@kalki.local` / `KalkiAdmin@123` (seeded by the backend).

The API and WebSocket URLs default to `http://localhost:3001` (port 3000 is often already in use). Start Postgres/Redis and the Nest API first:

```bash
cd ../kalkiridesharing-backend
docker compose up -d
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```
