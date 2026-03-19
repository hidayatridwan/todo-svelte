<script lang="ts">
    import type { Table as TableType } from "@tanstack/table-core";
    import type { Todo } from "./types";
    import { Button } from "$lib/components/ui/button/index.js";
    import * as Select from "$lib/components/ui/select/index.js";
    import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
    import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
    import ChevronsLeftIcon from "@lucide/svelte/icons/chevrons-left";
    import ChevronsRightIcon from "@lucide/svelte/icons/chevrons-right";

    let {
        table,
        totalRecords,
    }: { table: TableType<Todo>; totalRecords: number } = $props();

    const { pageIndex, pageSize } = $derived.by(
        () => table.getState().pagination,
    );
</script>

<div class="flex items-center justify-between px-2 py-4">
    <!-- Results info -->
    <div class="text-muted-foreground flex-1 text-sm">
        {#if totalRecords === 0}
            0 results
        {:else}
            {pageIndex * pageSize + 1} - {Math.min(
                (pageIndex + 1) * pageSize,
                totalRecords,
            )} of
            {totalRecords} results
        {/if}
    </div>

    <!-- Controls -->
    <div class="flex items-center space-x-6 lg:space-x-8">
        <!-- Rows per page -->
        <div class="flex items-center space-x-2">
            <p class="text-sm font-medium">Rows per page</p>
            <Select.Root
                allowDeselect={false}
                type="single"
                value={`${pageSize}`}
                onValueChange={(value) => {
                    table.setPageSize(Number(value));
                }}
            >
                <Select.Trigger class="h-8 w-17.5">
                    {String(pageSize)}
                </Select.Trigger>
                <Select.Content side="top">
                    {#each [10, 25, 50] as size (size)}
                        <Select.Item value={`${size}`}>
                            {size}
                        </Select.Item>
                    {/each}
                </Select.Content>
            </Select.Root>
        </div>

        <!-- Page indicator -->
        <div class="flex w-25 items-center justify-center text-sm font-medium">
            Page {pageIndex + 1} of {table.getPageCount()}
        </div>

        <!-- Navigation buttons -->
        <div class="flex items-center space-x-2">
            <Button
                variant="outline"
                class="hidden size-8 p-0 lg:flex"
                onclick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
                title="Go to first page"
            >
                <span class="sr-only">Go to first page</span>
                <ChevronsLeftIcon class="h-4 w-4" />
            </Button>
            <Button
                variant="outline"
                class="size-8 p-0"
                onclick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                title="Go to previous page"
            >
                <span class="sr-only">Go to previous page</span>
                <ChevronLeftIcon class="h-4 w-4" />
            </Button>
            <Button
                variant="outline"
                class="size-8 p-0"
                onclick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                title="Go to next page"
            >
                <span class="sr-only">Go to next page</span>
                <ChevronRightIcon class="h-4 w-4" />
            </Button>
            <Button
                variant="outline"
                class="hidden size-8 p-0 lg:flex"
                onclick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
                title="Go to last page"
            >
                <span class="sr-only">Go to last page</span>
                <ChevronsRightIcon class="h-4 w-4" />
            </Button>
        </div>
    </div>
</div>
