<script lang="ts">
    import CircleCheckIcon from "@lucide/svelte/icons/circle-check";
    import CircleIcon from "@lucide/svelte/icons/circle";

    interface Props {
        value: boolean | string;
    }

    let { value }: Props = $props();

    const statusMap = {
        true: { label: "Done", icon: CircleCheckIcon },
        false: { label: "Todo", icon: CircleIcon },
    } as const;

    const status = $derived.by(() => {
        const isCompleted = value === true || value === "true";
        return statusMap[String(isCompleted) as keyof typeof statusMap];
    });

    const StatusIcon = $derived(status.icon);
</script>

<div class="flex w-25 items-center">
    <StatusIcon class="text-muted-foreground me-2 size-4" />
    <span>{status.label}</span>
</div>
