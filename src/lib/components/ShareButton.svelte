<script lang="ts">
	// copies today's result (daily or twist) as text (engine/share.ts)
	import IconCopy from '@tabler/icons-svelte-runes/icons/copy';
	import { game } from '#lib/game.svelte.ts';
	import { toaster } from '#lib/toaster.ts';
	import { findAllShortestPaths } from '#lib/engine/search.ts';
	import { EXTRA_GUESSES, getGuessScore } from '#lib/engine/rules.ts';
	import { buildShareText } from '#lib/engine/share.ts';
	import { getChallengeNumber } from '#lib/engine/dates.ts';
	import { findTwistPaths, getTwistGraph, type TwistPuzzle } from '#lib/engine/twist.ts';
	import type { DailyResult } from '#lib/engine/stats.ts';
	import { loadDailyProgress } from '#lib/engine/storage.ts';

	interface Props {
		today: string;
		result: DailyResult;
		twist?: TwistPuzzle; // share the twist instead of the daily
	}

	let { today, result, twist }: Props = $props();

	let copied = $state(false);

	// Function to copy the share message (v1 format) with the saved daily guesses
	async function copyShareMessage() {
		if (copied) return;

		// share the saved daily guesses, not the board on screen (v1 bug 10)
		const guessesToShare = loadDailyProgress(today, twist ? 'twist' : 'daily')?.guessedStates ?? [];
		const start = game.daily?.start ?? '';
		const target = game.daily?.target ?? '';
		const allPaths = twist ? findTwistPaths(twist) : findAllShortestPaths(start, target);
		const graph = twist && getTwistGraph(twist);

		const message = buildShareText({
			challengeNumber: twist?.number ?? getChallengeNumber(today),
			won: result.won,
			guessCount: result.guessCount,
			maxGuesses: result.shortestPathLength + EXTRA_GUESSES,
			scores: guessesToShare.map((guess) => getGuessScore(guess, allPaths, graph)),
			hintsUsed: result.hintsUsed,
			twist: twist?.type
		});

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
