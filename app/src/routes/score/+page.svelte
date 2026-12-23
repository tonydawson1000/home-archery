<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import ScoreChip from '#lib/components/ScoreChip.svelte';
	import TargetFace from '#lib/components/TargetFace.svelte';
	import type { Point } from '#lib/scoring/face.ts';
	import { scoringIds, scoringSystems, type ScoringId } from '#lib/scoring/systems.ts';
	import { log } from '#lib/log.ts';
	import { formatDistance } from '#lib/ranges/distance.ts';
	import { ARROWS_PER_END, endTally, isEndFull, sessionTally } from '#lib/sessions/session.ts';

	const session = $derived(log.current);
	const ends = $derived(session?.ends ?? []);

	/**
	 * How many ends the archer has moved on from. A full end stays on screen until "Next end" is
	 * pressed, so a stray tap can't start a new one.
	 */
	let cleared = $state(0);

	const movedOn = $derived(isEndFull(ends.at(-1)) && cleared === ends.length);
	const end = $derived(movedOn ? [] : (ends.at(-1) ?? []));
	const endNumber = $derived(movedOn ? ends.length + 1 : Math.max(ends.length, 1));
	const full = $derived(isEndFull(end));
	const total = $derived(session ? sessionTally(session) : { total: 0, arrows: 0 });

	function shoot(position: Point | null) {
		if (!full) log.shoot(position);
	}

	function undo() {
		cleared = 0;
		log.undo();
	}

	async function finish() {
		const finished = log.finish();
		if (finished) await goto(resolve('/sessions/[id]', { id: finished.id }), { replace: true });
	}
</script>

<svelte:head><title>Scoring | Home Archery</title></svelte:head>

<main>
	<header>
		<a href={resolve('/')}>Home</a>
		<a class="setup" href={resolve('/start')} aria-label="Change range or distance">
			{#if log.setup}
				<span class="range">{log.setup.range.name}</span>
				<span>{formatDistance(log.setup.distance)}</span>
			{:else}
				<span>Add range and distance</span>
			{/if}
		</a>
		<strong>{log.archer?.name}</strong>
	</header>

	<div class="totals">
		<div>
			<h1>End {endNumber}</h1>
			<p data-testid="end-total">{endTally(end, log.scoring).total}</p>
		</div>
		<div>
			<h2>Session</h2>
			<p data-testid="session-total">{total.total}</p>
		</div>
	</div>

	<div class="arrows" data-testid="arrows">
		{#each Array.from({ length: ARROWS_PER_END }, (_, i) => i) as i (i)}
			<ScoreChip ring={end[i]?.ring} scoring={log.scoring} />
		{/each}
	</div>

	<TargetFace arrows={end} scoring={log.scoring} locked={full} onshoot={shoot} />

	<div class="actions">
		<button onclick={undo} disabled={!session}>Undo</button>
		{#if full}
			<button class="primary" onclick={() => (cleared = ends.length)}>Next end</button>
		{:else}
			<button onclick={() => shoot(null)}>Miss</button>
		{/if}
	</div>

	<footer>
		<label>
			Scoring
			<select
				value={log.scoring}
				disabled={!session}
				onchange={(event) => log.setScoring(event.currentTarget.value as ScoringId)}
			>
				{#each scoringIds as id (id)}
					<option value={id}>{scoringSystems[id].name} ({scoringSystems[id].scores})</option>
				{/each}
			</select>
		</label>
		<ConfirmButton
			label="Finish session"
			question="Finish this session?"
			detail="{total.total} from {total.arrows} arrows. You can't add more afterwards."
			confirm="Finish"
			disabled={!session}
			onconfirm={finish}
		/>
	</footer>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	header a {
		padding-block: 0.5rem;
	}
	.setup {
		display: flex;
		gap: 0.5rem;
		min-width: 0;
		white-space: nowrap;
	}
	.range {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.totals {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}
	.totals div {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
	}
	.totals div:last-child {
		justify-content: flex-end;
	}
	.totals h1,
	.totals h2 {
		color: var(--muted);
		font-size: 1rem;
		font-weight: 600;
	}
	.totals p {
		font-size: 2.5rem;
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}
	.arrows {
		display: flex;
		gap: 0.35rem;
	}
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	footer {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 0.6rem;
		margin-top: auto;
		padding-top: 0.6rem;
		border-top: 1px solid var(--line);
	}
	label {
		color: var(--muted);
		font-size: 0.875rem;
	}
	select {
		display: block;
		min-height: 2.75rem;
		border: 0;
		color: var(--ink);
		background: transparent;
		font: inherit;
		font-size: 1rem;
	}
</style>
