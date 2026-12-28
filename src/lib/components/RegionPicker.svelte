<script lang="ts">
	// practice only: play on the whole map or in one region, picked right above the map.
	// picking one starts a new puzzle
	import ChoiceRow from './ChoiceRow.svelte';
	import { game } from '#lib/game.svelte.ts';
	import { readRegion, regionNames } from '#lib/engine/regions.ts';

	const choices = ['all', ...regionNames].map((region) => ({ value: region, text: region }));
</script>

{#if !game.isLoading && game.mode === 'practice'}
	<ChoiceRow
		label="practice region"
		testid="region-picker"
		value={game.practiceRegion}
		{choices}
		onpick={(region) => game.setPracticeRegion(readRegion(region))}
	/>
{/if}
