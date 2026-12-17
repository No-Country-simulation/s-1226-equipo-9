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
### `POST /auth/forgot-password` *(Pendiente de implementación en Backend)*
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
  "message": "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña."
}
```




### Autenticación de rutas privadas
Las rutas privadas requieren el encabezado:
```http
Authorization: Bearer <token>
```
El token debe estar firmado con `JWT_SECRET`, no estar expirado e incluir el identificador del usuario en el claim `sub`.

**Errores (`401`):**
| Caso | `code` | `message` |
|---|---|---|
| Falta el header | `AUTH_TOKEN_REQUIRED` | `Token de autenticación requerido` |
| Formato distinto a Bearer | `INVALID_AUTH_FORMAT` | `Formato de autenticación inválido. Use Bearer <token>` |
| Firma inválida, token expirado o sin `sub` | `INVALID_TOKEN` | `Token inválido o expirado` |

```json
{
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Token inválido o expirado"
  }
}
```

Las rutas `/health` y `/auth/*` son públicas y no requieren token.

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
    "photoUrl": "https://cloudinary.com"
  }
]
```

### `POST /pets`
Crea un nuevo perfil de mascota.

**Reglas de validación y valores permitidos:**
* `name`, `species`, `breed`, `ageInMonths`, `weight`: Obligatorios.
* `ageInMonths`: Número entero (`integer`) mayor o igual a 0, expresado en meses.
* `photoUrl` *(opcional)*: URL segura generada por Cloudinary (`string` o `null`).

* **Request Body:**
```json
{
  "name": "Max",
  "species": "Perro",
  "breed": "Labrador",
  "ageInMonths": 3,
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

**Reglas de validación y valores permitidos:**
* `dietType` *(obligatorio)*: `"BALANCED"` | `"SOFT"` | `"LOW_CARB"` | `"SUPPLEMENT"` | `"OTHER"`.
* `foodDescription` *(obligatorio)*: Detalle del alimento o suplementación.
* `portionGrams` *(obligatorio)*: Número mayor a 0 con la cantidad de la ración medida en gramos (ej. `150`).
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
      "dueDate": "2026-12-12"
    }
  ]
}
```

---

## 6. Espacio Reservado: Inteligencia Artificial (`/ai`)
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
