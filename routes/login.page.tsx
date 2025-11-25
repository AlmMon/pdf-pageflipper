import type { State } from "../utils.ts";
import { define } from "../utils.ts";

/**
 * Login-Seite UI
 * Zeigt ein einfaches Login-Formular
 */
export default define.page(function LoginPage(props) {
  // In Fresh 2.x wird der Context als Props übergeben
  const ctx = props as typeof props & {
    state: State & { loginError?: string | null };
  };
  const error = ctx.state?.loginError || null;

  return (
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div class="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
        <h1 class="text-3xl font-bold text-center mb-6 text-gray-800">
          PDF Blätterkatalog
        </h1>
        <p class="text-center text-gray-600 mb-6">
          Bitte melden Sie sich an, um fortzufahren
        </p>

        {error && (
          <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form method="POST" class="space-y-4">
          <div>
            <label
              for="username"
              class="block text-sm font-medium text-gray-700 mb-1"
            >
              Benutzername
            </label>
            <input
              type="text"
              id="username"
              name="username"
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="admin"
            />
          </div>

          <div>
            <label
              for="password"
              class="block text-sm font-medium text-gray-700 mb-1"
            >
              Passwort
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            class="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
          >
            Anmelden
          </button>
        </form>

        <div class="mt-6 text-sm text-gray-500 text-center">
          <p>Demo-Zugangsdaten:</p>
          <p class="mt-1">
            Benutzername: <strong>admin</strong> / Passwort:{" "}
            <strong>admin123</strong>
          </p>
        </div>
      </div>
    </div>
  );
});
