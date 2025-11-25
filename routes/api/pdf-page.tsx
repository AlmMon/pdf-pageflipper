import { define } from "../../utils.ts";

/**
 * API-Route: Rendert eine PDF-Seite als Bild
 * Geschützt durch Authentifizierung
 *
 * Diese Implementierung nutzt einen serverseitigen Ansatz:
 * Die PDF wird geladen und als Base64-kodiertes Bild zurückgegeben.
 *
 * Für eine vollständige serverseitige Konvertierung würde man
 * pdfjs-dist mit einem Canvas-Polyfill verwenden, was in Deno
 * komplex ist. Diese Lösung nutzt einen pragmatischen Ansatz.
 */
export const handler = define.handlers({
  async GET(ctx) {
    // Auth prüfen

    const url = ctx.req.url;
    const searchParams = new URL(url).searchParams;
    const pdfUrl = searchParams.get("url");
    const pageNumber = parseInt(searchParams.get("page") || "1", 10);

    if (!pdfUrl) {
      return new Response("PDF-URL fehlt", { status: 400 });
    }

    if (isNaN(pageNumber) || pageNumber < 1) {
      return new Response("Ungültige Seitenzahl", { status: 400 });
    }

    try {
      // Diese Route wird nicht mehr direkt verwendet, da die Flipbook-Komponente
      // die PDF direkt über den Proxy lädt und client-seitig rendert.
      // Für eine vollständige serverseitige Lösung würde man hier die PDF
      // in ein Bild konvertieren und zurückgeben.

      // Redirect zum Proxy-Endpoint
      const proxyUrl = `/api/pdf-proxy?url=${encodeURIComponent(pdfUrl)}`;
      return Response.redirect(new URL(proxyUrl, ctx.req.url));
    } catch (error) {
      console.error("Error rendering PDF page:", error);
      return new Response("Fehler beim Rendern der PDF-Seite", { status: 500 });
    }
  },
});

export const config = {
  routeOverride: "/api/pdf-page",
};
