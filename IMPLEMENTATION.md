# PDF Blätterkatalog - Implementierungsdokumentation

## Übersicht

Diese Anwendung implementiert einen passwortgeschützten PDF-Blätterkatalog im
Fresh Framework (Deno). Alle Authentifizierung erfolgt vollständig serverseitig,
und PDF-URLs werden niemals direkt an den Client übergeben.

## Architektur

### Authentifizierung

- **Session-basiert**: Nutzt HTTP-only Cookies für Session-Tokens
- **Vollständig serverseitig**: Keine clientseitigen Tokens oder API-Calls für
  Auth
- **Middleware**: `middleware/auth.ts` prüft alle Requests serverseitig

### PDF-Verarbeitung

- **Serverseitiger Proxy**: PDFs werden über `/api/pdf-proxy` geladen
- **Client-seitiges Rendering**: PDF.js konvertiert Seiten zu Bildern im Browser
- **Sicherheit**: PDF-URLs erscheinen niemals im Frontend-Code

## Dateistruktur

### Core-Dateien

#### `utils/auth.ts`

Session-Handling und Authentifizierungs-Logik:

- `validateCredentials()`: Prüft Benutzeranmeldedaten
- `createSession()`: Erstellt neue Session
- `validateSession()`: Validiert Session-Token
- `getSessionToken()` / `setSessionCookie()`: Cookie-Handling

#### `utils/pdf.ts`

PDF-Verarbeitungs-Utilities:

- `getPDFPageCount()`: Ermittelt Anzahl der Seiten
- `isValidPDFUrl()`: Validiert PDF-URLs

#### `middleware/auth.ts`

Authentifizierungs-Middleware:

- `authMiddleware`: Setzt `ctx.state.userId` für alle Routen
- `requireAuth`: Schützt Routen und leitet zum Login weiter

### Routen

#### `routes/login.tsx` + `routes/login.page.tsx`

- GET: Zeigt Login-Formular
- POST: Verarbeitet Anmeldung serverseitig
- Erstellt Session und setzt Cookie

#### `routes/catalog.tsx` + `routes/catalog.page.tsx`

- Geschützte Route (erfordert Authentifizierung)
- Zeigt Liste der verfügbaren PDFs
- Rendert Flipbook-Komponente für jedes PDF

#### `routes/logout.tsx`

- POST: Löscht Session und Cookie
- Leitet zum Login weiter

#### `routes/index.tsx`

- Weiterleitung zu `/login` oder `/catalog` basierend auf Auth-Status

### API-Routen

#### `routes/api/pdf-info.tsx`

- Geschützter Endpoint
- Gibt PDF-Informationen zurück (Anzahl Seiten)
- Nutzt `getPDFPageCount()` aus `utils/pdf.ts`

#### `routes/api/pdf-proxy.tsx`

- **Wichtigster Sicherheits-Endpoint**
- Lädt PDFs serverseitig von externen URLs
- Gibt PDF nur für authentifizierte Benutzer zurück
- **PDF-URLs erscheinen niemals im Frontend**

#### `routes/api/pdf-page.tsx`

- Legacy-Endpoint (wird aktuell nicht verwendet)
- Könnte für vollständige serverseitige Konvertierung erweitert werden

### Islands (Client-Komponenten)

#### `islands/Flipbook.tsx`

- Client-seitige Flipbook-Komponente
- Lädt PDF.js dynamisch
- Konvertiert PDF-Seiten zu Canvas-Bildern
- Zeigt Seiten mit Navigation und Thumbnails

## Sicherheits-Features

1. **HTTP-only Cookies**: Session-Tokens sind nicht über JavaScript zugänglich
2. **Serverseitige Validierung**: Alle Auth-Checks erfolgen auf dem Server
3. **PDF-Proxy**: PDF-URLs werden niemals direkt an den Client übergeben
4. **Geschützte API-Routen**: Alle PDF-Endpoints erfordern Authentifizierung

## Demo-Zugangsdaten

- **Benutzername**: `admin`
- **Passwort**: `admin123`

Oder:

- **Benutzername**: `user`
- **Passwort**: `password123`

## Verwendung

1. Starte den Server: `deno task dev`
2. Öffne `http://localhost:8000`
3. Wird automatisch zu `/login` weitergeleitet
4. Nach erfolgreichem Login: Zugriff auf `/catalog`

## Erweiterungsmöglichkeiten

### Vollständige serverseitige PDF-Konvertierung

Für eine vollständige serverseitige Konvertierung müsste man:

1. `pdfjs-dist` mit Canvas-Polyfill in Deno integrieren
2. Oder einen externen PDF-Rendering-Service nutzen
3. Oder Deno Deploy mit Canvas-Support verwenden

### Datenbank-Integration

- Session-Store in Datenbank verschieben
- Benutzerdatenbank für Credentials
- PDF-URLs aus Datenbank laden

### Erweiterte Features

- PDF-Upload
- Lesezeichen/Favoriten
- Suchfunktion
- Mehrere Flipbook-Bibliotheken (z.B. turn.js)

## Technologie-Stack

- **Framework**: Fresh (Deno)
- **UI**: Preact + Tailwind CSS
- **PDF-Verarbeitung**: pdf-lib (serverseitig), PDF.js (client-seitig)
- **Session**: HTTP-only Cookies
