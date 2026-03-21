<script lang="ts">
    import { todosApi } from "$lib/api/todos.api";
    import { Button } from "$lib/components/ui/button/index.js";
    import { Checkbox } from "$lib/components/ui/checkbox/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import * as Field from "$lib/components/ui/field/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Textarea } from "$lib/components/ui/textarea/index.js";
    import { toast } from "svelte-sonner";
    import type { Todo, UpdateTodoFormValues } from "../../types/todo.type";
    import { updateTodoFormSchema } from "../../types/todo.type";

    interface Props {
        open?: boolean;
        todo: Todo;
        onUpdated?: () => void | Promise<void>;
    }

    type FormErrors = Partial<Record<keyof UpdateTodoFormValues, string>>;

    let { open = $bindable(false), todo, onUpdated }: Props = $props();

    const createInitialValues = (source: Todo): UpdateTodoFormValues => ({
        title: source.title,
        description: source.description ?? "",
        completed: source.completed,
    });

    let values = $state<UpdateTodoFormValues>({
        title: "",
        description: "",
        completed: false,
    });
    let errors = $state<FormErrors>({});
    let isSubmitting = $state(false);

    $effect(() => {
        if (open) {
            values = createInitialValues(todo);
        } else {
            values = createInitialValues(todo);
            errors = {};
        }
    });

    const validateForm = (): UpdateTodoFormValues | null => {
        const result = updateTodoFormSchema.safeParse({
            title: values.title,
            description: values.description,
            completed: values.completed,
        });

        if (result.success) {
            errors = {};
            return {
                ...result.data,
                description: result.data.description?.trim() || undefined,
            };
        }

        const fieldErrors = result.error.flatten().fieldErrors;
        errors = {
            title: fieldErrors.title?.[0],
            description: fieldErrors.description?.[0],
            completed: fieldErrors.completed?.[0],
        };
        return null;
    };

    const handleSubmit = async (event: SubmitEvent) => {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const payload = validateForm();
        if (!payload) {
            return;
        }

        isSubmitting = true;

        try {
            await todosApi.update(todo.id, payload);
            await onUpdated?.();
            open = false;
            toast.success("Todo updated successfully.");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update todo.",
            );
        } finally {
            isSubmitting = false;
        }
    };
</script>

<Dialog.Root bind:open>
    <Dialog.Content class="max-w-2xl p-0 sm:max-w-2xl">
        <div class="overflow-hidden rounded-xl">
            <div
                class="border-b bg-linear-to-br from-amber-50 via-white to-orange-50 px-6 py-5 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900"
            >
                <Dialog.Header class="gap-2 pe-10 text-left sm:pe-12">
                    <Dialog.Title class="text-xl font-semibold tracking-tight">
                        Edit Todo
                    </Dialog.Title>
                    <Dialog.Description class="text-sm leading-6">
                        Update the todo details below, then save your changes.
                    </Dialog.Description>
                </Dialog.Header>
            </div>

            <form class="space-y-6 px-6 py-6" onsubmit={handleSubmit}>
                <Field.Group>
                    <Field.Field>
                        <Field.Label for="todo-title">Title</Field.Label>
                        <Input
                            id="todo-title"
                            type="text"
                            bind:value={values.title}
                            aria-invalid={!!errors.title}
                            placeholder="Finish the quarterly report"
                            disabled={isSubmitting}
                        />
                        {#if errors.title}
                            <Field.Error>{errors.title}</Field.Error>
                        {/if}
                    </Field.Field>

                    <Field.Field>
                        <Field.Label for="todo-description"
                            >Description</Field.Label
                        >
                        <Textarea
                            id="todo-description"
                            bind:value={values.description}
                            aria-invalid={!!errors.description}
                            placeholder="Add details, acceptance criteria, or context for this task."
                            class="min-h-32 resize-y"
                            disabled={isSubmitting}
                        />
                        <div class="flex items-center justify-between gap-2">
                            <Field.Description>
                                Keep the description concise and actionable.
                            </Field.Description>
                            <span class="text-muted-foreground text-xs">
                                {(values.description ?? "").length}/1000
                            </span>
                        </div>
                        {#if errors.description}
                            <Field.Error>{errors.description}</Field.Error>
                        {/if}
                    </Field.Field>

                    <Field.Field
                        class="rounded-xl border bg-slate-50/70 px-4 py-3 dark:bg-slate-950"
                    >
                        <div class="flex items-start gap-3">
                            <Checkbox
                                bind:checked={values.completed}
                                disabled={isSubmitting}
                            />
                            <div class="space-y-1">
                                <Field.Label>Completed</Field.Label>
                                <Field.Description>
                                    Mark this todo as done if the task has
                                    already been completed.
                                </Field.Description>
                            </div>
                        </div>
                    </Field.Field>
                </Field.Group>

                <Dialog.Footer class="gap-2 border-t pt-4 sm:justify-end">
                    <Dialog.Close>
                        {#snippet child({ props })}
                            <Button
                                {...props}
                                type="button"
                                variant="outline"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                        {/snippet}
                    </Dialog.Close>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Saving..." : "Save changes"}
                    </Button>
                </Dialog.Footer>
            </form>
        </div>
    </Dialog.Content>
</Dialog.Root>
