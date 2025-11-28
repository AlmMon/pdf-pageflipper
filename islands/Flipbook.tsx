import { IS_BROWSER } from "fresh/runtime";
import { useEffect, useRef, useState } from "preact/hooks";
import FlipbookSwiper from "./FlipbookSwiper.tsx";

interface FlipbookProps {
  pdfUrl: string;
}

// TypeScript-Deklaration für PDF.js und StPageFlip
interface PageFlipInstance {
  loadFromImages: (images: string[]) => void;
  flipNext: (corner?: "top" | "bottom") => void;
  flipPrev: (corner?: "top" | "bottom") => void;
  flip: (page: number, corner?: "top" | "bottom") => void;
  turnToPage: (page: number) => void;
  turnToNextPage: () => void;
  turnToPrevPage: () => void;
  getCurrentPageIndex: () => number;
  getPageCount: () => number;
  getOrientation: () => "portrait" | "landscape";
  update: () => void;
  destroy: () => void;
  on: (
    event: "flip" | "changeOrientation" | "changeState" | "init" | "update",
    callback: (e: { data: number | string; object: PageFlipInstance }) => void,
  ) => void;
}

interface PageFlipConstructor {
  new (
    container: HTMLElement,
    settings: {
      width: number;
      height: number;
      minWidth?: number;
      maxWidth?: number;
      minHeight?: number;
      maxHeight?: number;
      size?: "fixed" | "stretch";
      drawShadow?: boolean;
      flippingTime?: number;
      usePortrait?: boolean;
      startZIndex?: number;
      autoSize?: boolean;
      maxShadowOpacity?: number;
      showCover?: boolean;
      mobileScrollSupport?: boolean;
      swipeDistance?: number;
      clickEventForward?: boolean;
      useMouseEvents?: boolean;
      showPageCorners?: boolean;
      disableFlipByClick?: boolean;
      startPage?: number;
    },
  ): PageFlipInstance;
}

declare global {
  interface Window {
    pdfjsLib?: {
      getDocument: (src: string) => { promise: Promise<unknown> };
      GlobalWorkerOptions: { workerSrc: string };
    };
    St?: {
      PageFlip: PageFlipConstructor;
    };
  }
}

/**
 * Flipbook-Komponente mit StPageFlip
 * Nutzt die StPageFlip-Bibliothek für einen realistischen Page-Flip-Effekt
 * Basierend auf der Logik von StPageFlip (https://github.com/Nodlik/StPageFlip)
 */
