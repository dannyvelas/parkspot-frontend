<script lang="ts">
	import { enhance } from '$app/forms';
	import Password from '$lib/components/Password.svelte';

	interface Props {
		form: Record<string, any> | undefined;
	}

	let { form }: Props = $props();
</script>

<svelte:head>
	<title>Login</title>
</svelte:head>
{#if form?.error}
	<div style="text-align: center">
		<p>{form.error}</p>
	</div>
{/if}
<form method="POST" class="mx-auto flex w-64 flex-col gap-4" use:enhance>
	<input required class="rounded border p-2" name="id" type="username" placeholder="Username" />
	<Password name="password" placeholder="Password" />
	<button type="submit" class="rounded border bg-green-400 px-4 py-1 text-center text-white">
		Log in
	</button>
	<div class="text-center">
		<a href="/forgot-password" class="text-green-500 underline">Forgot your Password?</a>
	</div>
</form>
