<script lang="ts">
	import '../app.css';
	import { log } from '#lib/log.ts';
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		// Ask the browser not to clear saved sessions when the phone runs low on space.
		void navigator.storage?.persist?.();
	});
</script>

<!-- Another tab saved something: pick it up, so neither tab overwrites the other's arrows. -->
<svelte:window onstorage={() => log.reload()} />

{#if log.saveFailed}
	<p class="warning" role="alert">
		That didn't save. The phone may be out of space, so note your score before closing the app.
	</p>
{/if}

{@render children()}

<style>
	.warning {
		padding: 0.75rem 1rem;
		color: #fff;
		background: #a3201d;
		font-weight: 600;
	}
</style>
