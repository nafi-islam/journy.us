<script lang="ts">
	// daily challenge stats: today's result, all-time stats, guess distribution, share
	import IconChartBar from '@tabler/icons-svelte-runes/icons/chart-bar';
	import Modal from './Modal.svelte';
	import ShareButton from './ShareButton.svelte';
	import StatsOverview from './StatsOverview.svelte';
	import { game } from '#lib/game.svelte.ts';
	import { getChallengeNumber } from '#lib/engine/dates.ts';
	import { getTodayKey } from '#lib/engine/daily.ts';
	import { loadStats } from '#lib/engine/storage.ts';

	// challenge #1 was 2025-04-07 (see engine/dates.ts)
	const today = $derived(game.daily?.dateKey ?? getTodayKey());
	const challengeNumber = $derived(getChallengeNumber(today));

	// re-read localStorage whenever the dialog opens or a result is saved
	const history = $derived.by(() => {
		void game.dialog;
		void game.resultsVersion;
		return loadStats();
	});
	const statsForToday = $derived(history[today] ?? null);

	// Function to leave the stats and start practicing
	function enterPracticeMode() {
		game.dialog = null;
		game.setPracticeMode();
	}
</script>

<Modal name="stats" title="Challenge #{challengeNumber}">
	{#snippet icon()}
		<IconChartBar class="size-6 text-primary-500" />
	{/snippet}

	{#if statsForToday}
		<div class="space-y-2 text-center">
			<h3 class="h4">
				{#if statsForToday.won}
					🎉 Congratulations!
				{:else}
					❌ Better luck next time!
				{/if}
			</h3>

			<!-- Win Message -->
			{#if statsForToday.won}
				<p>
					Success! You got from <strong>{game.daily?.start}</strong> to
					<strong>{game.daily?.target}</strong>
					in <strong>{statsForToday.guessCount}</strong> guesses.<br />
					The shortest solution was <strong>{statsForToday.shortestPathLength}</strong> guesses.
				</p>
			{:else if game.daily}
				<!-- Lose Message -->
				<p>
					The shortest solution was <strong>{statsForToday.shortestPathLength}</strong> guesses.
					<br />
					{game.daily.shortestPath.join(' ➡️ ')}
				</p>
			{/if}
		</div>
	{/if}

	<StatsOverview {history} {today} />

	<!-- Practice CTA -->
	<p class="text-center">
		Want to practice more?
		<button type="button" class="anchor underline" onclick={enterPracticeMode}>Click here!</button>
	</p>

	<!-- Share Button -->
	{#if statsForToday && (statsForToday.won || statsForToday.guessCount > 0)}
		<div class="flex flex-wrap justify-center gap-3">
			<ShareButton {today} result={statsForToday} />
			<button type="button" class="btn preset-tonal" onclick={() => (game.dialog = 'postcard')}>
				Postcard
			</button>
		</div>
	{/if}
</Modal>
