<script lang="ts">
	import {
		isSameRange,
		settingNames,
		settings,
		type Range,
		type Setting
	} from '#lib/ranges/range.ts';
	import ConfirmButton from './ConfirmButton.svelte';

	interface Props {
		ranges: readonly Range[];
		selected: Range;
		/** Ranges that came with the app can't be removed. */
		removable: boolean;
		onselect: (range: Range) => void;
		onadd: (name: string, setting: Setting) => void;
		onremove: (range: Range) => void;
	}

	let { ranges, selected, removable, onselect, onadd, onremove }: Props = $props();

	let adding = $state(false);
	let name = $state('');
	let setting = $state<Setting>('outdoor');

	/** The form opens on a tap, so typing comes next. */
	const focus = (input: HTMLInputElement) => input.focus();

	function add(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim()) return;
		onadd(name, setting);
		adding = false;
		name = '';
		setting = 'outdoor';
	}
</script>

<fieldset>
	<legend>Range</legend>
	<div class="ranges">
		{#each ranges as range (range.id)}
			<label class="choice">
				<input
					type="radio"
					name="range"
					checked={isSameRange(range, selected)}
					onchange={() => onselect(range)}
				/>
				<span class="name">{range.name}</span>
				<span>{settingNames[range.setting]}</span>
			</label>
		{/each}
	</div>
</fieldset>

{#if adding}
	<form onsubmit={add}>
		<label for="range-name">Name of the range</label>
		<input
			id="range-name"
			bind:value={name}
			maxlength="40"
			autocomplete="off"
			required
			{@attach focus}
		/>
		<div class="settings" role="radiogroup" aria-label="Outdoor or indoor">
			{#each settings as option (option)}
				<label class="choice">
					<input type="radio" name="setting" value={option} bind:group={setting} />
					{settingNames[option]}
				</label>
			{/each}
		</div>
		<div class="actions">
			<button type="button" onclick={() => (adding = false)}>Cancel</button>
			<button class="primary">Save range</button>
		</div>
	</form>
{:else}
	<div class="actions">
		<button onclick={() => (adding = true)}>Add a range</button>
		{#if removable}
			<ConfirmButton
				label="Remove range"
				question="Remove {selected.name}?"
				detail="It goes from this list. Sessions you shot there keep their scores and its name."
				confirm="Remove"
				onconfirm={() => onremove(selected)}
			/>
		{/if}
	</div>
{/if}

<style>
	.ranges {
		display: grid;
		gap: 0.5rem;
	}
	.name {
		flex: 1;
		overflow-wrap: anywhere;
	}
	form {
		display: grid;
		gap: 0.5rem;
		padding: 0.75rem;
		border: 1px solid var(--line);
		border-radius: 0.6rem;
	}
	.settings,
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
	}
</style>
