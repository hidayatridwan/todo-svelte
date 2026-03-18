<script lang="ts">
	import { goto } from "$app/navigation";
	import { authApi } from "$lib/api/auth.api";
	import { ApiError } from "$lib/types/api.types";
	import { cn } from "$lib/utils.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import * as Card from "$lib/components/ui/card/index.js";
	import * as Field from "$lib/components/ui/field/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { toast } from "svelte-sonner";
	import type { HTMLAttributes } from "svelte/elements";

	let { class: className, ...restProps }: HTMLAttributes<HTMLDivElement> =
		$props();

	let fullName = $state("");
	let email = $state("");
	let password = $state("");
	let confirmPassword = $state("");
	let loading = $state(false);

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (loading) return;

		if (password !== confirmPassword) {
			toast.error("Passwords do not match.");
			return;
		}

		loading = true;

		try {
			await authApi.register({ full_name: fullName, email, password });
			await goto("/dashboard", { replaceState: true });
		} catch (err) {
			let message = "An unexpected error occurred.";
			if (err instanceof ApiError) {
				message =
					err.body?.error?.message ??
					"Registration failed. Please try again.";
			}
			toast.error(message);
		} finally {
			loading = false;
		}
	}
</script>

<div class={cn("flex flex-col gap-6", className)} {...restProps}>
	<Card.Root>
		<Card.Header class="text-center">
			<Card.Title class="text-xl">Create your account</Card.Title>
			<Card.Description
				>Enter your email below to create your account</Card.Description
			>
		</Card.Header>
		<Card.Content>
			<form onsubmit={handleSubmit}>
				<Field.Group>
					<Field.Field>
						<Field.Label for="name">Full Name</Field.Label>
						<Input
							id="name"
							type="text"
							placeholder="John Doe"
							bind:value={fullName}
							required
						/>
					</Field.Field>
					<Field.Field>
						<Field.Label for="email">Email</Field.Label>
						<Input
							id="email"
							type="email"
							placeholder="m@example.com"
							bind:value={email}
							required
						/>
					</Field.Field>
					<Field.Field>
						<Field.Field class="grid grid-cols-2 gap-4">
							<Field.Field>
								<Field.Label for="password"
									>Password</Field.Label
								>
								<Input
									id="password"
									type="password"
									bind:value={password}
									required
								/>
							</Field.Field>
							<Field.Field>
								<Field.Label for="confirm-password"
									>Confirm Password</Field.Label
								>
								<Input
									id="confirm-password"
									type="password"
									bind:value={confirmPassword}
									required
								/>
							</Field.Field>
						</Field.Field>
						<Field.Description
							>Must be at least 8 characters long.</Field.Description
						>
					</Field.Field>
					<Field.Field>
						<Button type="submit" disabled={loading}>
							{loading ? "Creating account…" : "Create Account"}
						</Button>
						<Field.Description class="text-center">
							Already have an account? <a href="/login">Sign in</a
							>
						</Field.Description>
					</Field.Field>
				</Field.Group>
			</form>
		</Card.Content>
	</Card.Root>
	<Field.Description class="px-6 text-center">
		By clicking continue, you agree to our <a href="#/">Terms of Service</a>
		and <a href="#/">Privacy Policy</a>.
	</Field.Description>
</div>
