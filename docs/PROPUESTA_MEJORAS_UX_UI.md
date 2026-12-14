# Propuesta para conversar: mejoras de UX/UI y alcance funcional

**Proyecto:** Pet Health Tracker
**Objetivo:** Reunir ideas para conversar sobre el alta de mascotas, el seguimiento de salud y la gestión de turnos veterinarios.
**Estado:** Propuesta funcional ampliada; requiere confirmación de alcance antes de considerarse compromiso del MVP.

---

## Contexto

La documentación actual plantea una app mobile-first para gestionar perfiles de mascotas, vacunas, desparasitaciones, visitas veterinarias, nutrición y recordatorios. El alta de mascota contempla como obligatorios nombre, especie, raza, edad y peso; la foto es opcional.

En el flujo de salud, `VET_VISIT` cubre una visita veterinaria con motivo, título, fecha, notas y adjunto opcional. Para evitar mezclar una consulta ya realizada con un compromiso futuro, se propone modelar los **turnos** por separado y conservar `VET_VISIT` para el historial. Los turnos podrán vincularse con un profesional guardado por el usuario.

## 1. Antecedentes de salud dentro del perfil de la mascota

Se propone sumar dentro del perfil de la mascota un bloque opcional, por ejemplo **“Salud y cuidados importantes”**, sin hacer más largo ni obligatorio el alta básica. Puede mostrarse durante el alta y también desde la edición del perfil.

Preguntas y datos posibles:

- **¿Tiene alguna condición o enfermedad diagnosticada?** Sí / No / No sé.
- Si responde que sí: nombre de la condición, fecha aproximada del diagnóstico, estado —activa, controlada o resuelta— y notas.
- **Alergias o reacciones conocidas.**
- **Medicación actual**, con notas sobre frecuencia o indicaciones, si la persona las conoce.
- Veterinaria/o de referencia y teléfono, como datos opcionales.

### Consideraciones de UX

- Permitir registrar más de una condición.
- Mantener estas preguntas como opcionales y permitir completar o editar la información después.
- Diferenciar condiciones de salud de consultas puntuales: una enfermedad o alergia es un antecedente del perfil y no lo mismo que una visita veterinaria del historial.
- Presentar la información como antecedentes cargados por la persona usuaria, no como diagnóstico o recomendación médica de la app.

## 2. Profesionales y clínicas guardados

Se propone agregar una sección **“Profesionales”** o **“Mis veterinarias y clínicas”** para que cada usuario pueda guardar lugares o profesionales que visite o quiera tener disponibles. No se trata de un directorio público ni implica validar la matrícula o los datos: es una agenda personal.

### Datos sugeridos

- **Nombre** de la veterinaria, clínica o profesional (obligatorio).
- **Tipo:** `VETERINARIAN` o `CLINIC` (obligatorio).
- **Teléfono** (obligatorio para el MVP, con formato flexible para permitir códigos de país).
- **Dirección** (obligatoria para facilitar la visita).
- Email, sitio web y notas (opcionales, si el equipo considera que no sobrecargan el formulario).

### Comportamiento esperado

- El usuario puede crear, editar, consultar y eliminar sus profesionales guardados.
- Los profesionales pertenecen exclusivamente al usuario autenticado; no son visibles para otras cuentas.
- Al crear o editar un turno, el usuario puede seleccionar un profesional existente o continuar sin asignarlo.
- El turno debe guardar la referencia al profesional, no duplicar nombre, teléfono y dirección. Si los datos cambian, el turno muestra la información actual del profesional.
- El sistema debe permitir eliminar un profesional sin borrar turnos ni historial. En ese caso, el vínculo queda vacío y los datos históricos del turno deberían conservarse como **snapshot** para no perder la información que ayudaba a identificar dónde era la cita.

> **Decisión a confirmar:** si el MVP necesita email, sitio web y notas del profesional. Nombre, tipo, teléfono y dirección cubren la necesidad original con menor complejidad.

## 3. Diferenciar turnos futuros de visitas realizadas

Para que el calendario y los recordatorios representen correctamente la cita, se propone conversar si el turno necesita datos y estados propios.

### Datos posibles de un turno

