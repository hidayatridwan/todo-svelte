import type { ColumnDef } from "@tanstack/table-core";
import { formatDateTime } from "$lib/utils";
import { renderComponent } from "$lib/components/ui/data-table/render-helpers";
import type { Todo } from "../types/todo.type";
import CompletedCell from "../components/cells/completed-cell.svelte";
import DataTableColumnHeader from "../components/table/data-table-column-header.svelte";
import DataTableRowActions from "../components/table/data-table-row-actions.svelte";

interface CreateTodoColumnsOptions {
    onUpdated?: () => void | Promise<void>;
}

export const createTodoColumns = (
    options: CreateTodoColumnsOptions = {},
): ColumnDef<Todo>[] => [
        {
            accessorKey: "id",
            header: "ID",
            enableHiding: false,
            size: 200,
        },
        {
            accessorKey: "title",
            header: ({ column }) =>
                renderComponent(DataTableColumnHeader, {
                    column,
                    title: "Title",
                }),
            size: 200,
        },
        {
            accessorKey: "description",
            header: ({ column }) =>
                renderComponent(DataTableColumnHeader, {
                    column,
                    title: "Description",
                }),
            size: 250,
        },
        {
            accessorKey: "completed",
            header: ({ column }) =>
                renderComponent(DataTableColumnHeader, {
                    column,
                    title: "Completed",
                }),
            size: 100,
            cell: ({ row }) =>
                renderComponent(CompletedCell, {
                    value: row.original.completed,
                }),
            filterFn: (row, _columnId, filterValue: string[]) => {
                if (!filterValue?.length) return true;
                const rowValue = String(row.getValue("completed"));
                return filterValue.includes(rowValue);
            },
        },
        {
            accessorKey: "created_at",
            header: ({ column }) =>
                renderComponent(DataTableColumnHeader, {
                    column,
                    title: "Created At",
                }),
            cell: ({ getValue }) => formatDateTime(getValue<string>()),
            size: 180,
        },
        {
            accessorKey: "updated_at",
            header: ({ column }) =>
                renderComponent(DataTableColumnHeader, {
                    column,
                    title: "Updated At",
                }),
            cell: ({ getValue }) => formatDateTime(getValue<string>()),
            size: 180,
        },
        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) =>
                renderComponent(DataTableRowActions, {
                    row,
                    onUpdated: options.onUpdated,
                }),
            enableHiding: false,
            enableSorting: false,
            size: 100,
        },
    ];
