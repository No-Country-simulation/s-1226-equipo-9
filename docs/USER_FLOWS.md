# Flujos de Usuario y Alcance de Datos (MVP)

> **Nota de Alcance (Diciembre):** Para garantizar una entrega estable en 3 semanas antes de QA, cada formulario define **Campos Obligatorios (MVP)** y **Campos Opcionales/Notas** para cubrir detalles clínicos reales sin bloquear el desarrollo de Backend.

---

## Flujo 1: Autenticación y Perfil de Mascota
1. **Registro / Login/ recuperación **
  * **Registro:** El usuario ingresa nombre, correo y contraseña (validada en tiempo real) -> Recibe token JWT -> Muestra notificación *Toast* (`"¡Cuenta creada con éxito!"`) -> Redirige a Dashboard.
   * **Login:** El usuario ingresa correo y contraseña -> Recibe token JWT persistido -> Redirige a Dashboard (protegido contra acceso sin sesión).
   * **Recuperación de contraseña:** Desde Login, abre el modal e ingresa su correo -> Solicita enlace (`POST /auth/forgot-password`) y ve una confirmación genérica -> Si el correo está registrado, recibe un enlace válido por 30 minutos -> Abre `/reset-password?token=...`, ingresa y confirma la nueva contraseña -> El frontend envía `POST /auth/reset-password` y muestra la confirmación para volver a Login. Si el enlace es inválido o expiró, debe solicitar uno nuevo. Un restablecimiento exitoso invalida todas las sesiones anteriores del usuario: los tokens previos reciben `401` y el usuario debe iniciar sesión nuevamente con la nueva contraseña. Los intentos fallidos no cierran sesiones legítimas.
2. **Crear Mascota:** El usuario completa el formulario de mascota.
   * *Campos MVP:* Nombre, Especie (Perro, Gato, Otro), Raza, Edad (en meses enteros, `ageInMonths`), Peso (kg), Foto (URL de Cloudinary o archivo opcional).

   
## Flujo 2: Registro de Salud (Vacunas, Desparasitación, Citas)
   * *Campos MVP:* Nombre, Especie (Perro, Gato, Otro), Raza, Edad (o fecha nacimiento), Peso (kg), Foto (URL o archivo opcional).
   * *Antecedentes de salud opcionales:* Enfermedades o condiciones diagnosticadas, alergias o reacciones conocidas y medicación actual.
   Los antecedentes pueden completarse durante el alta o editarse posteriormente desde el perfil de la mascota. No son obligatorios para crearla.

## Flujo 3: Profesionales y clínicas guardados
1. El usuario entra a **Profesionales** desde la navegación principal.
2. Consulta sus profesionales guardados o ve un estado vacío con la acción **"Agregar profesional"**.
3. Crea o edita un registro con:
   * *Campos MVP:* Nombre, Tipo (`VETERINARIAN` | `CLINIC`), Teléfono y Dirección.
   * *Campos opcionales:* Email, sitio web y notas, si se aprueban para el MVP.
4. Puede eliminar un profesional mediante confirmación. La eliminación no borra turnos ni registros médicos asociados.

## Flujo 4: Registro de Salud (Vacunas, Desparasitación, Visitas)
1. El usuario selecciona una mascota y hace clic en **"Agregar Registro Médico"**.
2. Selecciona la categoría (`type`): `VACCINE` | `DEWORMING` | `VET_VISIT`.
3. Completa los datos según la categoría:
   * **Vacuna (`VACCINE`):** Nombre comercial/vacuna *(obligatorio)*, Fecha de aplicación *(obligatorio)*, Fecha próximo refuerzo *(opcional - dispara recordatorio)*.
   * **Desparasitación (`DEWORMING`):** Nombre del producto *(obligatorio)*, Dosis *(opcional)*, Fecha de aplicación *(obligatorio)*, Próxima dosis *(opcional)*.
   * **Visita realizada (`VET_VISIT`):** Motivo de consulta (`GENERAL`, `FOLLOW_UP`, `SURGERY`, `URGENCY`) *(obligatorio)*, Título/Resumen *(obligatorio)*, Fecha *(obligatorio)*, Notas/Tratamiento/Analgésicos *(opcional)*, Archivo adjunto *(opcional)*.

## Flujo 5: Gestión de turnos veterinarios
1. El usuario selecciona una mascota y elige **"Agregar turno"**.
2. Completa motivo, fecha y hora, notas de preparación y, opcionalmente, selecciona un profesional guardado.
3. El turno se crea con estado `PENDING` y aparece en el calendario y en los recordatorios.
4. Desde el detalle puede marcarlo como realizado, cancelarlo o reprogramarlo.
5. Al marcarlo como realizado, la app solicita confirmación para crear o completar una visita `VET_VISIT` vinculada, sin obligar a cargar datos clínicos.

## Flujo 6: Seguimiento Nutricional
1. El usuario entra a la pestaña **Nutrición** de su mascota.
2. Crea un registro de dieta o comida:
   * *Campos MVP:* Tipo de dieta (`BALANCED`, `SOFT`, `LOW_CARB`, `SUPPLEMENT`, `OTHER`) *(obligatorio)*, Descripción/Alimento *(obligatorio)*, Horarios de alimentación *(obligatorio)*, Activar recordatorio *(booleano, obligatorio)*.

## Flujo 7: Calendario y Recordatorios Automáticos
1. Todos los eventos con "Fecha próxima" (refuerzos de vacunas, citas futuras, horarios de comida) se renderizan automáticamente en el **Calendario**.
2. El sistema muestra alertas visuales en el **Dashboard** para eventos dentro de los próximos 7 días, identificando mascota, tipo de evento y estado.
3. Los recordatorios de turnos muestran, cuando existe, nombre del profesional, teléfono y dirección, y permiten **ver detalle**, **marcar como realizado** o **reprogramar**.
