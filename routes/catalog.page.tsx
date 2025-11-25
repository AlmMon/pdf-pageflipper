import Flipbook from "../islands/Flipbook.tsx";
import type { State } from "../utils.ts";
import { define } from "../utils.ts";

/**
 * Katalog-Seite
 * Zeigt die Flipbook-Komponente für die PDFs
 */
export default define.page(function CatalogPage(props) {
  // In Fresh 2.x wird der Context als Props übergeben
  const ctx = props as typeof props & { state: State };
  const pdfUrls = ctx.state?.pdfUrls || [];
  const userId = ctx.state?.userId || null;

  return (
    <div class="min-h-screen bg-gray-100">
      <header class="bg-white shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-800">PDF Blätterkatalog</h1>
          <div class="flex items-center gap-4">
            <span class="text-sm text-gray-600">
              Eingeloggt als: <strong>{userId}</strong>
            </span>
            <form method="POST" action="/logout">
              <button
                type="submit"
                class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Abmelden
              </button>
            </form>
          </div>
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {pdfUrls.length === 0
          ? (
            <div class="text-center py-12">
              <p class="text-gray-600">Keine PDFs verfügbar.</p>
            </div>
          )
          : (
            <div class="space-y-8">
              {pdfUrls.map((pdfUrl, index) => (
                <div key={index} class="bg-white rounded-lg shadow-md p-6">
                  <h2 class="text-xl font-semibold mb-4 text-gray-800">
                    PDF {index + 1}
                  </h2>
                  <Flipbook pdfUrl={pdfUrl} />
                </div>
              ))}
            </div>
          )}
      </main>
    </div>
  );
});
