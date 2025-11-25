/**
 * Serverseitige PDF-Verarbeitung
 * Konvertiert PDFs in Bilder für die Flipbook-Anzeige
 */

import { PDFDocument } from "pdf-lib";

// Cache für bereits verarbeitete PDFs
const pdfCache = new Map<string, { pages: number; timestamp: number }>();
const CACHE_DURATION = 60 * 60 * 1000; // 1 Stunde

/**
 * Lädt eine PDF-Datei von einer URL
 */
async function fetchPDF(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch PDF: ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return new Uint8Array(arrayBuffer);
}

/**
 * Ermittelt die Anzahl der Seiten in einer PDF
 */
export async function getPDFPageCount(url: string): Promise<number> {
  // Cache prüfen
  const cached = pdfCache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.pages;
  }

  try {
    const pdfBytes = await fetchPDF(url);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pageCount = pdfDoc.getPageCount();

    // Cache speichern
    pdfCache.set(url, { pages: pageCount, timestamp: Date.now() });

    return pageCount;
  } catch (error) {
    console.error(`Error getting page count for PDF ${url}:`, error);
    throw error;
  }
}

/**
 * Konvertiert eine PDF-Seite in ein Bild (Base64)
 *
 * Hinweis: pdf-lib kann keine PDFs direkt in Bilder konvertieren.
 * Für eine vollständige Implementierung müsste man pdfjs-dist oder
 * eine andere Library verwenden, die Canvas-Rendering unterstützt.
 *
 * Diese Funktion gibt eine Proxy-URL zurück, die serverseitig
 * die PDF-Seite als Bild rendert.
 */
export function getPDFPageImageUrl(pdfUrl: string, pageNumber: number): string {
  // Die tatsächliche Konvertierung erfolgt in der API-Route
  // Diese Funktion gibt nur die URL zurück
  return `/api/pdf-page?url=${encodeURIComponent(pdfUrl)}&page=${pageNumber}`;
}

/**
 * Validiert, ob eine URL eine gültige PDF ist
 */
export function isValidPDFUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === "http:" || urlObj.protocol === "https:";
  } catch {
    return false;
  }
}
