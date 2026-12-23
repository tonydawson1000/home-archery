<script lang="ts">
	interface Props {
		label: string;
		question: string;
		detail: string;
		confirm: string;
		disabled?: boolean;
		onconfirm: () => void;
	}

	let { label, question, detail, confirm, disabled = false, onconfirm }: Props = $props();
	let dialog: HTMLDialogElement;

	function accept() {
		dialog.close();
		onconfirm();
	}
</script>

<button onclick={() => dialog.showModal()} {disabled}>{label}</button>

<dialog bind:this={dialog} aria-labelledby="question">
	<h2 id="question">{question}</h2>
	<p>{detail}</p>
	<div class="actions">
		<button onclick={() => dialog.close()}>Cancel</button>
		<button class="primary" onclick={accept}>{confirm}</button>
	</div>
</dialog>

<style>
	dialog {
		width: min(22rem, calc(100vw - 2rem));
		margin: auto;
		padding: 1.25rem;
		border: 2px solid var(--ink);
		border-radius: 0.75rem;
		color: inherit;
		background: var(--ground);
	}
	dialog::backdrop {
		background: rgb(16 28 24 / 0.55);
	}
	h2 {
		font-size: 1.25rem;
	}
	p {
		margin-block: 0.5rem 1.25rem;
	}
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
	}
</style>
