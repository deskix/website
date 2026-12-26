<script lang="ts">
	import ShieldCheckIcon from 'phosphor-svelte/lib/ShieldCheckIcon';

	interface PreviewNode {
		id: string;
		label: string;
		group: string;
		channel: string;
		status: 'online' | 'switching';
		hash: string;
		desired: string;
		secrets: number;
		cpu: number[];
		ram: number[];
		os: string;
		uptime: string;
		stage: number;
	}

	const previewNodes: PreviewNode[] = [
		{
			id: 'ws-1',
			label: 'ws-1',
			group: 'eng-laptops',
			channel: 'nixos-26.05',
			status: 'online',
			hash: 'q8m4x2-deskix',
			desired: 'q8m4x2-deskix',
			secrets: 3,
			cpu: [14, 18, 22, 16, 12, 19, 25, 21, 17, 15, 18, 16],
			ram: [41, 42, 42, 44, 43, 45, 44, 43, 42, 44, 43, 42],
			os: 'NixOS 26.05',
			uptime: '4d 11h',
			stage: 6
		},
		{
			id: 'ws-2',
			label: 'ws-2',
			group: 'eng-laptops',
			channel: 'nixos-26.05',
			status: 'switching',
			hash: 'q8m4x2-deskix',
			desired: 'k3v9p7-deskix',
			secrets: 3,
			cpu: [28, 34, 41, 52, 48, 44, 39, 36, 42, 49, 45, 38],
			ram: [49, 51, 53, 56, 55, 58, 57, 56, 55, 54, 53, 54],
			os: 'NixOS 26.05',
			uptime: '2d 07h',
			stage: 5
		},
		{
			id: 'arm-01',
			label: 'arm-01',
			group: 'lab-robotics',
			channel: 'nixos-unstable',
			status: 'online',
			hash: 'n7c1r5-deskix',
			desired: 'n7c1r5-deskix',
			secrets: 5,
			cpu: [32, 30, 35, 38, 34, 31, 33, 37, 36, 32, 30, 31],
			ram: [62, 62, 63, 64, 63, 62, 63, 63, 64, 63, 62, 62],
			os: 'NixOS 26.05',
			uptime: '19d 04h',
			stage: 6
		}
	];

	const stages = ['Eval', 'Build', 'Sign', 'Push', 'Probation', 'Promoted'];

	let selectedId = $state('ws-1');
	const activeNode = $derived(previewNodes.find((n) => n.id === selectedId) ?? previewNodes[0]);

	function sparkPoints(values: number[], width: number, height: number): string {
		const max = 100;
		const step = width / Math.max(values.length - 1, 1);
		return values
			.map((v, i) => {
				const x = Math.round(i * step * 10) / 10;
				const y = Math.round((height - 2 - (Math.min(max, Math.max(0, v)) / max) * (height - 4)) * 10) / 10;
				return `${x},${y}`;
			})
			.join(' ');
	}
</script>

