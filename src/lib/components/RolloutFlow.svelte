<script lang="ts">
	import ArrowCounterClockwiseIcon from 'phosphor-svelte/lib/ArrowCounterClockwiseIcon';
	import ShieldCheckIcon from 'phosphor-svelte/lib/ShieldCheckIcon';

	type Mode = 'healthy' | 'rollback';

	let mode = $state<Mode>('healthy');

	interface StageItem {
		name: string;
		detail: string;
		state: 'done' | 'warn' | 'err';
	}

	const healthyStages: StageItem[] = [
		{ name: 'Eval', detail: 'Isolated workspace diff', state: 'done' },
		{ name: 'Build', detail: 'Closure built on server', state: 'done' },
		{ name: 'Sign', detail: 'Org Ed25519 signature', state: 'done' },
		{ name: 'Push', detail: 'Verified /cache pull', state: 'done' },
		{ name: 'Probation', detail: '60s health countdown', state: 'done' },
		{ name: 'Promoted', detail: 'Boot entry updated', state: 'done' }
	];

	const rollbackStages: StageItem[] = [
		{ name: 'Eval', detail: 'Firewall rule changed', state: 'done' },
		{ name: 'Build', detail: 'Closure built on server', state: 'done' },
		{ name: 'Sign', detail: 'Org Ed25519 signature', state: 'done' },
		{ name: 'Push', detail: 'Verified /cache pull', state: 'done' },
		{ name: 'Probation', detail: 'Health check lost', state: 'warn' },
		{ name: 'Reverted', detail: 'Previous gen restored', state: 'err' }
	];

	const healthyLog = [
		'deploy: verified Ed25519 closure signature against pinned signing_pub',
		'cache:  nix copy --option require-sigs true -> /nix/store/q8m4x2-deskix',
		'switch: switch-to-configuration test (sleep inhibitor active, 60s window)',
		'health: GET /api/health -> 200 OK (elapsed 4s)',
		'boot:   promoted /nix/store/q8m4x2-deskix and sent HealthAck'
	];

	const rollbackLog = [
		'deploy: verified Ed25519 closure signature against pinned signing_pub',
		'cache:  nix copy --option require-sigs true -> /nix/store/b9d2f1-deskix',
		'switch: switch-to-configuration test (sleep inhibitor active, 60s window)',
		'health: connection timeout after 60s (outbound traffic blocked)',
		'revert: restored /nix/store/q8m4x2-deskix and queued RollbackAlert'
	];

	const activeStages = $derived(mode === 'healthy' ? healthyStages : rollbackStages);
	const activeLog = $derived(mode === 'healthy' ? healthyLog : rollbackLog);

	function stageColor(state: StageItem['state']): string {
		if (state === 'err') return '#e05858';
		if (state === 'warn') return '#e0a038';
		return '#34b87a';
	}

	function stageCardClass(state: StageItem['state']): string {
		if (state === 'err') return 'border-[#522328] bg-[#1f1012]';
		if (state === 'warn') return 'border-[#4d3a1a] bg-[#1c160b]';
		return 'border-[#1c4532] bg-[#0c1c15]';
	}

	function stageTextClass(state: StageItem['state']): string {
		if (state === 'err') return 'text-[#e05858]';
		if (state === 'warn') return 'text-[#e0a038]';
		return 'text-[#34b87a]';
	}
</script>

<div
	class="instrument-frame rounded-[3px] border border-[#22262d] bg-[#15181c] {mode === 'healthy'
		? 'instrument-active'
		: ''}"
