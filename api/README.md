# Pet Health Tracker – Backend API

API REST de **Pet Health Tracker**, una plataforma orientada a la gestión y seguimiento de la salud de las mascotas.

Este servicio proporciona la lógica de negocio, autenticación, persistencia de datos y endpoints necesarios para la integración con el Frontend.

---

## 🚀 Stack Tecnológico

| Tecnología              | Descripción                             |
| ----------------------- | --------------------------------------- |
| Node.js                 | Entorno de ejecución                    |
| Express 5               | Framework para API REST                 |
| TypeScript              | Lenguaje de desarrollo                  |
| PostgreSQL              | Base de datos relacional                |
| Neon                    | Servicio de PostgreSQL en la nube       |
| Prisma ORM 7            | ORM y gestión de acceso a datos         |
| Cloudinary              | Almacenamiento de imágenes y documentos |
| Zod                     | Validación de datos                     |
| JWT                     | Autenticación mediante tokens           |
| bcrypt                  | Hash de contraseñas                     |
| CORS                    | Control de acceso entre orígenes        |
| Helmet                  | Encabezados HTTP de seguridad           |
| Express Rate Limit      | Limitación de solicitudes HTTP          |
| Docker / Docker Compose | Entorno local de base de datos          |
| Swagger / OpenAPI       | Documentación interactiva de la API     |
| Vitest                  | Framework de pruebas automatizadas      |
| Supertest               | Pruebas de endpoints HTTP               |
| GitHub Actions          | Integración continua (CI)               |

---

## 📁 Estructura del proyecto

```text
api/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── src/
│   ├── modules/
│   │   └── pets/
│   │       ├── pets.controller.ts
│   │       ├── pets.routes.ts
│   │       ├── pets.service.ts
│   │       ├── pets.types.ts
│   │       └── pets.validation.ts
│   │
│   ├── config/
│   ├── controllers/
│   ├── docs/
│   ├── errors/
│   ├── generated/
│   ├── middlewares/
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── index.ts
│   ├── services/
│   ├── types/
│   ├── utils/
│   ├── validators/
│   ├── app.ts
│   └── server.ts
│
├── tests/
├── .env.example
├── package.json
├── package-lock.json
├── prisma.config.ts
└── tsconfig.json
```

### Organización modular

El backend adopta una arquitectura modular por dominio.

Cada módulo agrupa sus rutas, controladores, servicios, validaciones y tipos. Los componentes compartidos, como middlewares, configuración, errores y utilidades, permanecen fuera de los módulos.

---

## ⚙️ Requisitos previos

Antes de comenzar, asegurarse de tener instalado:

- Node.js (versión compatible con el proyecto).
- npm.
- Git.
- Docker Desktop.
- Docker Compose.
- Acceso al repositorio de GitHub.

---

## 🔧 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/No-Country-simulation/s-1226-equipo-9.git
```

### 2. Ingresar a la carpeta Backend

```bash
cd s-1226-equipo-9/api
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar variables de entorno

Crear los archivos de configuración a partir de la plantilla:

**PowerShell:**

```powershell
Copy-Item .env.example .env.local
Copy-Item .env.example .env.neon
```

Completar cada archivo con las credenciales correspondientes.

No compartir ni subir archivos `.env` al repositorio.

---

## 🐳 Base de datos local con Docker

El entorno local utiliza PostgreSQL mediante Docker Compose.

Desde la raíz del repositorio:

```bash
docker compose up -d
```

Verificar el estado de los contenedores:

```bash
docker compose ps
```

Para detener los servicios:

```bash
docker compose down
```

Los datos deben persistir mediante el volumen configurado en Docker Compose.

> Consultar el `docker-compose.yml` para conocer el nombre del servicio, puerto, usuario, contraseña y nombre de la base de datos.

---

## 🗄️ Configuración de base de datos

El proyecto contempla dos entornos de conexión:

| Entorno    | Base de datos        | Archivo      |
| ---------- | -------------------- | ------------ |
| Local      | PostgreSQL en Docker | `.env.local` |
| Compartido | PostgreSQL en Neon   | `.env.neon`  |

### Desarrollo local

```bash
npm run dev:local
```

### Desarrollo con Neon

```bash
npm run dev:neon
```

### Entorno predeterminado

```bash
npm run dev
```

