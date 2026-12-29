<script lang="ts">
	// the puzzle prompt ("your journy today is... to go from x to y")
	import { game } from '#lib/game.svelte.ts';

	// the twist's extra state: a stop or a closed one
	const twistState = $derived(game.stop ?? game.closed);

	const twistColor = $derived(game.stop ? 'var(--map-stop)' : 'var(--map-closed)');

	const heading = $derived.by(() => {
		if (game.mode === 'practice') return 'your journy now is...';
		if (game.stop) return 'your scenic route is...';
		return game.closed ? 'your detour today is...' : 'your journy today is...';
	});
</script>

<div class="flex min-h-24 flex-col items-center justify-center gap-2">
	{#if game.isLoading}
		<h3 class="animate-pulse h4">finding your journy...</h3>
	{:else}
		<h2 class="h3 leading-tight">{heading}</h2>
		<!-- each state gets a dot in its map color (orange start, green target, purple stop, berry closed) -->
		<h3 class="font-note text-xl">
			to go from
			<span class="inline-flex items-baseline gap-1.5 font-semibold text-primary-700-300">
				<span class="size-2.5 self-center rounded-full bg-primary-500" aria-hidden="true"
				></span>{game.start}
			</span>
			to
			<span class="inline-flex items-baseline gap-1.5 font-semibold text-secondary-800-200">
				<span class="size-2.5 self-center rounded-full bg-secondary-500" aria-hidden="true"
				></span>{game.target}
			</span>
			{#if twistState}
				{game.stop ? 'with a stop in' : 'but'}
				<span
					data-testid="twist-state"
					class="inline-flex items-baseline gap-1.5 font-semibold"
					style="color: {twistColor}"
				>
					<span
						class="size-2.5 self-center rounded-full"
						style="background: {twistColor}"
						aria-hidden="true"
					></span>{twistState}
				</span>
				{game.closed ? 'is closed' : ''}
			{/if}
		</h3>
	{/if}
</div>