>
	<div class="overflow-hidden rounded-[2px]">
		<div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#22262d] bg-[#101215] px-4 py-2.5">
			<div class="flex items-center gap-2 text-xs font-medium text-[#edf1f5]">
				{#if mode === 'healthy'}
					<ShieldCheckIcon size={14} class="text-[#34b87a]" />
					<span>Atomic activation pipeline</span>
				{:else}
					<ArrowCounterClockwiseIcon size={14} class="text-[#e05858]" />
					<span>Dead-Man's-Switch auto-revert</span>
				{/if}
			</div>

			<div class="inline-flex gap-0.5 rounded-[2px] border border-[#323944] bg-[#060708] p-0.5 text-xs">
				<button
					type="button"
					onclick={() => (mode = 'healthy')}
					class="cursor-pointer rounded-[2px] border px-2.5 py-1 font-medium {mode === 'healthy'
						? 'border-[#26466d] bg-[#101b29] text-[#7ebae4]'
						: 'border-transparent text-[#7d8794] hover:text-[#edf1f5]'}"
				>
					Healthy deploy
				</button>
				<button
					type="button"
					onclick={() => (mode = 'rollback')}
					class="cursor-pointer rounded-[2px] border px-2.5 py-1 font-medium {mode === 'rollback'
						? 'border-[#522328] bg-[#1f1012] text-[#e05858]'
						: 'border-transparent text-[#7d8794] hover:text-[#edf1f5]'}"
				>
					Broken firewall
				</button>
			</div>
		</div>

		<!-- Orthogonal bus stage annunciator strip (desktop) -->
		<div class="hidden border-b border-[#22262d] bg-[#090a0c] px-5 py-5 lg:flex lg:items-center">
			{#each activeStages as stage, idx (stage.name)}
				{#if idx > 0}
					<svg width="28" height="12" viewBox="0 0 28 12" class="shrink-0" aria-hidden="true">
						<line x1="0" y1="6" x2="28" y2="6" stroke={stageColor(stage.state)} stroke-width="1.25" />
						<rect x="0" y="4" width="4" height="4" fill={stageColor(activeStages[idx - 1].state)} />
						<rect x="24" y="4" width="4" height="4" fill={stageColor(stage.state)} />
					</svg>
				{/if}
				<div class="min-w-0 flex-1 rounded-[2px] border px-3 py-2.5 {stageCardClass(stage.state)}">
					<div class="flex items-center justify-between gap-2">
						<span class="font-mono text-[11px] font-semibold {stageTextClass(stage.state)}">
							{stage.name}
						</span>
						<span
							class="h-1.5 w-1.5 shrink-0 rounded-full {stage.state === 'err'
								? 'bg-[#e05858]'
								: stage.state === 'warn'
									? 'bg-[#e0a038]'
									: 'bg-[#34b87a]'}"
						></span>
					</div>
					<div class="mt-1 text-[11px] leading-snug text-[#bcc4ce]">{stage.detail}</div>
				</div>
			{/each}
		</div>

		<!-- Compact grid fallback (tablet / mobile) -->
		<div class="grid grid-cols-2 gap-2 border-b border-[#22262d] bg-[#090a0c] p-4 sm:grid-cols-3 lg:hidden">
			{#each activeStages as stage (stage.name)}
				<div class="rounded-[2px] border px-3 py-2.5 {stageCardClass(stage.state)}">
					<div class="font-mono text-[11px] font-semibold {stageTextClass(stage.state)}">
						{stage.name}
					</div>
					<div class="mt-1 text-[11px] leading-snug text-[#bcc4ce]">{stage.detail}</div>
				</div>
			{/each}
		</div>

		<!-- Explanation + recessed activation log well -->
		<div class="grid divide-y divide-[#22262d] lg:grid-cols-[0.38fr_0.62fr] lg:divide-x lg:divide-y-0">
			<div class="space-y-2.5 bg-[#101215] p-5 text-xs leading-relaxed text-[#7d8794]">
				<p class="text-[#edf1f5] font-medium">
					Why a bad firewall rule cannot lock you out
				</p>
				<p>
					Every switch activates under <code class="font-mono text-[#7ebae4]">switch-to-configuration test</code>, leaving the boot entry untouched. Deskix writes <code class="font-mono text-[#bcc4ce]">probation.json</code>, holds a systemd sleep inhibitor, and starts a 60-second countdown.
				</p>
				<p>
					Only an authenticated <code class="font-mono text-[#bcc4ce]">HealthAck</code> promotes the generation to boot. If the network drops or a unit fails, the previous generation restores automatically and queues a <code class="font-mono text-[#bcc4ce]">RollbackAlert</code>.
				</p>
			</div>

			<div class="overflow-x-auto bg-[#060708] p-5 font-mono text-[11px] leading-[1.7]">
				{#each activeLog as line (line)}
					<div
						class="whitespace-pre {line.startsWith('revert:')
							? 'text-[#e05858]'
							: line.startsWith('health: connection')
								? 'text-[#e0a038]'
								: line.startsWith('boot:') || line.startsWith('health: GET')
									? 'text-[#34b87a]'
									: 'text-[#bcc4ce]'}"
					>
						{line}
					</div>
				{/each}
			</div>
		</div>
	</div>
</div>
