import type { ColumnFiltersState, PaginationState, SortingState } from "@tanstack/table-core";
import { toast } from "svelte-sonner";
import { searchStore } from "$lib/stores/search.store.svelte";
import { todosApi, type ListTodosParams } from "$lib/api/todos.api";
import type { Todo } from "../types/todo.type";

const DEFAULT_PAGINATION: PaginationState = {
    pageIndex: 0,
    pageSize: 10,
};

const getCompletedFilter = (filters: ColumnFiltersState): string | undefined => {
    const completedFilter = filters.find((f) => f.id === "completed");

    if (!completedFilter?.value || !Array.isArray(completedFilter.value)) {
        return undefined;
    }

    return completedFilter.value.join(",");
};

const getSortParams = (
    nextSorting: SortingState,
): Pick<ListTodosParams, "sort_field" | "sort_order"> => {
    const [currentSort] = nextSorting;

    if (!currentSort) {
        return {};
    }

    return {
        sort_field: currentSort.id as NonNullable<ListTodosParams["sort_field"]>,
        sort_order: currentSort.desc ? "desc" : "asc",
    };
};

export function useTodos(initialPagination: PaginationState = DEFAULT_PAGINATION) {
    let todos = $state<Todo[]>([]);
    let isLoading = $state(true);
    let totalPages = $state(0);
    let totalRecords = $state(0);
    let refreshVersion = $state(0);

    let pagination = $state<PaginationState>(initialPagination);
    let columnFilters = $state<ColumnFiltersState>([]);
    let sorting = $state<SortingState>([]);

    $effect(() => {
        const currentRefreshVersion = refreshVersion;
        const page = pagination.pageIndex + 1;
        const limit = pagination.pageSize;
        const completed = getCompletedFilter(columnFilters);
        const sortParams = getSortParams(sorting);

        void (async () => {
            isLoading = true;
            try {
                const response = await todosApi.list({
                    page,
                    limit,
                    search_field: searchStore.searchField,
                    search_value: searchStore.searchValue.trim(),
                    completed,
                    ...sortParams,
                });

                if (currentRefreshVersion !== refreshVersion) {
                    return;
                }

                todos = response.data ?? [];
                totalPages = response.meta?.total_pages ?? 0;
                totalRecords = response.meta?.total_records ?? 0;
            } catch (error) {
                toast.error(
                    error instanceof Error ? error.message : "Failed to load todos.",
                );
            } finally {
                isLoading = false;
            }
        })();
    });

    const onPaginationChange = (next: PaginationState) => {
        pagination = next;
    };

    const onColumnFiltersChange = (next: ColumnFiltersState) => {
        columnFilters = next;
        pagination = {
            ...pagination,
            pageIndex: 0,
        };
    };

    const onSortingChange = (next: SortingState) => {
        sorting = next;
        pagination = {
            ...pagination,
            pageIndex: 0,
        };
    };

    const refresh = () => {
        refreshVersion += 1;
    };

    return {
        get todos() {
            return todos;
        },
        get isLoading() {
            return isLoading;
        },
        get totalPages() {
            return totalPages;
        },
        get totalRecords() {
            return totalRecords;
        },
        get pagination() {
            return pagination;
        },
        get sorting() {
            return sorting;
        },
        onPaginationChange,
        onColumnFiltersChange,
        onSortingChange,
        refresh,
    };
}
