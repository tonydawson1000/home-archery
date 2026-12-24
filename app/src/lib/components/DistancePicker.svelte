<script lang="ts">
	import {
		formatDistance,
		isDistance,
		isSameDistance,
		isStandard,
		standardDistances,
		units,
		type Distance,
		type Unit
	} from '#lib/ranges/distance.ts';
	import { settingNames, type Setting } from '#lib/ranges/range.ts';

	interface Props {
		setting: Setting;
		selected: Distance;
		onselect: (distance: Distance) => void;
	}

	let { setting, selected, onselect }: Props = $props();

	let adding = $state(false);
	let value = $state<number | null>(null);
	let unit = $state<Unit>('yards');

	/** The standard distances, plus the selected one when it isn't among them. */
	function options(of: Unit): Distance[] {
		const standard = standardDistances[setting][of];
		const extra = selected.unit === of && !isStandard(selected, setting) ? [selected.value] : [];
		return [...standard, ...extra].sort((a, b) => a - b).map((value) => ({ value, unit: of }));
	}

	/** The form opens on a tap, so typing comes next. */
	const focus = (input: HTMLInputElement) => input.focus();

	function add(event: SubmitEvent) {
		event.preventDefault();
		const distance = { value, unit };
		if (!isDistance(distance)) return;
		onselect(distance);
		adding = false;
		value = null;
	}
</script>

<fieldset>
	<legend>Distance</legend>
	{#each units as of (of)}
		<div class="unit">
			<span aria-hidden="true">{of === 'yards' ? 'Yards' : 'Metres'}</span>
			<div class="distances">
				{#each options(of) as distance (distance.value)}
					<label class="choice">
						<input
							type="radio"
							name="distance"
							aria-label={formatDistance(distance)}
							checked={isSameDistance(distance, selected)}
							onchange={() => onselect(distance)}
						/>
						{distance.value}
					</label>
				{/each}
			</div>
		</div>
	{/each}
	<p>Standard {settingNames[setting].toLowerCase()} distances for recurve.</p>
</fieldset>

{#if adding}
	<form onsubmit={add}>
		<label for="distance-value">Another distance</label>
		<div class="fields">
			<input
				id="distance-value"
				type="number"
				inputmode="numeric"
				min="1"
				max="200"
				step="1"
				bind:value
				required
				{@attach focus}
			/>
			<select aria-label="Unit" bind:value={unit}>
				{#each units as option (option)}
					<option>{option}</option>
				{/each}
			</select>
			<button type="button" onclick={() => (adding = false)}>Cancel</button>
			<button class="primary">Use</button>
		</div>
	</form>
{:else}
	<button onclick={() => (adding = true)}>Another distance</button>
{/if}

<style>
	.unit {
		display: grid;
		grid-template-columns: 4rem 1fr;
		align-items: start;
		margin-bottom: 0.75rem;
	}
	.unit > span {
		padding-top: 0.75rem;
		font-weight: 600;
	}
	.distances {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.4rem;
	}
	.distances .choice {
		justify-content: center;
		padding-inline: 0.25rem;
		font-variant-numeric: tabular-nums;
	}
	/* The whole box shows what is chosen, so the dot is only for screen readers and the keyboard. */
	.distances input {
		position: absolute;
		opacity: 0;
	}
	p {
		color: var(--muted);
		font-size: 0.875rem;
	}
	form {
		display: grid;
		gap: 0.5rem;
		padding: 0.75rem;
		border: 1px solid var(--line);
		border-radius: 0.6rem;
	}
	.fields {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
	}
</style>
