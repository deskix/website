<script lang="ts">
	import { CONSOLE_MEDIA } from '#lib/config.js';

	type TabKey = 'console' | 'rollback' | 'terminal';

	let activeTab = $state<TabKey>('console');
	let imgFailed = $state(false);
	let videoFailed = $state(false);

	interface LogLine {
		tag: string;
		text: string;
		tone: 'default' | 'ice' | 'ok' | 'warn' | 'err' | 'dim';
	}

	const consoleTranscript: LogLine[] = [
		{ tag: 'bind', text: '$ deskix bind https://deskix.internal:8080', tone: 'ice' },
		{ tag: 'bind', text: 'generated ed25519 keypair: node.key (0600)', tone: 'default' },
		{ tag: 'bind', text: 'approval code: 482 917 (waiting for operator)', tone: 'warn' },
		{ tag: 'auth', text: 'approved in group "default" / pinned signing_pub', tone: 'ok' },
		{ tag: 'ws', text: 'connected /ws/node (ed25519 nonce challenge ok)', tone: 'ok' },
		{ tag: 'secret', text: 'tmpfs mounted: /run/deskix-secrets/ (0700, 0400 files)', tone: 'default' },
		{ tag: 'deploy', text: 'verified closure sig: /nix/store/09ngczcvps...-deskix', tone: 'ice' },
		{ tag: 'cache', text: 'nix copy --option require-sigs true -> complete', tone: 'default' },
		{ tag: 'switch', text: 'switch-to-configuration test (sleep inhibitor held)', tone: 'default' },
		{ tag: 'guard', text: '60s Dead-Man\'s-Switch armed / awaiting HealthAck', tone: 'warn' },
		{ tag: 'health', text: 'timeout at 60s (outbound firewall dropped :8080)', tone: 'err' },
		{ tag: 'revert', text: 'auto-reverted to previous generation / RollbackAlert queued', tone: 'err' }
	];

	const rollbackTranscript: LogLine[] = [
		{ tag: 'deploy', text: 'target: /nix/store/k3v9p7m2...-deskix (firewall policy)', tone: 'ice' },
		{ tag: 'sig', text: 'ed25519 closure signature verified against org key', tone: 'ok' },
		{ tag: 'switch', text: 'activating test config (current boot entry untouched)', tone: 'default' },
		{ tag: 'lock', text: 'systemd-inhibit: delay sleep during 60s probation', tone: 'default' },
		{ tag: 't+15s', text: 'GET /api/health -> connect timeout', tone: 'warn' },
		{ tag: 't+30s', text: 'GET /api/health -> connect timeout', tone: 'warn' },
		{ tag: 't+60s', text: 'probation expired without HealthAck', tone: 'err' },
		{ tag: 'revert', text: 'running /nix/var/nix/profiles/system/bin/switch-to-configuration switch', tone: 'err' },
		{ tag: 'revert', text: 'restored previous generation / cleared probation.json', tone: 'ok' },
		{ tag: 'ws', text: 'reconnected -> delivered RollbackAlert (acked by server)', tone: 'ok' }
	];

	const sandboxTranscript: LogLine[] = [
		{ tag: 'shell', text: '$ nix run github:deskix/deskix#sandbox', tone: 'ice' },
		{ tag: 'serve', text: 'deskix 0.3.0 listening on 0.0.0.0:8080', tone: 'ok' },
		{ tag: 'auth', text: 'seeded admin user: admin (password: deskix-demo)', tone: 'default' },
		{ tag: 'vm', text: 'starting sandbox-ws-1 (1280 MiB, 2 cores, headless)', tone: 'default' },
		{ tag: 'vm', text: 'starting sandbox-ws-2 (1280 MiB, 2 cores, headless)', tone: 'default' },
		{ tag: 'bind', text: 'ws-1 pending bind request: 214 609', tone: 'warn' },
		{ tag: 'bind', text: 'ws-2 pending bind request: 839 102', tone: 'warn' },
		{ tag: 'ui', text: 'console ready at http://localhost:8080', tone: 'ok' },
		{ tag: 'hint', text: 'pass -- --reset to wipe .deskix-sandbox/', tone: 'dim' }
	];

	const showFleetImg = $derived(Boolean(CONSOLE_MEDIA.fleetImage) && !imgFailed);
	const showRollbackVid = $derived(Boolean(CONSOLE_MEDIA.rollbackVideo) && !videoFailed);

	function toneClass(tone: LogLine['tone']): string {
		switch (tone) {
			case 'ice':
				return 'text-[#7ebae4]';
			case 'ok':
				return 'text-[#34b87a]';
			case 'warn':
				return 'text-[#e0a038]';
			case 'err':
				return 'text-[#e05858]';
			case 'dim':
				return 'text-[#515a66]';
			default:
				return 'text-[#bcc4ce]';
		}
	}
