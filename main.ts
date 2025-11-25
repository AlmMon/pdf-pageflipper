import { App, staticFiles } from "fresh";
import { authMiddleware } from "./middleware/auth.ts";
import { handler as pdfInfoHandler } from "./routes/api/pdf-info.tsx";
import { handler as pdfProxyHandler } from "./routes/api/pdf-proxy.tsx";
import { handler as catalogHandler } from "./routes/catalog.tsx";
import { handler as loginHandler } from "./routes/login.tsx";
import { handler as logoutHandler } from "./routes/logout.tsx";
import { define, type State } from "./utils.ts";

export const app = new App<State>();

// WICHTIG: fsRoutes() muss ZUERST aufgerufen werden,
// damit die Routen korrekt registriert werden
app.fsRoutes();

// Manuelle Registrierung der Routen als Wrapper für die Handler
app.get("/catalog", async (ctx) => {
  return await catalogHandler.GET(ctx);
});

app.get("/login", async (ctx) => {
  return await loginHandler.GET(ctx);
});

app.post("/login", async (ctx) => {
  return await loginHandler.POST(ctx);
});

app.get("/logout", async (ctx) => {
  return await logoutHandler.GET(ctx);
});

app.post("/logout", async (ctx) => {
  return await logoutHandler.POST(ctx);
});

// API-Routen manuell registrieren
app.get("/api/pdf-proxy", async (ctx) => {
  return await pdfProxyHandler.GET(ctx);
});

app.get("/api/pdf-info", async (ctx) => {
  return await pdfInfoHandler.GET(ctx);
});

app.use(staticFiles());

// Auth-Middleware für alle Routen
app.use(authMiddleware);

// Pass a shared value from a middleware
app.use(async (ctx) => {
  ctx.state.shared = "hello";
  return await ctx.next();
});

// this is the same as the /api/:name route defined via a file. feel free to delete this!
app.get("/api2/:name", (ctx) => {
  const name = ctx.params.name;
  return new Response(
    `Hello, ${name.charAt(0).toUpperCase() + name.slice(1)}!`,
  );
});

// this can also be defined via a file. feel free to delete this!
const exampleLoggerMiddleware = define.middleware((ctx) => {
  console.log(`${ctx.req.method} ${ctx.req.url}`);
  return ctx.next();
});
app.use(exampleLoggerMiddleware);
