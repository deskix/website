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
</script>

<div class="overflow-hidden rounded-[4px] border border-[#202938] bg-[#141923]">
	<div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#202938] bg-[#0f131a] px-4 py-2.5">
		<div class="flex items-center gap-2 text-xs font-medium text-[#eaf0f6]">
			{#if mode === 'healthy'}
				<ShieldCheckIcon size={15} class="text-[#38b27a]" />
				<span>Atomic activation pipeline</span>
			{:else}
				<ArrowCounterClockwiseIcon size={15} class="text-[#df5a5a]" />
				<span>Dead-Man's-Switch auto-revert</span>
			{/if}
		</div>

		<div class="inline-flex rounded-[3px] border border-[#2c394d] bg-[#080a0e] p-0.5 text-xs">
			<button
				type="button"
				onclick={() => (mode = 'healthy')}
				class="cursor-pointer rounded-[2px] px-2.5 py-1 font-medium {mode === 'healthy'
					? 'bg-[#132338] text-[#7ebae4]'
					: 'text-[#8392a5] hover:text-[#eaf0f6]'}"
			>
				Healthy deploy
			</button>
			<button
				type="button"
				onclick={() => (mode = 'rollback')}
				class="cursor-pointer rounded-[2px] px-2.5 py-1 font-medium {mode === 'rollback'
					? 'bg-[#221114] text-[#df5a5a]'
					: 'text-[#8392a5] hover:text-[#eaf0f6]'}"
			>
				Broken firewall
			</button>
		</div>
	</div>

	<div class="space-y-4 p-4 sm:p-5">
		<div class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
			{#each activeStages as stage (stage.name)}
				<div
					class="rounded-[3px] border px-3 py-2.5 {stage.state === 'done'
						? 'border-[#1f4b37] bg-[#0c1f17]'
						: stage.state === 'warn'
							? 'border-[#543f1c] bg-[#1e170b]'
							: 'border-[#59262c] bg-[#221114]'}"
				>
					<div
						class="font-mono text-[11px] font-semibold {stage.state === 'done'
							? 'text-[#38b27a]'
							: stage.state === 'warn'
								? 'text-[#d99b38]'
								: 'text-[#df5a5a]'}"
					>
						{stage.name}
					</div>
					<div class="mt-1 text-[11px] leading-snug text-[#c2cedb]">{stage.detail}</div>
				</div>
			{/each}
		</div>

		<div class="overflow-x-auto rounded-[3px] border border-[#202938] bg-[#080a0e] p-3.5 font-mono text-[11px] leading-relaxed">
			{#each activeLog as line (line)}
				<div
					class="whitespace-pre {line.startsWith('revert:')
						? 'text-[#df5a5a]'
						: line.startsWith('health: connection')
							? 'text-[#d99b38]'
							: line.startsWith('boot:') || line.startsWith('health: GET')
								? 'text-[#38b27a]'
								: 'text-[#c2cedb]'}"
				>
					{line}
				</div>
			{/each}
		</div>
	</div>
</div>
