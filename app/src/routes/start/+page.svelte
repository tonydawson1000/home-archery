<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import DistancePicker from '#lib/components/DistancePicker.svelte';
	import RangePicker from '#lib/components/RangePicker.svelte';
	import { log } from '#lib/log.ts';
	import type { Distance } from '#lib/ranges/distance.ts';
	import { homeRange, isSameRange, type Range, type Setting } from '#lib/ranges/range.ts';

	const shooting = log.current !== undefined;

	let range = $state.raw<Range>(log.setup?.range ?? homeRange);
	let distance = $state.raw<Distance>(log.setup?.distance ?? log.distanceAt(homeRange));

	const listed = $derived(log.ranges.some((other) => isSameRange(other, range)));
	const ranges = $derived(listed ? log.ranges : [...log.ranges, range]);

	function selectRange(next: Range) {
		range = next;
		distance = log.distanceAt(next, distance);
	}

	function selectDistance(next: Distance) {
		distance = next;
	}

	function addRange(name: string, setting: Setting) {
		const added = log.addRange(name, setting);
		if (added) selectRange(added);
	}

	function removeRange({ id }: Range) {
		log.removeRange(id);
		selectRange(homeRange);
	}

	async function start() {
		if (log.choose({ range, distance })) await goto(resolve('/score'), { replace: true });
	}
</script>

<svelte:head><title>Range and distance | Home Archery</title></svelte:head>

<main>
	<header>
		<a href={resolve(shooting ? '/score' : '/')}>{shooting ? 'Back' : 'Home'}</a>
		<strong>{log.archer?.name}</strong>
	</header>

	<h1>{shooting ? 'Change range or distance' : 'Where are you shooting?'}</h1>
	{#if shooting}
		<p>
			This changes the whole session. To move to another distance, finish this session and start a
			new one.
		</p>
	{/if}

	<RangePicker
		{ranges}
		selected={range}
		removable={listed && !isSameRange(range, homeRange)}
		onselect={selectRange}
		onadd={addRange}
		onremove={removeRange}
	/>

	<DistancePicker setting={range.setting} selected={distance} onselect={selectDistance} />

	<div class="start">
		<button class="primary" onclick={start}>{shooting ? 'Save' : 'Start shooting'}</button>
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	header a {
		padding-block: 0.5rem;
	}
	h1 {
		font-size: 1.75rem;
		line-height: 1.2;
	}
	/* Stays in reach of a thumb, however many ranges there are. */
	.start {
		position: sticky;
		bottom: 0;
		margin-top: auto;
		padding-block: 0.75rem max(0.75rem, env(safe-area-inset-bottom));
		background: var(--ground);
	}
	.start button {
		width: 100%;
		min-height: 3.75rem;
		font-size: 1.25rem;
	}
</style>
