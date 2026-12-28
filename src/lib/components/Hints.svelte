<script lang="ts">
	// the 💡 button under the guess input: two shapes appear on the map, and it's greyed out.
	// the daily has one hint, practice has as many as you like (one at a time)
	import { game } from '#lib/game.svelte.ts';

	const playing = $derived(!game.isLoading && game.status.status === 'playing');
	const shapes = $derived(game.hintStates.length);
</script>

{#if playing}
	<!-- aria-disabled (not disabled) keeps the keyboard focus here after using it -->
	<button
		type="button"
		class="-mt-3 btn preset-tonal font-note text-lg btn-sm aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
		aria-disabled={!game.canUseHint}
		onclick={() => game.useHint()}
	>
		<span aria-hidden="true">💡</span> hint
	</button>
{/if}
<span class="sr-only" role="status" data-testid="hint-status">
	{#if playing && shapes > 0}
		{shapes === 1 ? '1 shape is' : `${shapes} shapes are`} sketched on the map
	{/if}
</span>
