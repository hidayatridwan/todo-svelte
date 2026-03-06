<script lang="ts">
	import DataTable from "./components/data-table.svelte";
	import { data } from "./data/tasks.js";
</script>

<DataTable {data} />
