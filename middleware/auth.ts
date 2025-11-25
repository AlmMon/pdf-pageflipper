import { define } from "../utils.ts";
import { getSessionToken, validateSession } from "../utils/auth.ts";

/**
 * Authentifizierungs-Middleware
 * Prüft serverseitig, ob der Benutzer eingeloggt ist
 * Setzt ctx.state.userId, wenn authentifiziert
 */
export const authMiddleware = define.middleware(async (ctx) => {
  const token = getSessionToken(ctx.req);
  const userId = validateSession(token);
  
  ctx.state.userId = userId;
  
  return ctx.next();
});

/**
 * Middleware zum Schutz von Routen
 * Leitet nicht-authentifizierte Benutzer zum Login weiter
 */
export const requireAuth = define.middleware(async (ctx) => {
  const token = getSessionToken(ctx.req);
  const userId = validateSession(token);
  
  if (!userId) {
    const loginUrl = new URL("/login", ctx.req.url);
    return Response.redirect(loginUrl);
  }
  
  ctx.state.userId = userId;
  return ctx.next();
});

