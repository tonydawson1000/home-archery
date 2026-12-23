<script lang="ts">
	import type { Ring } from '#lib/scoring/face.ts';
	import { scoringSystems, type ScoringId } from '#lib/scoring/systems.ts';

	/** One arrow's score in the colour it landed in, or an empty slot when there is no ring yet. */
	let { ring, scoring }: { ring?: Ring; scoring: ScoringId } = $props();

	const colour = $derived.by(() => {
		if (!ring) return 'empty';
		return { 9: 'gold', 7: 'red', 5: 'blue', 3: 'black', 1: 'white', 0: 'miss' }[
			scoringSystems['five-zone'].points(ring)
		];
	});
</script>

<span class="chip {colour}">{ring ? scoringSystems[scoring].label(ring) : ''}</span>

<style>
	.chip {
		display: grid;
		place-items: center;
		flex: 1;
		height: 2.5rem;
		border: 1.5px solid var(--ink);
		border-radius: 0.4rem;
		font-size: 1.25rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.empty {
		border: 1.5px dashed var(--line);
	}
	.gold {
		background: var(--face-gold);
	}
	.red {
		background: var(--face-red);
	}
	.blue {
		background: var(--face-blue);
	}
	.black {
		background: var(--face-black);
		color: #fff;
	}
	.white {
		background: var(--face-white);
	}
	.miss {
		background: transparent;
	}
</style>
