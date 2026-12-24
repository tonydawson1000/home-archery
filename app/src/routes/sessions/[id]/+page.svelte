<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import ScoreChip from '#lib/components/ScoreChip.svelte';
	import { formatDate } from '#lib/format.ts';
	import { scoringSystems } from '#lib/scoring/systems.ts';
	import { log } from '#lib/log.ts';
	import { formatDistance } from '#lib/ranges/distance.ts';
	import { settingNames } from '#lib/ranges/range.ts';
	import { endTally, sessionTally } from '#lib/sessions/session.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const session = $derived(log.find(params.id));
	const summary = $derived(session && sessionTally(session));

	async function remove(id: string) {
		await goto(resolve('/'), { replace: true });
		log.remove(id);
	}
</script>

<svelte:head><title>Scorecard | Home Archery</title></svelte:head>

<main>
	<a href={resolve('/')}>Home</a>

	{#if session && summary}
		<h1>{log.archer?.name}, {formatDate(session.startedAt)}</h1>
		{#if session.setup}
			<p>
				{session.setup.range.name} ({settingNames[session.setup.range.setting].toLowerCase()}),
				{formatDistance(session.setup.distance)}
			</p>
		{/if}
		<p class="total" data-testid="total">{summary.total}</p>
		<p>
			Arrows {summary.arrows}, hits {summary.hits}, golds {summary.golds}.
			{scoringSystems[session.scoring].name} scoring.
		</p>

		<ol>
			{#each session.ends as end, i (i)}
				<li>
					<span class="number">{i + 1}</span>
					{#each end as arrow (arrow.id)}
						<ScoreChip ring={arrow.ring} scoring={session.scoring} />
					{/each}
					<strong>{endTally(end, session.scoring).total}</strong>
				</li>
			{/each}
		</ol>

		<ConfirmButton
			label="Delete session"
			question="Delete this session?"
			detail="Your {summary.total} from {summary.arrows} arrows will be gone for good."
			confirm="Delete"
			onconfirm={() => remove(session.id)}
		/>
	{:else}
		<h1>Session not found</h1>
		<p>You have no session like this on this phone.</p>
	{/if}
</main>

<style>
	h1 {
		margin-top: 1rem;
		font-size: 1.25rem;
	}
	.total {
		font-size: 4rem;
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
	}
	ol {
		display: grid;
		gap: 0.5rem;
		margin-block: 1.5rem;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: 1.5rem repeat(6, 1fr) 2.5rem;
		align-items: center;
		gap: 0.3rem;
	}
	.number {
		color: var(--muted);
	}
	li strong {
		grid-column: -2;
		font-size: 1.25rem;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}
</style>
