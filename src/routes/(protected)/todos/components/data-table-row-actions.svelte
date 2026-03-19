<script lang="ts">
    import type { Row } from "@tanstack/table-core";
    import { Button } from "$lib/components/ui/button/index.js";
    import EllipsisIcon from "@lucide/svelte/icons/ellipsis";
    import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
    import { todoSchema, type Todo } from "./types";

    let { row }: { row: Row<Todo> } = $props();
    const todo = $derived(todoSchema.parse(row.original));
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
        <DropdownMenu.Item>Copy ID</DropdownMenu.Item>
        <DropdownMenu.Item>View Detail</DropdownMenu.Item>
        <DropdownMenu.Item>Edit</DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item class="text-destructive focus:text-destructive">
            Delete
            <DropdownMenu.Shortcut>⌘⌫</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
    </DropdownMenu.Content>
</DropdownMenu.Root>
