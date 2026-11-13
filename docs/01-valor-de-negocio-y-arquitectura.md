# 1. Valor de negocio y arquitectura

## Problema que se busca resolver

Cuando cada aplicación administra su propio inicio de sesión, una organización puede terminar con usuarios duplicados, distintas políticas de contraseñas, implementaciones repetidas y procesos de soporte difíciles de mantener.

Un proveedor central de identidad permite que las aplicaciones deleguen la autenticación en un servicio especializado. En este laboratorio, ese servicio es Keycloak.

## Valor para el negocio

| Capacidad | Beneficio potencial |
|---|---|
| Inicio de sesión centralizado | Experiencia de acceso más uniforme entre aplicaciones |
| Federación con Google | Permite utilizar una identidad existente, según las políticas de la organización |
| Gestión de clientes en Keycloak | Cada aplicación puede tener su propia configuración OIDC |
| Roles y atributos | Base para controlar permisos en las aplicaciones |
| Separación de responsabilidades | Menos lógica de autenticación implementada en cada sistema |

El valor no es simplemente mostrar un botón de Google. El valor es establecer un punto de confianza común para la identidad y permitir que varias aplicaciones utilicen protocolos estándar.

## Escenario empresarial ilustrativo

Una empresa tiene tres aplicaciones internas:

- Portal de colaboradores.
- Sistema de inventario.
- Panel de reportes.

Las tres se registran como clientes en Keycloak. El usuario se autentica con el proveedor corporativo que la empresa haya configurado. Cada aplicación valida la respuesta de Keycloak y aplica sus propias reglas de autorización.

Si un colaborador deja la empresa, el equipo responsable puede deshabilitar su acceso en el sistema de identidad, en lugar de tener que buscar cuentas independientes en cada aplicación. El alcance exacto de la revocación depende de las sesiones, tokens y políticas configuradas.

## Autenticación frente a autorización

- **Autenticación:** responde “¿quién eres?”. En el laboratorio, Google autentica al usuario y Keycloak establece la identidad para la aplicación.
- **Autorización:** responde “¿qué puedes hacer?”. Por ejemplo, un usuario con rol `administrador` podría gestionar inventario, mientras que un usuario con rol `usuario` solo podría consultarlo.

Tener un usuario autenticado no significa que tenga permiso para todas las operaciones. La aplicación debe comprobar los roles o permisos en cada operación protegida.

## Componentes

- **Google:** proveedor externo de identidad utilizado para autenticar al usuario.
- **Keycloak:** Identity and Access Management (IAM); mantiene el realm, los clientes, el proveedor de identidad y el flujo OIDC.
- **Realm `semillero`:** espacio lógico que agrupa usuarios, clientes, roles y configuración.
- **Cliente `dummy-app`:** representa la aplicación Node.js dentro de Keycloak.
- **Aplicación Express:** inicia el flujo OIDC, recibe el callback, crea una sesión de aplicación y muestra el nombre del usuario.
- **OpenID Connect (OIDC):** capa de identidad construida sobre OAuth 2.0. Permite que la aplicación reciba información de autenticación en forma de claims.

## Flujo de autenticación

1. El usuario abre la aplicación.
2. La aplicación comprueba si existe una sesión local.
3. Si no hay sesión, el usuario selecciona iniciar sesión.
4. La aplicación crea una solicitud OIDC y redirige al navegador a Keycloak.
5. Keycloak presenta sus opciones de autenticación, incluida Google.
6. El usuario elige Google y Keycloak redirige al endpoint de autorización de Google.
7. Google autentica al usuario y devuelve el resultado al endpoint broker de Keycloak.
8. Keycloak procesa la respuesta del proveedor y continúa el flujo OIDC con la aplicación.
9. La aplicación recibe el callback, valida la respuesta OIDC y crea una sesión local.
10. La aplicación muestra el nombre o username del usuario autenticado.

## Dos URI de redirección diferentes

Es importante no confundir estas direcciones:

**Google → Keycloak (broker endpoint):**

```text
http://localhost:8080/realms/semillero/broker/google/endpoint
```

Es la dirección que se registra en el cliente OAuth de Google. Si Keycloak muestra también la variante con `127.0.0.1`, se puede registrar esa URI adicional.

**Keycloak → aplicación Node.js (callback):**

```text
http://localhost:3000/callback
```

Es la dirección que se configura en el cliente `dummy-app` de Keycloak.

Los URI deben coincidir exactamente, incluyendo protocolo, host, puerto, ruta y, cuando aplique, barra final. `localhost` y `127.0.0.1` son hosts distintos para la validación OAuth, aunque ambos apunten al equipo local.
