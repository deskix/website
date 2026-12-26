<script lang="ts">
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import { CONTACT_EMAIL, WAITLIST_ENDPOINT } from '#lib/config.js';

	const nodeCounts = ['1-10', '11-50', '51-250', '250+'] as const;
	const fleetKinds = ['Workstations', 'Robots', 'Kiosks', 'Servers'] as const;

	let email = $state('');
	let nodeCount = $state<string>('1-10');
	let selectedKinds = $state<string[]>(['Workstations']);
	let gotcha = $state('');

	let busy = $state(false);
	let errorMsg = $state<string | null>(null);
	let submitted = $state<'api' | 'mailto' | null>(null);
	let copied = $state(false);

	function toggleKind(kind: string) {
		if (selectedKinds.includes(kind)) {
			if (selectedKinds.length === 1) return;
			selectedKinds = selectedKinds.filter((k) => k !== kind);
		} else {
			selectedKinds = [...selectedKinds, kind];
		}
	}

	const summaryText = $derived(
		`Work email: ${email.trim()}\nNode count: ${nodeCount}\nFleet type: ${selectedKinds.join(', ')}`
	);

	const mailtoHref = $derived(
		`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Deskix Cloud Waitlist')}&body=${encodeURIComponent(
			`Hi Deskix,\n\nI would like to join the Deskix Cloud early access waitlist.\n\n${summaryText}\n`
		)}`
	);

	async function handleSubmit(e: Event) {
		e.preventDefault();
		errorMsg = null;

		if (gotcha.trim().length > 0) return;

		const cleanEmail = email.trim();
		if (!cleanEmail || !cleanEmail.includes('@')) {
			errorMsg = 'Enter a valid work email.';
			return;
		}

		if (!WAITLIST_ENDPOINT) {
			submitted = 'mailto';
			return;
		}

		busy = true;
		try {
			const res = await fetch(WAITLIST_ENDPOINT, {
				method: 'POST',
				headers: {
					Accept: 'application/json',
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					_subject: 'Deskix Cloud Waitlist',
					email: cleanEmail,
					node_count: nodeCount,
					fleet_type: selectedKinds.join(', '),
					source: 'deskix.dev'
				})
			});
			if (!res.ok) {
				let message = 'Could not submit request. Please try again or email hello@deskix.dev.';
				try {
					const payload = (await res.json()) as { errors?: Array<{ message?: string }> };
					const detail = payload.errors
						?.map((item) => item.message)
						.filter(Boolean)
						.join(', ');
					if (detail) message = detail;
				} catch {
					// keep default error message
				}
				throw new Error(message);
			}
			submitted = 'api';
		} catch (err) {
			errorMsg =
				err instanceof Error ? err.message : 'Could not submit request. Email hello@deskix.dev.';
		} finally {
			busy = false;
		}
	}

	async function copySummary() {
		try {
			await navigator.clipboard.writeText(summaryText);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			// clipboard unavailable
		}
	}

	function resetForm() {
		submitted = null;
		errorMsg = null;
	}
</script>

