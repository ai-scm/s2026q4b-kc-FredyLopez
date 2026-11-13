# 4. Configurar Google como Identity Provider

## Objetivo

Configurar Google como proveedor externo de identidad de Keycloak. El usuario verá la opción de Google en la pantalla de inicio de sesión de Keycloak. La aplicación no se comunica directamente con Google: Keycloak realiza la federación.

## 4.1. Crear o seleccionar un proyecto en Google Cloud

1. Abre [Google Cloud Console](https://console.cloud.google.com/).
2. Selecciona un proyecto existente o crea uno para el laboratorio.
3. Abre **Google Auth Platform**.
4. Completa la configuración inicial de la pantalla de consentimiento, si se solicita.

La interfaz de Google puede cambiar de nombre o ubicación. En algunas cuentas todavía se puede encontrar la configuración desde **APIs & Services → Credentials**.

## 4.2. Configurar audiencia y usuarios de prueba

En **Audience**:

1. Selecciona el tipo de usuario apropiado para el laboratorio. Para una cuenta personal o de prueba, normalmente se utiliza `External`.
2. Mantén la aplicación en modo de prueba (`Testing`) si no se necesita publicarla.
3. Agrega la cuenta de Google que utilizarás como usuario de prueba.

En modo de prueba, solo las cuentas permitidas podrán completar el acceso. Las opciones disponibles pueden variar según el tipo de cuenta y la organización.

## 4.3. Crear el cliente OAuth

1. En Google Auth Platform, abre **Clients** o la sección de credenciales OAuth.
2. Crea un cliente OAuth de tipo **Web application**.
3. Asigna un nombre reconocible, por ejemplo `Keycloak local`.
4. En **Authorized redirect URIs**, agrega la dirección que muestra Keycloak en el Identity Provider de Google.

Para este laboratorio, el endpoint broker normalmente tiene esta forma:

```text
http://localhost:8080/realms/semillero/broker/google/endpoint
```

En el entorno también puede aparecer con `127.0.0.1`:

```text
http://127.0.0.1:8080/realms/semillero/broker/google/endpoint
```

Si Keycloak puede utilizar ambas variantes, registra ambas URI autorizadas en Google. Google compara el URI recibido con los autorizados; `localhost` y `127.0.0.1` no se consideran equivalentes.

Guarda y copia el **Client ID** y el **Client Secret** generados por Google.

## 4.4. Agregar Google en Keycloak

1. Regresa a la consola de Keycloak.
2. Asegúrate de estar en el realm `semillero`.
3. Abre **Identity Providers**.
4. Selecciona **Google**.
5. Pega el Client ID y Client Secret obtenidos en Google Cloud.
6. Mantén el alias `google`, salvo que exista una razón para cambiarlo.
7. Guarda la configuración.

El endpoint de redirección que Keycloak muestra en esta pantalla es el que debe registrarse en Google. Si modificas el host, puerto, realm o alias, vuelve a comprobar la URI.

## 4.5. Diferenciar los dos secretos y los dos callbacks

| Relación | Credencial | URI de retorno |
|---|---|---|
| Google → Keycloak | Client ID y Client Secret de Google | `/realms/semillero/broker/google/endpoint` |
| Keycloak → aplicación | Client ID `dummy-app` y su Client Secret | `http://localhost:3000/callback` |

Las credenciales de Google se guardan en la configuración del Identity Provider de Keycloak. El secreto de `dummy-app` se guarda en `app/.env`.

## 4.6. Verificación visual

Al abrir la pantalla de inicio de sesión de Keycloak, debe aparecer una opción para iniciar sesión con Google. Si no aparece, revisa que el Identity Provider esté habilitado y guardado en el realm correcto.

Al hacer clic, el navegador debe dirigirse a Google. Después de autenticar al usuario, Google debe devolver el flujo a Keycloak y Keycloak debe continuar hacia el callback de la aplicación.
