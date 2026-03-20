/**
 * Todos API — example resource module
 *
 * Pattern to follow for every new resource:
 *  1. Define the domain types here (or in api.types.ts)
 *  2. Call http.get / post / put / delete with the typed generic
 *  3. Export a plain object — no classes, no state
 */

import { http } from '$lib/api/client';
import type { ApiResponse } from '$lib/types/api.types';

// ── Domain types ──────────────────────────────────────────────────────────────
export interface Todo {
    id: string;
    title: string;
    description?: string;
    completed: boolean;
    created_at: string;
    updated_at: string;
}

export interface CreateTodoPayload {
    title: string;
    description?: string;
}

export interface UpdateTodoPayload {
    title?: string;
    description?: string;
    completed?: boolean;
}

export type TodoSortField =
    | "id"
    | "title"
    | "description"
    | "completed"
    | "created_at"
    | "updated_at";

export type SortOrder = "asc" | "desc";

type TodoResponse = ApiResponse<Todo>;
type TodoListResponse = ApiResponse<Todo[]>;

export interface ListTodosParams {
    page?: number;
    limit?: number;
    search_field?: string;
    search_value?: string;
    completed?: string; // Format: "true,false" atau "true" atau "false"
    sort_field?: TodoSortField;
    sort_order?: SortOrder;
}

// ── API ───────────────────────────────────────────────────────────────────────
export const todosApi = {
    /** GET /todos */
    list(params: ListTodosParams = {}): Promise<TodoListResponse> {
        return http.get<TodoListResponse>('/todos', {
            params: {
                ...(params.page ? { page: params.page } : {}),
                ...(params.limit ? { limit: params.limit } : {}),
                ...(params.search_field ? { search_field: params.search_field } : {}),
                ...(params.search_value ? { search_value: params.search_value } : {}),
                ...(params.completed ? { completed: params.completed } : {}),
                ...(params.sort_field ? { sort_field: params.sort_field } : {}),
                ...(params.sort_order ? { sort_order: params.sort_order } : {}),
            },
        });
    },

    /** GET /todos/:id */
    get(id: string): Promise<TodoResponse> {
        return http.get<TodoResponse>(`/todos/${id}`);
    },

    /** POST /todos */
    create(payload: CreateTodoPayload): Promise<TodoResponse> {
        return http.post<TodoResponse>('/todos', payload);
    },

    /** PUT /todos/:id */
    update(id: string, payload: UpdateTodoPayload): Promise<TodoResponse> {
        return http.put<TodoResponse>(`/todos/${id}`, payload);
    },

    /** DELETE /todos/:id */
    remove(id: string): Promise<void> {
        return http.delete<void>(`/todos/${id}`);
    },
};