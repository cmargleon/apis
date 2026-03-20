# API Playground

Proyecto base para probar APIs con Node.js, Express y React. La primera versión incluye integraciones para:

- AWS S3
- Google AI Studio (Gemini API)

## Estructura

- `server`: API Express que encapsula las llamadas externas.
- `client`: interfaz React para ejecutar pruebas manuales.

## Requisitos

- Node.js 20 o superior recomendado.
- Credenciales activas para AWS.
- API key activa de Google AI Studio.

## Variables de entorno

Copia `.env.example` a `.env` en la raíz y completa los valores necesarios.

### AWS S3

- `AWS_REGION`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_SESSION_TOKEN` opcional
- `AWS_S3_BUCKET`

### Google AI Studio

- `GEMINI_API_KEY`
- `GEMINI_MODEL`

Modelo por defecto del proyecto:

- `gemini-3.1-flash-lite-preview`

La documentación oficial que seguí para el SDK de S3 usa `S3Client` de `@aws-sdk/client-s3`:
[AWS SDK for JavaScript v3](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/creating-and-calling-service-objects.html)

Para Google AI Studio usé el SDK oficial `@google/genai`:
[Gemini API quickstart](https://ai.google.dev/gemini-api/docs/quickstart)
[Gemini 3.1 Flash-Lite Preview](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite-preview)

## Desarrollo

```bash
npm install
npm run dev
```

Servicios locales:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

## Endpoints iniciales

- `GET /api/health`
- `GET /api/integrations`
- `GET /api/aws/s3/test`
- `GET /api/aws/s3/objects?bucket=<nombre>`
- `POST /api/google/ai-studio/generate`

## Nota sobre permisos de AWS

El proyecto ahora prueba S3 contra el bucket definido en `AWS_S3_BUCKET`, así que no necesita `s3:ListAllMyBuckets`.
Con un usuario IAM restringido, suele bastar con permisos como:

- `s3:ListBucket` sobre `arn:aws:s3:::<tu-bucket>`
- `s3:GetObject` sobre `arn:aws:s3:::<tu-bucket>/*`

## Siguientes pasos sugeridos

- Añadir autenticación por proveedor.
- Guardar histórico de pruebas.
- Incorporar más conectores en módulos separados.
