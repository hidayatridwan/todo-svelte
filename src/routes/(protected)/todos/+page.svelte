<script lang="ts">
    import type {
        PaginationState,
        ColumnFiltersState,
        SortingState,
    } from "@tanstack/table-core";
    import DataTable from "./components/data-table.svelte";
    import type { Todo } from "./components/types";
    import { todosApi, type ListTodosParams } from "$lib/api/todos.api";
    import { searchStore } from "$lib/stores/search.store.svelte";
    import { toast } from "svelte-sonner";

    let todos = $state<Todo[]>([]);
    let loading = $state(true);
    let totalPages = $state(0);
    let totalRecords = $state(0);
    let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 10 });
    let columnFilters = $state<ColumnFiltersState>([]);
    let sorting = $state<SortingState>([]);

    /**
     * Extract completed filter from columnFilters
     * Returns format: "true,false" atau "true" atau "false"
     */
    const getCompletedFilter = (
        filters: ColumnFiltersState,
    ): string | undefined => {
        const completedFilter = filters.find((f) => f.id === "completed");
        if (!completedFilter?.value || !Array.isArray(completedFilter.value)) {
            return undefined;
        }
        return (completedFilter.value as string[]).join(",");
    };

    const getSortParams = (
        nextSorting: SortingState,
    ): Pick<ListTodosParams, "sort_field" | "sort_order"> => {
        const [currentSort] = nextSorting;

        if (!currentSort) {
            return {};
        }

        return {
            sort_field: currentSort.id as NonNullable<
                ListTodosParams["sort_field"]
            >,
            sort_order: currentSort.desc ? "desc" : "asc",
        };
    };

    /**
     * Load todos dengan filter, pagination, dan search
     * Reaktif terhadap perubahan pagination, search, columnFilters, dan sorting
     */
    $effect(() => {
        const page = pagination.pageIndex + 1;
        const limit = pagination.pageSize;
        const completed = getCompletedFilter(columnFilters);
        const sortParams = getSortParams(sorting);

        void (async () => {
            loading = true;
            try {
                const response = await todosApi.list({
                    page,
                    limit,
                    search_field: searchStore.searchField,
                    search_value: searchStore.searchValue.trim(),
                    completed,
                    ...sortParams,
                });
                todos = response.data ?? [];
                totalPages = response.meta?.total_pages ?? 0;
                totalRecords = response.meta?.total_records ?? 0;
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load todos.",
                );
            } finally {
                loading = false;
            }
        })();
    });
</script>

<DataTable
    data={todos}
    isLoading={loading}
    {pagination}
    {sorting}
    {totalPages}
    {totalRecords}
    onPaginationChange={(val) => (pagination = val)}
    onColumnFiltersChange={(val) => (columnFilters = val)}
    onSortingChange={(val) => {
        sorting = val;
        pagination = {
            ...pagination,
            pageIndex: 0,
        };
    }}
/>
