# Flujos de Usuario y Alcance de Datos (MVP)

> **Nota de Alcance (Diciembre):** Para garantizar una entrega estable en 3 semanas antes de QA, cada formulario define **Campos Obligatorios (MVP)** y **Campos Opcionales/Notas** para cubrir detalles clínicos reales sin bloquear el desarrollo de Backend.

---

## Flujo 1: Autenticación y Perfil de Mascota
1. **Registro / Login:** El usuario ingresa correo y contraseña -> Recibe token JWT -> Redirige a Dashboard.
2. **Crear Mascota:** El usuario completa el formulario de mascota.
   * *Campos MVP:* Nombre, Especie (Perro, Gato, Otro), Raza, Edad (o fecha nacimiento), Peso (kg), Foto (URL o archivo).

## Flujo 2: Registro de Salud (Vacunas, Desparasitación, Citas)
1. El usuario selecciona una mascota y hace clic en **"Agregar Registro Médico"**.
2. Selecciona la categoría: `Vacuna` | `Desparasitación` | `Consulta Veterinaria`.
3. Completa los datos según la categoría:
   * **Vacuna:** Nombre comercial/vacuna *(req)*, Fecha de aplicación *(req)*, Fecha próximo refuerzo *(opcional - dispara recordatorio)*.
   * **Desparasitación:** Nombre del producto *(req)*, Dosis *(opcional)*, Fecha de aplicación *(req)*, Próxima dosis *(opcional)*.
   * **Cita Veterinaria:** Motivo (`Consulta general`, `Seguimiento`, `Esterilización/Cirugía`, `Urgencia/Lesión`) *(req)*, Fecha *(req)*, Notas/Tratamiento/Analgésicos *(campo de texto libre opcional)*, Archivo adjunto *(opcional)*.

## Flujo 3: Seguimiento Nutricional
1. El usuario entra a la pestaña **Nutrición** de su mascota.
2. Crea un registro de dieta o comida:
   * *Campos MVP:* Tipo de dieta (`Balanceada`, `Blanda`, `Baja en carbohidratos`, `Suplementación`, `Otra`), Descripción/Alimento *(req)*, Horarios de alimentación *(req)*, Activar recordatorio *(booleano)*.

## Flujo 4: Calendario y Recordatorios Automáticos
1. Todos los eventos con "Fecha próxima" (refuerzos de vacunas, citas futuras, horarios de comida) se renderizan automáticamente en el **Calendario**.
2. El sistema muestra alertas visuales en el **Dashboard** para eventos dentro de los próximos 7 días.
