/**
 * HTTP Client
 *
 * Features:
 *  - Authorization header injected automatically from in-memory token
 *  - 401 interceptor → auto-refresh → retry original request
 *  - Queues concurrent requests during a refresh to avoid multiple refresh calls
 *  - credentials: 'include' so the browser sends the HttpOnly refresh_token cookie
 */

import { authStore } from "$lib/stores/auth.store.svelte";
import { ApiError, type RequestOptions } from "$lib/types/api.types";

// Browser requests go through the Vite dev proxy (/api → backend).
// This avoids CORS entirely so HttpOnly cookies are set correctly.
const BASE_URL = '/api';

// ── Refresh queue ─────────────────────────────────────────────────────────────
// While a refresh is in-flight, queue all other requests and resolve them
// once the refresh completes instead of sending N refresh calls.
type QueueEntry = {
    resolve: (token: string) => void;
    reject: (error: unknown) => void;
}

let refreshQueue: QueueEntry[] = [];

function drainQueue(token: string) {
    refreshQueue.forEach((entry) => entry.resolve(token));
    refreshQueue = [];
}

function rejectQueue(err: unknown) {
    refreshQueue.forEach((entry) => entry.reject(err));
    refreshQueue = [];
}

// ── Internal: call the refresh endpoint ──────────────────────────────────────
async function doRefresh(): Promise<string> {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include'
    });

    if (!res.ok) {
        throw new ApiError(res.status, await res.json().catch(() => ({ errors: 'Refresh failed' })));
    }

    const json = await res.json();
    const newToken: string = json.data.access_token;

    authStore.setAccessToken(newToken);

    return newToken;
}

// ── Internal: get a valid access token (refresh if needed) ───────────────────
async function getValidToken(): Promise<string> {
    // Already refreshing — queue this request
    if (authStore.isRefreshing) {
        return new Promise<string>((resolve, reject) => {
            refreshQueue.push({ resolve, reject });
        });
    }

    const token = authStore.accessToken;
    if (token) return token;

    // No token at all → trigger refresh
    authStore.setRefreshing(true);
    try {
        const newToken = await doRefresh();
        drainQueue(newToken);
        return newToken;
    } catch (err) {
        rejectQueue(err);
        throw err;
    } finally {
        authStore.setRefreshing(false);
    }
}

// ── Build URL with optional query params ─────────────────────────────────────
function buildUrl(path: string, params?: Record<string, string | number | boolean>): string {
    const fullPath = path.startsWith('http') ? path : `${BASE_URL}${path}`;
    const url = fullPath.startsWith('http')
        ? new URL(fullPath)
        : new URL(fullPath, globalThis.location.origin);
    if (params) {
        Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
    }
    return url.toString();
}

// ── Core request ─────────────────────────────────────────────────────────────
async function request<TResponse>(
    method: string,
    path: string,
    body?: unknown,
    options: RequestOptions = {}
): Promise<TResponse> {
    const { headers = {}, params, credentials = 'include', skipAuth = false } = options;

    const perform = async (token?: string): Promise<Response> => {
        return fetch(buildUrl(path, params), {
            method,
            credentials,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...headers,
            },
            ...(body !== undefined && { body: JSON.stringify(body) }),
        });
    };

    // ── First attempt ──────────────────────────────────────────
    let token: string | undefined;
    if (!skipAuth) {
        try {
            token = await getValidToken();
        } catch {
            // Could not get a token — proceed without one; server will reject with 401
        }
    }

    let response = await perform(token);

    // ── 401 interceptor ───────────────────────────────────────
    if (response.status === 401 && !skipAuth) {
        // Token expired — force refresh and retry once
        authStore.clearAccessToken();

        if (authStore.isRefreshing) {
            // Another request already kicked off a refresh; wait for it
            token = await new Promise<string>((resolve, reject) => {
                refreshQueue.push({ resolve, reject });
            });
        } else {
            authStore.setRefreshing(true);
            try {
                token = await doRefresh();
                drainQueue(token);
            } catch (refreshErr) {
                rejectQueue(refreshErr);
                authStore.setRefreshing(false);
                // Refresh failed → force logout
                authStore.clearAccessToken();
                // Let the caller/page handle the redirect

                throw new ApiError(401, 'Session expired. Please log in again.');
            } finally {
                authStore.setRefreshing(false);
            }
        }

        response = await perform(token);
    }

    // ── Parse response ────────────────────────────────────────
    if (!response.ok) {
        throw new ApiError(response.status, await response.json());
    }

    // 204 No Content
    if (response.status === 204) return undefined as TResponse;

    return response.json() as Promise<TResponse>;
}

// ── Public helpers ────────────────────────────────────────────────────────────
export const http = {
    get<T>(path: string, options?: RequestOptions): Promise<T> {
        return request<T>('GET', path, undefined, options);
    },

    post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
        return request<T>('POST', path, body, options);
    },

    put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
        return request<T>('PUT', path, body, options);
    },

    patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
        return request<T>('PATCH', path, body, options);
    },

    delete<T>(path: string, options?: RequestOptions): Promise<T> {
        return request<T>('DELETE', path, undefined, options);
    },
}