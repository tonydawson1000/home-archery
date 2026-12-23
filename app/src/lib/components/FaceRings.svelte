<script lang="ts">
	import { X_RADIUS } from '#lib/scoring/face.ts';
	import type { Arrow } from '#lib/sessions/session.ts';

	let { arrows }: { arrows: readonly Arrow[] } = $props();

	const colours = ['white', 'black', 'blue', 'red', 'gold'];
	const rings = Array.from({ length: 10 }, (_, i) => ({
		radius: 1 - i / 10,
		colour: colours[Math.floor(i / 2)]
	}));
</script>

{#each rings as { radius, colour } (radius)}
	<circle r={radius} class="ring {colour}" />
{/each}
<circle r={X_RADIUS} class="ring gold" />

{#each arrows as { id, position } (id)}
	{#if position}
		<circle cx={position.x} cy={position.y} r="0.028" class="arrow" />
	{/if}
{/each}

<style>
	.ring {
		stroke: var(--ink);
		stroke-width: 0.005;
	}
	.white {
		fill: var(--face-white);
	}
	.black {
		fill: var(--face-black);
		stroke: var(--face-white);
	}
	.blue {
		fill: var(--face-blue);
	}
	.red {
		fill: var(--face-red);
	}
	.gold {
		fill: var(--face-gold);
	}
	.arrow {
		fill: var(--ink);
		stroke: #fff;
		stroke-width: 0.014;
	}
</style>
