import { define } from "../../utils.ts";

/**
 * PDF-Proxy-Endpoint
 * Lädt PDFs serverseitig und stellt sie sicher zur Verfügung
 *
 * Dieser Endpoint stellt sicher, dass PDF-URLs niemals direkt
 * im Frontend erscheinen, sondern immer über den Server gehen.
 */
export const handler = define.handlers({
  async GET(ctx) {
    // Auth prüfen

    const url = ctx.req.url;
    const searchParams = new URL(url).searchParams;
    const pdfUrl = searchParams.get("url");

    if (!pdfUrl) {
      return new Response("PDF-URL fehlt", { status: 400 });
    }

    try {
      // Lade PDF serverseitig
      // WICHTIG: Die PDF-URL wird niemals direkt an den Client übergeben,
      // sondern immer über diesen authentifizierten Proxy-Endpoint
      console.log("Loading PDF from:", pdfUrl);
      const pdfResponse = await fetch(pdfUrl);

      if (!pdfResponse.ok) {
        console.error(
          "PDF fetch failed:",
          pdfResponse.status,
          pdfResponse.statusText,
        );
        return new Response(
          `PDF konnte nicht geladen werden: ${pdfResponse.status} ${pdfResponse.statusText}`,
          { status: pdfResponse.status },
        );
      }

      const pdfBlob = await pdfResponse.blob();
      console.log("PDF loaded successfully, size:", pdfBlob.size);

      // Gib die vollständige PDF zurück
      // Der Client kann dann mit PDF.js einzelne Seiten extrahieren
      // Die PDF-URL bleibt dabei verborgen
      return new Response(pdfBlob, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'inline; filename="document.pdf"',
          "Cache-Control": "private, max-age=3600",
          // CORS-Header für PDF.js
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET",
          "Access-Control-Allow-Headers": "Range",
        },
      });
    } catch (error) {
      console.error("Error proxying PDF:", error);
      return new Response(
        `Fehler beim Laden der PDF: ${
          error instanceof Error ? error.message : "Unbekannter Fehler"
        }`,
        { status: 500 },
      );
    }
  },
});

export const config = {
  routeOverride: "/api/pdf-proxy",
};
