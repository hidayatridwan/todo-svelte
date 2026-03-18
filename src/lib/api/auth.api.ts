/**
 * Auth API
 *
 * login   → POST /auth/login  (skipAuth — no token needed)
 * refresh → POST /auth/refresh (handled internally by client interceptor,
 *            but exposed here for explicit use if needed)
 * logout  → POST /auth/logout  (skipAuth — just needs the cookie)
 */

import { authStore } from '$lib/stores/auth.store.svelte';
import { http } from '$lib/api/client';
import type { LoginRequest, LoginResponse, RefreshResponse, RegisterRequest, RegisterResponse } from '$lib/types/api.types';

export const authApi = {
    async login(payload: LoginRequest): Promise<string> {
        const res = await http.post<LoginResponse>('/auth/login', payload, { skipAuth: true });
        const token = res.data.access_token;
        authStore.setAccessToken(token);
        return token;
    },

    async refresh(): Promise<string> {
        const res = await http.post<RefreshResponse>('/auth/refresh', undefined, { skipAuth: true });
        const token = res.data.access_token;
        authStore.setAccessToken(token);
        return token;
    },

    async register(payload: RegisterRequest): Promise<string> {
        const res = await http.post<RegisterResponse>('/auth/register', payload, { skipAuth: true });
        const token = res.data.access_token;
        authStore.setAccessToken(token);
        return token;
    },

    async logout(): Promise<void> {
        try {
            await http.post('/auth/logout', undefined, { skipAuth: true });
        } finally {
            // Always clear local token even if the request fails
            authStore.clearAccessToken();
        }
    },
};