El comando predeterminado utiliza PostgreSQL local mediante Docker.

---

## 🔄 Prisma ORM

Prisma se utiliza para gestionar el esquema de datos, las migraciones y el acceso a PostgreSQL.

### Ejecutar migraciones existentes

```bash
npx prisma migrate deploy
```

### Crear una nueva migración durante el desarrollo

```bash
npx prisma migrate dev --name nombre_migracion
```

### Generar Prisma Client

```bash
npx prisma generate
```

### Abrir Prisma Studio

```bash
npx prisma studio
```

### Ejecutar el seed de desarrollo

El seed genera usuarios, mascotas, antecedentes de salud, registros médicos, planes nutricionales, profesionales y turnos de ejemplo para desarrollo, QA y demostraciones.

Requisitos:

- Tener las migraciones aplicadas en la base de datos de destino.
- Ejecutar únicamente con `NODE_ENV=development` o `NODE_ENV=test`.
- Verificar que `DIRECT_URL`/`DATABASE_URL` apunten a la base local o de desarrollo autorizada.

Comando desde `api/`:

```bash
npx prisma db seed
```

El script se niega a ejecutarse si `NODE_ENV` es `production` o distinto de `development`/`test`.

#### Usuarios demo

Todos usan la contraseña de prueba `DemoPass123` (solo para entornos autorizados):

| Email                    | Nombre      | Mascotas   |
| ------------------------ | ----------- | ---------- |
| `ana.demo@example.com`   | Ana Torres  | Luna, Milo |
| `bruno.demo@example.com` | Bruno Gómez | Rocky      |
| `carla.demo@example.com` | Carla Díaz  | Nala       |

El seed usa IDs determinísticos y `upsert`: repetir la ejecución no duplica registros y solo crea o actualiza los registros propios del seed. No elimina datos ni modifica usuarios, mascotas u otros recursos ajenos al conjunto seed. Si un email reservado o un ID del seed ya pertenece a otro recurso, la ejecución se aborta con un error.

**Importante:** ejecutar los comandos de Prisma con las variables del entorno correspondiente. Antes de crear o aplicar migraciones, verificar qué base de datos está seleccionada.

---

## ▶️ Ejecutar el servidor

Desde la carpeta `api/`:

### Desarrollo local

```bash
npm run dev
```

### Desarrollo con Neon

```bash
npm run dev:neon
```

### Compilar TypeScript

```bash
npm run build
```

### Ejecutar versión compilada

```bash
npm start
```

Por defecto, el servidor utiliza el puerto `3000`.

---

## 📚 Documentación de la API

La API utiliza Swagger UI y OpenAPI para documentar sus endpoints.

Con el servidor iniciado, acceder a:

**Swagger UI**

```text
http://localhost:3000/api-docs
```

**Especificación OpenAPI JSON**

```text
http://localhost:3000/api-docs.json
```

La documentación permite consultar:

- Endpoints disponibles.
- Métodos HTTP.
- Parámetros y request bodies.
- Estructuras de respuesta.
- Códigos de estado HTTP.
- Autenticación JWT Bearer.
- Ejemplos de solicitudes y respuestas.

La especificación se encuentra centralizada en:

```text
src/docs/openapi.ts
```

Cuando se incorporen nuevos endpoints, actualizar también la documentación.

---

## Gestión de profesionales y clínicas veterinarias

El módulo permite registrar, consultar, actualizar y eliminar
profesionales y clínicas veterinarias, proporcionando a cada
usuario una agenda privada de contactos.

### Características

- Gestión de veterinarios y clínicas veterinarias.
- Persistencia mediante Prisma ORM y PostgreSQL.
- Validación de datos mediante Zod.
- Autenticación JWT y control de propiedad de los recursos.
- Aislamiento de información entre usuarios.
- Integración prevista con el módulo de turnos veterinarios.
- Documentación interactiva mediante Swagger.
- Pruebas automatizadas con Vitest y Supertest.

### Turnos veterinarios

Gestión de citas veterinarias, asignación de profesionales
y clínicas, reprogramación, cancelación y vinculación
opcional con el historial clínico de las mascotas.

## Notificaciones y avisos

El módulo permite gestionar las notificaciones relacionadas
con el cuidado y seguimiento de las mascotas.

### Características

