import { define } from "../utils.ts";

/**
 * Index-Route
 * Leitet basierend auf Auth-Status weiter
 */
export const handler = define.handlers({
  async GET(ctx) {
    // Weiterleitung zum Login, wenn nicht authentifiziert
    // oder zum Katalog, wenn authentifiziert
    if (ctx.state.userId) {
      return Response.redirect(new URL("/catalog", ctx.req.url));
    } else {
      return Response.redirect(new URL("/login", ctx.req.url));
    }
  },
});
