# 7. Seguridad y consideraciones para producción

## Este laboratorio no es una configuración de producción

Se utiliza `start-dev`, HTTP local y una excepción de desarrollo para permitir que `openid-client` se comunique por HTTP con Keycloak. Estas decisiones simplifican el aprendizaje, pero no deben trasladarse sin cambios a un entorno real.

## HTTPS obligatorio

En producción:

- Publica Keycloak y la aplicación detrás de HTTPS.
- Usa certificados válidos.
- Configura correctamente el hostname público de Keycloak y los proxy headers.
- Registra URI de redirección HTTPS exactas en los clientes.
- No habilites `allowInsecureRequests` en producción.

## Secretos y configuración

- No subas archivos `.env` reales.
- No incluyas secretos en el código fuente, capturas, logs o documentación.
- Usa un gestor de secretos o variables seguras del entorno de despliegue.
- Rota credenciales si se exponen accidentalmente.
- Utiliza secretos diferentes para el cliente OIDC, la sesión de Express y otros servicios.

## Sesiones y cookies

En producción:

- Utiliza cookies `Secure`, `HttpOnly` y una política `SameSite` adecuada.
- Configura correctamente Express detrás de un proxy HTTPS.
- Define tiempos de expiración y políticas de inactividad.
- Protege los endpoints de logout y las operaciones sensibles.
- Considera almacenamiento de sesiones compartido y persistente si hay varias instancias de la aplicación.

## Keycloak y persistencia

- No utilices `start-dev` en producción.
- Utiliza una base de datos soportada y administrada apropiadamente.
- Configura backups y pruebas de recuperación.
- Mantén Keycloak actualizado y aplica parches.
- Restringe el acceso a la consola administrativa.
- Habilita monitoreo, alertas y auditoría apropiados.
- Diseña alta disponibilidad si el servicio es crítico.

## Identidad y autorización

- Define cómo se crean, vinculan, actualizan y deshabilitan las cuentas.
- Decide si se permiten cuentas personales de Google o solo identidades corporativas.
- Aplica MFA y políticas de acceso conforme al riesgo del negocio.
- Asigna roles siguiendo el principio de mínimo privilegio.
- Valida permisos en el backend, no solo ocultando botones en el frontend.
- Solicita únicamente los scopes y claims necesarios.

## Logout

Cerrar la sesión de Express no equivale necesariamente a cerrar la sesión de Keycloak o Google. En una implementación real, define el comportamiento esperado de cierre de sesión y utiliza los endpoints OIDC correspondientes.

## Referencias oficiales

- Keycloak: https://www.keycloak.org/documentation
- Keycloak Server Administration Guide: https://www.keycloak.org/docs/latest/server_admin/
- OpenID Connect: https://openid.net/developers/how-connect-works/
- Google OAuth 2.0 para aplicaciones web: https://developers.google.com/identity/protocols/oauth2/web-server
- `openid-client`: https://github.com/panva/openid-client

Consulta siempre la documentación de la versión concreta que se despliegue.
