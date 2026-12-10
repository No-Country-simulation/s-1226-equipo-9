# Guía de Colaboración y Tablero - Pet Health Tracker

## 1. Convención de Prefijos en Tickets y Ramas
Para identificar rápido el área responsable en GitHub Projects, usamos estos prefijos en los títulos de los issues:

* **`[FE-XX]` (Frontend):** Vistas, componentes React, estilos y consumo de API (`/web`).
* **`[BE-XX]` (Backend):** Endpoints REST, base de datos en Neon y lógica de servidor (`/api`).
* **`[AI-XX]` (Inteligencia Artificial):** Prompts y recomendaciones clínicas/nutricionales.
* **`[QA-XX]` (Quality Assurance):** Matriz de casos de prueba y reporte de hallazgos.
* **`[OPS-XX]` (Operations):** Configuración de repositorio, protección de ramas y despliegues.

**Ejemplo:** Issue `[FE-04] Registro y listado de vacunas` → Rama `feature/fe-04-health-vaccines`.

---

## 2. Etiquetas (Labels)
* **Por Área:** `frontend`, `backend`, `ai`, `qa`, `ops`
* **Por Tipo:** `enhancement` (nueva función), `bug` (error), `documentation`
* **Por Prioridad QA:** 
  * `Crítico`: Bloquea el flujo principal (ej. impide login o guardar mascota). Atención inmediata.
  * `Menor`: Detalle visual o de texto que no impide usar la app. Se agrupa para pulido semanal.
