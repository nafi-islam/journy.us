<script lang="ts">
	// practice result: the same postcard as the daily, with "play again" as the main button
	import IconMailbox from '@tabler/icons-svelte-runes/icons/mailbox';
	import Modal from './Modal.svelte';
	import Postcard from './Postcard.svelte';
	import { game } from '#lib/game.svelte.ts';
	import { pickPracticeFact } from '#lib/facts/pickFact.ts';

	// the dialog fades out after "play again", when the next puzzle has already started
	const finished = $derived(game.mode === 'practice' && game.status.shortestPath.length > 0);

	// Function to close the postcard and start the next puzzle
	function playAgain() {
		game.closeDialog();
		game.setPracticeMode();
	}
</script>

<Modal name="practice-result" title="Practice">
	{#snippet icon()}
		<IconMailbox class="size-6 text-primary-500" />
	{/snippet}

	{#if finished}
		<Postcard
			won={game.yourRoute !== null}
			start={game.start}
			target={game.target}
			guessCount={game.guessedStates.length}
			yourRoute={game.yourRoute}
			bestRoute={game.status.shortestPath}
			stamp="practice"
			factPick={pickPracticeFact(game.status.shortestPath, game.guessedStates)}
		/>

		<div class="flex justify-center">
			<button type="button" class="btn preset-filled-primary-500 shadow-md" onclick={playAgain}>
				Play Again
			</button>
		</div>
	{/if}
</Modal>
