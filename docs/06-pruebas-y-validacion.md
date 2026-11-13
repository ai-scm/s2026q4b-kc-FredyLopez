# 6. Pruebas y validación

## 6.1. Comprobar Keycloak

Con el contenedor iniciado, ejecuta:

```bash
curl http://localhost:8080/realms/semillero/.well-known/openid-configuration
```

Resultado esperado: respuesta JSON con los metadatos OIDC del realm.

## 6.2. Comprobar la aplicación

Inicia Express desde `app/`:

```bash
npm run dev
```

Abre `http://localhost:3000`. Debe aparecer la página inicial y una opción para iniciar sesión.

## 6.3. Probar el flujo completo

1. Abre la aplicación.
2. Selecciona iniciar sesión con Keycloak.
3. Verifica que el navegador llegue al login del realm `semillero`.
4. Selecciona Google.
5. Completa el inicio de sesión con una cuenta autorizada como usuario de prueba.
6. Comprueba que Google regrese a Keycloak.
7. Comprueba que Keycloak redirija a `http://localhost:3000/callback`.
8. Comprueba que la aplicación muestre un saludo personalizado, por ejemplo `Hola Mundo, Fredy`.

## 6.4. Qué demuestra la prueba

- Keycloak está disponible y publica metadata OIDC.
- La aplicación puede descubrir la configuración del realm.
- El cliente `dummy-app` puede iniciar un flujo OIDC.
- Keycloak puede delegar la autenticación en Google.
- Google devuelve el resultado al broker endpoint de Keycloak.
- La aplicación procesa el callback y crea una sesión local.
- La interfaz puede utilizar claims de identidad para personalizar el saludo.

## 6.5. Evidencias recomendadas

Guarda capturas en una carpeta como `docs/evidencias/`:

1. Contenedor Keycloak en ejecución.
2. Realm `semillero` creado.
3. Cliente `dummy-app` y sus flujos habilitados (sin mostrar secretos).
4. Identity Provider Google configurado (oculta Client ID si lo prefieres y nunca muestres el Client Secret).
5. Pantalla de inicio de sesión de Keycloak donde aparece Google.
6. Aplicación mostrando el saludo después de autenticarse.

Antes de guardar o compartir una captura, verifica que no contenga contraseñas, tokens, cookies, códigos de autorización ni secretos.

## 6.6. Criterios de aceptación

- [ ] Keycloak inicia desde Docker Compose.
- [ ] El realm `semillero` existe.
- [ ] El cliente `dummy-app` tiene Standard Flow habilitado.
- [ ] El Identity Provider de Google está configurado y habilitado.
- [ ] Google tiene autorizada la URI exacta del broker endpoint.
- [ ] La aplicación puede iniciar el flujo OIDC.
- [ ] El usuario puede autenticarse con Google.
- [ ] La aplicación recibe el callback y muestra el nombre del usuario.
- [ ] Los secretos y datos locales están excluidos de Git.
