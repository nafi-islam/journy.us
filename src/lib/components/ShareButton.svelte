<script lang="ts">
	// copies today's result as text (v1 format)
	import IconCopy from '@tabler/icons-svelte-runes/icons/copy';
	import { game } from '#lib/game.svelte.ts';
	import { toaster } from '#lib/toaster.ts';
	import { findAllShortestPaths } from '#lib/engine/search.ts';
	import { getGuessScore } from '#lib/engine/rules.ts';
	import { getChallengeNumber } from '#lib/engine/dates.ts';
	import type { DailyResult } from '#lib/engine/stats.ts';
	import { loadDailyProgress } from '#lib/engine/storage.ts';

	let { today, result }: { today: string; result: DailyResult } = $props();

	let copied = $state(false);

	// Function to copy the share message (v1 format) with the saved daily guesses
	async function copyShareMessage() {
		if (copied) return;

		const guessesUsed = result.guessCount;
		const totalGuesses = result.shortestPathLength + 3;

		// share the saved daily guesses, not the board on screen (v1 bug 10)
		const guessesToShare = loadDailyProgress(today)?.guessedStates ?? [];
		const start = game.daily?.start ?? '';
		const target = game.daily?.target ?? '';
		const allPaths = findAllShortestPaths(start, target);

		const icons = guessesToShare
			.map((guess) => {
				const score = getGuessScore(guess, allPaths);
				if (score === 'green') return '🟩';
				if (score === 'orange') return '🟧';
				return '🟥';
			})
			.join('');

		const message = `journy #${getChallengeNumber(today)} ${guessesUsed}/${totalGuesses}\n${icons}\nhttps://www.journy.us/`;

		// the browser can refuse to copy, so only say "copied" once it really is
		try {
			await navigator.clipboard.writeText(message);
		} catch (err) {
			console.error('Failed to copy the result:', err);
			toaster.error({ title: "🚨 couldn't copy your result", duration: 3000 });
			return;
		}

		copied = true;
		setTimeout(() => (copied = false), 2000); // wait 2s before re-enabling
	}
</script>

<button
	type="button"
	class="btn preset-filled-primary-500 shadow-md"
	onclick={copyShareMessage}
	disabled={copied}
>
	<IconCopy class="size-4" />
	<span>{copied ? 'Copied!' : 'Share'}</span>
</button>
