# Arquitectura Frontend - Pet Health Tracker

## 1. Stack Tecnológico (Propuesta Base)
* **Core:** React + TypeScript (Vite o Next.js según acuerdo con Backend)
* **Estilos y UI:** Tailwind CSS + Shadcn/ui (componentes accesibles y rápidos)
* **Manejo de Formularios y Validación:** React Hook Form + Zod
* **Estado Global / Fetching:** TanStack Query (React Query) o Context API
* **Enrutamiento:** React Router DOM (si es Vite) / App Router (si es Next.js)

## 2. Estructura de Carpetas (Feature-Based)
Para evitar conflictos en Git entre desarrolladores Frontend, organizamos el código por módulos funcionales:

```text
src/
├── components/       # Componentes UI reutilizables (Botones, Modales, Inputs, Navbar)
├── features/         # Módulos divididos por flujo de negocio
│   ├── auth/         # Login, Registro, Recuperación de contraseña
│   ├── pets/         # CRUD de Perfil de Mascota
│   ├── dashboard/    # Vista general, alertas activas y resumen
│   ├── health/       # Vacunas, desparasitación y citas veterinarias
│   ├── nutrition/    # Planes de alimentación y horarios
│   └── reminders/    # Calendario de eventos y notificaciones
├── services/         # Configuración de Axios/Fetch e interceptores JWT
├── types/            # Interfaces de TypeScript compartidas (alineadas al API Contract)
└── utils/            # Formateadores de fechas, validadores y constantes
```

## 3. División de Trabajo Propuesta (Frontend)
* **Bloque A (Identidad y Resumen):** `auth/`, `pets/`, `dashboard/`
* **Bloque B (Gestión Clínica y Alertas):** `health/`, `nutrition/`, `reminders/`

## 4. Convenciones de Git y Pull Requests
* **Ramas:** `feature/nombre-modulo` (ej. `feature/health-vaccines`)
* **Commits:** Convencionales (`feat:`, `fix:`, `docs:`, `style:`)
* **Regla de Merge:** Ningún PR se fusiona a `main` o `develop` sin revisión de la otra desarrolladora Frontend.
