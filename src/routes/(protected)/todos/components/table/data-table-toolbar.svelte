<script lang="ts" generics="TData">
    import type { Table } from "@tanstack/table-core";
    import { Input } from "$lib/components/ui/input/index.js";
    import * as Select from "$lib/components/ui/select/index.js";
    import { searchStore } from "$lib/stores/search.store.svelte";
    import DataTableFacetedFilter from "./data-table-faceted-filter.svelte";
    import DataTableViewOptions from "./data-table-view-options.svelte";
    import { completedOptions } from "../../table/table.config";
    import Button from "$lib/components/ui/button/button.svelte";
    import Plus from "@lucide/svelte/icons/plus";
    import CreateTodoDialog from "../modal/create-todo-dialog.svelte";

    let {
        table,
        onUpdated,
    }: {
        table: Table<TData>;
        onUpdated?: () => void | Promise<void>;
    } = $props();

    let createOpen = $state(false);

    const completedCol = $derived(table.getColumn("completed"));

    const searchFields = [
        {
            value: "title",
            label: "Title",
        },
        {
            value: "description",
            label: "Description",
        },
    ];

    const selected = $derived(
        searchFields.find((f) => f.value === searchStore.searchField),
    );
</script>

<div class="flex items-center justify-between">
    <div class="flex flex-1 items-center space-x-2">
        <Select.Root
            allowDeselect={false}
            type="single"
            value={searchStore.searchField}
            onValueChange={(v) => searchStore.setSearchField(v)}
        >
            <Select.Trigger class="h-8 min-w-35 justify-between">
                {selected ? selected.label : "Select field"}
            </Select.Trigger>
            <Select.Content side="top">
                {#each searchFields as field (field.value)}
                    <Select.Item value={field.value}>
                        {field.label}
                    </Select.Item>
                {/each}
            </Select.Content>
        </Select.Root>

        <Input
            type="text"
            placeholder={`Search by ${selected?.label.toLowerCase() || "field"}...`}
            class="h-8 w-37.5 lg:w-62.5"
            value={searchStore.pendingSearchValue}
            oninput={(e) =>
                searchStore.setSearchValueDebounced(
                    (e.target as HTMLInputElement).value,
                )}
        />

        {#if completedCol}
            <DataTableFacetedFilter
                column={completedCol}
                title="Completed"
                options={completedOptions}
            />
        {/if}
    </div>
    <div class="flex space-x-2">
        <DataTableViewOptions {table} />
        <Button
            variant="outline"
            size="sm"
            class="ms-auto h-8 lg:flex"
            onclick={() => (createOpen = true)}
        >
            <Plus />
            Add Todo
        </Button>
    </div>
</div>

<CreateTodoDialog bind:open={createOpen} onCreated={onUpdated} />
