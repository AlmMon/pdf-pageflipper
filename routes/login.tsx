import { define } from "../utils.ts";
import {
  createSession,
  getSessionToken,
  setSessionCookie,
  validateCredentials,
  validateSession,
} from "../utils/auth.ts";
import LoginPage from "./login.page.tsx";

/**
 * Login-Route
 * GET: Zeigt das Login-Formular
 * POST: Verarbeitet die Anmeldung serverseitig
 */
export const handler = define.handlers({
  async GET(ctx) {
    // Wenn bereits eingeloggt, weiterleiten zum Katalog
    const token = getSessionToken(ctx.req);
    if (token && validateSession(token)) {
      return Response.redirect(new URL("/catalog", ctx.req.url));
    }

    // GET: Login-Formular anzeigen
    ctx.state.loginError = null;
    // Fresh 2.x erwartet ein JSX-Element für ctx.render()
    // Der Context wird als Props an die Komponente übergeben
    // @ts-expect-error - TypeScript kann die Context-Props nicht korrekt auflösen
    return ctx.render(<LoginPage {...ctx} />);
  },

  async POST(ctx) {
    const formData = await ctx.req.formData();
    const username = formData.get("username")?.toString() || "";
    const password = formData.get("password")?.toString() || "";

    if (validateCredentials(username, password)) {
      // Session erstellen
      const sessionToken = createSession(username);

      // Response mit Session-Cookie
      // setSessionCookie erstellt eine neue Response mit den Cookie-Headern
      const redirectResponse = Response.redirect(
        new URL("/catalog", ctx.req.url),
      );
      return setSessionCookie(redirectResponse, sessionToken);
    } else {
      // Fehler beim Login
      ctx.state.loginError = "Ungültiger Benutzername oder Passwort";
      // Fresh 2.x erwartet ein JSX-Element für ctx.render()
      // Der Context wird als Props an die Komponente übergeben
      // @ts-expect-error - TypeScript kann die Context-Props nicht korrekt auflösen
      return ctx.render(<LoginPage {...ctx} />);
    }
  },
});
