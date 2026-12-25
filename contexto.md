# CONTEXTO DEL REPO (generado por CodeDome)

## Arbol de archivos
```
s-1226-equipo-9/
  Ejemplo de archivo .env
  Ejemplo de archivo .env.bak
  README.md
  _autonomo_state.json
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
    .gitignore.bak
    .prettierrc
    .prettierrc.bak
    README.md
    package-lock.json
    package.json
    package.json.bak
    tsconfig.json
    tsconfig.json.bak
    prisma/
      schema.prisma
      schema.prisma.bak
    src/
      app.ts
      app.ts.bak
      config.pre_dirs.bak
      controllers.pre_dirs.bak
      index.ts
      index.ts.bak
      lib.pre_dirs.bak
      middlewares.pre_dirs.bak
      routes.pre_dirs.bak
      services.pre_dirs.bak
      config/
        env.ts
        env.ts.bak
      controllers/
        petsController.ts
      lib/
        prisma.ts
      middlewares/
        authMiddleware.ts
        authMiddleware.ts.bak
      routes/
        petsRouter.ts
        petsRouter.ts.bak
      services/
        petsService.ts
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
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "src/index.ts",
  "scripts": {
    "dev": "ts-node-dev src/app.ts",
    "build": "tsc --skipLibCheck",
    "start": "node dist/app.js",
    "lint": "eslint . --ext .js,.ts",
    "migrate:dev": "prisma migrate dev --name dev",
    "migrate:deploy": "prisma migrate deploy"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "@types/dotenv": "^6.1.1",
    "@types/morgan": "^1.9.10",
    "bcrypt": "^5.0.1",
    "cors": "^2.8.5",
    "dotenv": "^18.0.10",
    "express": "^4.18.2",
    "helmet": "^5.0.2",
    "jsonwebtoken": "^9.0.0",
    "morgan": "^1.12.1",
    "prisma": "^4.7.0",
    "reflect-metadata": "^0.1.13"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.0",
    "@types/cors": "^2.8.13",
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
    "rootDir": "./src"
  },
  "include": [
    "src/**/*"
  ]
}

```

## api\README.md
```
# Documentación del Proyecto

## Migraciones de base de datos con Prisma

Para crear una nueva migración, ejecuta el siguiente comando:


```

## api\.env.example
```
# Copiar a .env y completar
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://usuario:password@localhost:5432/pettracker
JWT_SECRET=cambiar-este-secreto

```

## api\prisma\schema.prisma
```
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Species {
  DOG
  CAT
  OTHER
}

enum HealthCategory {
  VACCINE
  DEWORMING
  VET_VISIT
}

enum DietType {
  BALANCED
  SOFT
  LOW_CARB
  SUPPLEMENT
  OTHER
}

model User {
  id    String  @id @default(uuid())
  name  String
  email String  @unique
  pets  Pet[]
}

model Pet {
  id            String  @id @default(uuid())
  name          String
  species       Species
  breed         String?
  age           Int?
  weight        Float?
  photoUrl      String?
  user          User    @relation(fields: [userId], references: [id])
  userId        String
  healthRecords HealthRecord[]
  nutritionPlans NutritionPlan[]
}

model HealthRecord {
  id            String  @id @default(uuid())
  type          HealthCategory
  title         String
  visitReason   HealthCategory?
  dosage        String?
  appliedDate   DateTime
  nextDueDate   DateTime?
  notes         String?
  attachmentUrl String?
  pet           Pet     @relation(fields: [petId], references: [id])
  petId         String
}

model NutritionPlan {
  id          String  @id @default(uuid())
  dietType    DietType
  foodDescription String
  feedingTimes  String[]
  pet           Pet     @relation(fields: [petId], references: [id])
  petId       String
}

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
* `dosage` *(opcional)*: Dosis aplicada (útil principalmente para `"DEWORMING"`, `null` si no aplic
... [TRUNCADO]
