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

**Reglas de validación:**
* `name`: Obligatorio, entre 2 y 100 caracteres.
* `email`: Obligatorio, con formato de correo válido. Se normaliza a minúsculas y debe ser único.
* `password`: Obligatoria, entre 8 y 50 caracteres, con al menos una mayúscula, una minúscula y un número.

* **Response (`201 Created`):**
```json
{
  "user": { "id": "uuid-123", "name": "Aracely", "email": "aracely@example.com" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errores:**
* `400 VALIDATION_ERROR`: Datos inválidos.
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Datos inválidos",
    "details": [
      { "field": "password", "message": "La contraseña debe incluir al menos una mayúscula, una minúscula y un número" }
    ]
  }
}
```
* `409 EMAIL_ALREADY_REGISTERED`: El correo ya está registrado.
```json
{
  "error": {
    "code": "EMAIL_ALREADY_REGISTERED",
    "message": "El correo ya está registrado"
  }
}
```
* `500 INTERNAL_ERROR`: Error interno genérico, sin detalles sensibles.

### `POST /auth/login`
Inicia sesión y devuelve el token JWT.
* **Request Body:**
```json
{
  "email": "aracely@example.com",
  "password": "Password123!"
}
```

**Reglas de validación:**
* `email`: Obligatorio, con formato de correo válido. Se normaliza a minúsculas y se eliminan espacios.
* `password`: Obligatoria, no vacía y con un máximo de 50 caracteres. En login no se exige la complejidad del registro.