</script>

<div class="instrument-frame instrument-active rounded-[3px] border border-[#22262d] bg-[#15181c]">
	<div class="overflow-hidden rounded-[2px]">
		<!-- Bezel header bar -->
		<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#22262d] bg-[#101215] px-3.5 py-2">
			<span class="font-mono text-[11px] text-[#7d8794]">
				deskix serve // localhost:8080
			</span>

			<div class="flex items-center gap-0.5 rounded-[2px] border border-[#22262d] bg-[#060708] p-0.5 text-[11px]">
				<button
					type="button"
					onclick={() => (activeTab = 'console')}
					class="cursor-pointer rounded-[2px] border px-2 py-0.5 font-medium {activeTab === 'console'
						? 'border-[#26466d] bg-[#101b29] text-[#7ebae4]'
						: 'border-transparent text-[#7d8794] hover:text-[#edf1f5]'}"
				>
					Console
				</button>
				<button
					type="button"
					onclick={() => (activeTab = 'rollback')}
					class="cursor-pointer rounded-[2px] border px-2 py-0.5 font-medium {activeTab === 'rollback'
						? 'border-[#26466d] bg-[#101b29] text-[#7ebae4]'
						: 'border-transparent text-[#7d8794] hover:text-[#edf1f5]'}"
				>
					Rollback Demo
				</button>
				<button
					type="button"
					onclick={() => (activeTab = 'terminal')}
					class="cursor-pointer rounded-[2px] border px-2 py-0.5 font-medium {activeTab === 'terminal'
						? 'border-[#26466d] bg-[#101b29] text-[#7ebae4]'
						: 'border-transparent text-[#7d8794] hover:text-[#edf1f5]'}"
				>
					Terminal
				</button>
			</div>
		</div>

		<!-- Recessed viewport well -->
		<div class="min-h-[296px] overflow-x-auto bg-[#060708] p-4 font-mono text-[11px] leading-[1.65]">
			{#if activeTab === 'console'}
				{#if showFleetImg}
					<img
						src={CONSOLE_MEDIA.fleetImage}
						alt="Deskix web console fleet view"
						onerror={() => (imgFailed = true)}
						class="block w-full rounded-[2px] border border-[#22262d]"
					/>
				{:else}
					<div class="space-y-0.5">
						{#each consoleTranscript as row, idx (`c-${idx}`)}
							<div class="flex gap-3 whitespace-pre">
								<span class="w-12 shrink-0 text-[#515a66]">{row.tag}</span>
								<span class={toneClass(row.tone)}>{row.text}</span>
							</div>
						{/each}
					</div>
				{/if}
			{:else if activeTab === 'rollback'}
				{#if showRollbackVid}
					<video
						src={CONSOLE_MEDIA.rollbackVideo}
						controls
						muted
						playsinline
						onerror={() => (videoFailed = true)}
						class="block w-full rounded-[2px] border border-[#22262d]"
					></video>
				{:else}
					<div class="space-y-0.5">
						{#each rollbackTranscript as row, idx (`r-${idx}`)}
							<div class="flex gap-3 whitespace-pre">
								<span class="w-12 shrink-0 text-[#515a66]">{row.tag}</span>
								<span class={toneClass(row.tone)}>{row.text}</span>
							</div>
						{/each}
					</div>
				{/if}
			{:else}
				<div class="space-y-0.5">
					{#each sandboxTranscript as row, idx (`t-${idx}`)}
						<div class="flex gap-3 whitespace-pre">
							<span class="w-12 shrink-0 text-[#515a66]">{row.tag}</span>
							<span class={toneClass(row.tone)}>{row.text}</span>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Status strip -->
		<div class="flex flex-wrap items-center justify-between gap-2 border-t border-[#22262d] bg-[#101215] px-3.5 py-2 font-mono text-[10px] text-[#515a66]">
			<span class="inline-flex items-center gap-1.5 text-[#7d8794]">
				<span class="h-1.5 w-1.5 rounded-full bg-[#34b87a]"></span>
				<span>
					{activeTab === 'console'
						? showFleetImg
							? 'LIVE CAPTURE'
							: 'LIFECYCLE TRANSCRIPT'
						: activeTab === 'rollback'
							? showRollbackVid
								? 'ROLLBACK CAPTURE'
								: '60S DEAD-MAN\'S-SWITCH LOG'
							: 'LOCAL SANDBOX BOOT'}
				</span>
			</span>
			<span>ED25519 SIGNED / TMPFS 0400 / 60S GUARD</span>
		</div>
	</div>
</div>
