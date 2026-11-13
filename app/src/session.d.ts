
import "express-session";

declare module "express-session" {
  interface SessionData {
    user?: {
      username: string;
      email?: string;
      name?: string;
    };

    oidc?: {
      codeVerifier: string;
      state: string;
      nonce: string;
    };
  }
}
