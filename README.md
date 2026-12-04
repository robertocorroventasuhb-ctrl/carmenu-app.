# Vista Carmelita · Reportes ciudadanos

> Antes se llamaba CarmenU; en el código quedan nombres internos como `carmenu` (slug, scheme, bundle id), que no se ven en la app.

App móvil para que la gente de Ciudad del Carmen, Campeche, reporte problemas de obra pública
(baches, postes caídos, fugas de agua, alumbrado descompuesto) con foto y ubicación en un mapa.

La carpeta tiene dos proyectos:

| Carpeta | Qué es |
| --- | --- |
| `api/` | Servidor en Next.js: rutas `/api`, el panel de moderación (`/panel`), el aviso de privacidad (`/privacidad`) y las reglas de uso (`/terminos`). Usa Drizzle y Postgres en Neon. Se despliega en Vercel. |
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
| `RESPONSABLE_NOMBRE`, `RESPONSABLE_DOMICILIO`, `CONTACTO_CORREO` | Datos del responsable que aparecen en `/privacidad` y `/terminos`. El nombre, el domicilio y el correo ya tienen valor en `api/src/lib/legal.ts`; estas variables solo los reemplazan. Lo que falte se ve en amarillo como `[PENDIENTE: ...]`. Esas páginas se generan al desplegar: si cambias estas variables, vuelve a desplegar. |
| `AVISO_REVISADO` | Pon `si` cuando un abogado haya revisado el aviso y las reglas; quita la franja de "Borrador". |
| `PANEL_CODIGO_INICIAL` | Código de un solo uso para crear la primera cuenta del panel desde el navegador. |
| `CRON_SECRET` | Secreto de la tarea diaria de limpieza (`openssl rand -hex 32`). Vercel lo manda solo a la tarea. |

Para probar en tu computadora sin Neon puedes usar un Postgres local: si `DATABASE_URL` apunta a
`localhost`, la API se conecta con el controlador normal de Postgres en vez del de Neon.

Comprueba que funciona abriendo <http://localhost:3000/api/categorias> y <http://localhost:3000/privacidad>.

### Rutas de la API

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/api/categorias` | Categorías activas. |
| GET | `/api/estadisticas` | Total de reportes públicos, en proceso y concluidos (para el inicio de la app). |
| GET | `/api/reportes?categoria=&estado=&cursor=` | Lista paginada (20 por página), más recientes primero. |
| GET | `/api/reportes/mapa` | Los 500 reportes más recientes, para el mapa. |
| GET | `/api/reportes/:id` | Detalle de un reporte. |
| POST | `/api/subidas` | Da una URL firmada para subir una foto a R2 (JPEG, PNG o WebP, máximo 5 MB). |
| POST | `/api/reportes` | Crea un reporte (siempre con estado `recibido`). |
| POST | `/api/reportes/:id/avisos` | Guarda un aviso de contenido inapropiado. |
| POST | `/api/reportes/:id/votos` | Registra el voto de este teléfono para subir la prioridad (uno por teléfono por reporte). |

| GET | `/api/tareas/limpieza` | Tarea diaria (Vercel Cron, ver `api/vercel.json`): borra los hashes de más de 90 días. Pide `CRON_SECRET`. |

La API pública no tiene rutas para editar, ocultar o borrar reportes; eso se hace solo desde el panel.
Las rutas públicas solo devuelven reportes con `visibilidad = 'publico'` y con la ubicación redondeada
a unos 28 m (cuadrícula de 0.00025°). El punto exacto solo se ve en el panel.

### Panel de moderación (`/panel`)

Página web privada para el equipo. Ahí se ve la lista "Por revisar" (reportes con avisos nuevos u
ocultos automáticamente), se oculta, se vuelve a publicar o se borra un reporte, se cambia su estado
y se ve la bitácora de quién hizo qué.

1. Crea la primera cuenta de administrador: entra a `/panel` recién desplegado y te lleva a
   **Crear la cuenta de administrador**. Pide el código que pusiste en la variable `PANEL_CODIGO_INICIAL`.
   La página solo funciona mientras no exista ninguna cuenta. (También se puede desde la terminal:
   `cd api && npm run panel:admin -- roberto "Roberto"` con `DATABASE_URL` de producción en `api/.env`.)
2. Entra a `https://TU-PROYECTO.vercel.app/panel`.
3. En **Moderadores** agrega a las demás personas. Cada quien puede cambiar su contraseña en **Mi cuenta**.
   Un administrador puede desactivar cuentas o ponerles una contraseña nueva.
4. **Acceso directo:** el panel se puede instalar como app, con el ícono de la mascota.
   - Android (Chrome): abre el panel, menú ⋮ → **Agregar a pantalla principal** o **Instalar app**.
   - iPhone (Safari): abre el panel, botón Compartir → **Agregar a inicio**.
   - Computadora (Chrome o Edge): abre el panel y toca el ícono de instalar en la barra de direcciones.

Reglas automáticas:
- **Ocultar solo:** si 3 teléfonos distintos avisan que un reporte es inapropiado, se oculta hasta que
  alguien lo revise. Al volver a publicarlo, los avisos anteriores quedan como revisados y hacen falta
  3 avisos nuevos para que se oculte otra vez.
- **Límite de avisos:** un aviso por teléfono por reporte, y máximo 10 avisos al día por teléfono
  (40 por red).
- **Entrada al panel:** tras 5 intentos fallidos desde la misma red (o 10 para el mismo usuario) en
  15 minutos, se bloquea un rato. Las sesiones duran 12 horas.

### Categorías

Para agregar una categoría, inserta una fila en `categorias` (nombre y color en hex). Para quitarla,
pon `activa = false`. No hace falta tocar el código.

### Desplegar la API en Vercel

1. Importa el repositorio en Vercel y elige `api` como **Root Directory**.
2. Agrega las mismas variables de entorno de `api/.env`.
3. Despliega. El aviso de privacidad quedará en `https://TU-PROYECTO.vercel.app/privacidad`
   (es la dirección que piden Google Play y App Store) y las reglas de uso en `/terminos`.
4. Las migraciones corren solas en cada despliegue de Vercel (script `vercel-build`). Usa
   `DATABASE_URL_UNPOOLED` si existe (la integración de Neon en Vercel la crea) y si no `DATABASE_URL`.
   Si cambias el esquema, corre `npm run db:generate` y sube el archivo nuevo de `api/drizzle/`.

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

## Seguridad: pasos que se hacen a mano

Ver [SEGURIDAD.md](SEGURIDAD.md) (verificación en dos pasos, respaldos, alertas y límite de peticiones en Vercel).

## Nombre y colores

- El nombre visible se cambia en una sola línea de `app/app.config.ts` (`NOMBRE`) y en
  `NOMBRE_APP` de `api/src/lib/legal.ts` para las páginas web.
- La paleta (morado, magenta, amarillo, cian y verde) vive en `app/src/lib/marca.ts`.

## Reglas de la app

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
- La primera vez que se abre, la app muestra las reglas de uso y hay que tocar "Acepto". Si cambias las
  reglas o el aviso de fondo, sube `VERSION_REGLAS` en `app/src/lib/reglas.ts` para que se vuelvan a pedir.
- La dirección aproximada no incluye el número de casa.
- Cada reporte tiene un folio consecutivo (`#000123`) que se muestra al enviarlo, en la lista, en el
  detalle y en el panel (donde se puede buscar). En pantalla los estados se llaman Registrado, En proceso
  y Concluido (en la base siguen siendo `recibido`, `en_proceso` y `resuelto`).
