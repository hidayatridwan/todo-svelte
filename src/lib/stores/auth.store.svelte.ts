/**
 * Auth Store — Svelte 5 Runes
 *
 * Access token is stored ONLY in memory (module-level reactive state).
 * It is never written to localStorage, sessionStorage, or cookies.
 * The refresh_token lives in an HttpOnly cookie managed by the backend.
 */

function createAuthStore() {
    let accessToken = $state<string | null>(null);
    let isRefreshing = $state(false);

    return {
        // ── Getters ──────────────────────────────────────────────
        get accessToken() {
            return accessToken;
        },
        get isAuthenticated() {
            return accessToken !== null;
        },
        get isRefreshing() {
            return isRefreshing;
        },

        // ── Setters ──────────────────────────────────────────────
        setAccessToken(token: string) {
            accessToken = token;
        },

        clearAccessToken() {
            accessToken = null;
        },

        setRefreshing(value: boolean) {
            isRefreshing = value;
        },
    };
}

// Singleton — one instance for the whole app
export const authStore = createAuthStore();