<script lang="ts">
	import './layout.css';
	import { WEBSITE_URL } from '#lib/config.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const title = 'Deskix';
	const description =
		'Total control over Linux fleets, at your fingertips. Powered by NixOS with 60s automatic rollback, RAM-only tmpfs secrets, built-in binary cache, and zero fleet SSH keys';
	const ogImage = `${WEBSITE_URL}/og.png`;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={WEBSITE_URL} />

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Deskix" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={WEBSITE_URL} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@deskixdev" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

{@render children()}
