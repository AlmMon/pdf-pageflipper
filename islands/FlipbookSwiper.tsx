import { IS_BROWSER } from "fresh/runtime";
import { useEffect, useRef, useState } from "preact/hooks";

interface FlipbookSwiperProps {
  pdfUrl: string;
  pages: string[];
}

// TypeScript-Deklaration für Swiper
declare global {
  interface Window {
    Swiper?: any;
  }
}

/**
 * Flipbook-Komponente mit Swiper.js Cards-Effekt
 * Nutzt Swiper.js für einen realistischen 3D Cards/Page-Flip-Effekt
 */
export default function FlipbookSwiper({ pdfUrl, pages }: FlipbookSwiperProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const swiperRef = useRef<any>(null);
  const swiperContainerRef = useRef<HTMLDivElement>(null);
  const fullscreenRef = useRef<HTMLDivElement>(null);

  // Initialisiere Swiper nach dem Laden der Seiten
  useEffect(() => {
    if (!IS_BROWSER || pages.length === 0 || !swiperContainerRef.current) {
      return;
    }

    async function initSwiper() {
      try {
        // Lade Swiper.js über CDN (falls noch nicht geladen)
        if (!window.Swiper) {
          // CSS
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href =
            "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css";
          document.head.appendChild(link);

          // JS
          const script = document.createElement("script");
          script.src =
            "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js";
          document.head.appendChild(script);

          await new Promise<void>((resolve, reject) => {
            script.onload = () => resolve();
            script.onerror = () =>
              reject(new Error("Swiper.js konnte nicht geladen werden"));
          });
        }

        const Swiper = window.Swiper;
        if (!Swiper) {
          throw new Error("Swiper ist nicht verfügbar");
        }

        // Zerstöre vorherige Instanz falls vorhanden
        if (swiperRef.current) {
          swiperRef.current.destroy();
        }

        // Erstelle Swiper-Instanz mit Cards-Effekt (Karten-Stapel-Effekt)
        swiperRef.current = new Swiper(swiperContainerRef.current, {
          effect: "cards",
          grabCursor: true,
          cardsEffect: {
            slideShadows: true,
            rotate: true,
            perSlideOffset: 4,
            perSlideRotate: 1.5,
            shadowOffset: 15,
          },
          zoom: {
            maxRatio: 3,
            minRatio: 0.5,
            toggle: true,
          },
          pagination: {
            el: ".swiper-pagination",
            clickable: true,
          },
          navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
          },
          keyboard: {
            enabled: true,
          },
          mousewheel: {
            enabled: true,
            sensitivity: 1,
          },
          speed: 600,
        });
      } catch (err) {
        console.error("Error initializing Swiper:", err);
        setError("Swiper konnte nicht initialisiert werden");
      }
    }

    initSwiper();

    // Cleanup
    return () => {
      if (swiperRef.current) {
        swiperRef.current.destroy();
        swiperRef.current = null;
      }
    };
  }, [pages]);

  // Fullscreen-Event-Listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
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

  // Zoom-Funktionen
  const zoomIn = () => {
    if (swiperRef.current && zoomLevel < 3) {
      const newZoom = Math.min(zoomLevel + 0.25, 3);
      setZoomLevel(newZoom);
      if (swiperRef.current.zoom) {
        swiperRef.current.zoom.in();
      }
    }
  };

  const zoomOut = () => {
    if (swiperRef.current && zoomLevel > 0.5) {
      const newZoom = Math.max(zoomLevel - 0.25, 0.5);
      setZoomLevel(newZoom);
      if (swiperRef.current.zoom) {
        swiperRef.current.zoom.out();
      }
    }
  };

  const resetZoom = () => {
    if (swiperRef.current) {
      setZoomLevel(1);
      if (swiperRef.current.zoom) {
        swiperRef.current.zoom.to(1);
      }
    }
  };

  return (
    <div class="w-full">
      <h2 class="text-2xl font-bold mb-4 text-center">Swiper.js Version</h2>
      
      {/* Controls */}
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            {isFullscreen ? "Vollbild beenden" : "Vollbild"}
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoomLevel <= 0.5}
            class="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            −
          </button>
          <span class="text-sm text-gray-600 min-w-[60px] text-center">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoomLevel >= 3}
            class="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            +
          </button>
          <button
            type="button"
            onClick={resetZoom}
            class="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Swiper Container */}
      <div
        ref={fullscreenRef}
        class={`swiper-container-wrapper ${
          isFullscreen ? "fullscreen-mode" : ""
        }`}
      >
        <div
          ref={swiperContainerRef}
          class="swiper flipbook-swiper"
          style={{
            // A4-Verhältnis: 210:297 = 1:1.414 (Breite:Höhe)
            width: "min(90vw, calc(70vh / 1.414), 1200px)",
            height: "min(calc(90vw * 1.414), 70vh, calc(1200px * 1.414))",
            aspectRatio: "210 / 297",
            margin: "0 auto",
          }}
        >
          <div class="swiper-wrapper">
            {pages.map((page, index) => (
              <div key={index} class="swiper-slide">
                <div class="swiper-zoom-container">
                  <div class="slide-content">
                    <img
                      src={page}
                      alt={`Seite ${index + 1}`}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Buttons */}
          <div class="swiper-button-prev"></div>
          <div class="swiper-button-next"></div>

          {/* Pagination */}
          <div class="swiper-pagination"></div>
        </div>
      </div>

      {/* Swiper Styles */}
      <style>
        {`
        .swiper-container-wrapper {
          background: #2C5F5F;
          border-radius: 12px;
          padding: 30px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.4);
          transition: all 0.3s ease;
        }
        
        .swiper-container-wrapper.fullscreen-mode {
          border-radius: 0;
          padding: 20px;
          width: 100vw;
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .fullscreen-mode .flipbook-swiper {
          width: min(95vw, calc(90vh / 1.414)) !important;
          height: min(calc(95vw * 1.414), 90vh) !important;
          aspect-ratio: 210 / 297 !important;
          max-width: none !important;
          max-height: none !important;
        }
        
        .flipbook-swiper {
          border-radius: 8px;
          overflow: hidden;
        }
        
        .swiper-slide {
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          border-radius: 4px;
        }
        
        .slide-content {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        
        .swiper-button-prev,
        .swiper-button-next {
          color: black;
          background: white;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          transition: all 0.3s;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }
        
        .swiper-button-prev {
          left: -70px;
        }
        
        .swiper-button-next {
          right: -70px;
        }
        
        .swiper-button-prev:hover,
        .swiper-button-next:hover {
          background: #f5f5f5;
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }
        
        .swiper-button-prev::after,
        .swiper-button-next::after {
          font-size: 24px;
          font-weight: bold;
          color: black;
        }
        
        @media (max-width: 1200px) {
          .swiper-button-prev {
            left: -50px;
          }
          
          .swiper-button-next {
            right: -50px;
          }
        }
        
        @media (max-width: 768px) {
          .swiper-button-prev {
            left: -30px;
          }
          
          .swiper-button-next {
            right: -30px;
          }
        }
        
        .swiper-pagination {
          bottom: -25px !important;
        }
        
        .swiper-pagination-bullet {
          background: #B87333;
          opacity: 0.6;
          width: 12px;
          height: 12px;
          margin: 0 6px;
        }
        
        .swiper-pagination-bullet-active {
          opacity: 1;
          background: #FFD700;
        }
      `}
      </style>
    </div>
  );
}

