<script lang="ts" generics="TData">
	import type { Table } from "@tanstack/table-core";
	import { Input } from "$lib/components/ui/input/index.js";
	import * as Select from "$lib/components/ui/select/index.js";
	import DataTableViewOptions from "./data-table-view-options.svelte";
	import { searchStore } from "$lib/stores/search.store.svelte";
	import DataTableFacetedFilter from "./data-table-faceted-filter.svelte";
	import { completed } from "./columns";

	let {
		table,
	}: {
		table: Table<TData>;
	} = $props();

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
				options={completed}
			/>
		{/if}
	</div>
	<DataTableViewOptions {table} />
</div>
