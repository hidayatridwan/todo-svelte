import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

const _dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
	year: 'numeric',
	month: 'short',
	day: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
	hour12: false,
	timeZone: 'Asia/Jakarta',
});

/**
 * Format an ISO date string or Date object to a human-readable
 * Indonesian locale datetime string (WIB, Asia/Jakarta).
 *
 * @example formatDateTime('2024-03-19T10:00:00Z') // → '19 Mar 2024, 17.00.00'
 */
export function formatDateTime(value: string | Date | null | undefined): string {
	if (!value) return '-';
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime())) return '-';
	return _dateTimeFormatter.format(date);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, "child"> : T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, "children"> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };
