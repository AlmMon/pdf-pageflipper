import { define } from "../../utils.ts";
import { getPDFPageCount } from "../../utils/pdf.ts";

/**
 * API-Route: Gibt Informationen über eine PDF zurück (Anzahl der Seiten)
 * Geschützt durch Authentifizierung
 */
export const handler = define.handlers({
  async GET(ctx) {
    // Auth prüfen

    const url = ctx.req.url;
    const searchParams = new URL(url).searchParams;
    const pdfUrl = searchParams.get("url");

    if (!pdfUrl) {
      return new Response(
        JSON.stringify({ error: "PDF-URL fehlt" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    try {
      const pageCount = await getPDFPageCount(pdfUrl);
      return new Response(
        JSON.stringify({ pageCount, url: pdfUrl }),
        { headers: { "Content-Type": "application/json" } },
      );
    } catch (error) {
      console.error("Error getting PDF info:", error);
      return new Response(
        JSON.stringify({ error: "Fehler beim Laden der PDF-Informationen" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }
  },
});

export const config = {
  routeOverride: "/api/pdf-info",
};
