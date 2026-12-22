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
| Bcrypt                  | Hash de contraseñas                     |
| Docker / Docker Compose | Entorno local de base de datos          |
| Swagger / OpenAPI       | Documentación de la API                 |
| Vitest                  | Pruebas automatizadas                   |
| Supertest               | Pruebas HTTP                            |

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

Los tests automatizados utilizan mocks de Cloudinary para
evitar llamadas externas y consumo de recursos.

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

- No subir archivos `.env` al repositorio.
- No publicar credenciales de Neon.
- No almacenar contraseñas en texto plano.
- Utilizar variables de entorno para información sensible.
- Validar los datos recibidos en los endpoints.
- Proteger las rutas que requieren autenticación.
- Verificar permisos y aislamiento de datos por usuario.
- No exponer stack traces ni información interna en producción.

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
