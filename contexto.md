# CONTEXTO DEL REPO (generado por CodeDome)

## Arbol de archivos
```
s-1226-equipo-9/
  README.md
  contexto.md
  issues.txt
  .github/
    pull_request_template.md
  api/
    .env
    .env.example
    .eslintrc.js
    .eslintrc.js.bak
    .gitignore
    .prettierrc
    .prettierrc.bak
    package-lock.json
    package.json
    package.json.bak
    tsconfig.json
    tsconfig.json.bak
    src/
      app.ts
      config
      controllers
      index.ts
      lib
      middlewares
      routes
      services
  docs/
    API_CONTRACT.md
    ARCHITECTURE.md
    BUSINESS_RULES.md
    USER_FLOWS.md
```

## README.md
```
# 🐾 Pet Health Tracker

Plataforma web *mobile-first* para que los dueños de mascotas gestionen de forma centralizada la salud, vacunación, nutrición y recordatorios médicos de sus animales de compañía.

---

## 🚀 Stack Tecnológico

* **Frontend:** React, TypeScript, Tailwind CSS*(por confirmar con equipo Frontend)*
* **Backend:** Node.js / Express *(por confirmar con equipo Backend)*
* **Base de Datos:** PostgreSQL / MySQL *(por confirmar)*
* **QA & Testing:** Postman, Playwright

---

## 📚 Documentación del Proyecto

Para mantener una comunicación clara entre Frontend, Backend, AI y QA, toda la documentación técnica vive en la carpeta `/docs`:

* 🏗️ **[Arquitectura Frontend (`ARCHITECTURE.md`)](./docs/ARCHITECTURE.md):** Estructura de carpetas, división de módulos y reglas de Git/PRs.
* 🔄 **[Flujos de Usuario (`USER_FLOWS.md`)](./docs/USER_FLOWS.md):** Recorridos principales de la aplicación y definición de campos MVP.
* 🔌 **[Contrato de API (`API_CONTRACT.md`)](./docs/API_CONTRACT.md):** Especificación de endpoints, métodos y ejemplos de JSON (Request/Response).
* 📋 **[Reglas de Negocio (`BUSINESS_RULES.md`)](./docs/BUSINESS_RULES.md):** Validaciones de formularios, mensajes de error y manejo de zonas horarias para QA.


---

## ⚙️ Instalación y Ejecución Local

1. **Clonar el repositorio:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd pet-health-tracker
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz basado en `.env.example`:
   ```env
   VITE_API_URL=http://localhost:3000/api/v1
   ```

4. **Levantar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

---

## 🤝 Flujo de Colaboración

1. Revisa el tablero de tareas asignadas antes de tomar un *issue*.
2. Crea una rama desde `develop` siguiendo el formato `feature/nombre-modulo`.
3. Asegúrate de que tu código pase el *linter* antes de abrir un Pull Request.
4. Solicita revisión de al menos un compañero de área antes de hacer *merge*.

```

## api\package.json
```
{
  "name": "pet-health-tracker-api",
  "version": "1.0.0",
  "description": "Backend for Pet Health Tracker",
  "main": "src/index.ts",
  "scripts": {
    "dev": "ts-node-dev src/app.ts",
    "build": "tsc --skipLibCheck",
    "start": "node dist/app.js",
    "lint": "eslint . --ext .js,.ts"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "bcrypt": "^5.0.1",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.0",
    "prisma": "^4.7.0",
    "reflect-metadata": "^0.1.13",
    "@prisma/client": "^4.16.2",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.0",
    "@types/express": "^4.17.18",
    "@types/jsonwebtoken": "^9.0.2",
    "@types/node": "^18.11.9",
    "eslint": "^8.38.0",
    "eslint-config-prettier": "^8.8.0",
    "eslint-plugin-import": "^2.27.5",
    "eslint-plugin-node": "^11.1.0",
    "eslint-plugin-prettier": "^4.0.0",
    "ts-node-dev": "^2.0.0",
    "typescript": "^4.8.3"
  }
}

```

## api\tsconfig.json
```
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "commonjs",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "./dist",
    "moduleResolution": "node"
  },
  "include": [
    "src"
  ]
}

```

## api\.env.example
```
# Copiar a .env y completar
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://usuario:password@localhost:5432/pettracker
JWT_SECRET=cambiar-este-secreto

```

## docs\API_CONTRACT.md
```
# Contrato de API (Borrador Colaborativo) - Pet Health Tracker

> **Estado:** Propuesta inicial (v1.0) para revisión entre Frontend, Backend, AI y QA.
> **Base URL (Local):** `http://localhost:3000/api/v1`
> **Autenticación:** Bearer Token (`Authorization: Bearer <token>`) en todas las rutas excepto `/auth/*`.

---

## 1. Autenticación (`/auth`)

