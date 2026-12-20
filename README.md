# 🐾 Pet Health Tracker

Plataforma web *mobile-first* para que los dueños de mascotas gestionen de forma centralizada la salud, vacunación, nutrición y recordatorios médicos de sus animales de compañía.

---

## 🚀 Stack Tecnológico

* **Frontend:** React, TypeScript, Tailwind CSS.
* **Backend:** Node.js, Express, TypeScript, Prisma ORM.
* **Base de Datos:** PostgreSQL (Docker para desarrollo local y Neon para entorno compartido).
* **QA & Testing:** Postman, Playwright.
* **Documentación API:** Swagger / OpenAPI.
* **Infraestructura:** Docker, Docker Compose.

---

## 📚 Documentación del Proyecto

Para mantener una comunicación clara entre Frontend, Backend, AI y QA, toda la documentación técnica vive en la carpeta `/docs`:

* 🏗️ **[Arquitectura Frontend (`ARCHITECTURE.md`)](./docs/ARCHITECTURE.md):** Estructura de carpetas, división de módulos y reglas de Git/PRs.
* 🔄 **[Flujos de Usuario (`USER_FLOWS.md`)](./docs/USER_FLOWS.md):** Recorridos principales de la aplicación y definición de campos MVP.
* 🔌 **[Contrato de API (`API_CONTRACT.md`)](./docs/API_CONTRACT.md):** Especificación de endpoints, métodos y ejemplos de JSON (Request/Response).
* 📋 **[Reglas de Negocio (`BUSINESS_RULES.md`)](./docs/BUSINESS_RULES.md):** Validaciones de formularios, mensajes de error y manejo de zonas horarias para QA.
* 🎨 **[Propuesta de mejoras UX/UI (`PROPUESTA_MEJORAS_UX_UI.md`)](./docs/PROPUESTA_MEJORAS_UX_UI.md):** Mejoras propuestas para antecedentes, profesionales, turnos, recordatorios e historial.
* 🔎 **[Documentación interactiva de la API (`SWAGGER.md`)](./docs/SWAGGER.md):** Instrucciones para acceder a Swagger UI, consultar los endpoints y mantener actualizada la especificación OpenAPI.

---

## ⚙️ Instalación y Ejecución Local

1. **Clonar el repositorio:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd pet-health-tracker
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz basado en `.env.example`:
   ```env
   VITE_API_URL=http://localhost:3000/api/v1
   ```

4. **Levantar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

---

## 🤝 Flujo de Colaboración

1. Revisa el tablero de tareas asignadas antes de tomar un *issue*.
2. Crea una rama desde `develop` siguiendo el formato `feature/nombre-modulo`.
3. Asegúrate de que tu código pase el *linter* antes de abrir un Pull Request.
4. Solicita revisión de al menos un compañero de área antes de hacer *merge*.
