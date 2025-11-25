import { define } from "../utils.ts";
import CatalogPage from "./catalog.page.tsx";

/**
 * Geschützte Katalog-Route
 * Zeigt die Liste der verfügbaren PDFs als Flipbook
 */
export const handler = define.handlers({
  async GET(ctx) {
    console.log("Catalog GET request received");

    // Liste der verfügbaren PDFs
    // In Produktion sollte dies aus einer Datenbank oder Konfiguration kommen
    const pdfUrls: string[] = [
      "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf",
    ];

    // Daten über ctx.state setzen, damit sie in der Page-Komponente verfügbar sind
    // @ts-ignore - pdfUrls ist optional im State, aber wird hier gesetzt
    ctx.state.pdfUrls = pdfUrls;

    // Fresh 2.x erwartet ein JSX-Element für ctx.render()
    // Der Context wird als Props an die Komponente übergeben
    // @ts-expect-error - TypeScript kann die Context-Props nicht korrekt auflösen
    return ctx.render(<CatalogPage {...ctx} />);
  },
});
