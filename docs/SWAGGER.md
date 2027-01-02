# Documentación API - Swagger / OpenAPI

## Descripción

Pet Health Tracker utiliza Swagger UI y OpenAPI 3.x
para documentar la API REST del Backend.

La especificación se encuentra centralizada en:

`api/src/docs/openapi.ts`

## Acceso local

1. Ingresar a la carpeta `api`.
2. Instalar las dependencias con `npm install`.
3. Iniciar el servidor con `npm run dev`.
4. Abrir en el navegador:

http://localhost:3000/api-docs

## Especificación OpenAPI

El documento JSON puede consultarse en:

http://localhost:3000/api-docs.json

## Endpoints documentados inicialmente

### Health
- GET /health

### Authentication
- POST /api/v1/auth/register
- POST /api/v1/auth/login

## Autenticación

La API utiliza JWT Bearer para los endpoints que requieren
autenticación.

Los endpoints públicos de registro e inicio de sesión
no requieren un token. Un restablecimiento de contraseña exitoso
invalida los tokens emitidos anteriormente para ese usuario; las
rutas privadas responden `401 INVALID_TOKEN` y el frontend debe
descartar la sesión y volver a Login.

Para agregar documentación de una ruta protegida:

- Definir el endpoint dentro de `paths`.
- Documentar sus parámetros y respuestas.
- Referenciar los esquemas reutilizables.
- Agregar `security: [{ bearerAuth: [] }]` a la operación.

## Mantenimiento

Cuando se implemente un nuevo módulo Backend,
sus endpoints deberán incorporarse a:

`api/src/docs/openapi.ts`

La documentación debe mantenerse sincronizada con las rutas,
validaciones y respuestas reales de la aplicación.

No deben publicarse como endpoints disponibles aquellos
que todavía no estén implementados.

## Referencias

- Contrato inicial: `docs/API_CONTRACT.md`
- Especificación OpenAPI: `api/src/docs/openapi.ts`
