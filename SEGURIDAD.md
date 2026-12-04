# Seguridad: lista de pasos a mano

El código ya trae lo básico (contraseñas cifradas con scrypt, sesiones de 12 horas en cookie segura,
bloqueo tras intentos fallidos, encabezados de seguridad, límites diarios por teléfono y por red).
Lo siguiente se configura en las cuentas de los servicios y no se puede hacer desde el código.

## 1. Verificación en dos pasos (hoy mismo)

Actívala con una app de autenticación (Google Authenticator, Authy o similar), no por SMS:

- [ ] GitHub: Settings → Password and authentication → Two-factor authentication.
- [ ] Vercel: Account Settings → Authentication.
- [ ] Neon: Account settings → Security.
- [ ] Cloudflare: My Profile → Authentication.
- [ ] Expo: Account settings → Security.
- [ ] El correo con el que entras a todos ellos (si alguien entra a tu correo, entra a todo).

## 2. Respaldos de la base

- [ ] En Neon, revisa en tu proyecto cuántos días de historial guarda ("restore window"). Con eso
      puedes regresar la base a cualquier momento de esos días.
- [ ] Una vez al mes, descarga un respaldo: `pg_dump "$DATABASE_URL" > respaldo-AAAA-MM.sql` y
      guárdalo fuera de tu computadora.

## 3. Alerta si la API se cae

- [ ] Crea un monitor gratuito (por ejemplo UptimeRobot o Better Stack) que revise cada 5 minutos
      `https://TU-PROYECTO.vercel.app/api/categorias` y te avise por correo o WhatsApp.

## 4. Límite de peticiones por red

- [ ] En Vercel → tu proyecto → Firewall, agrega una regla de **Rate Limit** para `/api/*`
      (por ejemplo, 120 peticiones por minuto por IP). Así nadie puede tumbar el servidor a fuerza
      de peticiones.
- [ ] Activa también "Attack Challenge Mode" si alguna vez ves tráfico raro.

## 5. Secretos

- [ ] `HUELLA_SAL`, `CRON_SECRET` y las llaves de R2 deben ser largas y aleatorias (`openssl rand -hex 32`)
      y vivir solo en Vercel y en tu `api/.env`. Nunca en el repositorio ni en capturas.
- [ ] Si alguna vez se filtra la llave de R2, revócala en Cloudflare y crea otra.

## 6. Panel de moderación

- [ ] Cada persona del equipo con su propia cuenta (nada de cuentas compartidas).
- [ ] Contraseñas de al menos 8 caracteres (sin exigir símbolos); una frase larga es lo mejor.
- [ ] Si alguien deja el equipo, desactiva su cuenta en **Moderadores** ese mismo día.
