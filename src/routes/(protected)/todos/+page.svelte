<script lang="ts">
    import DataTable from "./components/table/data-table.svelte";
    import { createTodoColumns } from "./table/columns";
    import { useTodos } from "./hooks/use-todos.svelte";

    const todosFeature = useTodos({ pageIndex: 0, pageSize: 10 });
    const todoColumns = createTodoColumns({
        onUpdated: todosFeature.refresh,
    });
</script>

<DataTable
    data={todosFeature.todos}
    columns={todoColumns}
    isLoading={todosFeature.isLoading}
    pagination={todosFeature.pagination}
    sorting={todosFeature.sorting}
    totalPages={todosFeature.totalPages}
    totalRecords={todosFeature.totalRecords}
    onPaginationChange={todosFeature.onPaginationChange}
    onColumnFiltersChange={todosFeature.onColumnFiltersChange}
    onSortingChange={todosFeature.onSortingChange}
    onUpdated={todosFeature.refresh}
/>
