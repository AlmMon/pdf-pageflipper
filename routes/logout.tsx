import { define } from "../utils.ts";
import { getSessionToken, deleteSession, clearSessionCookie } from "../utils/auth.ts";

/**
 * Logout-Route
 * Löscht die Session und leitet zum Login weiter
 */
export const handler = define.handlers({
  async GET(ctx) {
    const token = getSessionToken(ctx.req);
    if (token) {
      deleteSession(token);
    }
    
    // clearSessionCookie erstellt eine neue Response mit den aktualisierten Headers
    const redirectResponse = Response.redirect(new URL("/login", ctx.req.url));
    return clearSessionCookie(redirectResponse);
  },

  async POST(ctx) {
    const token = getSessionToken(ctx.req);
    if (token) {
      deleteSession(token);
    }
    
    // clearSessionCookie erstellt eine neue Response mit den aktualisierten Headers
    const redirectResponse = Response.redirect(new URL("/login", ctx.req.url));
    return clearSessionCookie(redirectResponse);
  },
});

