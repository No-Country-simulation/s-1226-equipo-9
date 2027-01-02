# Reglas de Negocio y Validaciones (MVP) - Pet Health Tracker

> **Propósito:** Documentar las definiciones funcionales, validaciones de formularios, mensajes de error y comportamiento de datos acordados para el MVP, sirviendo como guía única para **Frontend, Backend y QA**.

---

## 1. Autenticación y Gestión de Contraseñas

* **Reglas de contraseña:**
  * Longitud mínima: **8 caracteres**.
  * Longitud máxima: **50 caracteres**.
  * Complejidad: Debe incluir al menos **una letra mayúscula**, **una minúscula** y **un número** (no se exigen caracteres especiales para reducir fricción en el registro).
* **Validación en tiempo real (Bloqueo de envío):** Si el campo de correo o contraseña está vacío o no cumple el formato, el botón de envío se bloquea en Frontend y muestra un mensaje de error debajo del campo correspondiente.
* **Mensajes de error en Login:** Por seguridad estándar, tanto si la contraseña es incorrecta como si el correo no existe en la base de datos, se muestra el mismo mensaje genérico: `"Correo o contraseña incorrectos"`.
* **Feedback al registrarse exitosamente:** Se muestra una notificación tipo *Toast* verde (`"¡Cuenta creada con éxito!"`) y se redirige automáticamente al **Dashboard** con la sesión iniciada.
* **Recuperación de contraseña:** El modal solicita el correo mediante `POST /auth/forgot-password` y muestra una respuesta genérica, exista o no la cuenta. El enlace recibido vence a los 30 minutos, es de un solo uso y una nueva solicitud invalida el anterior. En `/reset-password` se valida y confirma la nueva contraseña antes de enviarla con `POST /auth/reset-password`.
* **Invalidación de sesiones:** Un restablecimiento de contraseña exitoso invalida todos los tokens JWT emitidos antes para ese usuario; las rutas privadas responden `401 INVALID_TOKEN` y el usuario debe volver a iniciar sesión con la nueva contraseña. Los intentos fallidos no invalidan sesiones legítimas y las sesiones de otros usuarios no se ven afectadas. Ante un `401`, Frontend descarta el token y redirige a Login.
* **Modo simulado:** Con `VITE_USE_MOCKS=true` la solicitud es simulada y no envía correos; el restablecimiento no está disponible. Para el flujo real se requiere desactivar los mocks y configurar `FRONTEND_URL` y el correo de la API.

---

## 2. Perfil de Mascotas (`/pets`)

* **Especies soportadas:** `Perro`, `Gato` y `Otro`.
* **Uniformidad del formulario:** El formulario de creación y edición **es idéntico para todas las especies** (no cambian ni se ocultan campos según el tipo de animal).
* **Campos Obligatorios vs. Opcionales:**
  * **Obligatorios** *(identificados visualmente con `*` en su etiqueta)*: Nombre, Especie, Raza, Edad (expresada en meses enteros, ej. 6, 14) y Peso (kg).
  * **Opcionales:** Fotografía de la mascota (se sube directamente desde Frontend a **Cloudinary** y se envía la URL resultante al servidor) y antecedentes de salud (`healthBackground`): condiciones diagnosticadas, alergias o reacciones conocidas y medicación actual.
  * **Comportamiento ante datos faltantes:** Si falta algún dato obligatorio, se impide el envío del formulario y se resalta cada campo faltante con el mensaje `"Este campo es obligatorio"`.
* **Edición de perfil:** En el MVP **todos los datos** del perfil de la mascota son editables.
* **Antecedentes de salud dentro del perfil:** Las enfermedades o condiciones diagnosticadas, alergias o reacciones conocidas y medicación actual pertenecen al perfil de la mascota. Son datos opcionales, pueden registrarse durante el alta o después y pueden editarse sin crear un registro médico.
  * Se permite registrar más de una condición, alergia o medicación.
  * Cada condición puede incluir nombre, fecha aproximada de diagnóstico (`YYYY-MM`), estado (`ACTIVE`, `CONTROLLED`, `RESOLVED`) y notas. Si no se informa el estado, se guarda como `ACTIVE`.
  * La actualización de antecedentes reemplaza el bloque completo y es independiente de los registros médicos; no crea vacunas, desparasitaciones ni visitas veterinarias.
  * Las alergias y medicaciones se presentan como información declarada por la persona usuaria; la app no diagnostica ni recomienda tratamientos.
  * Estos antecedentes no reemplazan vacunas, desparasitaciones ni visitas veterinarias del historial de salud.
