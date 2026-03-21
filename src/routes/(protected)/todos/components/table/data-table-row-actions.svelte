<script lang="ts">
    import type { Row } from "@tanstack/table-core";
    import { todosApi } from "$lib/api/todos.api";
    import { Button } from "$lib/components/ui/button/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import EllipsisIcon from "@lucide/svelte/icons/ellipsis";
    import Check from "@lucide/svelte/icons/check";
    import Trash from "@lucide/svelte/icons/trash";
    import LoaderCircle from "@lucide/svelte/icons/loader-circle";
    import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
    import Copy from "@lucide/svelte/icons/copy";
    import Eye from "@lucide/svelte/icons/eye";
    import SquarePen from "@lucide/svelte/icons/square-pen";
    import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
    import { toast } from "svelte-sonner";
    import { todoSchema, type Todo } from "../../types/todo.type";
    import EditTodoDialog from "../modal/edit-todo-dialog.svelte";
    import TodoDetailDialog from "../modal/todo-detail-dialog.svelte";

    let {
        row,
        onUpdated,
    }: {
        row: Row<Todo>;
        onUpdated?: () => void | Promise<void>;
    } = $props();
    const todo = $derived(todoSchema.parse(row.original));

    let copiedId = $state<string | null>(null);
    let detailOpen = $state(false);
    let editOpen = $state(false);
    let deleteOpen = $state(false);
    let isDeleting = $state(false);

    const hasCopied = $derived(copiedId === todo.id);

    const handleCopyId = async () => {
        await navigator.clipboard.writeText(todo.id);
        copiedId = todo.id;

        window.setTimeout(() => {
            if (copiedId === todo.id) {
                copiedId = null;
            }
        }, 1500);
    };

    const handleDeleteTodo = async () => {
        if (isDeleting) {
            return;
        }

        isDeleting = true;

        try {
            await todosApi.remove(todo.id);
            deleteOpen = false;
            await onUpdated?.();
            toast.success("Todo deleted successfully.");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to delete todo.",
            );
        } finally {
            isDeleting = false;
        }
    };
</script>

<DropdownMenu.Root>
    <DropdownMenu.Trigger>
        {#snippet child({ props })}
            <Button
                {...props}
                variant="ghost"
                class="data-[state=open]:bg-muted flex h-8 w-8 p-0"
            >
                <EllipsisIcon class="h-4 w-4" />
                <span class="sr-only">Open menu for {todo.title}</span>
            </Button>
        {/snippet}
    </DropdownMenu.Trigger>
    <DropdownMenu.Content class="w-40" align="end">
        <DropdownMenu.Item onclick={handleCopyId}
            >Copy ID
            <DropdownMenu.Shortcut>
                {#if hasCopied}
                    <Check />
                {:else}
                    <Copy />
                {/if}
            </DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => (detailOpen = true)}
            >View Detail
            <DropdownMenu.Shortcut>
                <Eye />
            </DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => (editOpen = true)}
            >Edit
            <DropdownMenu.Shortcut>
                <SquarePen />
            </DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item
            variant="destructive"
            disabled={isDeleting}
            onclick={() => (deleteOpen = true)}
        >
            Delete
            <DropdownMenu.Shortcut>
                <Trash />
            </DropdownMenu.Shortcut>
        </DropdownMenu.Item>
    </DropdownMenu.Content>
</DropdownMenu.Root>

<TodoDetailDialog bind:open={detailOpen} {todo} />
<EditTodoDialog bind:open={editOpen} {todo} {onUpdated} />

<Dialog.Root bind:open={deleteOpen}>
    <Dialog.Content class="max-w-md p-0 sm:max-w-md">
        <div class="overflow-hidden rounded-xl">
            <div
                class="border-b bg-linear-to-br from-rose-50 via-white to-orange-50 px-6 py-5 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900"
            >
                <Dialog.Header class="gap-2 pe-10 text-left sm:pe-12">
                    <Dialog.Title
                        class="flex items-center gap-2 text-xl font-semibold tracking-tight"
                    >
                        <span
                            class="bg-destructive/15 text-destructive inline-flex size-7 items-center justify-center rounded-full"
                        >
                            <TriangleAlert class="size-4" />
                        </span>
                        Delete Todo
                    </Dialog.Title>
                    <Dialog.Description class="text-sm leading-6">
                        This action cannot be undone. The todo
                        <span class="font-medium text-foreground"
                            >{todo.title}</span
                        >
                        will be permanently removed.
                    </Dialog.Description>
                </Dialog.Header>
            </div>

            <Dialog.Footer
                class="mx-0 mb-0 gap-2 border-t bg-muted/30 px-6 pb-6 pt-4 sm:justify-end"
            >
                <Dialog.Close>
                    {#snippet child({ props })}
                        <Button
                            {...props}
                            type="button"
                            variant="outline"
                            disabled={isDeleting}
                        >
                            Cancel
                        </Button>
                    {/snippet}
                </Dialog.Close>

                <Button
                    type="button"
                    variant="destructive"
                    disabled={isDeleting}
                    onclick={handleDeleteTodo}
                >
                    {#if isDeleting}
                        <LoaderCircle class="size-4 animate-spin" />
                        Deleting...
                    {:else}
                        Yes, delete
                    {/if}
                </Button>
            </Dialog.Footer>
        </div>
    </Dialog.Content>
</Dialog.Root>
