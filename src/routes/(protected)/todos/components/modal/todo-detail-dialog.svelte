<script lang="ts">
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import { Badge } from "$lib/components/ui/badge/index.js";
    import { formatDateTime } from "$lib/utils";
    import CircleCheckIcon from "@lucide/svelte/icons/circle-check";
    import CircleIcon from "@lucide/svelte/icons/circle";
    import type { Todo } from "../../types/todo.type";

    interface Props {
        open?: boolean;
        todo: Todo;
    }

    let { open = $bindable(false), todo }: Props = $props();

    const completedState = $derived.by(() => {
        if (todo.completed) {
            return {
                label: "Done",
                icon: CircleCheckIcon,
                variant: "default" as const,
            };
        }

        return {
            label: "Todo",
            icon: CircleIcon,
            variant: "secondary" as const,
        };
    });

    const CompletedIcon = $derived(completedState.icon);

    const detailItems = $derived([
        {
            label: "ID",
            value: todo.id,
            monospace: true,
        },
        {
            label: "Created at",
            value: formatDateTime(todo.created_at),
        },
        {
            label: "Updated at",
            value: formatDateTime(todo.updated_at),
        },
    ]);
</script>

<Dialog.Root bind:open>
    <Dialog.Content class="max-w-2xl p-0 sm:max-w-2xl">
        <div class="overflow-hidden rounded-xl">
            <div
                class="border-b bg-linear-to-br from-slate-50 via-white to-slate-100 px-6 py-5 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900"
            >
                <Dialog.Header class="gap-3 pe-10 text-left sm:pe-12">
                    <div
                        class="flex flex-col items-start gap-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                        <div class="min-w-0 flex-1 space-y-1">
                            <Dialog.Title
                                class="text-xl font-semibold tracking-tight"
                            >
                                {todo.title}
                            </Dialog.Title>
                            <Dialog.Description class="text-sm leading-6">
                                Detailed information for this todo item.
                            </Dialog.Description>
                        </div>
                        <Badge
                            variant={completedState.variant}
                            class="shrink-0 rounded-full px-3 py-1"
                        >
                            <CompletedIcon class="size-3.5" />
                            {completedState.label}
                        </Badge>
                    </div>
                </Dialog.Header>
            </div>

            <div class="space-y-6 px-6 py-6">
                <section class="space-y-3">
                    <div>
                        <p
                            class="text-muted-foreground text-xs font-medium uppercase tracking-[0.18em]"
                        >
                            Description
                        </p>
                    </div>
                    <div class="bg-muted/40 rounded-xl border px-4 py-3">
                        <p class="text-sm leading-6 whitespace-pre-wrap">
                            {todo.description?.trim() ||
                                "No description provided."}
                        </p>
                    </div>
                </section>

                <section class="grid gap-3 sm:grid-cols-2">
                    {#each detailItems as item (item.label)}
                        <div
                            class="rounded-xl border bg-white px-4 py-3 shadow-xs dark:bg-slate-950"
                        >
                            <p
                                class="text-muted-foreground text-xs font-medium uppercase tracking-[0.18em]"
                            >
                                {item.label}
                            </p>
                            <p
                                class={`mt-2 break-all text-sm leading-6 ${item.monospace ? "font-mono" : ""}`}
                            >
                                {item.value}
                            </p>
                        </div>
                    {/each}
                </section>
            </div>
        </div>
    </Dialog.Content>
</Dialog.Root>
