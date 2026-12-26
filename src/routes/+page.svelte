<script lang="ts">
	import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOutIcon';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import TerminalIcon from 'phosphor-svelte/lib/TerminalIcon';
	import ConsolePreview from '#lib/components/ConsolePreview.svelte';
	import RolloutFlow from '#lib/components/RolloutFlow.svelte';
	import WaitlistForm from '#lib/components/WaitlistForm.svelte';
	import { CONTACT_EMAIL, GITHUB_URL, LICENSE_URL, X_URL } from '#lib/config.js';

	type CmdKey = 'sandbox' | 'server' | 'bind';

	const heroCommands: Record<CmdKey, { label: string; cmd: string; note: string }> = {
		sandbox: {
			label: 'Sandbox',
			cmd: 'nix run github:deskix/deskix#sandbox',
			note: 'Starts deskix serve plus 2 headless NixOS VMs (login: admin / deskix-demo).'
		},
		server: {
			label: 'Server',
			cmd: 'nix run github:deskix/deskix -- serve',
			note: 'Launches the control plane and embedded web UI on http://localhost:8080.'
		},
		bind: {
			label: 'Bind',
			cmd: 'nix run github:deskix/deskix#deskix-node -- bind http://10.0.2.2:8080',
			note: 'Generates an Ed25519 keypair and prints a 6-digit approval code.'
		}
	};

	const capabilities = [
		{
			title: 'Zero-password binding',
			meta: 'Ed25519 / WebSocket',
			body: 'Each endpoint generates its own keypair, displays a 6-digit code, and connects outbound after approval. No fleet-wide root SSH keys.'
		},
		{
			title: 'Automatic rollbacks',
			meta: '60s Dead-Man\'s-Switch',
			body: 'Changes activate under test mode with a sleep inhibitor and health countdown. Failed switches or lost connectivity revert automatically.'
		},
		{
			title: 'RAM-only secrets',
			meta: '/run/deskix-secrets/',
			body: 'Secrets are encrypted at rest with ChaCha20-Poly1305 and pushed over WebSocket into root-only tmpfs (0400). Never written to /nix/store.'
		},
		{
			title: 'Built-in binary cache',
			meta: 'HTTP /cache/*',
			body: 'Evaluate and build centrally on the control plane. Nodes pull Ed25519-signed closures with dynamic .narinfo signing and per-node tokens.'
		},
		{
			title: 'Org -> Group -> Node',
			meta: 'Inheritance / Channel pins',
			body: 'Set defaults once at the org level, override only what differs, merge lists cleanly, and pin groups to branches or exact nixpkgs commits.'
		},
		{
			title: 'Dry runs & canary rollouts',
			meta: 'Isolated workspaces',
			body: 'Preview diffs and readable Nix errors before building. Target a full group or selected canary nodes with live build and activation logs.'
		}
	];

	const serverSnippet = `{
  imports = [ deskix.nixosModules.default ];

  services.deskix.server = {
    enable = true;
    openFirewall = true;
    # cookieSecure = true;
  };
}`;

	const nodeSnippet = `{
  imports = [ deskix.nixosModules.default ];

  services.deskix.node.enable = true;
}`;

	let activeCmd = $state<CmdKey>('sandbox');
	let copiedKey = $state<string | null>(null);

	async function copyText(text: string, key: string) {
		try {
			await navigator.clipboard.writeText(text);
			copiedKey = key;
			setTimeout(() => {
				if (copiedKey === key) copiedKey = null;
			}, 1500);
		} catch {
			// clipboard unavailable
		}
	}
</script>

