import * as oidc from "openid-client";

const keycloakUrl = process.env.KEYCLOAK_URL!;
const realm = process.env.KEYCLOAK_REALM!;

const clientId = process.env.KEYCLOAK_CLIENT_ID!;
const clientSecret = process.env.KEYCLOAK_CLIENT_SECRET!;

const appUrl = process.env.APP_URL!;
const redirectUri = `${appUrl}/callback`;

const issuerUrl = new URL(`${keycloakUrl}/realms/${realm}`);

// Descubrir automáticamente los endpoints OIDC de Keycloak.
export const oidcConfig = await oidc.discovery(
  issuerUrl,
  clientId,
  clientSecret,
  undefined,
  {
    execute: [oidc.allowInsecureRequests],
  },
);

export { oidc };

// Construir la URL para iniciar sesión.
export async function createLoginUrl() {
  const codeVerifier = oidc.randomPKCECodeVerifier();

  const codeChallenge = await oidc.calculatePKCECodeChallenge(codeVerifier);

  const state = oidc.randomState();
  const nonce = oidc.randomNonce();

  const url = oidc.buildAuthorizationUrl(oidcConfig, {
    redirect_uri: redirectUri,
    scope: "openid profile email",
    response_type: "code",
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    state,
    nonce,
  });

  return {
    url: url.href,
    codeVerifier,
    state,
    nonce,
  };
}

// Intercambiar el código por tokens y validar la respuesta.
export async function validateCallback(
  callbackUrl: URL,
  codeVerifier: string,
  state: string,
  nonce: string,
) {
  const tokens = await oidc.authorizationCodeGrant(oidcConfig, callbackUrl, {
    pkceCodeVerifier: codeVerifier,
    expectedState: state,
    expectedNonce: nonce,
  });

  return tokens.claims();
}
