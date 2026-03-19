<script lang="ts">
    import type { PaginationState } from "@tanstack/table-core";
    import DataTable from "./components/data-table.svelte";
    import type { Todo } from "./components/types";
    import { todosApi } from "$lib/api/todos.api";
    import { searchStore } from "$lib/stores/search.store.svelte";
    import { toast } from "svelte-sonner";

    let todos = $state<Todo[]>([]);
    let loading = $state(true);
    let totalPages = $state(0);
    let totalRecords = $state(0);
    let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 10 });

    // Single reactive effect — tracks pagination and search changes.
    // Fires on mount and whenever pagination, searchField, or searchValue changes.
    $effect(() => {
        const page = pagination.pageIndex + 1;
        const limit = pagination.pageSize;

        void (async () => {
            loading = true;
            try {
                const response = await todosApi.list({
                    page,
                    limit,
                    search_field: searchStore.searchField,
                    search_value: searchStore.searchValue.trim(),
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
    {totalPages}
    {totalRecords}
    onPaginationChange={(val) => (pagination = val)}
/>
