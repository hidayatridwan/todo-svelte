<script lang="ts">
    import {
        type ColumnDef,
        type PaginationState,
        type VisibilityState,
        type ColumnFiltersState,
        type SortingState,
        getCoreRowModel,
        getPaginationRowModel,
        getFacetedRowModel,
        getFacetedUniqueValues,
        getFilteredRowModel,
    } from "@tanstack/table-core";
    import { createSvelteTable } from "$lib/components/ui/data-table/data-table.svelte.js";
    import FlexRender from "$lib/components/ui/data-table/flex-render.svelte";
    import * as Table from "$lib/components/ui/table/index.js";
    import { Skeleton } from "$lib/components/ui/skeleton/index.js";
    import DataTablePagination from "./data-table-pagination.svelte";
    import { todoColumns } from "./columns";
    import type { Todo } from "./types";
    import DataTableToolbar from "./data-table-toolbar.svelte";

    let {
        data,
        isLoading,
        pagination = { pageIndex: 0, pageSize: 10 },
        totalPages,
        totalRecords,
        onPaginationChange,
        onColumnFiltersChange,
        sorting = [],
        onSortingChange,
    }: {
        data: Todo[];
        isLoading: boolean;
        pagination: PaginationState;
        totalPages: number;
        totalRecords: number;
        onPaginationChange: (pagination: PaginationState) => void;
        onColumnFiltersChange?: (columnFilters: ColumnFiltersState) => void;
        sorting?: SortingState;
        onSortingChange?: (sorting: SortingState) => void;
    } = $props();

    let columnVisibility = $state<VisibilityState>({});
    let columnFilters = $state<ColumnFiltersState>([]);

    const table = createSvelteTable<Todo>({
        get data() {
            return data;
        },
        columns: todoColumns as ColumnDef<Todo>[],
        state: {
            get pagination() {
                return pagination;
            },
            get columnVisibility() {
                return columnVisibility;
            },
            get columnFilters() {
                return columnFilters;
            },
            get sorting() {
                return sorting;
            },
        },
        manualPagination: true,
        manualSorting: true,
        get pageCount() {
            return totalPages;
        },
        onPaginationChange: (updater) => {
            onPaginationChange(
                typeof updater === "function" ? updater(pagination) : updater,
            );
        },
        onColumnVisibilityChange: (updater) => {
            if (typeof updater === "function") {
                columnVisibility = updater(columnVisibility);
            } else {
                columnVisibility = updater;
            }
        },
        onColumnFiltersChange: (updater) => {
            if (typeof updater === "function") {
                columnFilters = updater(columnFilters);
            } else {
                columnFilters = updater;
            }
            onColumnFiltersChange?.(columnFilters);
        },
        onSortingChange: (updater) => {
            const nextSorting =
                typeof updater === "function" ? updater(sorting) : updater;
            onSortingChange?.(nextSorting);
        },
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
    });
</script>

<div class="space-y-4">
    <DataTableToolbar {table} />
    <!-- Table -->
    <div class="rounded-md border overflow-hidden">
        <Table.Root>
            <!-- Header (always visible) -->
            <Table.Header>
                {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
                    <Table.Row>
                        {#each headerGroup.headers as header (header.id)}
                            <Table.Head colspan={header.colSpan}>
                                {#if !header.isPlaceholder}
                                    <FlexRender
                                        content={header.column.columnDef.header}
                                        context={header.getContext()}
                                    />
                                {/if}
                            </Table.Head>
                        {/each}
                    </Table.Row>
                {/each}
            </Table.Header>

            <!-- Body (conditional rendering) -->
            <Table.Body>
                {#if isLoading}
                    <!-- Loading skeleton rows -->
                    {#each Array(5) as _, idx (idx)}
                        <Table.Row>
                            {#each todoColumns as _, colIdx (colIdx)}
                                <Table.Cell>
                                    <Skeleton
                                        class="h-8 w-full animate-pulse"
                                    />
                                </Table.Cell>
                            {/each}
                        </Table.Row>
                    {/each}
                {:else if data.length === 0}
                    <!-- Empty state -->
                    <Table.Row>
                        <Table.Cell
                            colspan={todoColumns.length}
                            class="h-24 text-center"
                        >
                            <p class="text-muted-foreground">
                                No results found.
                            </p>
                        </Table.Cell>
                    </Table.Row>
                {:else}
                    <!-- Data rows -->
                    {#each table.getRowModel().rows as row (row.id)}
                        <Table.Row
                            data-state={row.getIsSelected() && "selected"}
                        >
                            {#each row.getVisibleCells() as cell (cell.id)}
                                <Table.Cell>
                                    <FlexRender
                                        content={cell.column.columnDef.cell}
                                        context={cell.getContext()}
                                    />
                                </Table.Cell>
                            {/each}
                        </Table.Row>
                    {/each}
                {/if}
            </Table.Body>
        </Table.Root>
    </div>

    <!-- Pagination footer -->
    <DataTablePagination {table} {totalRecords} />
</div>
