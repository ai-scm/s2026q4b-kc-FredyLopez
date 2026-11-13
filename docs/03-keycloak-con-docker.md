# 3. Levantar y configurar Keycloak con Docker

## 3.1. Crear `docker-compose.yml`

En la raíz del repositorio, crea:

```yaml
services:
  keycloak:
    image: quay.io/keycloak/keycloak:26.8.2
    command: start-dev
    environment:
      KC_BOOTSTRAP_ADMIN_USERNAME: ${KC_BOOTSTRAP_ADMIN_USERNAME}
      KC_BOOTSTRAP_ADMIN_PASSWORD: ${KC_BOOTSTRAP_ADMIN_PASSWORD}
    ports:
      - "127.0.0.1:8080:8080"
    volumes:
      - ./keycloak_data:/opt/keycloak/data
```

Este archivo utiliza el modo de desarrollo de Keycloak y publica el puerto 8080 solo en la interfaz local. La carpeta `keycloak_data/` conserva los datos locales entre reinicios.

Crea el `.env` de la raíz con las variables indicadas en el documento de requisitos.

## 3.2. Iniciar Keycloak

Desde la raíz del proyecto:

```bash
docker compose up -d
docker compose logs -f keycloak
```

Espera a que Keycloak termine de iniciar. Abre:

```text
http://localhost:8080
```

Ingresa con el usuario y contraseña definidos en las variables `KC_BOOTSTRAP_ADMIN_USERNAME` y `KC_BOOTSTRAP_ADMIN_PASSWORD`.

Para detener el servicio:

```bash
docker compose down
```

El comando anterior no elimina el directorio persistente `keycloak_data/`.

## 3.3. Crear el realm

1. Ingresa a la consola de administración.
2. Abre el selector de realms.
3. Selecciona **Create realm**.
4. Asigna el nombre `semillero`.
5. Guarda los cambios y verifica que el realm activo sea `semillero`.

Un realm es un espacio aislado de configuración. Contiene sus clientes, roles, usuarios, proveedores de identidad y políticas.

## 3.4. Crear roles del realm

Dentro del realm `semillero`:

1. Abre **Realm roles**.
2. Crea el rol `usuario`.
3. Crea el rol `administrador`.

Estos roles sirven como base para demostrar autorización en una evolución posterior. El saludo básico de este laboratorio no demuestra por sí mismo control de acceso por roles.

## 3.5. Crear el cliente OIDC `dummy-app`

1. Abre **Clients**.
2. Selecciona **Create client**.
3. Usa `OpenID Connect` como tipo de cliente.
4. Establece `dummy-app` como Client ID.
5. Completa el asistente con estas opciones:

| Configuración | Valor |
|---|---|
| Client authentication | ON |
| Standard flow | ON |
| Direct access grants | OFF |
| Implicit flow | OFF |

La aplicación utiliza el Authorization Code Flow y PKCE. El cliente es confidencial porque la aplicación de servidor puede guardar un secreto.

En la configuración del cliente, establece:

| Campo | Valor |
|---|---|
| Root URL | `http://localhost:3000` |
| Home URL | `http://localhost:3000` |
| Valid redirect URIs | `http://localhost:3000/callback` |
| Valid post logout redirect URIs | `http://localhost:3000/*` |
| Web origins | `http://localhost:3000` |

Ajusta las direcciones si elegiste utilizar `127.0.0.1` para la aplicación. Mantén el mismo host en `APP_URL` y en las URI registradas.

Guarda los cambios.

## 3.6. Obtener el secreto del cliente

1. Abre el cliente `dummy-app`.
2. Ve a la pestaña **Credentials**.
3. Copia el valor de **Client secret**.
4. Pégalo en `KEYCLOAK_CLIENT_SECRET` dentro de `app/.env`.

No confundas este secreto con las credenciales OAuth de Google. Son credenciales de dos relaciones distintas:

- Google confía en Keycloak como cliente OAuth.
- Keycloak confía en la aplicación Node.js como cliente OIDC.

## 3.7. Verificar el endpoint OIDC

Abre en el navegador o consulta con `curl`:

```bash
curl http://localhost:8080/realms/semillero/.well-known/openid-configuration
```

Debe devolver un documento JSON con metadatos OIDC, entre ellos `issuer`, `authorization_endpoint`, `token_endpoint` y `jwks_uri`.

El `issuer` esperado en este ejemplo es:

```text
http://localhost:8080/realms/semillero
```

La URL del issuer debe coincidir con la que utiliza la aplicación.