export default function Flipbook({ pdfUrl }: FlipbookProps) {
  const [pages, setPages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [orientation, setOrientation] = useState<"portrait" | "landscape">(
    "portrait",
  );
  const pageFlipRef = useRef<PageFlipInstance | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fullscreenRef = useRef<HTMLDivElement>(null);

  // Lade PDF-Seiten mit PDF.js
  useEffect(() => {
    if (!IS_BROWSER) return;

    async function loadPDFPages() {
      try {
        setLoading(true);
        setError(null);

        // Lade PDF.js über CDN (falls noch nicht geladen)
        const win = globalThis as unknown as Window;
        if (!win.pdfjsLib) {
          const script = document.createElement("script");
          script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
          document.head.appendChild(script);

          await new Promise<void>((resolve, reject) => {
            script.onload = () => resolve();
            script.onerror = () =>
              reject(new Error("PDF.js konnte nicht geladen werden"));
          });
        }

        const pdfjsLib = win.pdfjsLib;
        if (!pdfjsLib) {
          throw new Error("PDF.js ist nicht verfügbar");
        }
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        // Lade PDF über den sicheren Proxy-Endpoint
        const proxyUrl = `/api/pdf-proxy?url=${encodeURIComponent(pdfUrl)}`;
        const loadingTask = pdfjsLib.getDocument(proxyUrl);
        const pdf = await loadingTask.promise as {
          numPages: number;
          getPage: (page: number) => Promise<{
            getViewport: (options: { scale: number }) => {
              height: number;
              width: number;
            };
            render: (options: {
              canvasContext: CanvasRenderingContext2D;
              viewport: { height: number; width: number };
            }) => { promise: Promise<void> };
          }>;
        };

        const numPages = pdf.numPages;
        const pagePromises: string[] = [];

        // Konvertiere jede Seite zu einem Bild
        for (let i = 1; i <= numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 2.0 });

          // Erstelle Canvas
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas context nicht verfügbar");

          canvas.height = viewport.height;
          canvas.width = viewport.width;

          // Rendere Seite auf Canvas
          await page.render({
            canvasContext: context,
            viewport: viewport,
          }).promise;

          // Konvertiere zu Data URL
          const imageUrl = canvas.toDataURL("image/png");
          pagePromises.push(imageUrl);
        }

        setPages(pagePromises);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unbekannter Fehler");
        setLoading(false);
        console.error("Error loading PDF:", err);
      }
    }

    loadPDFPages();
  }, [pdfUrl]);

  // Initialisiere StPageFlip nach dem Laden der Seiten
  useEffect(() => {
    if (!IS_BROWSER || pages.length === 0 || !containerRef.current) {
      return;
    }

    async function initPageFlip() {
      try {
        // Lade StPageFlip über CDN (falls noch nicht geladen)
        const win = globalThis as unknown as Window;
        if (!win.St?.PageFlip) {
          // CSS
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href =
            "https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/css/page-flip.css";
          document.head.appendChild(link);

          // JS
          const script = document.createElement("script");
          script.src =
            "https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js";
          document.head.appendChild(script);

          await new Promise<void>((resolve, reject) => {
            script.onload = () => {
              // StPageFlip wird als window.St.PageFlip verfügbar sein
              if (win.St?.PageFlip) {
                resolve();
              } else {
                reject(new Error("StPageFlip konnte nicht geladen werden"));
              }
            };
            script.onerror = () =>
              reject(new Error("StPageFlip konnte nicht geladen werden"));
          });
        }

        const PageFlip = win.St?.PageFlip;
        if (!PageFlip || !containerRef.current) {
          throw new Error(
            "StPageFlip ist nicht verfügbar oder Container fehlt",
          );
        }

        // Berechne Größe basierend auf A4-Verhältnis (210:297 = 1:1.414)
        const calculateSize = () => {
          const maxWidth = Math.min(1200, globalThis.innerWidth * 0.9);
          const maxHeight = globalThis.innerHeight * 0.7;
          const width = Math.min(maxWidth, maxHeight / 1.414);
          const height = width * 1.414;
          return { width, height };
        };

        const { width, height } = calculateSize();

        // Zerstöre vorherige Instanz falls vorhanden
        if (pageFlipRef.current) {
          pageFlipRef.current.destroy();
          pageFlipRef.current = null;
        }

        // Erstelle PageFlip-Instanz mit StPageFlip-Einstellungen
        pageFlipRef.current = new PageFlip(containerRef.current, {
          width: width,
          height: height,
          minWidth: 300,
          maxWidth: 1200,
          minHeight: 400,
          maxHeight: 1700,
          size: "stretch", // Stretch mode für responsive Größe
          drawShadow: true,
          flippingTime: 1000,
          usePortrait: true,
          startZIndex: 0,
          autoSize: true,
          maxShadowOpacity: 0.5,
          showCover: true, // Erste und letzte Seite als Cover
          mobileScrollSupport: true,
          swipeDistance: 30,
          clickEventForward: true,
          useMouseEvents: true,
          showPageCorners: true,
          disableFlipByClick: false,
          startPage: 0,
        });

        // Event-Handler für Page-Flip-Events
        pageFlipRef.current.on("flip", (e) => {
          setCurrentPage(e.data as number);
        });

        pageFlipRef.current.on("changeOrientation", (e) => {
          setOrientation(e.data as "portrait" | "landscape");
        });

        pageFlipRef.current.on("init", () => {
          // Initialisierung abgeschlossen
          if (pageFlipRef.current) {
            setCurrentPage(pageFlipRef.current.getCurrentPageIndex());
            setOrientation(pageFlipRef.current.getOrientation());
          }
        });

        // Lade Seiten in PageFlip
        pageFlipRef.current.loadFromImages(pages);

        // Update Größe bei Resize
        const handleResize = () => {
          if (pageFlipRef.current) {
            pageFlipRef.current.update();
          }
        };

        globalThis.addEventListener("resize", handleResize);

        return () => {
          globalThis.removeEventListener("resize", handleResize);
          if (pageFlipRef.current) {
            pageFlipRef.current.destroy();
            pageFlipRef.current = null;
          }
        };
      } catch (err) {
        console.error("Error initializing StPageFlip:", err);
        setError("StPageFlip konnte nicht initialisiert werden");
      }
    }

    initPageFlip();
  }, [pages]);

  // Fullscreen-Event-Listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      // Update PageFlip nach Fullscreen-Änderung
      if (pageFlipRef.current) {
        setTimeout(() => {
          pageFlipRef.current?.update();
        }, 100);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("msfullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange,
      );
      document.removeEventListener(
        "msfullscreenchange",
        handleFullscreenChange,
      );
    };
  }, []);

  if (loading) {
    return (
      <div class="flex items-center justify-center py-12">
        <div class="text-center">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4">
          </div>
          <p class="text-gray-600">PDF wird geladen...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <p class="font-semibold">Fehler:</p>
        <p>{error}</p>
      </div>
    );
  }

  if (pages.length === 0) {
    return (
      <div class="text-center py-12 text-gray-600">
        Keine Seiten gefunden.
      </div>
    );
  }

  // Fullscreen-Funktionen
  const toggleFullscreen = async () => {
    if (!fullscreenRef.current) return;

    try {
      if (!isFullscreen) {
        const elem = fullscreenRef.current;
        if (elem.requestFullscreen) {
          await elem.requestFullscreen();
        } else if (
          "webkitRequestFullscreen" in elem &&
          typeof (elem as { webkitRequestFullscreen?: () => Promise<void> })
              .webkitRequestFullscreen === "function"
        ) {
          await (elem as { webkitRequestFullscreen: () => Promise<void> })
            .webkitRequestFullscreen();
        } else if (
          "msRequestFullscreen" in elem &&
          typeof (elem as { msRequestFullscreen?: () => Promise<void> })
              .msRequestFullscreen === "function"
        ) {
          await (elem as { msRequestFullscreen: () => Promise<void> })
            .msRequestFullscreen();
        }
        setIsFullscreen(true);
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (
          "webkitExitFullscreen" in document &&
          typeof (document as { webkitExitFullscreen?: () => Promise<void> })
              .webkitExitFullscreen === "function"
        ) {
          await (document as { webkitExitFullscreen: () => Promise<void> })
            .webkitExitFullscreen();
        } else if (
          "msExitFullscreen" in document &&
          typeof (document as { msExitFullscreen?: () => Promise<void> })
              .msExitFullscreen === "function"
        ) {
          await (document as { msExitFullscreen: () => Promise<void> })
            .msExitFullscreen();
        }
        setIsFullscreen(false);
      }
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  };

  // Navigations-Funktionen basierend auf StPageFlip-API
  const goToPage = (pageIndex: number) => {
    if (pageFlipRef.current) {
      pageFlipRef.current.flip(pageIndex);
      setCurrentPage(pageIndex);
    }
  };

  const nextPage = () => {
    if (pageFlipRef.current && currentPage < pages.length - 1) {
      pageFlipRef.current.flipNext();
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (pageFlipRef.current && currentPage > 0) {
      pageFlipRef.current.flipPrev();
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div class="w-full space-y-12">
      {/* Swiper Version (oben) */}
      <FlipbookSwiper pdfUrl={pdfUrl} pages={pages} />

      {/* StPageFlip Version (unten) */}
      <div class="w-full">
        <h2 class="text-2xl font-bold mb-4 text-center">StPageFlip Version</h2>

        {/* Controls */}
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <button
              type="button"
              onClick={prevPage}
              disabled={currentPage === 0}
              class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              ← Zurück
            </button>
            <span class="text-sm text-gray-600 px-2">
              Seite {currentPage + 1} von {pages.length} ({orientation})
            </span>
            <button
              type="button"
              onClick={nextPage}
              disabled={currentPage >= pages.length - 1}
              class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Weiter →
            </button>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleFullscreen}
              class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              {isFullscreen ? "Vollbild beenden" : "Vollbild"}
            </button>
          </div>
        </div>

        {/* PageFlip Container */}
        <div
          ref={fullscreenRef}
          class={`pageflip-container-wrapper ${
            isFullscreen ? "fullscreen-mode" : ""
          }`}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: isFullscreen ? "20px" : "30px",
            background: "#2C5F5F",
            borderRadius: isFullscreen ? "0" : "12px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          }}
        >
          <div
            ref={containerRef}
            class="stf__parent"
            style={{
              width: "100%",
              height: "100%",
              minHeight: "400px",
            }}
          />
        </div>

        {/* Seiten-Thumbnails */}
        <div class="mt-4 flex gap-2 overflow-x-auto pb-2 justify-center">
          {pages.map((page, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goToPage(index)}
              class={`shrink-0 w-20 h-28 border-2 rounded overflow-hidden transition-all ${
                currentPage === index
                  ? "border-indigo-600 ring-2 ring-indigo-300"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <img
                src={page}
                alt={`Thumbnail Seite ${index + 1}`}
                class="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Styles */}
        <style>
          {`
        .pageflip-container-wrapper.fullscreen-mode {
          width: 100vw;
          height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 9999;
        }
        
        .stf__parent {
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
      `}
        </style>
      </div>
    </div>
  );
}