<div class="min-h-screen bg-[#0b0e13] text-[#eaf0f6]">
	<header class="sticky top-0 z-40 border-b border-[#202938] bg-[#0f131a]">
		<div class="mx-auto flex h-[44px] max-w-[1160px] items-center justify-between gap-4 px-5">
			<div class="flex items-center gap-2.5">
				<a href="/" class="font-sans text-[15px] font-semibold tracking-tight text-[#eaf0f6]">
					Deskix
				</a>
				<span class="rounded-[2px] border border-[#202938] bg-[#080a0e] px-1.5 py-0.5 font-mono text-[10px] text-[#8392a5]">
					v0.3.0
				</span>
			</div>

			<nav class="hidden items-center gap-5 text-xs text-[#8392a5] md:flex" aria-label="Primary">
				<a href="#features" class="hover:text-[#eaf0f6]">Features</a>
				<a href="#rollbacks" class="hover:text-[#eaf0f6]">Rollbacks</a>
				<a href="#modules" class="hover:text-[#eaf0f6]">Modules</a>
				<a href="#cloud" class="hover:text-[#eaf0f6]">Cloud</a>
			</nav>

			<div class="flex items-center gap-2">
				<a
					href={GITHUB_URL}
					class="inline-flex h-7 items-center gap-1 rounded-[3px] border border-[#2c394d] bg-[#141923] px-2.5 text-xs font-medium text-[#c2cedb] hover:bg-[#1a212e] hover:text-[#eaf0f6]"
				>
					<span>GitHub</span>
					<ArrowSquareOutIcon size={12} />
				</a>
				<a
					href="#cloud"
					class="inline-flex h-7 items-center rounded-[3px] bg-[#5277c3] px-2.5 text-xs font-medium text-[#f5f9fd] hover:bg-[#5f86d4]"
				>
					Join Waitlist
				</a>
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-[1160px] space-y-16 px-5 py-12 sm:py-16">
		<!-- Hero -->
		<section class="grid items-start gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
			<div class="space-y-6">
				<div class="space-y-3">
					<div class="inline-flex items-center gap-2 rounded-[3px] border border-[#2a4a73] bg-[#132338] px-2.5 py-1 font-mono text-[11px] text-[#7ebae4]">
						Powered by NixOS
					</div>
					<h1 class="font-sans text-3xl leading-[1.12] font-semibold tracking-tight text-[#eaf0f6] sm:text-4xl">
						Total control over Linux fleets, at your fingertips
					</h1>
					<p class="max-w-[54ch] text-sm leading-relaxed text-[#8392a5]">
						Open-source workstation and endpoint management with automatic rollbacks, RAM-only secrets, isolated builds, and a built-in binary cache.
					</p>
				</div>

				<div class="overflow-hidden rounded-[4px] border border-[#2c394d] bg-[#141923]">
					<div class="flex items-center justify-between border-b border-[#202938] bg-[#0f131a] px-3 py-1.5">
						<div class="flex items-center gap-1">
							{#each Object.entries(heroCommands) as [key, item] (key)}
								<button
									type="button"
									onclick={() => (activeCmd = key as CmdKey)}
									class="cursor-pointer rounded-[2px] px-2 py-1 text-xs font-medium {activeCmd === key
										? 'bg-[#132338] text-[#7ebae4]'
										: 'text-[#8392a5] hover:text-[#eaf0f6]'}"
								>
									{item.label}
								</button>
							{/each}
						</div>
						<TerminalIcon size={13} class="text-[#556477]" />
					</div>

					<div class="space-y-2.5 p-3.5">
						<div class="flex items-center gap-2">
							<pre class="min-w-0 flex-1 overflow-x-auto rounded-[3px] border border-[#202938] bg-[#080a0e] px-3 py-2 font-mono text-xs text-[#7ebae4]">{heroCommands[activeCmd].cmd}</pre>
							<button
								type="button"
								onclick={() => copyText(heroCommands[activeCmd].cmd, `hero-${activeCmd}`)}
								class="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#2c394d] bg-[#0f131a] px-3 text-xs font-medium text-[#eaf0f6] hover:bg-[#1a212e]"
							>
								{#if copiedKey === `hero-${activeCmd}`}
									<CheckIcon size={13} class="text-[#38b27a]" />
									<span>Copied</span>
								{:else}
									<CopyIcon size={13} />
									<span>Copy</span>
								{/if}
							</button>
						</div>
						<div class="text-xs text-[#8392a5]">{heroCommands[activeCmd].note}</div>
					</div>
				</div>

				<div class="grid grid-cols-3 divide-x divide-[#202938] rounded-[4px] border border-[#202938] bg-[#0f131a]">
					<div class="px-3.5 py-2.5">
						<div class="font-mono text-xs font-medium text-[#eaf0f6]">1 binary</div>
						<div class="text-[11px] text-[#8392a5]">Rust + embedded UI</div>
					</div>
					<div class="px-3.5 py-2.5">
						<div class="font-mono text-xs font-medium text-[#eaf0f6]">0 SSH keys</div>
						<div class="text-[11px] text-[#8392a5]">Pull + signed closures</div>
					</div>
					<div class="px-3.5 py-2.5">
						<div class="font-mono text-xs font-medium text-[#eaf0f6]">Apache-2.0</div>
						<div class="text-[11px] text-[#8392a5]">Open-source core</div>
					</div>
				</div>
			</div>

			<ConsolePreview />
		</section>

		<!-- Capabilities -->
		<section id="features" class="space-y-4">
			<div class="flex flex-wrap items-end justify-between gap-2">
				<h2 class="font-sans text-lg font-semibold tracking-tight text-[#eaf0f6]">Capabilities</h2>
				<span class="text-xs text-[#8392a5]">Built for NixOS endpoints in production today</span>
			</div>

			<div class="grid overflow-hidden rounded-[4px] border border-[#202938] bg-[#141923] md:grid-cols-2">
				{#each capabilities as cap, idx (cap.title)}
					<div
						class="space-y-1.5 border-[#202938] p-5 {idx >= 1 ? 'border-t' : ''} {idx === 1 ? 'md:border-t-0' : ''} {idx % 2 === 1 ? 'md:border-l' : ''}"
					>
						<div class="flex flex-wrap items-center justify-between gap-2">
							<h3 class="font-sans text-sm font-semibold text-[#eaf0f6]">{cap.title}</h3>
							<span class="rounded-[2px] border border-[#202938] bg-[#080a0e] px-2 py-0.5 font-mono text-[10px] text-[#7ebae4]">
								{cap.meta}
							</span>
						</div>
						<p class="text-xs leading-relaxed text-[#8392a5]">{cap.body}</p>
					</div>
				{/each}
			</div>
		</section>

		<!-- Rollbacks -->
		<section id="rollbacks" class="space-y-4">
			<div class="flex flex-wrap items-end justify-between gap-2">
				<h2 class="font-sans text-lg font-semibold tracking-tight text-[#eaf0f6]">Safe rollouts</h2>
				<span class="text-xs text-[#8392a5]">Test before promoting, revert if unreachable</span>
			</div>

			<RolloutFlow />
		</section>

		<!-- Declarative modules -->
		<section id="modules" class="space-y-4">
			<div class="flex flex-wrap items-end justify-between gap-2">
				<h2 class="font-sans text-lg font-semibold tracking-tight text-[#eaf0f6]">Declarative modules</h2>
				<span class="font-mono text-[11px] text-[#8392a5]">deskix.nixosModules.default</span>
			</div>

			<div class="grid gap-4 md:grid-cols-2">
				<div class="overflow-hidden rounded-[4px] border border-[#202938] bg-[#141923]">
					<div class="flex items-center justify-between border-b border-[#202938] bg-[#0f131a] px-4 py-2">
						<span class="font-mono text-xs text-[#eaf0f6]">Control plane</span>
						<button
							type="button"
							onclick={() => copyText(serverSnippet, 'mod-server')}
							class="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#2c394d] bg-[#080a0e] px-2 py-0.5 text-[11px] text-[#c2cedb] hover:text-[#eaf0f6]"
						>
							{#if copiedKey === 'mod-server'}
								<CheckIcon size={11} class="text-[#38b27a]" />
								<span>Copied</span>
							{:else}
								<CopyIcon size={11} />
								<span>Copy</span>
							{/if}
						</button>
					</div>
					<pre class="overflow-x-auto bg-[#080a0e] p-4 font-mono text-xs leading-relaxed text-[#c2cedb]">{serverSnippet}</pre>
				</div>

				<div class="overflow-hidden rounded-[4px] border border-[#202938] bg-[#141923]">
					<div class="flex items-center justify-between border-b border-[#202938] bg-[#0f131a] px-4 py-2">
						<span class="font-mono text-xs text-[#eaf0f6]">Endpoint node</span>
						<button
							type="button"
							onclick={() => copyText(nodeSnippet, 'mod-node')}
							class="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#2c394d] bg-[#080a0e] px-2 py-0.5 text-[11px] text-[#c2cedb] hover:text-[#eaf0f6]"
						>
							{#if copiedKey === 'mod-node'}
								<CheckIcon size={11} class="text-[#38b27a]" />
								<span>Copied</span>
							{:else}
								<CopyIcon size={11} />
								<span>Copy</span>
							{/if}
						</button>
					</div>
					<pre class="overflow-x-auto bg-[#080a0e] p-4 font-mono text-xs leading-relaxed text-[#c2cedb]">{nodeSnippet}</pre>
				</div>
			</div>

			<div class="rounded-[3px] border border-[#202938] bg-[#0f131a] px-4 py-3 text-xs text-[#8392a5]">
				The module selects <code class="font-mono text-[#c2cedb]">packages.deskix</code> for the control plane and lean <code class="font-mono text-[#c2cedb]">packages.deskix-node</code> (<code class="font-mono text-[#c2cedb]">--no-default-features</code>) for endpoints, so web UI changes never force managed nodes to rebuild.
			</div>
		</section>

		<!-- Self-hosted vs Cloud -->
		<section id="cloud" class="space-y-4">
			<div class="flex flex-wrap items-end justify-between gap-2">
				<h2 class="font-sans text-lg font-semibold tracking-tight text-[#eaf0f6]">Deployment options</h2>
				<span class="text-xs text-[#8392a5]">Start free self-hosted, reserve early access for Cloud</span>
			</div>

			<div class="grid items-stretch gap-4 lg:grid-cols-[0.85fr_1.15fr]">
				<div class="flex flex-col justify-between overflow-hidden rounded-[4px] border border-[#202938] bg-[#141923]">
					<div>
						<div class="border-b border-[#202938] bg-[#0f131a] px-5 py-3">
							<div class="font-sans text-sm font-semibold text-[#eaf0f6]">Self-Hosted</div>
							<div class="mt-1 font-mono text-lg font-semibold text-[#eaf0f6]">Free</div>
							<div class="text-xs text-[#8392a5]">Apache-2.0, single binary</div>
						</div>
						<ul class="divide-y divide-[#202938] text-xs text-[#c2cedb]">
							<li class="px-5 py-2.5">Web console, API, and SQLite state</li>
							<li class="px-5 py-2.5">Built-in HTTP binary cache and Ed25519 signing</li>
							<li class="px-5 py-2.5">RAM-only secrets and 60s automatic rollback</li>
							<li class="px-5 py-2.5">Unlimited nodes on your own hardware</li>
						</ul>
					</div>
					<div class="border-t border-[#202938] bg-[#0f131a] px-5 py-3.5">
						<a
							href={GITHUB_URL}
							class="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[3px] border border-[#2c394d] bg-[#141923] px-4 text-xs font-medium text-[#eaf0f6] hover:bg-[#1a212e]"
						>
							<span>View on GitHub</span>
							<ArrowSquareOutIcon size={13} />
						</a>
					</div>
				</div>

				<div class="overflow-hidden rounded-[4px] border border-[#2a4a73] bg-[#141923]">
					<div class="border-b border-[#202938] bg-[#0f131a] px-5 py-3">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<div class="font-sans text-sm font-semibold text-[#eaf0f6]">Deskix Cloud</div>
							<span class="rounded-[2px] border border-[#2a4a73] bg-[#132338] px-2 py-0.5 font-mono text-[10px] text-[#7ebae4]">
								Early Access
							</span>
						</div>
						<div class="mt-1 font-mono text-lg font-semibold text-[#eaf0f6]">
							$8 <span class="text-xs font-normal text-[#8392a5]">/ node / mo</span>
						</div>
						<div class="text-xs text-[#8392a5]">Managed control plane, private binary cache, remote builders</div>
					</div>
					<div class="p-5">
						<WaitlistForm />
					</div>
				</div>
			</div>
		</section>
	</main>

	<footer class="border-t border-[#202938] bg-[#0f131a]">
		<div class="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs text-[#8392a5]">
			<div class="flex items-center gap-3">
				<span class="font-semibold text-[#eaf0f6]">Deskix</span>
				<a href={LICENSE_URL} class="hover:text-[#eaf0f6]">Apache-2.0</a>
			</div>
			<div class="flex flex-wrap items-center gap-4">
				<a href={GITHUB_URL} class="hover:text-[#eaf0f6]">GitHub</a>
				<a href={X_URL} class="hover:text-[#eaf0f6]">@deskixdev</a>
				<a href={`mailto:${CONTACT_EMAIL}`} class="font-mono hover:text-[#7ebae4]">{CONTACT_EMAIL}</a>
			</div>
		</div>
	</footer>
</div>
