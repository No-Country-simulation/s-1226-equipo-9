# Pet Health Tracker — Backend

## Stack
- Node.js 20+, TypeScript strict
- Express + `pg` (PostgreSQL)
- tsx para dev con watch

## Setup local

1. Clonar el repo
2. `cd backend`
3. `npm install`
4. Copiar `.env.example` a `.env` y ajustar:
   - `DATABASE_URL`: URL de PostgreSQL local (credenciales propias)
   - `CORS_ORIGIN`: URL del frontend (default `http://localhost:5173`)
5. Crear la base de datos: `createdb pethealth` (o via PgAdmin)
6. `npm run dev`
7. Verificar: `curl http://localhost:3000/health` → 200

## Verificación

- `npm run typecheck` → tsc sin errores
- `python smoke.py` → SMOKE OK
- `curl http://localhost:3000/health` → `{"status":"ok","database":"connected"}`

## Estructura
- `src/server.ts` → entry point
- `src/app.ts` → Express app + CORS + routes
- `src/db.ts` → pool de PostgreSQL
- `src/routes/health.ts` → GET /health
