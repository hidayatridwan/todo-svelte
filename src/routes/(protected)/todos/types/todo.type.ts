import { z } from "zod/v4";

export const todoSchema = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().optional(),
    completed: z.boolean(),
    created_at: z.string(),
    updated_at: z.string(),
});

export const createTodoFormSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Title is required.")
        .max(120, "Title must be 120 characters or fewer."),
    description: z
        .string()
        .trim()
        .max(1000, "Description must be 1000 characters or fewer.")
        .optional(),
});

export const updateTodoFormSchema = z.object({
    title: z.string().trim().min(1, "Title is required.").max(120, "Title must be 120 characters or fewer."),
    description: z.string().trim().max(1000, "Description must be 1000 characters or fewer.").optional(),
    completed: z.boolean(),
});

export type Todo = z.output<typeof todoSchema>;
export type CreateTodoFormValues = z.output<typeof createTodoFormSchema>;
export type UpdateTodoFormValues = z.output<typeof updateTodoFormSchema>;
