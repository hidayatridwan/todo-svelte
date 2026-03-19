import type { ColumnDef } from "@tanstack/table-core";
import type { Todo } from "./types";
import { formatDateTime } from "$lib/utils";
import { RenderComponentConfig } from "$lib/components/ui/data-table/render-helpers";
import RowActions from "./data-table-row-actions.svelte";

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
        header: "Title",
        size: 200,
    },
    {
        accessorKey: "description",
        header: "Description",
        size: 250,
    },
    {
        accessorKey: "completed",
        header: "Completed",
        size: 100,
    },
    {
        accessorKey: "created_at",
        header: "Created At",
        cell: ({ getValue }) => formatDateTime(getValue<string>()),
        size: 180,
    },
    {
        accessorKey: "updated_at",
        header: "Updated At",
        cell: ({ getValue }) => formatDateTime(getValue<string>()),
        size: 180,
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) =>
            new RenderComponentConfig(RowActions as any, { row }),
        enableHiding: false,
        size: 100,
    },
];
