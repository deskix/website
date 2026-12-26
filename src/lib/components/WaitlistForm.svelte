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
	<div class="space-y-2.5 rounded-[2px] border border-[#1c4532] bg-[#0c1c15] p-4">
		<div class="flex items-center gap-2 text-xs font-semibold text-[#34b87a]">
			<CheckIcon size={14} />
			<span>On the waitlist</span>
		</div>
		<p class="text-xs leading-relaxed text-[#bcc4ce]">
			Recorded for <span class="font-mono text-[#edf1f5]">{email.trim()}</span> ({nodeCount} nodes, {selectedKinds.join(', ')}). We will follow up when early access opens.
		</p>
	</div>
{:else if submitted === 'mailto'}
	<div class="space-y-3 rounded-[2px] border border-[#26466d] bg-[#101b29] p-4">
		<div class="text-xs font-semibold text-[#7ebae4]">One quick click to send</div>
		<p class="text-xs leading-relaxed text-[#bcc4ce]">
			Direct form submission is being wired up. Send your details via email or copy the summary below to <span class="font-mono text-[#edf1f5]">{CONTACT_EMAIL}</span>.
		</p>
		<pre class="overflow-x-auto rounded-[2px] border border-[#22262d] bg-[#060708] p-2.5 font-mono text-[11px] text-[#bcc4ce]">{summaryText}</pre>
		<div class="flex flex-wrap items-center gap-2">
			<a
				href={mailtoHref}
				class="inline-flex h-8 items-center justify-center rounded-[2px] bg-[#e8eef5] px-3.5 text-xs font-medium text-[#090a0c] hover:bg-[#ffffff]"
			>
				Open email draft
			</a>
			<button
				type="button"
				onclick={copySummary}
				class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#323944] bg-[#15181c] px-3 text-xs text-[#edf1f5] hover:bg-[#1b1f25]"
			>
				{#if copied}
					<CheckIcon size={12} class="text-[#34b87a]" />
					<span>Copied</span>
				{:else}
					<CopyIcon size={12} />
					<span>Copy</span>
				{/if}
			</button>
			<button
				type="button"
				onclick={resetForm}
				class="inline-flex h-8 cursor-pointer items-center px-2 text-xs text-[#7d8794] hover:text-[#edf1f5]"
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
			<div class="rounded-[2px] border border-[#522328] bg-[#1f1012] px-3 py-2 text-xs text-[#e05858]">
				{errorMsg}
			</div>
		{/if}

		<label class="block space-y-1.5">
			<span class="block text-xs font-medium text-[#bcc4ce]">Work email</span>
			<input
				type="email"
				name="email"
				required
				autocomplete="email"
				placeholder="you@company.com"
				bind:value={email}
				class="h-9 w-full rounded-[2px] border border-[#323944] bg-[#060708] px-3 font-mono text-xs text-[#edf1f5] outline-none placeholder:font-sans placeholder:text-[#515a66] focus:border-[#7ebae4]"
			/>
		</label>

		<div class="space-y-1.5">
			<span class="block text-xs font-medium text-[#bcc4ce]">How many nodes?</span>
			<div class="grid grid-cols-4 gap-1.5">
				{#each nodeCounts as count (count)}
					<button
						type="button"
						onclick={() => (nodeCount = count)}
						class="h-8 cursor-pointer rounded-[2px] border font-mono text-xs {nodeCount === count
							? 'border-[#26466d] bg-[#101b29] text-[#7ebae4]'
							: 'border-[#22262d] bg-[#060708] text-[#7d8794] hover:border-[#323944] hover:text-[#edf1f5]'}"
					>
						{count}
					</button>
				{/each}
			</div>
		</div>

		<div class="space-y-1.5">
			<span class="block text-xs font-medium text-[#bcc4ce]">What are they?</span>
			<div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
				{#each fleetKinds as kind (kind)}
					<button
						type="button"
						onclick={() => toggleKind(kind)}
						class="h-8 cursor-pointer rounded-[2px] border text-xs font-medium {selectedKinds.includes(kind)
							? 'border-[#26466d] bg-[#101b29] text-[#7ebae4]'
							: 'border-[#22262d] bg-[#060708] text-[#7d8794] hover:border-[#323944] hover:text-[#edf1f5]'}"
					>
						{kind}
					</button>
				{/each}
			</div>
		</div>

		<button
			type="submit"
			disabled={busy}
			class="h-9 w-full cursor-pointer rounded-[2px] bg-[#e8eef5] px-4 text-xs font-medium text-[#090a0c] hover:bg-[#ffffff] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#7ebae4] disabled:cursor-not-allowed disabled:opacity-50"
		>
			{busy ? 'Joining...' : 'Join Waitlist'}
		</button>
	</form>
{/if}
