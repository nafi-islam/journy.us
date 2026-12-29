<script lang="ts">
	// the daily result. it's read from the saved game, so it also works while practice is on screen
	import IconMailbox from '@tabler/icons-svelte-runes/icons/mailbox';
	import Modal from './Modal.svelte';
	import Postcard from './Postcard.svelte';
	import ShareButton from './ShareButton.svelte';
	import { game } from '#lib/game.svelte.ts';
	import { findGuessedRoute } from '#lib/engine/search.ts';
	import { loadDailyProgress, loadStats } from '#lib/engine/storage.ts';
	import { pickDailyFact } from '#lib/facts/pickFact.ts';

	const daily = $derived(game.daily);
	const result = $derived.by(() => {
		void game.resultsVersion; // read it again when a result is saved
		return daily ? (loadStats()[daily.dateKey] ?? null) : null;
	});
	const guessed = $derived.by(() => {
		void game.resultsVersion;
		return daily ? (loadDailyProgress(daily.dateKey)?.guessedStates ?? []) : [];
	});

	// Function to go on to today's twist
	function openTwist() {
		game.closeDialog();
		game.setMode('twist');
	}
</script>

<Modal name="postcard" title="Challenge #{daily?.challengeNumber ?? ''}">
	{#snippet icon()}
		<IconMailbox class="size-6 text-primary-500" />
	{/snippet}

	{#if daily && result}
		<Postcard
			won={result.won}
			start={daily.start}
			target={daily.target}
			guessCount={result.guessCount}
			yourRoute={result.won ? findGuessedRoute(daily.start, daily.target, guessed) : null}
			bestRoute={daily.shortestPath}
			stamp="#{daily.challengeNumber}"
			factPick={pickDailyFact(daily.dateKey)}
		/>

		<div class="flex flex-wrap items-center justify-center gap-3">
			<ShareButton today={daily.dateKey} {result} />
			<button type="button" class="btn preset-tonal" onclick={openTwist}> Today's twist </button>
			<button type="button" class="btn preset-tonal" onclick={() => (game.dialog = 'stats')}>
				My stats
			</button>
		</div>
	{/if}
</Modal>
