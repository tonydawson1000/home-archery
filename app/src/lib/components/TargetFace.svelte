<script lang="ts">
	import { ringAt, type Point } from '#lib/scoring/face.ts';
	import { scoringSystems, type ScoringId } from '#lib/scoring/systems.ts';
	import type { Arrow } from '#lib/sessions/session.ts';
	import FaceRings from './FaceRings.svelte';

	interface Props {
		arrows: readonly Arrow[];
		scoring: ScoringId;
		locked: boolean;
		onshoot: (position: Point) => void;
	}

	let { arrows, scoring, locked, onshoot }: Props = $props();

	/** Half the width of the drawing: a little more than the face, so a near miss can be marked. */
	const EDGE = 1.06;
	/** Half the width of the area shown in the magnifier. */
	const ZOOM = 0.22;

	let aim = $state<Point | null>(null);
	let pointer: number | null = null;

	const label = $derived(aim ? scoringSystems[scoring].label(ringAt(aim)) : '');

	function toFace(event: PointerEvent & { currentTarget: SVGSVGElement }): Point {
		const box = event.currentTarget.getBoundingClientRect();
		return {
			x: (((event.clientX - box.left) / box.width) * 2 - 1) * EDGE,
			y: (((event.clientY - box.top) / box.height) * 2 - 1) * EDGE
		};
	}

	function press(event: PointerEvent & { currentTarget: SVGSVGElement }) {
		if (locked || pointer !== null || event.button !== 0) return;
		pointer = event.pointerId;
		event.currentTarget.setPointerCapture(pointer);
		aim = toFace(event);
	}

	function move(event: PointerEvent & { currentTarget: SVGSVGElement }) {
		if (event.pointerId === pointer) aim = toFace(event);
	}

	function release(event: PointerEvent & { currentTarget: SVGSVGElement }) {
		if (event.pointerId !== pointer) return;
		onshoot(toFace(event));
		cancel();
	}

	function cancel() {
		pointer = null;
		aim = null;
	}
</script>

<div class={['target', { locked }]}>
	<svg
		viewBox="{-EDGE} {-EDGE} {EDGE * 2} {EDGE * 2}"
		role="img"
		aria-label="Target face. Tap where the arrow landed."
		data-testid="target"
		onpointerdown={press}
		onpointermove={move}
		onpointerup={release}
		onpointercancel={cancel}
	>
		<FaceRings {arrows} />
	</svg>

	{#if aim}
		<!-- A finger hides the spot it is touching, so show it magnified in the opposite corner. -->
		<div class={['magnifier', { right: aim.x < 0 }]} aria-hidden="true">
			<svg viewBox="{aim.x - ZOOM} {aim.y - ZOOM} {ZOOM * 2} {ZOOM * 2}">
				<FaceRings {arrows} />
				<circle cx={aim.x} cy={aim.y} r="0.028" class="aim outline" />
				<circle cx={aim.x} cy={aim.y} r="0.028" class="aim" />
			</svg>
			<strong>{label}</strong>
		</div>
	{/if}
</div>

<style>
	.target {
		position: relative;
		/* Shrinks on short screens so the buttons below stay in view. */
		width: min(100%, 52dvh);
		margin-inline: auto;
	}
	.target > svg {
		display: block;
		width: 100%;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
	}
	.locked > svg {
		opacity: 0.55;
	}
	.magnifier {
		position: absolute;
		top: 0;
		left: 0;
		width: 7.5rem;
		border: 3px solid var(--ink);
		border-radius: 0.75rem;
		overflow: hidden;
		background: var(--ground);
		pointer-events: none;
	}
	.magnifier.right {
		left: auto;
		right: 0;
	}
	.magnifier svg {
		display: block;
	}
	.magnifier strong {
		display: block;
		padding-block: 0.1rem;
		background: var(--ink);
		color: #fff;
		font-size: 2rem;
		line-height: 1.2;
		text-align: center;
	}
	.aim {
		fill: none;
		stroke: var(--ink);
		stroke-width: 0.01;
	}
	.aim.outline {
		stroke: #fff;
		stroke-width: 0.024;
	}
</style>
