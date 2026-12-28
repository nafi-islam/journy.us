<script lang="ts">
	// practice only: play on the whole map or in one region. picking one starts a new puzzle
	import { game } from '#lib/game.svelte.ts';
	import { readRegion, regionNames } from '#lib/engine/regions.ts';
</script>

{#if !game.isLoading && game.practiceMode}
	<select
		class="select w-auto px-3 font-note text-lg"
		aria-label="practice region"
		data-testid="region-picker"
		value={game.practiceRegion}
		onchange={(event) => game.setPracticeRegion(readRegion(event.currentTarget.value))}
	>
		<option value="all">all states</option>
		{#each regionNames as region (region)}
			<option value={region}>{region}</option>
		{/each}
	</select>
{/if}
