# 5. Aplicación Node.js, TypeScript, Express y OIDC

## Responsabilidad de la aplicación

La aplicación dummy demuestra cómo un backend web delega el inicio de sesión en Keycloak. No almacena la contraseña de Google ni implementa el formulario de autenticación de Google.

La aplicación:

1. Carga su configuración desde variables de entorno.
2. Descubre los endpoints OIDC de Keycloak.
3. Redirige al usuario a Keycloak.
4. Recibe el callback de autenticación.
5. Valida la respuesta OIDC.
6. Crea una sesión local y muestra el nombre del usuario.
7. Permite cerrar la sesión local.

## 5.1. Inicializar el proyecto

Desde el directorio `app/`:

```bash
npm init -y
npm install express express-session dotenv openid-client@6.8.9
npm install -D typescript tsx @types/node @types/express @types/express-session
```

En `package.json`, verifica que el proyecto utilice módulos ES y que tenga scripts equivalentes a:

```json
{
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

Conserva el resto de metadatos y dependencias generados por npm.

## 5.2. Configurar TypeScript

Un `tsconfig.json` compatible con Node moderno puede utilizar `target: ES2022`, `module: NodeNext`, `moduleResolution: NodeNext`, `strict: true`, `rootDir: src` y `outDir: dist`. La configuración debe incluir tipos de Node y permitir la compilación del proyecto.

## 5.3. Variables de entorno

Crea `app/.env` con los valores locales:

```dotenv
PORT=3000
APP_URL=http://localhost:3000
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=semillero
KEYCLOAK_CLIENT_ID=dummy-app
KEYCLOAK_CLIENT_SECRET=SECRETO_DEL_CLIENTE_EN_KEYCLOAK
SESSION_SECRET=CADENA_LARGA_ALEATORIA
NODE_ENV=development
```

Asegúrate de que `APP_URL` coincida con el host registrado en la URI de redirección del cliente de Keycloak.

## 5.4. Cliente OIDC (`src/auth.ts`)

El módulo de autenticación utiliza `openid-client` v6. La aplicación obtiene la configuración del realm mediante discovery y prepara el Authorization Code Flow con PKCE, `state` y `nonce`.

En este laboratorio Keycloak se ejecuta localmente con HTTP. `openid-client` v6 protege por defecto las solicitudes HTTP y puede rechazar el discovery con `OAUTH_HTTP_REQUEST_FORBIDDEN`. Para desarrollo local se habilita `allowInsecureRequests` de forma explícita.

La opción es únicamente para pruebas locales: la documentación de la biblioteca la marca como no apropiada para producción. En un despliegue real, utiliza HTTPS y elimina esta excepción.

Ejemplo del fragmento de discovery:

```ts
const issuerUrl = new URL(`${keycloakUrl}/realms/${realm}`);

const isLocalDevelopment =
  process.env.NODE_ENV !== "production" &&
  issuerUrl.protocol === "http:" &&
  ["localhost", "127.0.0.1"].includes(issuerUrl.hostname);

if (issuerUrl.protocol !== "https:" && !isLocalDevelopment) {
  throw new Error("HTTPS es obligatorio fuera del entorno local.");
}

export const oidcConfig = await oidc.discovery(
  issuerUrl,
  clientId,
  clientSecret,
  undefined,
  isLocalDevelopment
    ? { execute: [oidc.allowInsecureRequests] }
    : undefined
);
```

El resto del módulo genera el verificador PKCE, el challenge, `state` y `nonce`, construye la URL de autorización y procesa el callback con `authorizationCodeGrant`, verificando el estado, nonce y verificador PKCE guardados en la sesión.

> Nota: el fragmento ilustra la configuración de discovery. Conserva el resto de las funciones `createLoginUrl` y `validateCallback` de la implementación del laboratorio.

## 5.5. Sesión Express

La aplicación utiliza `express-session` para mantener una sesión después de autenticar al usuario. La sesión puede guardar los datos mínimos que necesita la interfaz, como username, nombre y correo electrónico.

En desarrollo local la cookie puede configurarse con `httpOnly`, `sameSite: "lax"` y `secure: false`, dado que se está utilizando HTTP. En producción se debe utilizar HTTPS y configurar `secure: true`, además de revisar la configuración de proxy y cookies.

El secreto de sesión debe ser largo, aleatorio y privado. No reutilices el Client Secret de Keycloak como secreto de sesión.

## 5.6. Rutas de la aplicación

La implementación del laboratorio contempla estas rutas:

| Ruta | Función |
|---|---|
| `GET /` | Muestra el saludo si existe sesión o invita a iniciar sesión |
| `GET /login` | Crea la solicitud OIDC y redirige a Keycloak |
| `GET /callback` | Recibe y valida la respuesta de Keycloak |
| `GET /logout` | Finaliza la sesión local de Express |

En el callback, la aplicación debe validar la respuesta OIDC antes de considerar autenticado al usuario. Después puede regenerar la sesión para reducir el riesgo de session fixation y guardar solo la información necesaria.

El endpoint `/logout` de este ejemplo cierra la sesión local de la aplicación. No necesariamente cierra la sesión SSO de Keycloak ni la sesión de Google. Para cerrar sesión globalmente se debe implementar el flujo de logout OIDC correspondiente.

## 5.7. Ejecutar la aplicación

Desde `app/`:

```bash
npm run dev
```

La aplicación debe iniciar en:

```text
http://localhost:3000
```

Para comprobar la compilación:

```bash
npm run build
```

Para ejecutar la versión compilada:

```bash
npm start
```
