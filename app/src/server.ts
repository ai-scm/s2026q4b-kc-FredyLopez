import "dotenv/config";

import express from "express";
import session from "express-session";

import { createLoginUrl, validateCallback } from "./auth.js";

const app = express();

const PORT = Number(process.env.PORT || 3000);

const SESSION_SECRET = process.env.SESSION_SECRET!;

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 30,
    },
  }),
);

// Evitar inyección de HTML al mostrar datos del usuario.
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

// Página principal.
app.get("/", (req, res) => {
  if (!req.session.user) {
    return res.send(`
      <h1>Laboratorio Keycloak</h1>
      <p>Bienvenido a nuestra aplicación dummy.</p>
      <a href="/login">Iniciar sesión con Keycloak</a>
    `);
  }

  const username = escapeHtml(req.session.user.username);

  const email = escapeHtml(req.session.user.email || "");

  res.send(`
    <h1>Hola Mundo, ${username}</h1>
    <p>Correo: ${email}</p>
    <p>Autenticación realizada mediante Keycloak.</p>
    <a href="/logout">Cerrar sesión local</a>
  `);
});

// Iniciar el proceso de autenticación.
app.get("/login", async (req, res, next) => {
  try {
    const login = await createLoginUrl();

    req.session.oidc = {
      codeVerifier: login.codeVerifier,
      state: login.state,
      nonce: login.nonce,
    };

    res.redirect(login.url);
  } catch (error) {
    next(error);
  }
});

// Recibir la respuesta de Keycloak.
app.get("/callback", async (req, res, next) => {
  try {
    const pending = req.session.oidc;

    if (!pending) {
      return res.status(400).send("No existe una autenticación pendiente.");
    }

    const claims = await validateCallback(
      new URL(req.originalUrl, process.env.APP_URL),
      pending.codeVerifier,
      pending.state,
      pending.nonce,
    );

    const username =
      claims?.preferred_username ?? claims?.name ?? claims?.email ?? "usuario";

    const email = claims?.email;
    const name = claims?.name;

    // Renovar la sesión después de autenticarse.
    req.session.regenerate((error) => {
      if (error) {
        return next(error);
      }

      req.session.user = {
        username: String(username),
        email: email ? String(email) : undefined,
        name: name ? String(name) : undefined,
      };

      req.session.save((saveError) => {
        if (saveError) {
          return next(saveError);
        }

        res.redirect("/");
      });
    });
  } catch (error) {
    next(error);
  }
});

// Cerrar la sesión local de la aplicación.
app.get("/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});

// Manejo básico de errores.
app.use(
  (
    error: unknown,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error("Error de autenticación:", error);

    res
      .status(500)
      .send(
        "Ocurrió un error durante la autenticación. " +
          "Revisa los logs de la aplicación.",
      );
  },
);

app.listen(PORT, () => {
  console.log(`Aplicación ejecutándose en http://localhost:${PORT}`);
});
