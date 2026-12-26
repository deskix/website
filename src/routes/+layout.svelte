<script lang="ts">
	import './layout.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Deskix - Total control over Linux fleets, at your fingertips</title>
	<meta
		name="description"
		content="Total control over Linux fleets, at your fingertips. Powered by NixOS with 60s automatic rollback, RAM-only tmpfs secrets, built-in binary cache, and zero fleet SSH keys"
	/>
</svelte:head>

{@render children()}
