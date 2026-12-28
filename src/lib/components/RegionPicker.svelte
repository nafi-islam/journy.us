<script lang="ts">
	// practice only: play on the whole map or in one region, picked right above the map.
	// picking one starts a new puzzle
	import { SegmentedControl } from '@skeletonlabs/skeleton-svelte';
	import { game } from '#lib/game.svelte.ts';
	import { readRegion, regionNames } from '#lib/engine/regions.ts';
</script>

{#if !game.isLoading && game.mode === 'practice'}
	<SegmentedControl
		class="w-full max-w-md"
		aria-label="practice region"
		data-testid="region-picker"
		value={game.practiceRegion}
		onValueChange={(details) => game.setPracticeRegion(readRegion(details.value))}
	>
		<SegmentedControl.Control class="border border-surface-200-800 p-1">
			<SegmentedControl.Indicator class="border border-primary-500 bg-primary-500/15" />
			<!-- relative puts the names above the highlight -->
			{#each ['all', ...regionNames] as region (region)}
				<SegmentedControl.Item
					value={region}
					class="relative flex-auto px-1.5 font-note text-base data-[state=checked]:filter-none sm:text-lg"
				>
					<SegmentedControl.ItemText class="data-[state=checked]:text-primary-700-300"
						>{region}</SegmentedControl.ItemText
					>
					<SegmentedControl.ItemHiddenInput />
				</SegmentedControl.Item>
			{/each}
		</SegmentedControl.Control>
	</SegmentedControl>
{/if}
