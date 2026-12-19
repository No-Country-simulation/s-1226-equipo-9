# Flujos de Usuario y Alcance de Datos (MVP)

> **Nota de Alcance (Diciembre):** Para garantizar una entrega estable en 3 semanas antes de QA, cada formulario define **Campos Obligatorios (MVP)** y **Campos Opcionales/Notas** para cubrir detalles clínicos reales sin bloquear el desarrollo de Backend.

---

## Flujo 1: Autenticación y Perfil de Mascota
1. **Registro / Login/ recuperación **
  * **Registro:** El usuario ingresa nombre, correo y contraseña (validada en tiempo real) -> Recibe token JWT -> Muestra notificación *Toast* (`"¡Cuenta creada con éxito!"`) -> Redirige a Dashboard.
   * **Login:** El usuario ingresa correo y contraseña -> Recibe token JWT persistido -> Redirige a Dashboard (protegido contra acceso sin sesión).
   * **Recuperación de contraseña:** Desde Login, abre modal de recuperación -> Ingresa correo -> Solicita enlace (`POST /auth/forgot-password`) -> Muestra confirmación y regresa a Login.
2. **Crear Mascota:** El usuario completa el formulario de mascota.
   * *Campos MVP:* Nombre, Especie (Perro, Gato, Otro), Raza, Edad (en meses enteros, `ageInMonths`), Peso (kg), Foto (URL de Cloudinary o archivo opcional).

   
## Flujo 2: Registro de Salud (Vacunas, Desparasitación, Citas)
1. El usuario selecciona una mascota y hace clic en **"Agregar Registro Médico"**.
2. Selecciona la categoría (`type`): `VACCINE` | `DEWORMING` | `VET_VISIT`.
3. Completa los datos según la categoría:
   * **Vacuna (`VACCINE`):** Nombre comercial/vacuna *(obligatorio)*, Fecha de aplicación *(obligatorio)*, Fecha próximo refuerzo *(opcional - dispara recordatorio)*.
   * **Desparasitación (`DEWORMING`):** Nombre del producto *(obligatorio)*, Dosis *(opcional)*, Fecha de aplicación *(obligatorio)*, Próxima dosis *(opcional)*.
   * **Cita Veterinaria (`VET_VISIT`):** Motivo de consulta (`GENERAL`, `FOLLOW_UP`, `SURGERY`, `URGENCY`) *(obligatorio solo para esta categoría; omisible/null en vacunas y desparasitación)*, Título/Resumen *(obligatorio)*, Fecha *(obligatorio)*, Notas/Tratamiento/Analgésicos *(campo de texto libre opcional)*, Archivo adjunto *(opcional)*.

## Flujo 3: Seguimiento Nutricional
1. El usuario entra a la pestaña **Nutrición** de su mascota.
2. Crea un registro de dieta o comida:
   * *Campos MVP:* Tipo de dieta (`BALANCED`, `SOFT`, `LOW_CARB`, `SUPPLEMENT`, `OTHER`) *(obligatorio)*, Descripción/Alimento *(obligatorio)*, Horarios de alimentación *(obligatorio)*, Activar recordatorio *(booleano, obligatorio)*.

## Flujo 4: Calendario y Recordatorios Automáticos
1. Todos los eventos con "Fecha próxima" (refuerzos de vacunas, citas futuras, horarios de comida) se renderizan automáticamente en el **Calendario**.
2. El sistema muestra alertas visuales en el **Dashboard** para eventos dentro de los próximos 7 días.