{#if submitted === 'api'}
	<div class="space-y-3 rounded-[3px] border border-[#1f4b37] bg-[#0c1f17] p-4">
		<div class="flex items-center gap-2 text-xs font-semibold text-[#38b27a]">
			<CheckIcon size={14} />
			<span>On the waitlist</span>
		</div>
		<p class="text-xs leading-relaxed text-[#c2cedb]">
			Recorded for <span class="font-mono text-[#eaf0f6]">{email.trim()}</span> ({nodeCount} nodes, {selectedKinds.join(', ')}). We will follow up when early access opens.
		</p>
	</div>
{:else if submitted === 'mailto'}
	<div class="space-y-3 rounded-[3px] border border-[#2a4a73] bg-[#132338] p-4">
		<div class="text-xs font-semibold text-[#7ebae4]">One quick click to send</div>
		<p class="text-xs leading-relaxed text-[#c2cedb]">
			Direct form submission is being wired up. Send your details via email or copy the summary below to <span class="font-mono text-[#eaf0f6]">{CONTACT_EMAIL}</span>.
		</p>
		<pre class="overflow-x-auto rounded-[3px] border border-[#202938] bg-[#080a0e] p-2.5 font-mono text-[11px] text-[#c2cedb]">{summaryText}</pre>
		<div class="flex flex-wrap items-center gap-2">
			<a
				href={mailtoHref}
				class="inline-flex h-8 items-center justify-center rounded-[3px] bg-[#5277c3] px-3.5 text-xs font-medium text-[#f5f9fd] hover:bg-[#5f86d4]"
			>
				Open email draft
			</a>
			<button
				type="button"
				onclick={copySummary}
				class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#2c394d] bg-[#0f131a] px-3 text-xs text-[#eaf0f6] hover:bg-[#1a212e]"
			>
				{#if copied}
					<CheckIcon size={12} class="text-[#38b27a]" />
					<span>Copied</span>
				{:else}
					<CopyIcon size={12} />
					<span>Copy</span>
				{/if}
			</button>
			<button
				type="button"
				onclick={resetForm}
				class="inline-flex h-8 cursor-pointer items-center px-2 text-xs text-[#8392a5] hover:text-[#eaf0f6]"
			>
				Edit
			</button>
		</div>
	</div>
{:else}
	<form
		action={WAITLIST_ENDPOINT || undefined}
		method="POST"
		class="space-y-4"
		onsubmit={handleSubmit}
	>
		<input type="hidden" name="_subject" value="Deskix Cloud Waitlist" />
		<input type="hidden" name="node_count" value={nodeCount} />
		<input type="hidden" name="fleet_type" value={selectedKinds.join(', ')} />
		<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" bind:value={gotcha} class="hidden" aria-hidden="true" />

		{#if errorMsg}
			<div class="rounded-[3px] border border-[#59262c] bg-[#221114] px-3 py-2 text-xs text-[#df5a5a]">
				{errorMsg}
			</div>
		{/if}

		<label class="block space-y-1.5">
			<span class="block text-xs font-medium text-[#c2cedb]">Work email</span>
			<input
				type="email"
				name="email"
				required
				autocomplete="email"
				placeholder="you@company.com"
				bind:value={email}
				class="h-9 w-full rounded-[3px] border border-[#2c394d] bg-[#080a0e] px-3 font-mono text-xs text-[#eaf0f6] outline-none placeholder:font-sans placeholder:text-[#556477] focus:border-[#7ebae4]"
			/>
		</label>

		<div class="space-y-1.5">
			<span class="block text-xs font-medium text-[#c2cedb]">How many nodes?</span>
			<div class="grid grid-cols-4 gap-1.5">
				{#each nodeCounts as count (count)}
					<button
						type="button"
						onclick={() => (nodeCount = count)}
						class="h-8 cursor-pointer rounded-[3px] border font-mono text-xs {nodeCount === count
							? 'border-[#2a4a73] bg-[#132338] text-[#7ebae4]'
							: 'border-[#202938] bg-[#080a0e] text-[#8392a5] hover:border-[#2c394d] hover:text-[#eaf0f6]'}"
					>
						{count}
					</button>
				{/each}
			</div>
		</div>

		<div class="space-y-1.5">
			<span class="block text-xs font-medium text-[#c2cedb]">What are they?</span>
			<div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
				{#each fleetKinds as kind (kind)}
					<button
						type="button"
						onclick={() => toggleKind(kind)}
						class="h-8 cursor-pointer rounded-[3px] border text-xs font-medium {selectedKinds.includes(kind)
							? 'border-[#2a4a73] bg-[#132338] text-[#7ebae4]'
							: 'border-[#202938] bg-[#080a0e] text-[#8392a5] hover:border-[#2c394d] hover:text-[#eaf0f6]'}"
					>
						{kind}
					</button>
				{/each}
			</div>
		</div>

		<button
			type="submit"
			disabled={busy}
			class="h-9 w-full cursor-pointer rounded-[3px] bg-[#5277c3] px-4 text-xs font-medium text-[#f5f9fd] hover:bg-[#5f86d4] disabled:cursor-not-allowed disabled:opacity-60"
		>
			{busy ? 'Joining...' : 'Join Waitlist'}
		</button>
	</form>
{/if}