### `POST /auth/register`
Registra un nuevo usuario en la plataforma.
* **Request Body:**
```json
{
  "name": "Aracely",
  "email": "aracely@example.com",
  "password": "Password123!"
}
```
* **Response (`201 Created`):**
```json
{
  "user": { "id": "uuid-123", "name": "Aracely", "email": "aracely@example.com" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### `POST /auth/login`
Inicia sesión y devuelve el token JWT.
* **Request Body:**
```json
{
  "email": "aracely@example.com",
  "password": "Password123!"
}
```
* **Response (`200 OK`):** Misma estructura que `/auth/register`.

---

## 2. Perfil de Mascotas (`/pets`)

### `GET /pets`
Obtiene todas las mascotas del usuario autenticado.
* **Response (`200 OK`):**
```json
[
  {
    "id": "pet-001",
    "name": "Max",
    "species": "Perro",
    "breed": "Labrador",
    "age": 3,
    "weight": 28.5,
    "photoUrl": "https://cloudinary.com"
  }
]
```

### `POST /pets`
Crea un nuevo perfil de mascota.
* **Request Body:**
```json
{
  "name": "Max",
  "species": "Perro",
  "breed": "Labrador",
  "age": 3,
  "weight": 28.5,
  "photoUrl": "https://cloudinary.com"
}
```
* **Response (`201 Created`):** Objeto de la mascota creada con su `id`.

### `PUT /pets/:id` & `DELETE /pets/:id`
Actualiza o elimina una mascota específica.

---

## 3. Registro de Salud (`/pets/:petId/health-records`)

### `GET /pets/:petId/health-records`
Lista el historial médico de una mascota (se puede filtrar por `?type=VACCINE`).

### `POST /pets/:petId/health-records`
Agrega una vacuna, desparasitación o cita veterinaria.
**Reglas de validación y valores permitidos:**
* `type` *(obligatorio)*: `"VACCINE"` | `"DEWORMING"` | `"VET_VISIT"`.
* `title` *(obligatorio)*: Nombre comercial de vacuna/desparasitante o título breve de la consulta.
* `visitReason` *(condicional)*: **Obligatorio** cuando `type` es `"VET_VISIT"` (`"GENERAL"` | `"FOLLOW_UP"` | `"SURGERY"` | `"URGENCY"`). Debe enviarse como `null` u omitirse cuando `type` es `"VACCINE"` o `"DEWORMING"`.
* `dosage` *(opcional)*: Dosis aplicada (útil principalmente para `"DEWORMING"`, `null` si no aplica).
* `appliedDate` *(obligatorio)*: Fecha en formato `YYYY-MM-DD`.
* `nextDueDate` *(opcional)*: Fecha en formato `YYYY-MM-DD`. Si se incluye, genera recordatorio automático.
* `notes` *(opcional)*: Texto libre para tratamiento, analgésicos o datos del veterinario.
* `attachmentUrl` *(opcional)*: URL de receta o cartilla médica.

**Request Body (Ejemplo Vacuna):**
```json
{
  "type": "VACCINE",
  "title": "Vacuna Séxtuple",
  "visitReason": null,
  "dosage": null,
  "appliedDate": "2026-12-07",
  "nextDueDate": "2027-12-07",
  "notes": "Aplicada sin reacciones adversas. Dr. Pérez (Tel: 555-1234).",
  "attachmentUrl": null
}
```

**Request Body (Ejemplo Cita Veterinaria):**
```json
{
  "type": "VET_VISIT",
  "title": "Control post-esterilización",
  "visitReason": "FOLLOW_UP",
  "dosage": null,
  "appliedDate": "2026-12-07",
  "nextDueDate": "2026-12-14",
  "notes": "Retiro de puntos en 7 días. Continuar con analgésico cada 12h.",
  "attachmentUrl": null
}
```
* **Response (`201 Created`):** Registro creado con su `id`.

---

## 4. Seguimiento Nutricional (`/pets/:petId/nutrition`)

### `GET /pets/:petId/nutrition`
Obtiene los planes alimenticios activos de la mascota.

### `POST /pets/:petId/nutrition`
Registra una dieta y sus horarios.
Registra una dieta y sus horarios.

**Reglas de validación y valores permitidos:**
* `dietType` *(obligatorio)*: `"BALANCED"` | `"SOFT"` | `"LOW_CARB"` | `"SUPPLEMENT"` | `"OTHER"`.
* `foodDescription` *(obligatorio)*: Detalle del alimento o suplementación.
* `feedingTimes` *(obligatorio)*: Arreglo de strings con horas en formato 24h (`HH:mm`).
* `reminderActive` *(obligatorio)*: Booleano (`true` | `false`).

**Request Body:**
```json
{
  "dietType": "LOW_CARB",
  "foodDescription": "Croquetas bajas en carbohidratos + 1 cápsula de Omega 3",
  "feedingTimes": ["08:00", "20:00"],
  "reminderActive": true
}
```

* **Response (`201 Created`):** Plan nutricional creado con su `id`.

---

## 5. Dashboard y Recordatorios (`/dashboard`)

### `GET /dashboard/summary`
Devuelve el resumen general de todas las mascotas del usuario y alertas de los próximos 7 días.
* **Response (`200 OK`):**
```json
{
  "totalPets": 2,
  "upcomingReminders": [
    {
      "id": "rem-01",
      "petName": "Max",
      "type": "VACCINE",
      "title": "Refuerzo Rabia",
      "dueDa
... [TRUNCADO]
