/**
 * Search Store — Svelte 5 Runes with Debounced Search
 *
 * Holds the search field and search value state.
 * searchValue is debounced (500ms) to optimize API calls.
 * pendingSearchValue holds the immediate input value for UI feedback.
 */

function createSearchStore() {
    let searchField = $state<string>("title");
    let searchValue = $state<string>(""); // Actual value sent to API (debounced)
    let pendingSearchValue = $state<string>(""); // Immediate input value for UI
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    const DEBOUNCE_DELAY = 800; // milliseconds

    return {
        // ── Getters ──────────────────────────────────────────────
        get searchField() {
            return searchField;
        },
        get searchValue() {
            return searchValue;
        },
        get pendingSearchValue() {
            return pendingSearchValue;
        },

        // ── Setters ──────────────────────────────────────────────
        setSearchField(field: string) {
            searchField = field;
        },

        /**
         * Set search value with debouncing (500ms).
         * Updates pendingSearchValue immediately for UI feedback,
         * then updates searchValue after debounce delay.
         */
        setSearchValueDebounced(value: string) {
            pendingSearchValue = value;

            // Clear existing timer
            if (debounceTimer) {
                clearTimeout(debounceTimer);
            }

            // Set new timer for debounced update
            debounceTimer = setTimeout(() => {
                searchValue = value;
                debounceTimer = null;
            }, DEBOUNCE_DELAY);
        },

        /**
         * Set search value immediately (bypasses debounce).
         * Use for programmatic updates or resets.
         */
        setSearchValue(value: string) {
            pendingSearchValue = value;
            searchValue = value;

            // Clear any pending debounce
            if (debounceTimer) {
                clearTimeout(debounceTimer);
                debounceTimer = null;
            }
        },

        // ── Reset ────────────────────────────────────────────────
        reset() {
            searchField = "title";
            searchValue = "";
            pendingSearchValue = "";

            if (debounceTimer) {
                clearTimeout(debounceTimer);
                debounceTimer = null;
            }
        },
    };
}

export const searchStore = createSearchStore();
