<script lang="ts">
	import './layout.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Deskix - Declarative Linux fleet management that cannot brick itself</title>
	<meta
		name="description"
		content="Declarative Linux fleet management that cannot brick itself. Powered by NixOS. 60s automatic rollback, RAM-only tmpfs secrets, built-in binary cache, and zero fleet SSH keys."
	/>
</svelte:head>

{@render children()}
