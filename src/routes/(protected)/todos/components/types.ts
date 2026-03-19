import { z } from "zod/v4";

// We're keeping a simple non-relational schema here.
// IRL, you will have a schema for your data models.
export const todoSchema = z.object({
	id: z.string(),
	title: z.string(),
	description: z.string().optional(),
	completed: z.boolean(),
	created_at: z.string(),
	updated_at: z.string(),
});

export type Todo = z.output<typeof todoSchema>;