<div class="space-y-2">
	<div class="overflow-hidden rounded-[4px] border border-[#2c394d] bg-[#141923]">
		<div class="flex h-[36px] items-center justify-between border-b border-[#202938] bg-[#0f131a] px-3.5 text-[11px]">
			<div class="flex items-center gap-2 font-sans">
				<span class="font-semibold text-[#eaf0f6]">Deskix</span>
				<span class="text-[#556477]">/</span>
				<span class="text-[#8392a5]">Fleet</span>
			</div>
			<div class="flex items-center gap-3 font-mono text-[10px]">
				<span class="inline-flex items-center gap-1.5 text-[#38b27a]">
					<span class="h-1.5 w-1.5 rounded-full bg-[#38b27a]"></span>
					<span>2/3 synced</span>
				</span>
				<span class="rounded-[2px] border border-[#202938] bg-[#080a0e] px-1.5 py-0.5 text-[#8392a5]">
					v0.3.0
				</span>
			</div>
		</div>

		<div class="border-b border-[#202938] bg-[#080a0e] px-3 py-3">
			<svg
				viewBox="0 0 460 154"
				class="h-auto w-full select-none"
				role="img"
				aria-label="Interactive fleet topology preview"
			>
				<!-- Org -> Group connectors -->
				<path d="M 102 77 H 128 V 43 H 152" fill="none" stroke="#2c394d" stroke-width="1.25" />
				<path d="M 128 77 V 117 H 152" fill="none" stroke="#2c394d" stroke-width="1.25" />

				<!-- Group -> Node connectors -->
				<path d="M 278 43 H 302 V 25 H 322" fill="none" stroke="#2c394d" stroke-width="1.25" />
				<path d="M 302 43 V 68 H 322" fill="none" stroke="#2c394d" stroke-width="1.25" />
				<path d="M 278 117 H 322" fill="none" stroke="#2c394d" stroke-width="1.25" />

				<!-- Org box -->
				<rect x="8" y="55" width="94" height="44" rx="3" fill="#0f131a" stroke="#2c394d" />
				<text x="18" y="72" fill="#8392a5" font-size="9" font-family="IBM Plex Sans, sans-serif">ORG</text>
				<text x="18" y="88" fill="#eaf0f6" font-size="11" font-weight="600" font-family="IBM Plex Mono, monospace">acme</text>

				<!-- Group: eng-laptops -->
				<rect x="152" y="21" width="126" height="44" rx="3" fill="#0f131a" stroke="#2a4a73" />
				<text x="162" y="38" fill="#7ebae4" font-size="10.5" font-weight="500" font-family="IBM Plex Mono, monospace">eng-laptops</text>
				<text x="162" y="54" fill="#8392a5" font-size="9" font-family="IBM Plex Mono, monospace">nixos-26.05</text>

				<!-- Group: lab-robotics -->
				<rect x="152" y="95" width="126" height="44" rx="3" fill="#0f131a" stroke="#2c394d" />
				<text x="162" y="112" fill="#c2cedb" font-size="10.5" font-weight="500" font-family="IBM Plex Mono, monospace">lab-robotics</text>
				<text x="162" y="128" fill="#8392a5" font-size="9" font-family="IBM Plex Mono, monospace">nixos-unstable</text>

				<!-- Node: ws-1 -->
				<g
					class="cursor-pointer"
					role="button"
					tabindex="0"
					aria-label="Inspect ws-1"
					onclick={() => (selectedId = 'ws-1')}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							selectedId = 'ws-1';
						}
					}}
				>
					<rect
						x="322"
						y="7"
						width="128"
						height="36"
						rx="3"
						fill={selectedId === 'ws-1' ? '#132338' : '#141923'}
						stroke={selectedId === 'ws-1' ? '#7ebae4' : '#202938'}
						stroke-width={selectedId === 'ws-1' ? '1.25' : '1'}
					/>
					<circle cx="335" cy="25" r="3" fill="#38b27a" />
					<text x="345" y="23" fill="#eaf0f6" font-size="10.5" font-weight="500" font-family="IBM Plex Mono, monospace">ws-1</text>
					<text x="345" y="35" fill="#8392a5" font-size="8.5" font-family="IBM Plex Mono, monospace">synced</text>
					<text x="441" y="28" text-anchor="end" fill="#38b27a" font-size="9" font-family="IBM Plex Mono, monospace">ok</text>
				</g>

				<!-- Node: ws-2 -->
				<g
					class="cursor-pointer"
					role="button"
					tabindex="0"
					aria-label="Inspect ws-2"
					onclick={() => (selectedId = 'ws-2')}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							selectedId = 'ws-2';
						}
					}}
				>
					<rect
						x="322"
						y="50"
						width="128"
						height="36"
						rx="3"
						fill={selectedId === 'ws-2' ? '#132338' : '#141923'}
						stroke={selectedId === 'ws-2' ? '#7ebae4' : '#543f1c'}
						stroke-width={selectedId === 'ws-2' ? '1.25' : '1'}
					/>
					<circle cx="335" cy="68" r="3" fill="#d99b38" />
					<text x="345" y="66" fill="#eaf0f6" font-size="10.5" font-weight="500" font-family="IBM Plex Mono, monospace">ws-2</text>
					<text x="345" y="78" fill="#d99b38" font-size="8.5" font-family="IBM Plex Mono, monospace">probation</text>
					<text x="441" y="71" text-anchor="end" fill="#d99b38" font-size="9" font-family="IBM Plex Mono, monospace">42s</text>
				</g>

				<!-- Node: arm-01 -->
				<g
					class="cursor-pointer"
					role="button"
					tabindex="0"
					aria-label="Inspect arm-01"
					onclick={() => (selectedId = 'arm-01')}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							selectedId = 'arm-01';
						}
					}}
				>
					<rect
						x="322"
						y="99"
						width="128"
						height="36"
						rx="3"
						fill={selectedId === 'arm-01' ? '#132338' : '#141923'}
						stroke={selectedId === 'arm-01' ? '#7ebae4' : '#202938'}
						stroke-width={selectedId === 'arm-01' ? '1.25' : '1'}
					/>
					<circle cx="335" cy="117" r="3" fill="#38b27a" />
					<text x="345" y="115" fill="#eaf0f6" font-size="10.5" font-weight="500" font-family="IBM Plex Mono, monospace">arm-01</text>
					<text x="345" y="127" fill="#8392a5" font-size="8.5" font-family="IBM Plex Mono, monospace">synced</text>
					<text x="441" y="120" text-anchor="end" fill="#38b27a" font-size="9" font-family="IBM Plex Mono, monospace">ok</text>
				</g>
			</svg>
		</div>

		<div class="space-y-3 p-3.5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex items-center gap-2 font-mono text-xs">
					<span
						class="h-2 w-2 rounded-full {activeNode.status === 'switching' ? 'bg-[#d99b38]' : 'bg-[#38b27a]'}"
					></span>
					<span class="font-semibold text-[#eaf0f6]">{activeNode.label}</span>
					<span class="text-[#556477]">/</span>
					<span class="text-[#7ebae4]">{activeNode.group}</span>
				</div>
				<span class="inline-flex items-center gap-1 rounded-[3px] border border-[#1f4b37] bg-[#0c1f17] px-1.5 py-0.5 text-[10px] text-[#38b27a]">
					<ShieldCheckIcon size={11} />
					<span>Signed</span>
				</span>
			</div>

			<div class="grid grid-cols-2 gap-2.5">
				<div class="rounded-[3px] border border-[#202938] bg-[#080a0e] p-2.5">
					<div class="mb-1.5 flex items-center justify-between text-[10px]">
						<span class="text-[#8392a5]">CPU</span>
						<span class="font-mono text-[#eaf0f6]">{activeNode.cpu[activeNode.cpu.length - 1]}%</span>
					</div>
					<svg viewBox="0 0 120 24" class="h-6 w-full" aria-hidden="true">
						<line x1="0" y1="12" x2="120" y2="12" stroke="#202938" stroke-width="0.75" />
						<polyline
							points={sparkPoints(activeNode.cpu, 120, 24)}
							fill="none"
							stroke="#7ebae4"
							stroke-width="1.5"
						/>
					</svg>
				</div>
				<div class="rounded-[3px] border border-[#202938] bg-[#080a0e] p-2.5">
					<div class="mb-1.5 flex items-center justify-between text-[10px]">
						<span class="text-[#8392a5]">RAM</span>
						<span class="font-mono text-[#eaf0f6]">{activeNode.ram[activeNode.ram.length - 1]}%</span>
					</div>
					<svg viewBox="0 0 120 24" class="h-6 w-full" aria-hidden="true">
						<line x1="0" y1="12" x2="120" y2="12" stroke="#202938" stroke-width="0.75" />
						<polyline
							points={sparkPoints(activeNode.ram, 120, 24)}
							fill="none"
							stroke="#5277c3"
							stroke-width="1.5"
						/>
					</svg>
				</div>
			</div>

			<dl class="grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-[3px] border border-[#202938] bg-[#0f131a] px-3 py-2 text-[11px]">
				<div class="flex items-center justify-between gap-2">
					<dt class="text-[#8392a5]">Running</dt>
					<dd class="truncate font-mono text-[#eaf0f6]">{activeNode.hash}</dd>
				</div>
				<div class="flex items-center justify-between gap-2">
					<dt class="text-[#8392a5]">RAM secrets</dt>
					<dd class="font-mono text-[#c2cedb]">{activeNode.secrets} tmpfs</dd>
				</div>
				<div class="flex items-center justify-between gap-2">
					<dt class="text-[#8392a5]">Channel</dt>
					<dd class="truncate font-mono text-[#7ebae4]">{activeNode.channel}</dd>
				</div>
				<div class="flex items-center justify-between gap-2">
					<dt class="text-[#8392a5]">Uptime</dt>
					<dd class="font-mono text-[#c2cedb]">{activeNode.uptime}</dd>
				</div>
			</dl>

			<div class="grid grid-cols-6 gap-1">
				{#each stages as label, idx (label)}
					<div
						class="rounded-[2px] border px-1 py-1 text-center font-mono text-[9px] {idx < activeNode.stage - 1 || (idx === 5 && activeNode.stage === 6)
							? 'border-[#1f4b37] bg-[#0c1f17] text-[#38b27a]'
							: idx === activeNode.stage - 1 && activeNode.stage < 6
								? 'border-[#543f1c] bg-[#1e170b] text-[#d99b38]'
								: 'border-[#202938] bg-[#080a0e] text-[#556477]'}"
					>
						{label}
					</div>
				{/each}
			</div>
		</div>
	</div>

	<div class="flex items-center justify-between text-[11px] text-[#556477]">
		<span>Interactive console preview. Click a node to inspect.</span>
		<span class="font-mono">ws-1 / ws-2 / arm-01</span>
	</div>
</div>
