<script lang="ts" generics="TData">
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
    import DataTableToolbar from "./data-table-toolbar.svelte";
    import DataTablePagination from "./data-table-pagination.svelte";

    let {
        data,
        columns,
        isLoading,
        pagination = { pageIndex: 0, pageSize: 10 },
        totalPages,
        totalRecords,
        onPaginationChange,
        onColumnFiltersChange,
        sorting = [],
        onSortingChange,
        onUpdated,
    }: {
        data: TData[];
        columns: ColumnDef<TData>[];
        isLoading: boolean;
        pagination: PaginationState;
        totalPages: number;
        totalRecords: number;
        onPaginationChange: (pagination: PaginationState) => void;
        onColumnFiltersChange?: (columnFilters: ColumnFiltersState) => void;
        sorting?: SortingState;
        onSortingChange?: (sorting: SortingState) => void;
        onUpdated?: () => void | Promise<void>;
    } = $props();

    let columnVisibility = $state<VisibilityState>({});
    let columnFilters = $state<ColumnFiltersState>([]);

    const table = createSvelteTable<TData>({
        get data() {
            return data;
        },
        get columns() {
            return columns;
        },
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
            columnVisibility =
                typeof updater === "function"
                    ? updater(columnVisibility)
                    : updater;
        },
        onColumnFiltersChange: (updater) => {
            columnFilters =
                typeof updater === "function"
                    ? updater(columnFilters)
                    : updater;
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
    <DataTableToolbar {table} {onUpdated} />

    <div class="rounded-md border overflow-hidden">
        <Table.Root>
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

            <Table.Body>
                {#if isLoading}
                    {#each Array.from({ length: 5 }, (_, i) => i) as idx (idx)}
                        <Table.Row>
                            {#each columns as column, colIdx (column.id ?? colIdx)}
                                <Table.Cell>
                                    <Skeleton
                                        class="h-8 w-full animate-pulse"
                                    />
                                </Table.Cell>
                            {/each}
                        </Table.Row>
                    {/each}
                {:else if data.length === 0}
                    <Table.Row>
                        <Table.Cell
                            colspan={columns.length}
                            class="h-24 text-center"
                        >
                            <p class="text-muted-foreground">
                                No results found.
                            </p>
                        </Table.Cell>
                    </Table.Row>
                {:else}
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

    <DataTablePagination {table} {totalRecords} />
</div>
