import { createDefine } from "fresh";

// This specifies the type of "ctx.state" which is used to share
// data among middlewares, layouts and routes.
export interface State {
  shared: string;
  userId?: string | null; // Wird von der Auth-Middleware gesetzt
  pdfUrls?: string[]; // Für die Katalog-Route
  loginError?: string | null; // Für die Login-Route
}

export const define = createDefine<State>();
