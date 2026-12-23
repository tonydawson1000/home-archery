<script lang="ts">
	import { resolve } from '$app/paths';
	import { archers } from '#lib/archers.ts';
	import { formatDate } from '#lib/format.ts';
	import { log } from '#lib/log.ts';
	import { formatSetup } from '#lib/ranges/setup.ts';
	import { sessionTally } from '#lib/sessions/session.ts';

	const current = $derived(log.current && sessionTally(log.current));
	const finished = $derived(
		log.finished.map((session) => ({ ...session, tally: sessionTally(session) }))
	);
</script>

<svelte:head><title>Home Archery</title></svelte:head>

<main>
	{#if log.archer}
		<header>
			<h1>{log.archer.name}</h1>
			<button onclick={() => log.signOut()}>Switch archer</button>
		</header>

		<a class="shoot" href={resolve(current ? '/score' : '/start')}>
			{#if current}
				<strong>Carry on shooting</strong>
				{current.total} from {current.arrows}
				{current.arrows === 1 ? 'arrow' : 'arrows'} so far
			{:else}
				<strong>Start a session</strong>
				Choose your range and distance, then score each arrow
			{/if}
		</a>

		<h2>Finished sessions</h2>
		<ul class="history">
			{#each finished as { id, startedAt, setup, tally } (id)}
				<li>
					<a href={resolve('/sessions/[id]', { id })}>
						<span>{formatDate(startedAt)}</span>
						<span class="arrows">
							{setup ? `${formatSetup(setup)}, ` : ''}{tally.arrows} arrows
						</span>
						<strong>{tally.total}</strong>
					</a>
				</li>
			{:else}
				<li class="none">Sessions you finish will be listed here.</li>
			{/each}
		</ul>
	{:else}
		<h1>Who's shooting?</h1>
		<ul class="archers">
			{#each archers as archer (archer.id)}
				<li><button onclick={() => log.signIn(archer)}>{archer.name}</button></li>
			{/each}
		</ul>
	{/if}
</main>

<style>
	h1 {
		margin-block: 1rem;
		font-size: 1.75rem;
	}
	h2 {
		margin-block: 2rem 0.5rem;
		font-size: 1.1rem;
	}
	.archers {
		display: grid;
		gap: 0.75rem;
	}
	.archers button,
	.shoot {
		display: block;
		width: 100%;
		padding: 1.25rem;
		border-radius: 0.75rem;
		color: #fff;
		background: var(--ink);
		text-align: left;
		text-decoration: none;
	}
	.archers button {
		font-size: 1.75rem;
	}
	.shoot strong {
		display: block;
		font-size: 1.75rem;
		line-height: 1.2;
	}
	.history li {
		border-top: 1px solid var(--line);
	}
	.history a {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		padding-block: 0.6rem;
		text-decoration: none;
	}
	.arrows {
		overflow-wrap: anywhere;
		color: var(--muted);
	}
	.history strong {
		grid-row: 1 / 3;
		padding-left: 0.75rem;
		grid-column: 2;
		font-size: 1.5rem;
		font-variant-numeric: tabular-nums;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.none {
		padding-block: 0.75rem;
		color: var(--muted);
	}
</style>
