# Contrato de API - Pet Health Tracker

## Seccion 1: Autenticacion

### POST /autenticacion/registro
Registra un nuevo usuario en la plataforma.

**Autenticacion:** No requiere

**Cuerpo de la solicitud:**
```json
{
  "nombre": "Juan",
  "correo": "juan@example.com",
  "contrasena": "password123"
}
```

**Respuesta (201 Created):**
```json
{
  "usuario": {
    "id": "user-001",
    "nombre": "Juan",
    "correo": "juan@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Notas:** Devuelve 400 si el correo ya existe.

### POST /autenticacion/iniciar-sesion
Inicia sesion para un usuario existente.

**Autenticacion:** No requiere

**Cuerpo de la solicitud:**
```json
{
  "correo": "juan@example.com",
  "contrasena": "password123"
}
```

**Respuesta (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Notas:** Devuelve 401 si las credenciales son incorrectas.

## Seccion 2: Perfil de Mascotas

### GET /mascotas
Obtiene la lista de mascotas del usuario autenticado.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:** Vacio

**Respuesta (200 OK):**
```json
[
  {
    "id": "pet-001",
    "nombre_mascota": "Max",
    "especie": "Perro",
    "raza": "Golden Retriever",
    "edad": 3,
    "peso": 25,
    "url_foto": "https://example.com/max.jpg"
  }
]
```

### POST /mascotas
Crea una nueva mascota para el usuario autenticado.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:**
```json
{
  "nombre_mascota": "Lucas",
  "especie": "Gato",
  "raza": "Siamese",
  "edad": 2,
  "peso": 5,
  "url_foto": "https://example.com/lucas.jpg"
}
```

**Respuesta (201 Created):**
```json
{
  "id": "pet-002",
  "nombre_mascota": "Lucas",
  "especie": "Gato",
  "raza": "Siamese",
  "edad": 2,
  "peso": 5,
  "url_foto": "https://example.com/lucas.jpg"
}
```

### PUT /mascotas/:id_mascota
Actualiza la informacion de una mascota existente.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:**
```json
{
  "nombre_mascota": "Lucas",
  "especie": "Gato",
  "raza": "Siamese",
  "edad": 2,
  "peso": 5.5,
  "url_foto": "https://example.com/lucas_updated.jpg"
}
```

**Respuesta (200 OK):**
```json
{
  "ok": true
}
```

### DELETE /mascotas/:id_mascota
Elimina una mascota existente.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:** Vacio

**Respuesta (200 OK):**
```json
{
  "ok": true
}
```

## Seccion 3: Registro de Salud

### GET /mascotas/:id_mascota/registros-salud
Obtiene los registros de salud de una mascota.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:** Vacio

**Respuesta (200 OK):**
```json
[
  {
    "id": "reg-001",
    "tipo": "VACUNA",
    "fecha_aplicacion": "2023-05-15",
    "proxima_dosis": "2024-05-15"
  }
]
```

### POST /mascotas/:id_mascota/registros-salud
Crea un nuevo registro de salud para una mascota.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:**
```json
{
  "tipo": "VACUNA",
  "fecha_aplicacion": "2023-05-15",
  "proxima_dosis": "2024-05-15"
}
```

**Respuesta (201 Created):**
```json
{
  "id": "reg-002",
  "tipo": "VACUNA",
  "fecha_aplicacion": "2023-05-15",
  "proxima_dosis": "2024-05-15"
}
```

## Seccion 4: Seguimiento Nutricional

### GET /mascotas/:id_mascota/nutricion
Obtiene el seguimiento nutricional de una mascota.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:** Vacio

**Respuesta (200 OK):**
```json
[
  {
    "id": "nut-001",
    "tipo_dieta": "BALANCEADA",
    "descripcion_alimento": "Croquetas para perros",
    "horarios_comida": ["08:00", "16:00"],
    "recordatorio_activo": true
  }
]
```

### POST /mascotas/:id_mascota/nutricion
Crea un nuevo registro de nutricional para una mascota.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:**
```json
{
  "tipo_dieta": "BALANCEADA",
  "descripcion_alimento": "Croquetas para perros",
  "horarios_comida": ["08:00", "16:00"],
  "recordatorio_activo": true
}
```

**Respuesta (201 Created):**
```json
{
  "id": "nut-002",
  "tipo_dieta": "BALANCEADA",
  "descripcion_alimento": "Croquetas para perros",
  "horarios_comida": ["08:00", "16:00"],
  "recordatorio_activo": true
}
```

## Seccion 5: Panel

### GET /panel/resumen
Obtiene el resumen del panel de control.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:** Vacio

**Respuesta (200 OK):**
```json
{
  "total_mascotas": 2,
  "recordatorios_proximos": [
    {
      "id": "rem-001",
      "fecha_vencimiento": "2023-06-01"
    }
  ]
}
```

## Seccion 6: Espacio IA

### POST /ia/sugerencia-nutricional
Obtiene una sugerencia nutricional para una mascota.

**Autenticacion:** Requiere token

**Cuerpo de la solicitud:**
```json
{
  "id_mascota": "pet-001",
  "objetivo": "Control de peso"
}
```

**Respuesta (200 OK):**
```json
{
  "sugerencia": "Reducir porciones..."
}
```

**Notas:** A definir en conjunto con el AI Engineer del equipo.
