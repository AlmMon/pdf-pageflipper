import { getCookies, setCookie } from "jsr:@std/http@^1.0.0/cookie";

/**
 * Session-Handling für serverseitige Authentifizierung
 * Nutzt sichere HTTP-only Cookies für Session-Tokens
 */

const SESSION_COOKIE_NAME = "session_token";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 Tage in Millisekunden

// Einfache In-Memory Session-Store (in Produktion sollte eine Datenbank verwendet werden)
const sessions = new Map<string, { userId: string; expires: number }>();

/**
 * Erstellt einen sicheren Session-Token
 */
function createSessionToken(): string {
  const randomBytes = new Uint8Array(32);
  crypto.getRandomValues(randomBytes);
  return Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Validiert Benutzeranmeldedaten
 * In Produktion sollte dies gegen eine Datenbank geprüft werden
 */
export function validateCredentials(
  username: string,
  password: string,
): boolean {
  // Demo-Credentials (in Produktion aus Datenbank laden)
  const validUsers: Record<string, string> = {
    "admin": "admin123",
    "user": "password123",
  };

  return validUsers[username] === password;
}

/**
 * Erstellt eine neue Session für einen authentifizierten Benutzer
 */
export function createSession(userId: string): string {
  const token = createSessionToken();
  const expires = Date.now() + SESSION_DURATION;

  sessions.set(token, { userId, expires });

  // Cleanup abgelaufener Sessions
  cleanupExpiredSessions();

  return token;
}

/**
 * Validiert eine Session und gibt die User-ID zurück, falls gültig
 */
export function validateSession(token: string | null): string | null {
  if (!token) return null;

  const session = sessions.get(token);
  if (!session) return null;

  if (session.expires < Date.now()) {
    sessions.delete(token);
    return null;
  }

  return session.userId;
}

/**
 * Löscht eine Session
 */
export function deleteSession(token: string): void {
  sessions.delete(token);
}

/**
 * Räumt abgelaufene Sessions auf
 */
function cleanupExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (session.expires < now) {
      sessions.delete(token);
    }
  }
}

/**
 * Liest den Session-Token aus den Request-Cookies
 */
export function getSessionToken(request: Request | Headers): string | null {
  const headers = request instanceof Request ? request.headers : request;
  const cookies = getCookies(headers);
  return cookies[SESSION_COOKIE_NAME] || null;
}

/**
 * Setzt den Session-Cookie in der Response
 * Erstellt eine neue Response mit den Cookie-Headern, da Headers immutable sind
 */
export function setSessionCookie(response: Response, token: string): Response {
  const headers = new Headers(response.headers);
  setCookie(headers, {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: Deno.env.get("DENO_ENV") === "production",
    sameSite: "Lax",
    maxAge: SESSION_DURATION / 1000, // in Sekunden
    path: "/",
  });

  // Erstelle eine neue Response mit den aktualisierten Headers
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers,
  });
}

/**
 * Entfernt den Session-Cookie
 * Erstellt eine neue Response mit den aktualisierten Headers
 */
export function clearSessionCookie(response: Response): Response {
  const headers = new Headers(response.headers);
  setCookie(headers, {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: Deno.env.get("DENO_ENV") === "production",
    sameSite: "Lax",
    maxAge: 0,
    path: "/",
  });

  // Erstelle eine neue Response mit den aktualisierten Headers
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers,
  });
}
