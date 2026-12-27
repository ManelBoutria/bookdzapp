import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import { AUTH0_DOMAIN, AUTH0_CLIENT_ID } from "../config";

WebBrowser.maybeCompleteAuthSession();

export const googleConfigured = !AUTH0_CLIENT_ID.startsWith("PASTE");

// Google sign-in through Auth0 (OAuth2 Authorization Code + PKCE).
// signIn() resolves with an Auth0 access token, or null if the user cancelled.
export function useGoogle() {
  const discovery = AuthSession.useAutoDiscovery(`https://${AUTH0_DOMAIN}`);
  const redirectUri = AuthSession.makeRedirectUri();
  const [request, , promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: AUTH0_CLIENT_ID,
      redirectUri,
      scopes: ["openid", "profile", "email"],
      responseType: "code",
      extraParams: { connection: "google-oauth2" }, // go straight to Google
    },
    discovery
  );

  async function signIn() {
    const result = await promptAsync();
    if (result.type !== "success") return null;
    const tokens = await AuthSession.exchangeCodeAsync(
      {
        clientId: AUTH0_CLIENT_ID,
        code: result.params.code,
        redirectUri,
        extraParams: { code_verifier: request.codeVerifier },
      },
      discovery
    );
    return tokens.accessToken;
  }

  return { signIn, redirectUri, ready: !!request && !!discovery };
}
