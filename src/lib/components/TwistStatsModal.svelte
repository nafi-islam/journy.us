<script lang="ts">
	// the twist's own records. they never mix with the daily's
	import IconChartBar from '@tabler/icons-svelte-runes/icons/chart-bar';
	import Modal from './Modal.svelte';
	import StatsOverview from './StatsOverview.svelte';
	import { game } from '#lib/game.svelte.ts';
	import { loadStats } from '#lib/engine/storage.ts';

	const history = $derived.by(() => {
		void game.dialog; // read it again when the dialog opens
		void game.resultsVersion;
		return loadStats('twist');
	});
</script>

<Modal name="twist-stats" title="Twist stats">
	{#snippet icon()}
		<IconChartBar class="size-6 text-primary-500" />
	{/snippet}

	{#if game.twist}
		<StatsOverview {history} today={game.twist.dateKey} />
		<p class="text-center text-sm opacity-70">
			The twist has its own streak. Your daily stats stay as they are.
		</p>
	{/if}
</Modal>
