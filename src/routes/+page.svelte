<script lang="ts">
	import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOutIcon';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import TerminalIcon from 'phosphor-svelte/lib/TerminalIcon';
	import ConsolePreview from '#lib/components/ConsolePreview.svelte';
	import DeskixMark from '#lib/components/DeskixMark.svelte';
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

	const specRows = [
		{
			name: 'Zero-password bind',
			detail:
				'Per-node Ed25519 keypair, 6-digit code approval, outbound WebSocket challenge-response.'
		},
		{
			name: 'RAM-only secrets',
			detail:
				'ChaCha20-Poly1305 at rest in SQLite, pushed over WebSocket to /run/deskix-secrets/ (tmpfs, 0400).'
		},
		{
			name: 'Built-in binary cache',
			detail:
				'Isolated per-target builds, Ed25519 closure signing, authenticated /cache/* with dynamic .narinfo signing.'
		},
		{
			name: 'Org -> Group -> Node',
			detail:
				'Shared org defaults, list merging, branch or 40-char nixpkgs commit pins, custom.nix escape hatches.'
		},
		{
			name: 'Dry runs & canaries',
			detail:
				'Pre-build diff previews, readable Nix eval errors, canary node targeting, live build and activation logs.'
		},
		{
			name: 'Revocation & audit',
			detail:
				'Argon2id admin auth, revoked-key denylist that wipes RAM secrets and halts reconnects, searchable audit ledger.'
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

	const bindSnippet = 'deskix bind https://deskix.internal:8080';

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

<div class="min-h-screen bg-[#090a0c] text-[#edf1f5]">
	<header class="sticky top-0 z-40 border-b border-[#22262d] bg-[#101215]">
		<div class="mx-auto flex h-[44px] max-w-[1180px] items-center justify-between gap-4 px-5">
			<div class="flex items-center gap-2.5">
				<a href="/" class="flex items-center gap-2 font-sans text-[15px] font-semibold tracking-tight text-[#edf1f5]">
					<DeskixMark size={16} class="text-[#7ebae4]" />
					<span>Deskix</span>
				</a>
				<span class="rounded-[2px] border border-[#22262d] bg-[#060708] px-1.5 py-0.5 font-mono text-[10px] text-[#7d8794]">
					v0.3.0
				</span>
			</div>

			<nav class="hidden items-center gap-5 text-xs text-[#7d8794] md:flex" aria-label="Primary">
				<a href="#rollbacks" class="hover:text-[#edf1f5]">Rollbacks</a>
				<a href="#architecture" class="hover:text-[#edf1f5]">Architecture</a>
				<a href="#modules" class="hover:text-[#edf1f5]">Modules</a>
				<a href="#cloud" class="hover:text-[#edf1f5]">Cloud</a>
			</nav>

			<div class="flex items-center gap-2">
				<a
					href={GITHUB_URL}
					class="inline-flex h-7 items-center gap-1 rounded-[2px] border border-[#323944] bg-[#15181c] px-2.5 text-xs font-medium text-[#edf1f5] hover:border-[#475160] hover:bg-[#1b1f25]"
				>
					<span>GitHub</span>
					<ArrowSquareOutIcon size={12} />
				</a>
				<a
					href="#cloud"
					class="inline-flex h-7 items-center rounded-[2px] bg-[#e8eef5] px-2.5 text-xs font-medium text-[#090a0c] hover:bg-[#ffffff]"
				>
					Join Waitlist
				</a>
			</div>
		</div>
	</header>

	<main class="relative overflow-x-clip">
		<!-- Subtle 4% opacity orthogonal PCB/bus schematic band across top canvas edge -->
		<svg
			viewBox="0 0 1440 220"
			preserveAspectRatio="xMidYMin slice"
			class="pointer-events-none absolute inset-x-0 top-0 h-[220px] w-full opacity-[0.04]"
			aria-hidden="true"
		>
			<g fill="none" stroke="#edf1f5" stroke-width="1">
				<path d="M 0 36 H 220 L 260 76 H 520 V 140 H 780 L 820 100 H 1160 L 1200 60 H 1440" />
				<path d="M 0 56 H 212 L 252 96 H 496 V 164 H 804 L 844 124 H 1172 L 1212 84 H 1440" />
				<path d="M 140 0 V 110 L 180 150 H 380 V 220" />
				<path d="M 640 0 V 64 L 680 104 H 960 V 196 H 1300 V 220" />
				<path d="M 1040 0 V 48 L 1080 88 H 1360 V 160 H 1440" />
				<rect x="504" y="124" width="32" height="32" />
				<rect x="944" y="88" width="32" height="32" />
			</g>
			<g fill="#edf1f5">
				<rect x="218" y="34" width="4" height="4" />
				<rect x="518" y="74" width="4" height="4" />
				<rect x="518" y="138" width="4" height="4" />
				<rect x="778" y="138" width="4" height="4" />
				<rect x="1158" y="98" width="4" height="4" />
				<rect x="378" y="148" width="4" height="4" />
				<rect x="958" y="102" width="4" height="4" />
				<rect x="958" y="194" width="4" height="4" />
				<rect x="1298" y="194" width="4" height="4" />
				<rect x="1358" y="86" width="4" height="4" />
			</g>
		</svg>

		<div class="relative z-10 mx-auto max-w-[1180px] space-y-20 px-5 py-12 sm:py-16">
			<!-- Hero -->
			<section class="grid items-start gap-8 lg:grid-cols-[1.02fr_1fr] lg:gap-12">
				<div class="space-y-6">
					<div class="space-y-3.5">
						<div class="font-mono text-[11px] tracking-[0.12em] text-[#7d8794] uppercase">
							POWERED BY NIXOS / v0.3.0 / APACHE-2.0
						</div>
						<h1 class="font-sans text-3xl leading-[1.1] font-semibold tracking-tight text-[#edf1f5] sm:text-[40px]">
							Declarative Linux fleet management that cannot brick itself.
						</h1>
						<p class="max-w-[54ch] text-sm leading-relaxed text-[#bcc4ce]">
							Open-source control plane for NixOS workstations and endpoints. Push signed closures over pull-only WebSockets, deliver secrets straight to RAM, and automatically revert any switch that loses connectivity.
						</p>
					</div>

					<div class="overflow-hidden rounded-[3px] border border-[#323944] bg-[#15181c]">
						<div class="flex items-center justify-between border-b border-[#22262d] bg-[#101215] px-3 py-1.5">
							<div class="flex items-center gap-0.5">
								{#each Object.entries(heroCommands) as [key, item] (key)}
									<button
										type="button"
										onclick={() => (activeCmd = key as CmdKey)}
										class="cursor-pointer rounded-[2px] border px-2 py-1 text-xs font-medium {activeCmd === key
											? 'border-[#26466d] bg-[#101b29] text-[#7ebae4]'
											: 'border-transparent text-[#7d8794] hover:text-[#edf1f5]'}"
									>
										{item.label}
									</button>
								{/each}
							</div>
							<TerminalIcon size={13} class="text-[#515a66]" />
						</div>

						<div class="space-y-2.5 p-3.5">
							<div class="flex items-center gap-2">
								<pre class="min-w-0 flex-1 overflow-x-auto rounded-[2px] border border-[#22262d] bg-[#060708] px-3 py-2 font-mono text-xs text-[#7ebae4]">{heroCommands[activeCmd].cmd}</pre>
								<button
									type="button"
									onclick={() => copyText(heroCommands[activeCmd].cmd, `hero-${activeCmd}`)}
									class="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#323944] bg-[#15181c] px-3 text-xs font-medium text-[#edf1f5] hover:border-[#475160] hover:bg-[#1b1f25]"
								>
									{#if copiedKey === `hero-${activeCmd}`}
										<CheckIcon size={13} class="text-[#34b87a]" />
										<span>Copied</span>
									{:else}
										<CopyIcon size={13} />
										<span>Copy</span>
									{/if}
								</button>
							</div>
							<div class="text-xs text-[#7d8794]">{heroCommands[activeCmd].note}</div>
						</div>
					</div>

					<div class="font-mono text-[11px] text-[#7d8794]">
						Single Rust binary / Zero fleet SSH keys / Pull + Ed25519 signed closures
					</div>
				</div>

				<ConsolePreview />
			</section>

			<!-- Section A: 60-Second Dead-Man's-Switch -->
			<section id="rollbacks" class="space-y-4">
				<div class="flex flex-wrap items-end justify-between gap-2">
					<h2 class="font-sans text-lg font-semibold tracking-tight text-[#edf1f5]">
						The 60-second Dead-Man's-Switch
					</h2>
					<span class="font-mono text-[11px] text-[#7d8794]">
						switch-to-configuration test / sleep inhibitor / HealthAck
					</span>
				</div>

				<RolloutFlow />
			</section>

			<!-- Section B: Asymmetric Architecture Spec Sheet -->
			<section id="architecture" class="grid gap-8 lg:grid-cols-[0.4fr_0.6fr] lg:items-start lg:gap-12">
				<div class="space-y-3">
					<h2 class="font-sans text-lg font-semibold tracking-tight text-[#edf1f5]">
						Zero-trust pull architecture
					</h2>
					<p class="text-sm leading-relaxed text-[#7d8794]">
						Conventional MDMs push changes over fleet-wide root SSH keys and mix secrets into world-readable configs. Deskix inverts the trust boundary.
					</p>
					<p class="text-sm leading-relaxed text-[#7d8794]">
						Endpoints initiate outbound WebSockets, prove identity with per-node Ed25519 keys, and only activate closures signed by your org key. Secrets never touch <code class="font-mono text-[#bcc4ce]">deskix-policy.json</code> or <code class="font-mono text-[#bcc4ce]">/nix/store</code>.
					</p>
				</div>

				<dl class="divide-y divide-[#22262d] border-t border-b border-[#22262d]">
					{#each specRows as row (row.name)}
						<div class="grid gap-1.5 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-6">
							<dt class="font-mono text-xs font-medium text-[#edf1f5]">{row.name}</dt>
							<dd class="text-xs leading-relaxed text-[#bcc4ce]">{row.detail}</dd>
						</div>
					{/each}
				</dl>
			</section>

			<!-- Section C: Declarative modules -->
			<section id="modules" class="space-y-4">
				<div class="flex flex-wrap items-end justify-between gap-2">
					<h2 class="font-sans text-lg font-semibold tracking-tight text-[#edf1f5]">
						Declarative modules
					</h2>
					<span class="font-mono text-[11px] text-[#7d8794]">deskix.nixosModules.default</span>
				</div>

				<div class="grid items-start gap-6 md:grid-cols-2">
					<div class="overflow-hidden rounded-[3px] border border-[#22262d] bg-[#15181c]">
						<div class="flex items-center justify-between border-b border-[#22262d] bg-[#101215] px-4 py-2">
							<span class="font-mono text-xs text-[#edf1f5]">Control plane</span>
							<button
								type="button"
								onclick={() => copyText(serverSnippet, 'mod-server')}
								class="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#323944] bg-[#060708] px-2 py-0.5 text-[11px] text-[#bcc4ce] hover:text-[#edf1f5]"
							>
								{#if copiedKey === 'mod-server'}
									<CheckIcon size={11} class="text-[#34b87a]" />
									<span>Copied</span>
								{:else}
									<CopyIcon size={11} />
									<span>Copy</span>
								{/if}
							</button>
						</div>
						<pre class="overflow-x-auto bg-[#060708] p-4 font-mono text-xs leading-[1.65] text-[#bcc4ce]"><span class="text-[#edf1f5]">{'{'}</span>
  <span class="text-[#7ebae4]">imports</span> = [ deskix.nixosModules.default ];

  <span class="text-[#7ebae4]">services.deskix.server</span> = {'{'}
    <span class="text-[#7ebae4]">enable</span> = <span class="text-[#34b87a]">true</span>;
    <span class="text-[#7ebae4]">openFirewall</span> = <span class="text-[#34b87a]">true</span>;
    <span class="text-[#7d8794]"># cookieSecure = true;</span>
  };
<span class="text-[#edf1f5]">{'}'}</span></pre>
					</div>

					<div class="space-y-4">
						<div class="overflow-hidden rounded-[3px] border border-[#22262d] bg-[#15181c]">
							<div class="flex items-center justify-between border-b border-[#22262d] bg-[#101215] px-4 py-2">
								<span class="font-mono text-xs text-[#edf1f5]">Endpoint node</span>
								<button
									type="button"
									onclick={() => copyText(nodeSnippet, 'mod-node')}
									class="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#323944] bg-[#060708] px-2 py-0.5 text-[11px] text-[#bcc4ce] hover:text-[#edf1f5]"
								>
									{#if copiedKey === 'mod-node'}
										<CheckIcon size={11} class="text-[#34b87a]" />
										<span>Copied</span>
									{:else}
										<CopyIcon size={11} />
										<span>Copy</span>
									{/if}
								</button>
							</div>
							<pre class="overflow-x-auto bg-[#060708] p-4 font-mono text-xs leading-[1.65] text-[#bcc4ce]"><span class="text-[#edf1f5]">{'{'}</span>
  <span class="text-[#7ebae4]">imports</span> = [ deskix.nixosModules.default ];

  <span class="text-[#7ebae4]">services.deskix.node.enable</span> = <span class="text-[#34b87a]">true</span>;
<span class="text-[#edf1f5]">{'}'}</span></pre>
						</div>

						<div class="overflow-hidden rounded-[3px] border border-[#22262d] bg-[#15181c]">
							<div class="flex items-center justify-between border-b border-[#22262d] bg-[#101215] px-4 py-2">
								<span class="font-mono text-xs text-[#edf1f5]">Bind endpoint</span>
								<button
									type="button"
									onclick={() => copyText(bindSnippet, 'mod-bind')}
									class="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#323944] bg-[#060708] px-2 py-0.5 text-[11px] text-[#bcc4ce] hover:text-[#edf1f5]"
								>
									{#if copiedKey === 'mod-bind'}
										<CheckIcon size={11} class="text-[#34b87a]" />
										<span>Copied</span>
									{:else}
										<CopyIcon size={11} />
										<span>Copy</span>
									{/if}
								</button>
							</div>
							<pre class="overflow-x-auto bg-[#060708] px-4 py-3 font-mono text-xs text-[#7ebae4]">{bindSnippet}</pre>
						</div>
					</div>
				</div>

				<div class="border-t border-[#22262d] pt-3 text-xs text-[#7d8794]">
					The module selects <code class="font-mono text-[#bcc4ce]">packages.deskix</code> for the control plane and lean <code class="font-mono text-[#bcc4ce]">packages.deskix-node</code> (<code class="font-mono text-[#bcc4ce]">--no-default-features</code>) for endpoints, so web UI changes never force managed nodes to rebuild.
				</div>
			</section>

			<!-- Section D: Self-Hosted vs Deskix Cloud -->
			<section id="cloud" class="space-y-4">
				<div class="flex flex-wrap items-end justify-between gap-2">
					<h2 class="font-sans text-lg font-semibold tracking-tight text-[#edf1f5]">
						Deployment options
					</h2>
					<span class="text-xs text-[#7d8794]">Run free self-hosted today, reserve early access for Cloud</span>
				</div>

				<div class="grid items-start border-t border-b border-[#22262d] lg:grid-cols-[0.9fr_1.1fr]">
					<div class="space-y-5 py-6 lg:border-r lg:border-[#22262d] lg:pr-10">
						<div class="space-y-1">
							<div class="font-mono text-[10px] tracking-[0.12em] text-[#7d8794] uppercase">
								FREE / APACHE-2.0
							</div>
							<h3 class="font-sans text-base font-semibold text-[#edf1f5]">Self-Hosted</h3>
							<p class="text-xs text-[#7d8794]">Single Rust binary on your own hardware, unlimited nodes.</p>
						</div>

						<ul class="divide-y divide-[#22262d] border-t border-b border-[#22262d] text-xs text-[#bcc4ce]">
							<li class="py-2.5">Web console, REST/WebSocket API, and SQLite WAL state</li>
							<li class="py-2.5">Built-in HTTP binary cache and Ed25519 closure signing</li>
							<li class="py-2.5">RAM-only tmpfs secrets and 60s automatic rollback</li>
							<li class="py-2.5">Argon2id admin auth, key revocation, and audit ledger</li>
						</ul>

						<div class="flex items-center gap-2">
							<pre class="min-w-0 flex-1 overflow-x-auto rounded-[2px] border border-[#22262d] bg-[#060708] px-3 py-2 font-mono text-[11px] text-[#7ebae4]">nix run github:deskix/deskix#sandbox</pre>
							<button
								type="button"
								onclick={() => copyText('nix run github:deskix/deskix#sandbox', 'cloud-sandbox')}
								class="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#323944] bg-[#15181c] px-2.5 text-xs text-[#edf1f5] hover:bg-[#1b1f25]"
							>
								{#if copiedKey === 'cloud-sandbox'}
									<CheckIcon size={12} class="text-[#34b87a]" />
									<span>Copied</span>
								{:else}
									<CopyIcon size={12} />
									<span>Copy</span>
								{/if}
							</button>
						</div>

						<div class="flex flex-wrap items-center gap-2">
							<a
								href={GITHUB_URL}
								class="inline-flex h-8 items-center justify-center gap-1.5 rounded-[2px] border border-[#323944] bg-[#15181c] px-4 text-xs font-medium text-[#edf1f5] hover:border-[#475160] hover:bg-[#1b1f25]"
							>
								<span>View on GitHub</span>
								<ArrowSquareOutIcon size={13} />
							</a>
						</div>
					</div>

					<div class="space-y-5 border-t border-[#22262d] py-6 lg:border-t-0 lg:pl-10">
						<div class="space-y-1">
							<div class="font-mono text-[10px] tracking-[0.12em] text-[#7ebae4] uppercase">
								$8 / NODE / MO / EARLY ACCESS
							</div>
							<h3 class="font-sans text-base font-semibold text-[#edf1f5]">Deskix Cloud</h3>
							<p class="text-xs text-[#7d8794]">
								Planned managed control plane, private binary cache, and remote builders. Not launched yet.
							</p>
						</div>

						<WaitlistForm />
					</div>
				</div>
			</section>
		</div>
	</main>

	<footer class="border-t border-[#22262d] bg-[#101215]">
		<div class="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs text-[#7d8794]">
			<div class="flex items-center gap-3">
				<span class="flex items-center gap-2 font-semibold text-[#edf1f5]">
					<DeskixMark size={15} class="text-[#7ebae4]" />
					<span>Deskix</span>
				</span>
				<a href={LICENSE_URL} class="hover:text-[#edf1f5]">Apache-2.0</a>
			</div>
			<div class="flex flex-wrap items-center gap-4">
				<a href={GITHUB_URL} class="hover:text-[#edf1f5]">GitHub</a>
				<a href={X_URL} class="hover:text-[#edf1f5]">@deskixdev</a>
				<a href={`mailto:${CONTACT_EMAIL}`} class="font-mono hover:text-[#7ebae4]">{CONTACT_EMAIL}</a>
			</div>
		</div>
	</footer>
</div>
