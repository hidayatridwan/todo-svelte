<script lang="ts">
    import { todosApi } from "$lib/api/todos.api";
    import { Button } from "$lib/components/ui/button/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import * as Field from "$lib/components/ui/field/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Textarea } from "$lib/components/ui/textarea/index.js";
    import { toast } from "svelte-sonner";
    import {
        createTodoFormSchema,
        type CreateTodoFormValues,
    } from "../../types/todo.type";

    interface Props {
        open?: boolean;
        onCreated?: () => void | Promise<void>;
    }

    type FormErrors = Partial<Record<keyof CreateTodoFormValues, string>>;

    let { open = $bindable(false), onCreated }: Props = $props();

    const initialValues: CreateTodoFormValues = {
        title: "",
        description: "",
    };

    let values = $state<CreateTodoFormValues>({ ...initialValues });
    let errors = $state<FormErrors>({});
    let isSubmitting = $state(false);

    $effect(() => {
        if (!open) {
            values = { ...initialValues };
            errors = {};
        }
    });

    const validateForm = (): CreateTodoFormValues | null => {
        const result = createTodoFormSchema.safeParse({
            title: values.title,
            description: values.description,
        });

        if (result.success) {
            errors = {};
            return {
                ...result.data,
                description: result.data.description?.trim() || "",
            };
        }

        const fieldErrors = result.error.flatten().fieldErrors;
        errors = {
            title: fieldErrors.title?.[0],
            description: fieldErrors.description?.[0],
        };
        return null;
    };

    const handleSubmit = async (event: SubmitEvent) => {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const validated = validateForm();
        if (!validated) {
            return;
        }

        isSubmitting = true;

        try {
            await todosApi.create({
                title: validated.title,
                description: validated.description || undefined,
            });
            await onCreated?.();
            open = false;
            toast.success("Todo created successfully.");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to create todo.",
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
                class="border-b bg-linear-to-br from-emerald-50 via-white to-cyan-50 px-6 py-5 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900"
            >
                <Dialog.Header class="gap-2 pe-10 text-left sm:pe-12">
                    <Dialog.Title class="text-xl font-semibold tracking-tight">
                        Add Todo
                    </Dialog.Title>
                    <Dialog.Description class="text-sm leading-6">
                        Create a new todo with a clear title and optional
                        details.
                    </Dialog.Description>
                </Dialog.Header>
            </div>

            <form class="space-y-6 px-6 py-6" onsubmit={handleSubmit}>
                <Field.Group>
                    <Field.Field>
                        <Field.Label for="create-todo-title">Title</Field.Label>
                        <Input
                            id="create-todo-title"
                            type="text"
                            bind:value={values.title}
                            aria-invalid={!!errors.title}
                            placeholder="Plan sprint retrospective"
                            disabled={isSubmitting}
                        />
                        {#if errors.title}
                            <Field.Error>{errors.title}</Field.Error>
                        {/if}
                    </Field.Field>

                    <Field.Field>
                        <Field.Label for="create-todo-description"
                            >Description</Field.Label
                        >
                        <Textarea
                            id="create-todo-description"
                            bind:value={values.description}
                            aria-invalid={!!errors.description}
                            placeholder="Add context, checklist, or acceptance criteria."
                            class="min-h-32 resize-y"
                            disabled={isSubmitting}
                        />
                        <div class="flex items-center justify-between gap-2">
                            <Field.Description>
                                Keep it specific so it is easy to execute.
                            </Field.Description>
                            <span class="text-muted-foreground text-xs">
                                {(values.description ?? "").length}/1000
                            </span>
                        </div>
                        {#if errors.description}
                            <Field.Error>{errors.description}</Field.Error>
                        {/if}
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
                        {isSubmitting ? "Creating..." : "Create todo"}
                    </Button>
                </Dialog.Footer>
            </form>
        </div>
    </Dialog.Content>
</Dialog.Root>
