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
│   ├── professionals/ # Agenda personal de veterinarias y clínicas (Bloque B)
│   ├── dashboard/    # Vista general, alertas activas y resumen (Bloque A)
│   ├── health/       # Vacunas, desparasitación y visitas realizadas (Bloque B)
│   ├── appointments/ # Turnos futuros, estados y vinculación con profesionales (Bloque B)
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
* **Bloque B (Gestión Clínica y Alertas):** `professionals/`, `health/`, `appointments/`, `nutrition/`, `reminders/`

---

## 5. Arquitectura Backend (`/api`)
*(Sección reservada para que el equipo de Backend complete su framework, ORM y estructura de carpetas)*
* **Base de Datos confirmada:** PostgreSQL alojado en **Neon**.
* **Entidades funcionales requeridas:** `Professional` (agenda privada del usuario), `Appointment` (turno futuro asociado a una mascota y opcionalmente a un profesional) y `HealthRecord` (`VET_VISIT` para visitas realizadas). El backend debe evitar duplicar los datos del profesional dentro del turno, salvo el snapshot definido para preservar contexto histórico al eliminarlo.

---

## 6. Consideraciones de Despliegue y Git
* **Vercel (Frontend):** Configurar `Root Directory` apuntando a `web/` e incluir `web/vercel.json` con *rewrites* hacia `/index.html`.
* **Ramas principales:** `main` (producción/demo) y `develop` (integración).
* **Ramas de trabajo:** `feature/nombre-modulo` (ej. `feature/health-vaccines`) o `fix/descripcion-corta`.
* **Commits:** Convencionales (`feat:`, `fix:`, `docs:`, `chore:`).
* **Regla de Merge:** Todo PR debe incluir `Closes #<numero-issue>` y contar con revisión antes de fusionarse a `develop` o `main`.
