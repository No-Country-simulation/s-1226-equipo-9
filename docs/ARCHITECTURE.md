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
* **Core & Build:** React 19 + Vite + TypeScript  + `oxlint`
* **Estilos & UI:** Tailwind CSS  v4 (tokens semánticos) + Shadcn/ui + Lucide React + Componentes UI propios 
* **Enrutamiento:**  React Router DOM (rutas públicas/privadas protegidas por JWT y *code splitting* con `lazy`)
* **Estado Global:** Zustand (`authStore` persistido para sesión JWT y `toastStore` para notificaciones globales)
* **Data Fetching & Caché:** TanStack Query (React Query) + Axios (con interceptores JWT y limpieza automática ante `401`)
* **Manejo de Formularios y Validación:** React Hook Form + Zod(validación en tiempo real).
* **Almacenamiento de Archivos:** Cloudinary (Upload Preset *unsigned* desde cliente para fotos de mascotas y recetas)

---

## 3. Estructura de Carpetas Frontend (`/web/src`)
Para evitar conflictos en Git entre desarrolladores Frontend, organizamos el código por módulos funcionales:

```text
web/src/
├── components/       # Componentes UI reutilizables (Botones, Modales, Inputs, Navbar,ToastContainer)
├── features/         # Módulos divididos por flujo de negocio
|   ├──landing/       # Página de bienvenida pública   
│   ├── auth/         # Login, Registro, Recuperación de contraseña y RouteGuards (Bloque A)
│   ├── pets/         # CRUD de Perfil de Mascota (Bloque A)
│   ├── dashboard/    # Vista general, alertas activas y resumen (Bloque A)
│   ├── health/       # Vacunas, desparasitación y citas veterinarias (Bloque B)
│   ├── nutrition/    # Planes de alimentación y horarios (Bloque B)
│   └── reminders/    # Calendario de eventos y notificaciones (Bloque B)
├── hooks/            # Custom hooks globales
├── lib/              # Configuración de Axios(interceptores JWT), TanStack Query y helper de Cloudinary
├── router/           # Definición de rutas públicas y privadas con lazy loading
├── store/            # Store global de autenticación Zustand  (authStore, toastStore)
├── types/            # Interfaces de TypeScript compartidas (alineadas al API Contract)
└── utils/            # Formateadores de fechas (UTC a local), validadores y constantes
```

### Anatomía interna de cada Feature (`features/<modulo>/`)
* `pages/`: Vistas declarativas enfocadas solo en renderizado.
* `components/`: Piezas visuales específicas del módulo (ej. `AuthLayout`, `PasswordInput`, `ForgotPasswordModal`).
* `hooks/`: Custom hooks con lógica de formularios y estado (`useLoginForm`, `useRegisterForm`).
* `schemas/`: Esquemas de validación con Zod (`auth.schema.ts`).
* `services/`: Capa de comunicación HTTP (`authService.ts`), mapeo de errores (`auth.errors.ts`) y mocks desacoplados por caso de uso (`auth.mock.ts`, activables vía `VITE_USE_MOCKS=true`).
* `types/`: DTOs y *payloads* internos del módulo.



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
* **Vercel (Frontend):** Configurar `Root Directory` apuntando a `web/`, incluir `web/vercel.json` con *rewrites* hacia `/index.html` y configurar **Ignored Build Step** (`git diff --quiet HEAD^ HEAD .`) para omitir despliegues en cambios exclusivos de backend o documentación.
* **Ramas principales:** `main` (producción/demo) y `develop` (integración).
* **Ramas de trabajo:** `feature/nombre-modulo` (ej. `feature/health-vaccines`) o `fix/descripcion-corta`.
* **Commits:** Convencionales (`feat:`, `fix:`, `docs:`, `chore:`).
* **Regla de Merge:** Todo PR debe incluir `Closes #<numero-issue>` y contar con revisión antes de fusionarse a `develop` o `main`.
