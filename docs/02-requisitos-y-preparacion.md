# 2. Requisitos y preparación

## Entorno utilizado

Este laboratorio se desarrolló en Ubuntu y utiliza:

- Docker Engine y Docker Compose.
- Node.js (se recomienda una versión LTS compatible; Node.js 22 LTS es una opción conservadora).
- npm.
- Una cuenta de Google.
- Acceso a Google Cloud Console.
- Un navegador web.

Comprueba las instalaciones:

```bash
docker --version
docker compose version
node --version
npm --version
```

Si Docker requiere permisos elevados en tu equipo, ejecuta los comandos con `sudo` o configura el acceso de tu usuario al grupo `docker` siguiendo la documentación oficial de Docker.

## Crear la carpeta del proyecto

Desde el directorio donde guardas tus proyectos:

```bash
mkdir -p keycloak-google-lab
cd keycloak-google-lab
mkdir -p app/src docs keycloak_data
```

Si el repositorio ya tiene un nombre o una ruta definidos, utiliza esa carpeta en lugar de crear otra. La documentación debe quedar dentro del mismo repositorio.

## Convención de direcciones

Para este laboratorio se utilizan servicios locales:

| Servicio | Dirección |
|---|---|
| Aplicación Express | `http://localhost:3000` |
| Keycloak | `http://localhost:8080` |
| Realm | `semillero` |
| Cliente OIDC | `dummy-app` |

Usa de forma consistente el host elegido (`localhost` o `127.0.0.1`) en las URL de la aplicación y en las pruebas. Para Google, registra todas las variantes exactas que Keycloak pueda utilizar en el broker endpoint.

## Archivos de entorno

Crea los archivos `.env` localmente a partir de los ejemplos. Nunca copies secretos reales a `.env.example`.

En la raíz, un ejemplo de variables de Keycloak puede ser:

```dotenv
KC_BOOTSTRAP_ADMIN_USERNAME=admin
KC_BOOTSTRAP_ADMIN_PASSWORD=cambia-esta-clave-local
```

En `app/.env`:

```dotenv
PORT=3000
APP_URL=http://localhost:3000
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=semillero
KEYCLOAK_CLIENT_ID=dummy-app
KEYCLOAK_CLIENT_SECRET=PEGA_AQUI_EL_SECRET_DEL_CLIENTE_KEYCLOAK
SESSION_SECRET=usa-una-cadena-larga-y-aleatoria
NODE_ENV=development
```

Los nombres exactos deben coincidir con los que consume el código del proyecto. El secreto `KEYCLOAK_CLIENT_SECRET` es el del cliente `dummy-app` creado en Keycloak. No es el secreto OAuth de Google.

El Client ID y Client Secret de Google se configuran dentro del Identity Provider de Google en Keycloak, no en el `.env` de la aplicación.

## `.gitignore` en la raíz

El repositorio utiliza un único `.gitignore` en su raíz. Como mínimo, debe excluir:

```gitignore
# Variables de entorno y secretos
.env
.env.*
!.env.example
**/.env
**/.env.*
!**/.env.example

# Dependencias y compilación
node_modules/
**/node_modules/
dist/
**/dist/

# Datos locales de Keycloak
keycloak_data/
**/keycloak_data/

# Sistema operativo y editor
.DS_Store
.vscode/
.idea/
```

Revisa las reglas si tu proyecto ya tiene un `.gitignore` más completo. No elimines reglas existentes sin entenderlas.

## Comprobación antes de continuar

- Docker responde correctamente.
- Node y npm están instalados.
- La carpeta del proyecto contiene `app/`, `docs/` y el archivo `docker-compose.yml`.
- Los archivos `.env` reales están ignorados por Git.
- Los ejemplos de configuración no contienen secretos reales.
