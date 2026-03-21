// ============================================================
// Base API Response Shape
// ============================================================
export interface ApiResponse<T> {
    data: T;
    meta?: PaginationMeta;
    request_id: string;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total_records: number;
    total_pages: number;
}

export interface ErrorDetail {
    field: string;
    code: string;
    message: string;
}

export interface ErrorResponse {
    error?: {
        code: string;
        message: string;
        details?: ErrorDetail[];
    };
    request_id?: string;
}

// ============================================================
// Auth Types
// ============================================================
export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    full_name: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    access_token: string;
}
export interface UserResponse {
    id: string;
    full_name: string;
    email: string;
}

export type LoginResponse = ApiResponse<AuthResponse>;
export type RefreshResponse = ApiResponse<AuthResponse>;
export type RegisterResponse = ApiResponse<AuthResponse>;
export type UserProfileResponse = ApiResponse<UserResponse>;

// ============================================================
// HTTP Client Types
// ============================================================
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export interface RequestOptions {
    headers?: Record<string, string>;
    params?: Record<string, string | number | boolean>;
    credentials?: RequestCredentials;
    /** Skip the auth interceptor (e.g. for login/refresh endpoints) */
    skipAuth?: boolean;
}

export class ApiError extends Error {
    public readonly requestId?: string;
    public readonly details?: ErrorDetail[];
    public readonly body?: ErrorResponse;

    constructor(
        public readonly status: number,
        error?: ErrorResponse | string,
    ) {
        const message = `Request failed with status ${status}`;

        super(message);

        this.name = 'ApiError';

        if (typeof error === 'string') {
            this.message = error;
            return;
        }

        this.body = error;
        this.requestId = error?.request_id;

        const details = error?.error?.details ?? [];
        this.details = details;

        if (details.length > 0) {
            this.message = details.map(d => d.message).join(', ');
        } else if (error?.error?.message) {
            this.message = error.error.message;
        }
    }

    get fieldErrors(): Record<string, string[]> {
        const result: Record<string, string[]> = {};

        for (const d of this.details ?? []) {
            if (!result[d.field]) {
                result[d.field] = [];
            }
            result[d.field].push(d.message);
        }

        return result;
    }
}