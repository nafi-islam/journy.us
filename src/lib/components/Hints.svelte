<script lang="ts">
	// the 💡 button under the guess input. the daily describes the next hint and asks first;
	// practice has no confirm step, and no "lift the fog" because its map is already complete
	import { tick } from 'svelte';
	import { game } from '#lib/game.svelte.ts';
	import { MAX_HINTS } from '#lib/engine/hints.ts';

	let asking = $state(false);
	let message: HTMLElement | null = $state(null);

	const playing = $derived(!game.isLoading && game.status.status === 'playing');
	const canUseMore = $derived(game.practiceMode ? !game.showDistance : game.hintsUsed < MAX_HINTS);
	const needsGuess = $derived(game.guessedStates.length === 0);

	const nextHint = $derived(
		game.hintsUsed === 0
			? {
					name: 'how far?',
					text: `see how many borders each of your guesses is from ${game.target}.`
				}
			: {
					name: 'lift the fog:',
					text: `see the unnamed outlines around the closest you've got to ${game.target}.`
				}
	);

	// what the hints in use are showing (also after a reload)
	const inUse = $derived.by(() => {
		if (game.fogLiftedFrom) {
			const count = game.fogStates.length;
			if (count === 0) return `you've named every state that borders ${game.fogLiftedFrom}.`;
			return count === 1
				? `1 unnamed state borders ${game.fogLiftedFrom}. it's outlined on the map.`
				: `${count} unnamed states border ${game.fogLiftedFrom}. they're outlined on the map.`;
		}
		if (game.showDistance) {
			return `"1 away" means a guess is right next to ${game.target}.`;
		}
		return '';
	});

	// Function to use the next hint, then move focus to what it says (its button is gone by then)
	async function applyHint() {
		game.useHint();
		asking = false;
		await tick();
		message?.focus({ preventScroll: true });
	}

	// Function for the 💡 button: practice uses the hint right away, the daily asks first
	function onHintClick() {
		if (game.practiceMode) applyHint();
		else asking = !asking;
	}
</script>

{#if playing && (canUseMore || inUse)}
	<section
		data-testid="hints"
		aria-label="hints"
		class="-mt-3 flex w-full max-w-md flex-col items-center gap-2 font-note text-lg leading-snug"
	>
		{#if inUse && !asking}
			<p bind:this={message} tabindex="-1" class="outline-none">💡 {inUse}</p>
		{/if}

		{#if canUseMore}
			<button
				type="button"
				class="btn preset-tonal text-lg btn-sm"
				aria-expanded={game.practiceMode ? undefined : asking}
				onclick={onHintClick}
			>
				<span aria-hidden="true">💡</span> hint
			</button>
		{/if}

		{#if asking && canUseMore && !game.practiceMode}
			<!-- the confirm step -->
			<div class="w-full space-y-2 card border border-surface-200-800 bg-surface-100-900 p-3">
				{#if needsGuess}
					<p>make a guess first. hints work from the states you've named.</p>
				{:else}
					<p><strong>{nextHint.name}</strong> {nextHint.text}</p>
					<p class="text-base opacity-80">doesn't cost a guess. adds a 💡 to your share.</p>
					<div class="flex justify-center gap-2">
						<button type="button" class="btn preset-filled-primary-500" onclick={applyHint}>
							use hint
						</button>
						<button type="button" class="btn preset-tonal" onclick={() => (asking = false)}>
							not now
						</button>
					</div>
				{/if}
			</div>
		{/if}
	</section>
{/if}
