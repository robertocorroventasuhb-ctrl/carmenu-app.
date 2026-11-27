# CarmenU · Reportes ciudadanos (Etapa 1)

App móvil para que la gente de Ciudad del Carmen, Campeche, reporte problemas de obra pública
(baches, postes caídos, fugas de agua, alumbrado descompuesto) con foto y ubicación en un mapa.

La carpeta tiene dos proyectos:

| Carpeta | Qué es |
| --- | --- |
| `api/` | Servidor en Next.js (solo rutas `/api` y la página `/privacidad`), con Drizzle y Postgres en Neon. Se despliega en Vercel. |
| `app/` | App móvil en Expo (React Native, TypeScript, Expo Router y NativeWind) para Android y iPhone. |

## Lo que necesitas

- Node.js 20 o más reciente.
- Una base de datos en [Neon](https://neon.tech) (Postgres).
- Un bucket en [Cloudflare R2](https://developers.cloudflare.com/r2/) con **acceso público** activado
  (dominio propio o `r2.dev`) y un token de API con permiso de lectura y escritura en ese bucket.
- Una clave de Google Maps para Android (Maps SDK for Android). iPhone usa Apple Maps y no necesita clave.
- Para los instaladores: una cuenta de [Expo](https://expo.dev). Para iPhone, además, una cuenta de
  Apple Developer (99 USD al año).
- En tu celular, la app **Expo Go** para probar en local.

## 1. Correr la API en local

```bash
cd api
npm install
cp .env.example .env      # y llena los valores
npm run db:migrate        # crea las tablas y siembra las categorías
npm run dev               # http://localhost:3000
```

Variables de `api/.env`:

| Variable | Para qué |
| --- | --- |
| `DATABASE_URL` | Cadena de conexión de Neon. |
| `HUELLA_SAL` | Texto largo y aleatorio para calcular los hashes del dispositivo y la IP. Genera uno con `openssl rand -hex 32`. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Acceso a Cloudflare R2. |
| `R2_PUBLIC_URL` | URL pública del bucket, sin `/` al final. Es la que se guarda en `foto_url`. |
| `CONTACTO_CORREO` | Opcional. Correo que aparece en `/privacidad`. |

Comprueba que funciona abriendo <http://localhost:3000/api/categorias> y <http://localhost:3000/privacidad>.

### Rutas de la API

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/api/categorias` | Categorías activas. |
| GET | `/api/reportes?categoria=&estado=&cursor=` | Lista paginada (20 por página), más recientes primero. |
| GET | `/api/reportes/mapa` | Los 500 reportes más recientes, para el mapa. |
| GET | `/api/reportes/:id` | Detalle de un reporte. |
| POST | `/api/subidas` | Da una URL firmada para subir una foto a R2 (JPEG, PNG o WebP, máximo 5 MB). |
| POST | `/api/reportes` | Crea un reporte (siempre con estado `recibido`). |
| POST | `/api/reportes/:id/avisos` | Guarda un aviso de contenido inapropiado. |
| POST | `/api/reportes/:id/votos` | Registra el voto de este teléfono para subir la prioridad (uno por teléfono por reporte). |

No existe ninguna ruta para editar o borrar reportes ni para cambiar su estado; cualquier `PUT`,
`PATCH` o `DELETE` responde 405.

### Categorías y moderación

- Para agregar una categoría, inserta una fila en `categorias` (nombre y color en hex). Para quitarla,
  pon `activa = false`. No hace falta tocar el código.
- Los avisos de contenido inapropiado quedan en la tabla `avisos_contenido`. Para revisarlos:
  `SELECT * FROM avisos_contenido ORDER BY creado_en DESC;` (desde el editor SQL de Neon).
- Para cambiar el estado de un reporte en esta etapa, hazlo a mano en Neon:
  `UPDATE reportes SET estado = 'en_proceso' WHERE id = '...';`

### Desplegar la API en Vercel

1. Importa el repositorio en Vercel y elige `api` como **Root Directory**.
2. Agrega las mismas variables de entorno de `api/.env`.
3. Despliega. La política de privacidad quedará en `https://TU-PROYECTO.vercel.app/privacidad`
   (es la dirección que piden Google Play y App Store).
4. Cada vez que cambie el esquema: `npm run db:generate` y luego `npm run db:migrate` contra la base de producción.

## 2. Correr la app en local

```bash
cd app
npm install
cp .env.example .env      # pon EXPO_PUBLIC_API_URL
npx expo start
```

- `EXPO_PUBLIC_API_URL` debe ser una dirección a la que llegue tu celular. Si la API corre en tu
  computadora, usa su IP en la red Wi‑Fi (por ejemplo `http://192.168.1.50:3000`), no `localhost`.
  También puedes usar la URL de Vercel.
- Escanea el código QR con la cámara (iPhone) o con Expo Go (Android).
- Revisión de tipos: `npm run typecheck` (en `app/` y en `api/`).

## 3. Generar los instaladores de prueba con EAS

```bash
cd app
npx eas-cli@latest login
npx eas-cli@latest init                 # crea el proyecto en Expo y te da el EAS_PROJECT_ID
```

1. Pon el `EAS_PROJECT_ID` en `app/.env` y también como variable del proyecto en expo.dev.
2. Sube la clave de Google Maps como variable de EAS:
   `npx eas-cli@latest env:create --name GOOGLE_MAPS_API_KEY_ANDROID --value TU_CLAVE --environment preview --environment production --visibility sensitive`
3. En `app/eas.json`, cambia `https://CAMBIA-ESTO.vercel.app` por la URL real de tu API.
4. Genera los instaladores de prueba:

```bash
npx eas-cli@latest build --profile preview --platform android   # APK para instalar directo
npx eas-cli@latest build --profile preview --platform ios       # iPhone (requiere cuenta Apple Developer)
```

Para iPhone, la primera vez EAS te pedirá iniciar sesión con Apple y registrar los iPhone de prueba
(`npx eas-cli@latest device:create`). Al terminar, EAS te da un enlace o código QR para instalar.

### Publicar en las tiendas (cuando estés listo)

```bash
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --platform android    # sube a la pista interna de Google Play
npx eas-cli@latest submit --platform ios        # sube a App Store Connect / TestFlight
```

Identificadores de la app: `com.carmenu.reportes` (Android e iPhone). Se pueden cambiar en
`app/app.config.ts` antes de la primera publicación; después ya no.

## Reglas de esta etapa

- Sin cuentas: no se pide nombre, teléfono ni correo.
- Votos: cada teléfono puede votar una vez por reporte ("Yo también lo veo") para subir su prioridad.
  Se guarda solo el hash del identificador del dispositivo en la tabla `votos`. Para ver los reportes
  más votados: `SELECT reporte_id, count(*) FROM votos GROUP BY 1 ORDER BY 2 DESC;`
- Máximo 5 reportes por día por teléfono (y 30 por IP, como apoyo). La app genera un identificador
  aleatorio que guarda con `expo-secure-store`; la API solo guarda hashes en `huella_dispositivo`.
- Las fotos se reducen en el teléfono (lado largo de 1600 px) y se vuelven a guardar como JPEG, lo que
  quita los metadatos EXIF. La URL firmada fija el tipo y el tamaño exactos, y la API comprueba de
  nuevo la foto en R2 antes de guardar el reporte. Se rechaza cualquier foto de más de 5 MB o que no
  sea JPEG, PNG o WebP.
- La latitud y la longitud deben caer en el rectángulo 18.5 a 18.8 N y 92.0 a 91.6 O.
- La descripción se muestra como texto plano (nunca se interpreta como HTML).
