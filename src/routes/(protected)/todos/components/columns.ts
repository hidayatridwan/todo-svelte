import type { ColumnDef } from "@tanstack/table-core";
import type { Todo } from "./types";
import { formatDateTime } from "$lib/utils";
import { renderComponent } from "$lib/components/ui/data-table/render-helpers";
import RowActions from "./data-table-row-actions.svelte";
import CompletedCell from "./completed-cell.svelte";
import DataTableColumnHeader from "./data-table-column-header.svelte";
import CircleCheckIcon from "@lucide/svelte/icons/circle-check";
import CircleIcon from "@lucide/svelte/icons/circle";

export const completed = [
    {
        value: "false",
        label: "Todo",
        icon: CircleIcon,
    },
    {
        value: "true",
        label: "Done",
        icon: CircleCheckIcon,
    },
];

/**
 * Table column definitions for todos.
 * Extracted for reusability, testability, and clean separation of concerns.
 */
export const todoColumns: ColumnDef<Todo>[] = [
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
        // Filter function untuk faceted filter
        // Menerima nilai filter dari UI sebagai array string ["true", "false"]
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
        cell: ({ row }) => renderComponent(RowActions, { row }),
        enableHiding: false,
        enableSorting: false,
        size: 100,
    },
];