- Mascota.
- Motivo de la consulta.
- Fecha y hora.
- Profesional o clínica guardado, opcional.
- Notas para preparar la consulta.
- Estado: **pendiente, realizado, cancelado o reprogramado**.
- Recordatorio activado y anticipación del aviso, si el equipo decide ofrecer configuración por turno.

Al marcar un turno como realizado, se podría crear o completar un registro `VET_VISIT` en el historial médico, conservando el vínculo con el turno. Para el MVP se recomienda pedir confirmación y permitir cargar resumen, tratamiento, indicaciones y archivos, sin obligar a completar datos clínicos. La reserva online, la integración con agendas de clínicas y la validación de profesionales quedan fuera del MVP.

## 4. Recordatorios accionables

La documentación ya propone mostrar alertas en el Dashboard para eventos de los próximos siete días. Como mejora, cada recordatorio podría incluir:

- Nombre de la mascota y tipo de evento.
- Fecha y, cuando corresponda, hora.
- Una acción clara: **ver detalle, marcar como hecho o reprogramar**.
- Indicadores para eventos próximos o vencidos.
- En un turno: profesional o clínica, teléfono y dirección, cuando exista un profesional asociado.

Conviene priorizar turnos, refuerzos de vacunas y desparasitaciones, evitando que las alertas se confundan entre distintas mascotas.

## 5. Historial de salud consultable

Se propone una cronología por mascota que reúna vacunas, desparasitaciones y visitas. Para cada registro podría mostrarse fecha, título, notas y archivos adjuntos.

Cuando el historial crezca, filtros por tipo y fecha ayudarían a encontrar rápidamente una receta o una consulta anterior.

## 6. Datos opcionales del perfil

Además de los campos actuales, podrían considerarse para completar más adelante:

- Sexo.
- Si está castrada/o.
- Fecha de nacimiento, como alternativa más precisa a la edad en meses.
- Número de microchip.

La sugerencia es no volver obligatorios estos datos para crear el perfil inicial.

## 7. Estados vacíos y acciones principales

Sería útil revisar qué ve la persona cuando todavía no tiene mascotas, registros médicos o turnos. Cada estado vacío debería explicar brevemente qué puede hacer y ofrecer una acción principal, por ejemplo **“Agregar mi primera mascota”** o **“Registrar una vacuna”**.

También conviene contemplar mensajes claros para errores de carga, edición y confirmación de eliminación. Las reglas actuales ya requieren advertir que al eliminar una mascota se perderá su historial.

## 8. Priorización sugerida para conversar

1. **Turnos futuros separados conceptualmente de las visitas realizadas**, con estado, recordatorios y profesional asociado.
2. **Agenda personal de profesionales y clínicas**, con nombre, teléfono y dirección reutilizables.
3. **Antecedentes, alergias y medicación opcionales** en el perfil de mascota.
4. **Alertas del Dashboard con acciones** para ver, completar o reprogramar.
5. **Cronología de salud** con notas y archivos adjuntos.
6. Datos complementarios del perfil y funciones futuras, como compartir el acceso con otros cuidadores o reservar directamente con clínicas.

## Preguntas para la conversación

- ¿Queremos que la condición de salud se cargue durante el alta, o preferimos ofrecerlo como un paso opcional posterior?
- ¿Qué información mínima necesitamos para que un turno pendiente sea útil?
- ¿Un turno marcado como realizado debería convertirse en una visita del historial o vincularse a ella?
- ¿Qué recordatorios son imprescindibles para el MVP y cuáles podemos dejar para una iteración futura?
- ¿Qué campos clínicos conviene mantener como notas libres para no sobrecargar el modelo y el formulario?
- ¿Nombre, tipo, teléfono y dirección son suficientes para el profesional del MVP? ¿Necesitamos también email, sitio web o notas?
- ¿Al eliminar un profesional conservamos una copia de sus datos en el turno para proteger el historial, o alcanza con mostrar que el profesional ya no está disponible?
- ¿Un turno realizado crea automáticamente un `VET_VISIT` o primero debe pedir confirmación y permitir editar el resumen?

---

Estas ideas complementan los flujos y reglas ya documentados. Antes de incorporarlas al MVP, conviene acordar el alcance con diseño, frontend, backend y QA para mantener alineados los formularios, el modelo de datos y el contrato de API. En particular, el apartado de profesionales agrega una entidad propia y no debería resolverse copiando datos manualmente dentro de cada turno.