- Integración con el servicio de eventos y recordatorios.
- Generación de avisos de eventos próximos y vencidos.
- Sincronización bajo demanda y prevención de duplicados.
- Persistencia del estado de lectura mediante Prisma y PostgreSQL.
- Gestión individual y masiva de notificaciones.
- Filtros, paginación y soporte de zonas horarias.
- Autenticación JWT y aislamiento de datos por usuario.
- Documentación Swagger y pruebas automatizadas.

## 🧪 Testing y calidad de código

El proyecto utiliza Vitest para pruebas automatizadas y Supertest para pruebas HTTP.

### Ejecutar pruebas

```bash
npm test
```

### Ejecutar pruebas en modo watch

```bash
npm run test:watch
```

### Ejecutar ESLint

```bash
npm run lint
```

### Formatear código

```bash
npm run format
```

Las pruebas deben ejecutarse en un entorno aislado, sin depender de la base de datos de producción.

---

### Integración continua y despliegue continuo (CI/CD)

El backend utiliza GitHub Actions para automatizar las
verificaciones de calidad del código ante Pull Requests
y cambios en las ramas develop y main.

El pipeline ejecuta las siguientes etapas:

- Configuración del entorno Node.js.
- Instalación de dependencias mediante npm ci.
- Generación de Prisma Client.
- Análisis estático mediante ESLint.
- Compilación de TypeScript.
- Ejecución de pruebas automatizadas con Vitest y Supertest.

Las verificaciones se ejecutan en un entorno aislado,
sin utilizar credenciales de producción.

El workflow se encuentra en:

`.github/workflows/backend-ci.yml`

Los resultados pueden consultarse desde la pestaña Actions
del repositorio y en la sección Checks de cada Pull Request.

---

### Envío de correos con Gmail API

El backend utiliza Gmail API mediante HTTPS y OAuth 2.0
para el envío de correos de recuperación de contraseña,
permitiendo su funcionamiento en Render Free sin depender
de conexiones SMTP.

#### Configuración

- Habilitar Gmail API en Google Cloud.
- Configurar las credenciales OAuth 2.0.
- Generar un refresh token con el permiso:
  `https://www.googleapis.com/auth/gmail.send`.

Configurar las siguientes variables de entorno:

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
EMAIL_FROM=
```

Las credenciales deben permanecer exclusivamente en el backend.

Si la aplicación OAuth se encuentra en modo Testing,
el refresh token puede vencer después de siete días.

Las pruebas automatizadas utilizan mocks, sin realizar
peticiones reales a Google ni enviar correos.

---

## Gestión de archivos con Cloudinary

El backend integra Cloudinary como servicio de almacenamiento
de fotos de mascotas y documentos médicos.

### Variables de entorno

Configurar las siguientes variables en el archivo de entorno
correspondiente:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Las credenciales deben permanecer exclusivamente en el backend.
No deben publicarse en GitHub ni exponerse al frontend.

### Formatos y tamaños permitidos

| Recurso            | Formatos       | Tamaño máximo |
| ------------------ | -------------- | ------------- |
| Fotos de mascotas  | JPG, PNG, WebP | 5 MB          |
| Documentos médicos | PDF, JPG, PNG  | 10 MB         |

### Seguridad y almacenamiento

- Autenticación JWT en los endpoints de archivos.
- Verificación de propiedad de mascotas y registros médicos.
- Validación del formato real de los archivos.
- Límites de tamaño mediante Multer.
- Almacenamiento autenticado para documentos médicos.
- URLs firmadas con una vigencia de cinco minutos.
- Persistencia de URL e identificador del recurso en PostgreSQL.
- Limpieza de archivos reemplazados o eliminados.
- Limpieza del archivo nuevo si falla su persistencia en la base de datos.

Las operaciones de eliminación en Cloudinary se realizan
como limpieza de mejor esfuerzo. Los fallos se registran
y pueden requerir una limpieza posterior.

Los tests automatizados utilizan mocks de Cloudinary y de Prisma para
evitar llamadas externas y consumo de recursos. No es necesario contar con
credenciales reales de Cloudinary ni con la base de datos de producción
para ejecutar `npm test`.

Los documentos médicos se descargan mediante
`GET /api/v1/pets/:petId/health-records/:recordId/attachment`, que verifica
autenticación y propiedad y devuelve una URL firmada temporal
(`{ url, expiresIn: 300 }`). En JSON, `attachmentUrl` no se acepta desde el
cliente; para subir un adjunto se usa `multipart/form-data` con el campo
`attachment`.

## 🌿 Convenciones de Git

Se utilizan ramas independientes para organizar el desarrollo y evitar conflictos entre integrantes.

### Ramas principales

- `main`: versión estable del proyecto.
- `develop`: rama de integración.

### Convención de ramas

```text
feature/BE-XX-descripcion
fix/BE-XX-descripcion
refactor/BE-XX-descripcion
```

Ejemplo:

```bash
git switch develop
git pull origin develop

