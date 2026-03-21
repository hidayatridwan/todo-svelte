<script lang="ts">
    import type { Column } from "@tanstack/table-core";
    import ArrowDownIcon from "@lucide/svelte/icons/arrow-down";
    import ArrowUpIcon from "@lucide/svelte/icons/arrow-up";
    import ChevronsUpDownIcon from "@lucide/svelte/icons/chevrons-up-down";
    import EyeOffIcon from "@lucide/svelte/icons/eye-off";
    import { Button } from "$lib/components/ui/button/index.js";
    import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
    import { cn } from "$lib/utils";
    import type { Todo } from "../../types/todo.type";

    interface Props {
        column: Column<Todo, unknown>;
        title: string;
        class?: string;
    }

    let { column, title, class: className }: Props = $props();

    const sorted = $derived(column.getIsSorted());
    const canHide = $derived(column.getCanHide());
</script>

{#if !column.getCanSort()}
    <div class={className}>{title}</div>
{:else}
    <div class={cn("flex items-center", className)}>
        <DropdownMenu.Root>
            <DropdownMenu.Trigger>
                {#snippet child({ props })}
                    <Button
                        {...props}
                        variant="ghost"
                        size="sm"
                        class="data-[state=open]:bg-accent -ms-3 h-8"
                    >
                        <span>{title}</span>
                        {#if sorted === "desc"}
                            <ArrowDownIcon class="ms-2 size-4" />
                        {:else if sorted === "asc"}
                            <ArrowUpIcon class="ms-2 size-4" />
                        {:else}
                            <ChevronsUpDownIcon class="ms-2 size-4" />
                        {/if}
                    </Button>
                {/snippet}
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="start">
                <DropdownMenu.Item onclick={() => column.toggleSorting(false)}>
                    <ArrowUpIcon class="text-muted-foreground/70 size-3.5" />
                    Asc
                </DropdownMenu.Item>
                <DropdownMenu.Item onclick={() => column.toggleSorting(true)}>
                    <ArrowDownIcon class="text-muted-foreground/70 size-3.5" />
                    Desc
                </DropdownMenu.Item>
                {#if canHide}
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item
                        onclick={() => column.toggleVisibility(false)}
                    >
                        <EyeOffIcon class="text-muted-foreground/70 size-3.5" />
                        Hide
                    </DropdownMenu.Item>
                {/if}
            </DropdownMenu.Content>
        </DropdownMenu.Root>
    </div>
{/if}
