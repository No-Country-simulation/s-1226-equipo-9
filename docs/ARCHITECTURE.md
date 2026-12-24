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
│   ├── professionals/ # Agenda personal de veterinarias y clínicas (Bloque B)
│   ├── dashboard/    # Vista general, alertas activas y resumen (Bloque A)
│   ├── health/       # Vacunas, desparasitación y visitas realizadas (Bloque B)
│   ├── appointments/ # Turnos futuros, estados y vinculación con profesionales (Bloque B)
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
* **Bloque B (Gestión Clínica y Alertas):** `professionals/`, `health/`, `appointments/`, `nutrition/`, `reminders/`

---


## 5. Arquitectura Backend (`/api`)
* **Base de Datos confirmada:** PostgreSQL alojado en **Neon**.
### Entidades funcionales requeridas por la aplicación

Además de las entidades existentes, el backend debe contemplar:

- `Pet`: incluye antecedentes de salud opcionales (`healthBackground`) con condiciones, alergias y medicación actual.
- `Professional`: agenda privada del usuario para veterinarios y clínicas.
- `Appointment`: turno futuro asociado a una mascota y opcionalmente a un profesional.
- `HealthRecord`: registro de vacunas, desparasitaciones y visitas veterinarias realizadas.

Los turnos futuros deben mantenerse separados de los registros `VET_VISIT`. El backend debe evitar duplicar los datos del profesional dentro del turno. Si se elimina un profesional, debe conservarse un snapshot con su nombre, tipo, teléfono y dirección, o utilizar eliminación lógica.

### Stack tecnológico

- **Runtime:** Node.js.
- **Framework:** Express 5.
- **Lenguaje:** TypeScript.
- **ORM:** Prisma 7.
- **Base de datos:** PostgreSQL (Neon para entorno compartido y Docker Compose para desarrollo local).
- **Validación:** Zod.
- **Autenticación:** JWT (algoritmo `HS256` y expiración obligatoria).
- **Hash de contraseñas:** bcrypt.
- **Almacenamiento de archivos:** Cloudinary.
- **Seguridad HTTP:** Helmet, CORS con orígenes permitidos y rate limiting por IP.
- **Documentación:** Swagger / OpenAPI.

### Organización del código

El backend utiliza una organización modular por dominio para agrupar los componentes relacionados con cada funcionalidad.

Los módulos contienen sus propias rutas, controladores, servicios, validaciones y tipos. Los componentes compartidos permanecen en carpetas globales.

```text
api/src/
├── config/
├── errors/
├── middlewares/
├── modules/
│   ├── pets/
│   │   ├── pets.controller.ts
│   │   ├── pets.routes.ts
│   │   ├── pets.service.ts
│   │   ├── pets.types.ts
│   │   └── pets.validation.ts
│   └── auth/                 # Pendiente de modularización
├── routes/
│   ├── auth.routes.ts        # Estructura legacy temporal
│   └── index.ts
├── types/
├── utils/
├── app.ts
└── server.ts
```

### Responsabilidades

