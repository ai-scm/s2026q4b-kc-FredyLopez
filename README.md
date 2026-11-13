# Laboratorio: autenticación con Keycloak y Google

## 1. ¿Qué valor aporta esta solución a un negocio?

Una aplicación de negocio necesita saber **quién está intentando acceder** y, según su identidad y permisos, decidir **qué puede consultar o hacer**. Implementar autenticación por separado en cada aplicación suele generar duplicación de código, políticas inconsistentes y más trabajo para administrar usuarios.

Este laboratorio demuestra una alternativa: centralizar la autenticación en **Keycloak** y permitir que las personas inicien sesión mediante **Google**. Una aplicación web pequeña, desarrollada con Node.js, TypeScript y Express, delega el inicio de sesión en Keycloak y muestra un saludo con el nombre del usuario autenticado.

En un negocio real, este patrón puede aportar:

- **Una experiencia de acceso consistente:** varias aplicaciones pueden delegar el inicio de sesión en un mismo proveedor de identidad.
- **Menos contraseñas que administrar en cada aplicación:** la aplicación no necesita recibir ni almacenar la contraseña de Google o del usuario.
- **Integración con proveedores de identidad:** una organización puede habilitar Google, Microsoft Entra ID, LDAP u otros proveedores compatibles, según sus necesidades.
- **Punto central para políticas de identidad:** Keycloak permite administrar clientes, sesiones, proveedores de identidad, roles y flujos de autenticación.
- **Separación de responsabilidades:** la aplicación se concentra en la lógica del negocio; Keycloak se encarga del flujo de autenticación.
- **Una base para autorización:** los roles y atributos del usuario pueden utilizarse posteriormente para decidir qué funcionalidades están disponibles.

### Ejemplo de uso en una empresa

Imaginemos una empresa con un portal interno, una aplicación de inventario y un sistema de reportes. En lugar de construir un mecanismo de login independiente para cada sistema, cada aplicación puede configurarse como un cliente de Keycloak. Los empleados se autentican mediante el proveedor corporativo habilitado y las aplicaciones reciben la información de identidad necesaria para aplicar sus propias reglas de autorización.

Esto puede reducir el esfuerzo de mantenimiento y facilitar la incorporación o retiro de usuarios. No obstante, **autenticación y autorización son conceptos distintos**: comprobar quién es una persona no determina automáticamente qué datos o acciones tiene permitidos.

### Alcance y límites de este laboratorio

Este proyecto es una prueba de concepto local. Demuestra el flujo de autenticación federada Google → Keycloak → aplicación Node.js y el uso de OpenID Connect (OIDC).

No es una configuración lista para producción. Antes de desplegarla en un negocio se deben configurar HTTPS, almacenamiento y secretos seguros, persistencia y respaldos, alta disponibilidad, políticas de sesión, monitoreo, gestión de usuarios y roles, y revisión de seguridad.

## 2. Arquitectura - flujo de la solución

![Flujo de autenticación](./images/flujo-keycloack.png)

Keycloak actúa como intermediario de identidad. La aplicación confía en Keycloak, no implementa directamente el flujo de Google.

## 3. Guía para replicar

Sigue los documentos de `docs/` en orden:

1. [Valor de negocio y arquitectura](docs/01-valor-de-negocio-y-arquitectura.md)
2. [Requisitos y preparación](docs/02-requisitos-y-preparacion.md)
3. [Keycloak con Docker](docs/03-keycloak-con-docker.md)
4. [Google como Identity Provider](docs/04-google-identity-provider.md)
5. [Aplicación Node.js y OIDC](docs/05-aplicacion-nodejs-oidc.md)
6. [Pruebas y validación](docs/06-pruebas-y-validacion.md)
7. [Seguridad y consideraciones para producción](docs/07-seguridad-y-produccion.md)
8. [Solución de problemas](docs/08-solucion-de-problemas.md)

## 4. Resultado esperado

Al abrir `http://localhost:3000`, la aplicación permite iniciar sesión mediante Keycloak.

![alt text](./images/keycloack-login.png)
En la pantalla de Keycloak aparece Google como proveedor de identidad. Después de autenticarse correctamente, el usuario regresa a la aplicación y ve un saludo personalizado, por ejemplo:

![alt text](./images/hello-world.png)

El texto exacto depende de los claims que entregue Keycloak y de cómo la aplicación determine el nombre visible.

## 6. Configuración sensible

- No subir archivos `.env` reales.
- No subir secretos de clientes OAuth.
- No subir `keycloak_data/`, bases de datos, tokens, sesiones ni credenciales.
- Mantener `.gitignore` en la raíz del repositorio.
- Compartir únicamente archivos de ejemplo con valores ficticios o vacíos.

Consulta [Seguridad y producción](docs/07-seguridad-y-produccion.md) antes de reutilizar el patrón fuera de un entorno local.
