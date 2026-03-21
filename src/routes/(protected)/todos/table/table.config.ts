import CircleCheckIcon from "@lucide/svelte/icons/circle-check";
import CircleIcon from "@lucide/svelte/icons/circle";
import type { Component } from "svelte";

export interface FacetOption {
    value: string;
    label: string;
    icon?: Component;
}

export const completedOptions: FacetOption[] = [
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
