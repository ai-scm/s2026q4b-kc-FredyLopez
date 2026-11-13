# 8. Solución de problemas

## `OAUTH_HTTP_REQUEST_FORBIDDEN` o “only requests to HTTPS are allowed”

**Causa probable:** `openid-client` v6 restringe por defecto las solicitudes HTTP. El laboratorio utiliza Keycloak en `http://localhost:8080`.

**Qué revisar:**

1. Confirma que Keycloak está ejecutándose.
2. Comprueba el discovery endpoint:

   ```bash
   curl http://localhost:8080/realms/semillero/.well-known/openid-configuration
   ```

3. Para desarrollo local, habilita explícitamente `oidc.allowInsecureRequests` en la configuración de discovery, con una condición que limite el uso a `localhost` o `127.0.0.1` y a un entorno que no sea producción.
4. No desactives globalmente la validación TLS con `NODE_TLS_REJECT_UNAUTHORIZED=0`.

La excepción de HTTP es solo para el laboratorio local. En producción utiliza HTTPS.

## Google muestra `Error 400: redirect_uri_mismatch`

**Causa:** el URI que Keycloak envía a Google no coincide exactamente con ninguno de los URI autorizados en el cliente OAuth de Google Cloud.

**Solución:**

1. En Keycloak, abre **Identity Providers → Google**.
2. Copia el **Redirect URI** que muestra esa pantalla.
3. En Google Cloud Console, abre el cliente OAuth de tipo **Web application**.
4. Agrega el URI copiado a **Authorized redirect URIs**.
5. Si el entorno utiliza ambas variantes, registra ambas:

   ```text
   http://localhost:8080/realms/semillero/broker/google/endpoint
   http://127.0.0.1:8080/realms/semillero/broker/google/endpoint
   ```

6. Guarda, espera unos minutos y vuelve a probar.

Google distingue `localhost` de `127.0.0.1`. También distingue HTTP de HTTPS, puerto, ruta y barra final. No confundas el broker endpoint de Google → Keycloak con el callback de Keycloak → aplicación (`http://localhost:3000/callback`).

## Google indica que la aplicación no está verificada o que el usuario no puede acceder

**Causa probable:** la aplicación OAuth está en modo de prueba y la cuenta no está registrada como usuario de prueba, o la configuración de audiencia no corresponde al tipo de cuenta.

**Solución:** revisa Google Auth Platform → Audience y agrega la cuenta utilizada como test user cuando corresponda. Para un laboratorio, normalmente no es necesario publicar la aplicación.

## No aparece el botón de Google en Keycloak

Revisa:

- Estás en el realm `semillero`.
- El Identity Provider de Google está guardado y habilitado.
- El alias del proveedor es el esperado.
- El navegador está mostrando el login del realm correcto.

## Error de redirect URI entre Keycloak y la aplicación

**Causa probable:** la URI configurada en el cliente `dummy-app` no coincide con la que envía la aplicación.

Verifica que:

- `APP_URL` en `app/.env` sea `http://localhost:3000`.
- La URI válida del cliente sea `http://localhost:3000/callback`.
- La ruta callback exista en Express.
- No se mezclen `localhost` y `127.0.0.1` entre la configuración y el navegador.

## `invalid_client` o error de autenticación del cliente

Comprueba que:

- El Client ID sea `dummy-app`.
- La autenticación del cliente esté habilitada.
- `KEYCLOAK_CLIENT_SECRET` contenga el secreto de `dummy-app`.
- No se haya pegado por error el secreto OAuth de Google en el `.env` de Node.js.
- La aplicación esté conectándose al realm correcto.

## Keycloak no inicia o no se puede abrir el puerto 8080

Ejecuta:

```bash
docker compose ps
docker compose logs -f keycloak
```

Si el puerto está ocupado, identifica el proceso que lo utiliza antes de cambiar el mapeo de puertos. Si cambias el puerto publicado, actualiza también `KEYCLOAK_URL` y las URI que correspondan.

## La aplicación no encuentra variables de entorno

- Verifica que `app/.env` exista.
- Comprueba que los nombres de variables coincidan exactamente con el código.
- Confirma que `dotenv/config` se cargue antes de inicializar el módulo OIDC.
- Reinicia el proceso de desarrollo después de cambiar variables.

## El login funciona, pero el nombre mostrado está vacío

Comprueba los claims devueltos por Keycloak y cuáles utiliza la aplicación (`preferred_username`, `name`, `given_name` o `email`). No asumas que todos los proveedores entregan exactamente los mismos atributos. Evita registrar tokens completos o datos personales en logs.

## Logout parece no cerrar Google

El endpoint `/logout` de este laboratorio cierra la sesión local de Express. No garantiza terminar la sesión SSO de Keycloak ni la de Google. Implementa el flujo de logout OIDC si el comportamiento global es un requisito.