- **modules/**: agrupa la implementación de cada dominio funcional.
- **config/**: centraliza la configuración y conexión a servicios externos.
- **middlewares/**: contiene validaciones de solicitudes, autenticación y manejo de errores.
- **routes/index.ts**: registra los routers de los distintos módulos y centraliza las rutas de la API.
- **errors/**: define errores controlados de la aplicación.
- **utils/**: contiene funciones reutilizables.
- **docs/**: mantiene la documentación OpenAPI.
- **generated/**: contiene el cliente Prisma generado automáticamente.

La organización modular se irá extendiendo a medida que se incorporen nuevas funcionalidades y se refactoricen los componentes existentes.

### Flujo de una petición HTTP

1. La solicitud ingresa a Express mediante `app.ts`.
2. Se ejecutan los middlewares globales.
3. La solicitud se deriva al router principal `routes/index.ts`.
4. El router principal delega en el módulo correspondiente.
5. Las rutas ejecutan los middlewares de validación o autenticación que correspondan.
6. El controlador recibe la solicitud y delega la operación al servicio.
7. El servicio ejecuta la lógica de negocio y accede a la base de datos mediante Prisma.
8. La respuesta se devuelve al cliente o se deriva al middleware centralizado de errores.

### Base de datos y migraciones

PostgreSQL se utiliza como sistema de persistencia.

El proyecto contempla:
- PostgreSQL local mediante Docker Compose.
- PostgreSQL compartido mediante Neon.

Prisma administra el esquema, las migraciones y el acceso a los datos.

Las migraciones se almacenan en `api/prisma/migrations` y se aplican mediante:

```bash
npx prisma migrate deploy
```

### Manejo de errores

Las excepciones controladas se gestionan mediante `AppError` y un middleware centralizado (`api/src/middlewares/errorHandler.ts`).

La estructura de respuesta de error sigue el formato:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Descripción del error",
    "details": []
  }
}
```

Códigos HTTP transversales:

- `400 VALIDATION_ERROR` / `INVALID_FILE_TYPE` / `INVALID_FILE_CONTENT` / `INVALID_JSON`: datos, parámetros UUID o archivos inválidos.
- `401`: token ausente, formato inválido, firma incorrecta o token expirado.
- `404`: recurso inexistente o ajeno (sin revelar cuál de los dos casos).
- `413 PAYLOAD_TOO_LARGE`: body JSON o archivo supera el límite permitido.
- `415 UNSUPPORTED_MEDIA_TYPE`: formato o codificación no admitidos.
- `429 TOO_MANY_REQUESTS`: límite de solicitudes excedido (incluye `Retry-After`).
- `500 INTERNAL_ERROR`: error no controlado, sin exponer detalles internos.

### Seguridad de endpoints

- **Cabeceras HTTP:** Helmet aplica cabeceras de seguridad (CSP, `X-Content-Type-Options`, `X-Frame-Options`, HSTS en producción) y `x-powered-by` queda deshabilitado.
- **CORS:** solo se permiten `FRONTEND_URL` y los orígenes adicionales declarados en `CORS_ORIGINS`; en producción deben usar HTTPS.
- **Rate limiting:** límite general para `/api/v1` y límites específicos para registro, login, recuperación y restablecimiento de contraseña (`RATE_LIMIT_*`). Se configura `TRUST_PROXY` según el despliegue.
- **Tamaño de solicitudes:** el body JSON se limita a `100kb`; los archivos se procesan en memoria con Multer y límites de 5 MB (fotos) y 10 MB (documentos médicos).
- **Validación de parámetros:** todos los identificadores de ruta (`petId`, `recordId`, `nutritionId`, `id`) se validan como UUID mediante `api/src/middlewares/validateParams.ts` antes de llegar a los servicios.
- **Autenticación:** `api/src/middlewares/authenticate.ts` valida el esquema Bearer, firmas `HS256`, expiración y claim `sub`; las rutas privadas obtienen el usuario exclusivamente de `requireAuthenticatedUserId(req)`.
- **Pruebas de seguridad:** `api/tests/security.test.ts` cubre cabeceras, CORS, rate limiting, validación UUID, límites de body y expiración de JWT.

### Autorización y aislamiento de datos por usuario

Toda ruta privada aplica `authenticate` (JWT `Bearer` con claim `sub` en `req.userId`) y valida la propiedad del recurso desde el backend usando utilidades compartidas:

- **`api/src/errors/resourceErrors.ts`:** centraliza códigos `404` por dominio (`PET_NOT_FOUND`, `HEALTH_RECORD_NOT_FOUND`, `NUTRITION_PLAN_NOT_FOUND`, `ATTACHMENT_NOT_FOUND`, y los reservados `PROFESSIONAL_NOT_FOUND` y `APPOINTMENT_NOT_FOUND`) y el detector de `P2025`.
- **`api/src/services/ownership.service.ts`:** helpers reutilizables (`ensureUserOwnedResource`, `ensurePetOwnership`, `ensurePetChildOwnership`, `ensureHealthRecordOwnership`, `ensureNutritionPlanOwnership`).
- **`api/src/middlewares/authorize.ts`:** guards previos (`requirePetAccess`, `requireHealthRecordAccess`) para cortar peticiones no autorizadas antes de efectos secundarios como `multer`.
- **`api/src/middlewares/uploadCloudinary.ts`:** `multer` en memoria, filtro de MIME, validación del contenido real con `file-type` y límites de 5 MB / 10 MB.
- **`api/src/services/cloudinary.service.ts`:** subida a Cloudinary (fotos de mascotas con entrega `upload`; documentos médicos con entrega `authenticated`), eliminación y generación de URLs firmadas por 5 minutos.

**Criterio uniforme anti-enumeración (2 pasos):**
1. Si `petId` no existe o pertenece a otro usuario, la API responde siempre `404 PET_NOT_FOUND`.
2. Si `petId` pertenece al usuario pero el recurso hijo no existe o es ajeno, responde siempre `404 <RECURSO>_NOT_FOUND`.
3. Todas las operaciones `update`/`delete` incluyen el ámbito de propiedad en el `where` de Prisma (`userId` / `pet: { userId }`) y convierten `P2025` en el mismo `404`.

**Archivos y Cloudinary:** todos los archivos se almacenan en Cloudinary, nunca en disco local ni bajo un `/uploads` público.

- **Fotos de mascotas:** `PUT /api/v1/pets/:id/photo` (JPG/PNG/WebP, máx. 5 MB). Se guarda `photoUrl` y `photoPublicId`; al reemplazar o eliminar se borra el recurso anterior después de confirmar el cambio en base de datos.
- **Documentos médicos:** `POST/PUT /api/v1/pets/:petId/health-records` aceptan `multipart/form-data` en el campo `attachment` (PDF/JPG/PNG, máx. 10 MB) y lo almacenan con entrega `authenticated`. En JSON, `attachmentUrl` solo admite `null` u omitirse; el servidor controla la URL resultante.
- **Descarga segura:** `GET /api/v1/pets/:petId/health-records/:recordId/attachment` verifica autenticación y propiedad, y devuelve `{ "url": "...", "expiresIn": 300 }` con una URL firmada temporal. Si el registro no tiene adjunto responde `404 ATTACHMENT_NOT_FOUND`.
- **Limpieza:** si falla la persistencia en base de datos se elimina el recurso recién subido; los borrados en Cloudinary son de mejor esfuerzo y se registran si fallan.

**Extensión a futuros módulos (`professionals` y `appointments`):**
- `professionals`: validar propiedad con `ensureUserOwnedResource(..., 'PROFESSIONAL_NOT_FOUND')` filtrando siempre por `userId`.
- `appointments`: validar `ensurePetOwnership(petId, userId)` y, si se envía `professionalId`, validar también propiedad del profesional por el mismo `userId`, manteniendo filtros `userId` / `pet: { userId }` en todas las consultas y mutaciones.

---

## 6. Consideraciones de Despliegue y Git
* **Vercel (Frontend):** Configurar `Root Directory` apuntando a `web/`, incluir `web/vercel.json` con *rewrites* hacia `/index.html` y configurar **Ignored Build Step** (`git diff --quiet HEAD^ HEAD .`) para omitir despliegues en cambios exclusivos de backend o documentación.
* **Ramas principales:** `main` (producción/demo) y `develop` (integración).
* **Ramas de trabajo:** `feature/nombre-modulo` (ej. `feature/health-vaccines`) o `fix/descripcion-corta`.
* **Commits:** Convencionales (`feat:`, `fix:`, `docs:`, `chore:`).
* **Regla de Merge:** Todo PR debe incluir `Closes #<numero-issue>` y contar con revisión antes de fusionarse a `develop` o `main`.