* **Response (`200 OK`):**
```json
{
  "user": { "id": "uuid-123", "name": "Aracely", "email": "aracely@example.com" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errores:**
* `400 VALIDATION_ERROR`: Datos inválidos.
* `401 INVALID_CREDENTIALS`: Se devuelve el mismo mensaje tanto si el correo no existe como si la contraseña es incorrecta.
```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Correo o contraseña incorrectos"
  }
}
```
### `POST /auth/forgot-password`
Solicita el envío de un enlace de recuperación de contraseña al correo registrado.
* **Request Body:**
```json
{
  "email": "aracely@example.com"
}
```
* **Response (`200 OK`):**
```json
{
  "message": "Si el correo está registrado, recibirás instrucciones para restablecer tu contraseña."
}
```

La respuesta exitosa es la misma si el correo no existe. El enlace apunta a
`FRONTEND_URL/reset-password?token=...`, vence a los 30 minutos y es de un solo uso.
Una nueva solicitud invalida los enlaces anteriores, pero no invalida las sesiones activas.
Para el envío real, la API requiere `FRONTEND_URL`, `SMTP_USER`,
`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` y `EMAIL_FROM`.
El frontend debe ejecutarse sin `VITE_USE_MOCKS=true`; en modo simulado no se envía correo.

### `POST /auth/reset-password`
* **Request Body:**
```json
{
  "token": "<token recibido por correo>",
  "newPassword": "Password123"
}
```
La contraseña debe tener entre 8 y 50 caracteres e incluir una mayúscula,
una minúscula y un número.

* **Response (`200 OK`):**
```json
{
  "message": "La contraseña se restableció correctamente"
}
```
* **Errores:** `400 VALIDATION_ERROR` para datos inválidos y
  `400 INVALID_OR_EXPIRED_RESET_TOKEN` para un enlace inválido, usado o expirado.
  Ambos endpoints pueden responder `429` por límite de solicitudes.

Un restablecimiento exitoso invalida todos los JWT emitidos anteriormente para
ese usuario: las rutas privadas responden `401 INVALID_TOKEN` con esos tokens.
Los intentos fallidos no invalidan sesiones legítimas. El usuario puede iniciar
sesión con la nueva contraseña y el token emitido después funciona normalmente.
Las sesiones de otros usuarios no resultan afectadas.

**Comportamiento esperado para Frontend:** ante cualquier respuesta `401`,
descartar el token almacenado y redirigir a Login. El interceptor de
`web/src/lib/api.ts` ya aplica este comportamiento.

### Autenticación de rutas privadas
Las rutas privadas requieren el encabezado:
```http
Authorization: Bearer <token>
```
El token debe estar firmado con `JWT_SECRET`, no estar expirado, incluir el
identificador del usuario en el claim `sub` y corresponder a la versión de
sesión vigente del usuario. Los tokens emitidos antes de un restablecimiento
exitoso de contraseña dejan de ser válidos.

**Errores (`401`):**
| Caso | `code` | `message` |
|---|---|---|
| Falta el header | `AUTH_TOKEN_REQUIRED` | `Token de autenticación requerido` |
| Formato distinto a Bearer | `INVALID_AUTH_FORMAT` | `Formato de autenticación inválido. Use Bearer <token>` |
| Firma inválida, token expirado, sin `sub`/versión o sesión invalidada | `INVALID_TOKEN` | `Token inválido o expirado` |

```json
{
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Token inválido o expirado"
  }
}
```

Las rutas `/health` y `/auth/*` son públicas y no requieren token.

### Errores transversales y seguridad

* Todos los identificadores de ruta (`petId`, `recordId`, `nutritionId`, `id`) se validan como UUID; un valor inválido responde `400 VALIDATION_ERROR`.
* Los recursos ajenos o inexistentes responden siempre `404` con el mismo código por dominio (`PET_NOT_FOUND`, `HEALTH_RECORD_NOT_FOUND`, `NUTRITION_PLAN_NOT_FOUND`, `ATTACHMENT_NOT_FOUND`) para evitar enumeración.
* El body JSON tiene un límite de `100kb`. Un body inválido responde `400 INVALID_JSON` y uno demasiado grande `413 PAYLOAD_TOO_LARGE`.
* Los archivos se envían como `multipart/form-data`; un formato no permitido responde `400 INVALID_FILE_TYPE` o `400 INVALID_FILE_CONTENT` y un archivo demasiado grande `413 PAYLOAD_TOO_LARGE`.
* Las solicitudes excedidas por rate limiting responden `429 TOO_MANY_REQUESTS` con encabezado `Retry-After`.
* Todas las respuestas incluyen cabeceras de seguridad de Helmet y CORS restringido a los orígenes permitidos.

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
    "ageInMonths": 3,
    "weight": 28.5,
    "photoUrl": "https://cloudinary.com",
    "healthBackground": {
      "conditions": [],
      "allergies": [],
      "currentMedications": []
    }
  }
]
```

### `POST /pets`
Crea un nuevo perfil de mascota.

**Reglas de validación y valores permitidos:**
* `name`, `species`, `breed`, `ageInMonths`, `weight`: Obligatorios.
* `ageInMonths`: Número entero (`integer`) mayor o igual a 0, expresado en meses.
* `photoUrl` *(opcional)*: URL segura generada por Cloudinary (`string` o `null`).
* `healthBackground` *(opcional)*: Antecedentes declarados por la persona usuaria. No es obligatorio para crear la mascota y no genera registros médicos.
  * `conditions`: arreglo opcional de hasta 50 objetos con `name` obligatorio (1 a 100 caracteres), `diagnosedAt` opcional en formato `YYYY-MM`, `status` opcional (`ACTIVE` | `CONTROLLED` | `RESOLVED`; por defecto `ACTIVE`) y `notes` opcional (hasta 500 caracteres).
  * `allergies`: arreglo opcional de hasta 50 textos no vacíos de hasta 100 caracteres.
  * `currentMedications`: arreglo opcional de hasta 50 objetos con `name` obligatorio (1 a 100 caracteres) e `instructions` opcional (hasta 500 caracteres).
  * Si se omite `healthBackground` o alguna de sus listas, se guardan como listas vacías. Las respuestas siempre devuelven el bloque completo con las tres listas.

* **Request Body:**
```json
{
  "name": "Max",
  "species": "Perro",
  "breed": "Labrador",
  "ageInMonths": 3,
  "weight": 28.5,
  "photoUrl": "https://cloudinary.com",
  "healthBackground": {
    "conditions": [
      {
        "name": "Dermatitis",
        "diagnosedAt": "2026-04",
        "status": "CONTROLLED",
        "notes": "Controlada con seguimiento veterinario"
      }
    ],
    "allergies": ["Pollo"],
    "currentMedications": [
      {
        "name": "Antihistamínico",
        "instructions": "Según indicación veterinaria"
      }
    ]
  }
}
```
* **Response (`201 Created`):** Objeto de la mascota creada con su `id`.

### `PUT /pets/:id` & `DELETE /pets/:id`
Actualiza o elimina una mascota específica del usuario autenticado (`404 PET_NOT_FOUND` si no existe o es ajena; si se elimina, también se limpian en Cloudinary su foto y los adjuntos de sus registros médicos).

* Para actualizar `healthBackground`, enviar el bloque completo con `conditions`, `allergies` y `currentMedications`; reemplaza los antecedentes anteriores y no crea registros médicos.
* Las listas vacías permiten limpiar los antecedentes. Si se omite `healthBackground`, los antecedentes existentes no se modifican.
* Los antecedentes solo pueden consultarse y modificarse mediante los endpoints de mascotas del usuario propietario.

### `PUT /pets/:id/photo` & `DELETE /pets/:id/photo`
Sube o reemplaza la foto de una mascota propia o la elimina.
* `PUT` recibe `multipart/form-data` con el campo `photo` (JPG/PNG/WebP, máx. 5 MB) y devuelve la mascota actualizada con `photoUrl` y `photoPublicId`.
* `DELETE` responde `204 No Content` y elimina en Cloudinary la foto anterior.

---

## 3. Profesionales y clínicas (`/professionals`)

Los profesionales son una agenda privada del usuario autenticado. No representan un directorio público ni una validación de matrícula.

### `GET /professionals`
Lista los profesionales guardados por el usuario autenticado.

**Response (`200 OK`):**
```json
[
  {
    "id": "professional-001",
    "name": "Clínica Huellitas",
    "type": "CLINIC",
    "phone": "+54 11 5555-1234",
    "address": "Av. Siempre Viva 123, CABA",
    "email": null,
    "website": null,
    "notes": "Atiende urgencias",
    "createdAt": "2026-12-10T15:00:00Z",
    "updatedAt": "2026-12-10T15:00:00Z"
  }
]
```

### `POST /professionals`
Crea un profesional o clínica en la agenda privada del usuario.

**Reglas de validación:**
* `name`, `type`, `phone` y `address`: obligatorios y no vacíos.
* `type`: `VETERINARIAN` | `CLINIC`.
* `email`, `website` y `notes`: opcionales; pueden omitirse o enviarse como `null`.
* El teléfono acepta formatos con código de país, espacios, guiones y paréntesis.

**Request Body:**
```json
{
  "name": "Dra. Laura Pérez",
  "type": "VETERINARIAN",
  "phone": "+54 9 11 5555-1234",
  "address": "Calle 10 456, La Plata",
  "email": null,
  "website": null,
  "notes": "Especialista en felinos"
}
```

**Response (`201 Created`):** Objeto del profesional creado con su `id`.

### `PUT /professionals/:id` & `DELETE /professionals/:id`
Actualiza o elimina un profesional propio. El `DELETE` requiere confirmación en la interfaz y no elimina turnos ni registros médicos asociados. Para conservar el contexto de turnos existentes, el backend debe guardar los campos `professionalSnapshot` definidos en la sección de turnos cuando se elimina el profesional.

## 4. Turnos veterinarios (`/appointments`)

Los turnos representan compromisos futuros. Un turno realizado se puede vincular con un registro `VET_VISIT`, pero no lo reemplaza automáticamente sin confirmación del usuario.

### `GET /appointments`
Lista los turnos del usuario autenticado. Admite filtros opcionales `?petId=pet-001`, `?status=PENDING` y `?from=2026-12-01&to=2026-12-31`.

**Response (`200 OK`):**
```json
[
  {
    "id": "appointment-001",
    "petId": "pet-001",
    "title": "Control anual",
    "scheduledAt": "2026-12-20T14:30:00Z",
    "status": "PENDING",
    "notes": "Llevar cartilla de vacunas",
    "professionalId": "professional-001",
    "professional": {
      "name": "Clínica Huellitas",
      "type": "CLINIC",
      "phone": "+54 11 5555-1234",
      "address": "Av. Siempre Viva 123, CABA"
    },
    "professionalSnapshot": null,
    "healthRecordId": null,
    "createdAt": "2026-12-10T15:00:00Z",
    "updatedAt": "2026-12-10T15:00:00Z"
  }
]
```

### `POST /appointments`
Crea un turno futuro.

**Reglas de validación:**
* `petId`, `title` y `scheduledAt`: obligatorios; la mascota debe pertenecer al usuario.
* `scheduledAt`: fecha y hora ISO 8601. Se almacena en UTC y se muestra en la zona horaria local.
* `professionalId`: opcional; si se informa, debe pertenecer al usuario autenticado.
* `status`: se crea siempre como `PENDING`; el cliente no puede crear un turno ya realizado.
* `notes`: opcional.

**Request Body:**
```json
{
  "petId": "pet-001",
  "title": "Control anual",
  "scheduledAt": "2026-12-20T14:30:00Z",
  "professionalId": "professional-001",
  "notes": "Llevar cartilla de vacunas"
}
```

**Response (`201 Created`):** Turno creado con `status: "PENDING"`.

### `GET /appointments/:id`
Obtiene el detalle de un turno propio, incluyendo la mascota, el profesional vigente o `professionalSnapshot`, y el registro médico vinculado si existe.

### `PUT /appointments/:id`
Edita datos del turno y permite asignar, cambiar o quitar `professionalId`. Si el turno se reprograma, debe conservar un único recordatorio activo para la nueva fecha.

### `POST /appointments/:id/status`
Actualiza el estado del turno.

**Request Body:**
```json
{
  "status": "COMPLETED",
  "createHealthRecord": true,
  "healthRecord": {
    "title": "Control anual",
    "visitReason": "GENERAL",
    "notes": "Sin novedades"
  }
}
```

**Reglas:**
* Estados permitidos: `PENDING`, `COMPLETED`, `CANCELLED`, `RESCHEDULED`.
* `COMPLETED` requiere confirmación del usuario y puede incluir `createHealthRecord: true` para crear un `VET_VISIT` vinculado.
* `healthRecord` es opcional; si se crea, `appliedDate` se deriva de la fecha del turno o se acepta explícitamente según la decisión del backend.
* Un turno `CANCELLED` no genera recordatorios próximos y permanece en el historial.

### Eliminación de profesionales y snapshot
Si se elimina el profesional asociado a un turno, la respuesta del turno debe dejar `professionalId` en `null` y completar:
```json
{
  "name": "Clínica Huellitas",
  "type": "CLINIC",
  "phone": "+54 11 5555-1234",
  "address": "Av. Siempre Viva 123, CABA"
}
```
en `professionalSnapshot`. Esto evita perder la información histórica del lugar del turno. El equipo puede reemplazar este mecanismo por una política de soft delete, pero debe elegir una única estrategia antes de implementar.

## 5. Registro de Salud (`/pets/:petId/health-records`)

### `GET /pets/:petId/health-records`
Lista el historial médico de una mascota (se puede filtrar por `?type=VACCINE`).

### `POST /pets/:petId/health-records`
Agrega una vacuna, desparasitación o visita veterinaria ya realizada.
**Reglas de validación y valores permitidos:**
* `type` *(obligatorio)*: `"VACCINE"` | `"DEWORMING"` | `"VET_VISIT"`.
* `title` *(obligatorio)*: Nombre comercial de vacuna/desparasitante o título breve de la consulta.
* `visitReason` *(condicional)*: **Obligatorio** cuando `type` es `"VET_VISIT"` (`"GENERAL"` | `"FOLLOW_UP"` | `"SURGERY"` | `"URGENCY"`). Debe enviarse como `null` u omitirse cuando `type` es `"VACCINE"` o `"DEWORMING"`.
* `dosage` *(opcional)*: Dosis aplicada (útil principalmente para `"DEWORMING"`, `null` si no aplica).
* `appliedDate` *(obligatorio)*: Fecha en formato `YYYY-MM-DD`.
* `nextDueDate` *(opcional)*: Fecha en formato `YYYY-MM-DD`. Si se incluye, genera recordatorio automático.
* `notes` *(opcional)*: Texto libre para tratamiento, analgésicos o datos del veterinario.
* `attachmentUrl` *(opcional, solo en JSON)*: debe omitirse o enviarse como `null`. El servidor controla este campo y rechaza URLs o rutas enviadas por el cliente (`400 VALIDATION_ERROR`).
* `attachment` *(opcional, solo en `multipart/form-data`)*: documento PDF o imagen JPG/PNG (máx. 10 MB). Se almacena en Cloudinary con entrega `authenticated` y el servidor completa `attachmentUrl` y su identificador interno. En `PUT`, enviar `attachmentUrl: null` elimina el adjunto existente; para reemplazarlo, enviar un nuevo archivo en `attachment`.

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

**Request Body (Ejemplo Visita Veterinaria):**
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
* **Response (`201 Created`):** Registro creado con su `id` y `attachmentUrl` de Cloudinary cuando corresponde.

### `GET /pets/:petId/health-records/:recordId/attachment`
Devuelve una URL firmada temporal para descargar el documento del registro propio. Verifica autenticación y propiedad de la mascota y del registro.

* **Response (`200 OK`):**
```json
{
  "url": "https://res.cloudinary.com/...",
  "expiresIn": 300
}
```
* **Errores:** `401` sin token válido; `404 PET_NOT_FOUND`, `HEALTH_RECORD_NOT_FOUND` o `ATTACHMENT_NOT_FOUND` (el registro no tiene adjunto).

---

## 6. Seguimiento Nutricional (`/pets/:petId/nutrition`)

### `GET /pets/:petId/nutrition` & `GET /pets/:petId/nutrition/:nutritionId`
Obtiene los planes alimenticios de la mascota o el detalle de un plan propio. También están implementados `PUT /pets/:petId/nutrition/:nutritionId` y `DELETE /pets/:petId/nutrition/:nutritionId`.

### `POST /pets/:petId/nutrition`
Registra una dieta y sus horarios.

**Reglas de validación y valores permitidos:**
* `dietType` *(obligatorio)*: `"BALANCED"` | `"SOFT"` | `"LOW_CARB"` | `"SUPPLEMENT"` | `"OTHER"`.
* `foodDescription` *(obligatorio)*: Detalle del alimento o suplementación.
* `portionGrams` *(opcional)*: Número entero mayor a 0 con la cantidad de la ración medida en gramos (ej. `150`). Si se omite o se envía `null`, se guarda como `null`.
* `feedingTimes` *(obligatorio)*: Arreglo de strings con horas en formato 24h (`HH:mm`).
* `reminderActive` *(obligatorio)*: Booleano (`true` | `false`).

**Request Body:**
```json
{
  "dietType": "LOW_CARB",
  "foodDescription": "Croquetas bajas en carbohidratos + 1 cápsula de Omega 3",
  "portionGrams": 180,
  "feedingTimes": ["08:00", "20:00"],
  "reminderActive": true
}
```

* **Response (`201 Created`):** Plan nutricional creado con su `id`.

---

## 7. Dashboard y Recordatorios (`/dashboard`)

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
       "type": "APPOINTMENT",
       "title": "Control anual",
       "dueDate": "2026-12-12T14:30:00Z",
       "status": "PENDING",
       "professional": {
         "name": "Clínica Huellitas",
         "phone": "+54 11 5555-1234",
         "address": "Av. Siempre Viva 123, CABA"
       },
       "actions": ["VIEW", "COMPLETE", "RESCHEDULE"]
     }
  ]
}
```

---

## 8. Espacio Reservado: Inteligencia Artificial (`/ai`)
*(A definir en conjunto con el AI Engineer del equipo)*

### `POST /ai/nutrition-suggestion` 
Endpoint sugerido para generar recomendaciones nutricionales personalizadas.

**Request Body:**
```json
{
  "petId": "pet-001",
  "goal": "Control de peso"
}
```

**Response (`200 OK`):**
```json
{
  "suggestion": "Se recomienda dieta baja en carbohidratos dividida en dos tomas diarias de 150g."
}
```
