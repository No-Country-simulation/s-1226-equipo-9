# Arquitectura del Proyecto - Pet Health Tracker

## 1. Estructura Global del Repositorio
El repositorio separa el cliente y el servidor en dos directorios principales para facilitar el desarrollo y despliegue independiente:

```text
s-1226-equipo-9/
├── .github/                  # Plantillas de PR y automatizaciones
├── docs/                     # Documentación viva (API Contract, Flujos, Reglas, Arquitectura)
├── web/                      # Frontend (React + Vite + TypeScript)
└── api/                      # Backend (PostgreSQL en Neon + ORM por definir)
```

---

## 2. Stack Tecnológico Frontend (`/web`)
* **Core & Build:** React + Vite + TypeScript
* **Estilos & UI:** Tailwind CSS + Shadcn/ui + Lucide React
* **Enrutamiento:** React Router DOM (rutas públicas y protegidas por JWT)
* **Estado Global:** Zustand (gestión ligera de sesión de usuario y estado UI)
* **Data Fetching & Caché:** TanStack Query (React Query) + Axios (con interceptores JWT)
* **Manejo de Formularios y Validación:** React Hook Form + Zod
* **Almacenamiento de Archivos:** Cloudinary (Upload Preset *unsigned* desde cliente para fotos de mascotas y recetas)

---

## 3. Estructura de Carpetas Frontend (`/web/src`)
Para evitar conflictos en Git entre desarrolladores Frontend, organizamos el código por módulos funcionales:

```text
web/src/
├── components/       # Componentes UI reutilizables (Botones, Modales, Inputs, Navbar)
├── features/         # Módulos divididos por flujo de negocio
│   ├── auth/         # Login, Registro, Recuperación de contraseña (Bloque A)
│   ├── pets/         # CRUD de Perfil de Mascota (Bloque A)
│   ├── dashboard/    # Vista general, alertas activas y resumen (Bloque A)
│   ├── health/       # Vacunas, desparasitación y citas veterinarias (Bloque B)
│   ├── nutrition/    # Planes de alimentación y horarios (Bloque B)
│   └── reminders/    # Calendario de eventos y notificaciones (Bloque B)
├── hooks/            # Custom hooks globales
├── lib/              # Configuración de Axios, TanStack Query y helper de Cloudinary
├── router/           # Definición de rutas públicas y privadas
├── store/            # Store global de autenticación (Zustand)
├── types/            # Interfaces de TypeScript compartidas (alineadas al API Contract)
└── utils/            # Formateadores de fechas (UTC a local), validadores y constantes
```

---

## 4. División de Trabajo Frontend
* **Bloque A (Identidad y Resumen):** `auth/`, `pets/`, `dashboard/`
* **Bloque B (Gestión Clínica y Alertas):** `health/`, `nutrition/`, `reminders/`

---

## 5. Arquitectura Backend (`/api`)
* **Stack:** Node.js + Express 5 + TypeScript.
* **ORM:** Prisma 7.
* **Base de Datos:** PostgreSQL (Neon en producción o Docker Compose en local).
* **Adaptador de base de datos:** se selecciona automáticamente según `DATABASE_URL`: hosts `*.neon.tech` usan `PrismaNeon`; cualquier otro host (localhost, Docker, etc.) usa `PrismaPg`. No requiere cambios de código entre entornos.
* **Validación:** Zod (esquemas por módulo).
* **Autenticación:** Contraseñas con bcrypt y sesiones mediante JWT.

```text
api/src/
├── config/           # Variables de entorno y conexión a la base de datos
├── controllers/      # Manejo de request/response
├── errors/           # Errores controlados de la aplicación
├── generated/        # Cliente Prisma generado (no editar manualmente)
├── middlewares/      # Validación de body, autenticación JWT y errores
├── routes/           # Definición de rutas versionadas bajo /api/v1
├── services/         # Lógica de negocio y acceso a datos
├── types/            # Augmentación de tipos de Express (req.userId)
├── utils/            # Utilidades compartidas (firma y verificación de JWT)
├── validators/       # Esquemas Zod de entrada
├── app.ts            # Configuración de Express
└── server.ts         # Arranque y apagado del servidor
```

* **Convención de respuestas de error:** `{ "error": { "code": "...", "message": "...", "details": [...] } }`.
* **Migraciones:** viven en `api/prisma/migrations` y se aplican con `npx prisma migrate deploy`.

---

## 6. Consideraciones de Despliegue y Git
* **Vercel (Frontend):** Configurar `Root Directory` apuntando a `web/` e incluir `web/vercel.json` con *rewrites* hacia `/index.html`.
* **Ramas principales:** `main` (producción/demo) y `develop` (integración).
* **Ramas de trabajo:** `feature/nombre-modulo` (ej. `feature/health-vaccines`) o `fix/descripcion-corta`.
* **Commits:** Convencionales (`feat:`, `fix:`, `docs:`, `chore:`).
* **Regla de Merge:** Todo PR debe incluir `Closes #<numero-issue>` y contar con revisión antes de fusionarse a `develop` o `main`.