* **Eliminación de perfil con historial:**
  * Sí se permite eliminar una mascota aunque tenga registros médicos o nutricionales asociados.
  * **Confirmación obligatoria:** Antes de ejecutar el borrado, se despliega un modal de advertencia (`"¿Estás seguro de eliminar a [Nombre]? Se perderá todo su historial médico y nutricional"`).
  * Al confirmar, el Backend elimina el perfil y sus registros asociados en cascada.

---

## 3. Profesionales y clínicas (`/professionals`)

* **Propiedad y privacidad:** Cada profesional pertenece al usuario autenticado y no puede consultarse, editarse ni asignarse desde otra cuenta.
* **Campos MVP:** `name`, `type`, `phone` y `address` son obligatorios. `type` solo admite `VETERINARIAN` o `CLINIC`.
* **Campos opcionales:** `email`, `website` y `notes` pueden omitirse si no forman parte del alcance aprobado.
* **Validación:** No se exige un formato telefónico internacional único; se aceptan números con código de país, espacios, guiones y paréntesis. El nombre y la dirección no pueden quedar vacíos.
* **Eliminación:** El borrado requiere confirmación y no elimina turnos ni registros de salud. Si existe un turno asociado, el backend debe conservar un snapshot de nombre, teléfono y dirección para proteger el contexto histórico, o definir explícitamente otra estrategia antes de implementar.

## 4. Turnos veterinarios (`/appointments`)

* **Separación conceptual:** Un turno futuro no es un registro médico realizado. Los turnos se modelan aparte de `VET_VISIT`.
* **Campos obligatorios:** `petId`, `title` o motivo breve, `scheduledAt` y `status`.
* **Estados permitidos:** `PENDING`, `COMPLETED`, `CANCELLED`, `RESCHEDULED`.
* **Profesional opcional:** Un turno puede crearse sin `professionalId`; si se informa, el profesional debe pertenecer al usuario autenticado.
* **Transición a realizado:** Solo un turno `PENDING` o `RESCHEDULED` puede marcarse como `COMPLETED`. La app debe pedir confirmación antes de crear o vincular el registro `VET_VISIT`.
* **Reprogramación:** Reprogramar actualiza fecha/hora y conserva el historial de cambios si el backend decide auditarlo; no debe crear recordatorios duplicados.
* **Cancelación:** Un turno `CANCELLED` deja de aparecer como próximo, pero permanece consultable en el historial de turnos.
* **Recordatorios:** Los turnos pendientes o reprogramados futuros generan recordatorio; los cancelados no. El Dashboard prioriza eventos dentro de los próximos 7 días y marca como vencidos los pendientes cuya fecha ya pasó.

## 5. Registro de Salud (`/health-records`)

* **Categorías disponibles:** `Vacuna` (`VACCINE`), `Desparasitación` (`DEWORMING`) y `Visita Veterinaria` (`VET_VISIT`).
* **Validación condicional:**
  * El campo **Motivo de consulta** (`visitReason`) es **obligatorio únicamente** cuando la categoría es `VET_VISIT` (`GENERAL`, `FOLLOW_UP`, `SURGERY`, `URGENCY`).
  * El campo **Dosis** (`dosage`) es opcional (habilitado para desparasitaciones).
  * Los archivos adjuntos (recetas o cartillas) son opcionales y se gestionan vía **Cloudinary**.

---

## 6. Seguimiento Nutricional, Horarios y Zonas Horarias

* **Formato de hora:** Todos los horarios de alimentación y recordatorios se registran y visualizan en **formato 24 horas (`HH:mm`)** (ejemplo: `08:00`, `20:30`).
* **Unidad de medida de raciones:** La cantidad de alimento de cada plan nutricional se registra en **gramos (`portionGrams`)**.
* **Manejo de Zonas Horarias (Multi-país):**
  * **Backend (PostgreSQL en Neon):** Almacena todas las fechas y marcas de tiempo en formato estándar **UTC (ISO 8601)**.
  * **Frontend:** Convierte y muestra automáticamente las fechas y alertas según la **zona horaria local del navegador** del usuario (`Intl.DateTimeFormat`), garantizando consistencia sin importar el país desde donde se conecte el usuario.
