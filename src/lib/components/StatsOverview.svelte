<script lang="ts">
	// played, win rate, streaks and the guess distribution (the daily's or the twist's)
	import { computeStats, type StatsHistory } from '#lib/engine/stats.ts';

	let { history, today }: { history: StatsHistory; today: string } = $props();

	const statsForToday = $derived(history[today] ?? null);
	const aggregateStats = $derived(computeStats(history, today));
	const maxCount = $derived(Math.max(1, ...aggregateStats.guessDistribution));

	const statTiles = $derived([
		{ label: 'Played', value: `${aggregateStats.gamesPlayed}` },
		{ label: 'Win Rate', value: `${aggregateStats.winRate}%` },
		{ label: 'Current Streak', value: `${aggregateStats.currentStreak}` },
		{ label: 'Max Streak', value: `${aggregateStats.maxStreak}` }
	]);
</script>

<!-- Stats Overview -->
<!-- smaller numbers on narrow phones so "100%" fits its tile -->
<div class="grid grid-cols-4 gap-1.5 text-center sm:gap-2">
	{#each statTiles as tile (tile.label)}
		<div class="min-w-0 rounded-base bg-surface-100-900 px-1 py-3" data-testid="stat-{tile.label}">
			<p class="text-lg font-bold tabular-nums min-[360px]:text-xl sm:text-2xl">{tile.value}</p>
			<p class="text-xs leading-tight opacity-70">{tile.label}</p>
		</div>
	{/each}
</div>

<!-- Guess Distribution -->
<div class="space-y-1">
	<h4 class="text-center font-semibold">Guess Distribution</h4>
	{#each aggregateStats.guessDistribution as count, index (index)}
		{@const isToday = statsForToday?.won && statsForToday.guessCount === index + 1}
		<div class="flex items-center gap-2 text-sm">
			<span class="w-4 text-right opacity-70">{index + 1}</span>
			<div class="h-5 flex-1">
				<div
					class="flex h-full min-w-6 items-center justify-end rounded-base px-1.5 text-xs font-semibold transition-all {count ===
					0
						? 'bg-surface-200-800 opacity-60'
						: isToday
							? 'preset-filled-secondary-500'
							: 'preset-filled-primary-500'}"
					style="width: {(count / maxCount) * 100}%"
				>
					{count}
				</div>
			</div>
		</div>
	{/each}
</div>