git switch -c feature/BE-017-swagger-openapi
```

### Flujo de trabajo

1. Actualizar `develop`.
2. Crear una rama para el ticket asignado.
3. Implementar los cambios.
4. Ejecutar build, lint y pruebas.
5. Realizar commits descriptivos.
6. Subir la rama al repositorio.
7. Crear un Pull Request hacia `develop`.
8. Solicitar revisión y aprobación.
9. Realizar el merge una vez aprobado.

### Convención de commits

```text
feat(api): agregar nuevo endpoint
fix(api): corregir validación de usuario
docs(api): actualizar documentación
test(api): agregar pruebas de autenticación
refactor(api): reorganizar servicios
```

---

## 🔐 Seguridad

- Autenticación JWT mediante Bearer Token.
- Hash de contraseñas con bcrypt.
- Encabezados HTTP de seguridad mediante Helmet.
- Rate limiting general y específico para autenticación.
- CORS mediante una lista de orígenes autorizados.
- Validación de body y parámetros UUID mediante Zod.
- Limitación del tamaño de solicitudes JSON y multipart.
- Manejo centralizado de errores.
- Protección de recursos asociados al usuario autenticado.
- Configuración de trust proxy según el despliegue.
- Variables de entorno para información sensible.
- JWT firmado con `HS256` y validación de expiración.
- Límite de body JSON (`100kb`) y archivos (fotos 5 MB, documentos 10 MB).
- Pruebas automatizadas de seguridad.

### Variables de entorno de seguridad

| Variable                  | Descripción                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------- |
| `FRONTEND_URL`            | Origen principal permitido por CORS.                                               |
| `CORS_ORIGINS`            | Lista separada por comas de orígenes adicionales (en producción, solo `https://`). |
| `TRUST_PROXY`             | Número de proxies confiables para resolver la IP del cliente (`0` en local).       |
| `JWT_SECRET`              | Clave de firma con al menos 32 bytes.                                              |
| `JWT_EXPIRES_IN`          | Vigencia del token entre `1m` y `1d` (por defecto `1d`).                           |
| `RATE_LIMIT_API_MAX`      | Solicitudes por IP cada 15 minutos para `/api/v1`.                                 |
| `RATE_LIMIT_LOGIN_MAX`    | Límite para `POST /auth/login`.                                                    |
| `RATE_LIMIT_REGISTER_MAX` | Límite para `POST /auth/register`.                                                 |
| `RATE_LIMIT_FORGOT_MAX`   | Límite para `POST /auth/forgot-password`.                                          |
| `RATE_LIMIT_RESET_MAX`    | Límite para `POST /auth/reset-password`.                                           |

La API valida todos los parámetros UUID de las rutas y responde con errores consistentes (`400`, `401`, `404`, `413`, `415`, `429` y `500`). Los detalles del contrato están en `docs/API_CONTRACT.md` y en Swagger (`/api-docs`).

---

## 📌 Consideraciones para el equipo

- Respetar la arquitectura y convenciones existentes.
- Mantener separados controladores, servicios, rutas y validadores.
- Utilizar los esquemas de Zod para validar entradas.
- Evitar duplicar lógica de negocio entre controladores.
- Mantener actualizadas las migraciones de Prisma.
- Documentar los endpoints implementados.
- Incorporar pruebas al desarrollar nuevas funcionalidades.
- Coordinar los cambios que afecten contratos compartidos con Frontend y QA.

---

## 👥 Proyecto

**Pet Health Tracker**

Repositorio: [No-Country-simulation/s-1226-equipo-9](https://github.com/No-Country-simulation/s-1226-equipo-9)

Desarrollo colaborativo – No Country Simulation.
