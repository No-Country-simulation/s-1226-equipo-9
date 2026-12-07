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
* **Request Body:**
```json
{
  "type": "VACCINE", // Enum: "VACCINE" | "DEWORMING" | "VET_VISIT"
  "title": "Vacuna Séxtuple", // Nombre comercial o motivo de consulta
  "visitReason": null, // Opcional si type="VET_VISIT": "GENERAL" | "FOLLOW_UP" | "SURGERY" | "URGENCY"
  "dosage": null, // Opcional (útil para desparasitantes)
  "appliedDate": "2026-12-07",
  "nextDueDate": "2027-12-07", // Opcional: si existe, genera recordatorio automático
  "notes": "Aplicada sin reacciones adversas. Dr. Pérez (Tel: 555-1234).",
  "attachmentUrl": null // Opcional: URL de receta o cartilla
}
```
* **Response (`201 Created`):** Registro creado con su `id`.

---

## 4. Seguimiento Nutricional (`/pets/:petId/nutrition`)

### `GET /pets/:petId/nutrition`
Obtiene los planes alimenticios activos de la mascota.

### `POST /pets/:petId/nutrition`
Registra una dieta y sus horarios.
* **Request Body:**
```json
{
  "dietType": "LOW_CARB", // Enum: "BALANCED" | "SOFT" | "LOW_CARB" | "SUPPLEMENT" | "OTHER"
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
      "dueDate": "2026-12-12"
    }
  ]
}
```

---

## 6. Espacio Reservado: Inteligencia Artificial (`/ai`)
*(A definir en conjunto con el AI Engineer del equipo)*

### `POST /ai/nutrition-suggestion` *(Ejemplo sugerido)*
* **Request Body:** `{ "petId": "pet-001", "goal": "Control de peso" }`
* **Response (`200 OK`):** `{ "suggestion": "Texto o JSON estructurado con recomendación..." }`
