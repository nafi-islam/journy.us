<script lang="ts">
	import { onMount } from 'svelte';
	import Prompt from '#lib/components/Prompt.svelte';
	import Map from '#lib/components/Map.svelte';
	import GuessInput from '#lib/components/GuessInput.svelte';
	import Hints from '#lib/components/Hints.svelte';
	import RegionPicker from '#lib/components/RegionPicker.svelte';
	import Guesses from '#lib/components/Guesses.svelte';
	import About from '#lib/components/About.svelte';
	import { game } from '#lib/game.svelte.ts';

	// the game only runs in the browser (the page itself is prerendered)
	onMount(() => {
		game.init();
	});
</script>

<div class="flex flex-col items-center gap-6 pt-4 pb-8 text-center">
	<!-- Prompt -->
	<Prompt />

	<!-- Practice region -->
	<RegionPicker />

	<!-- Map -->
	<Map />

	<!-- Guess Input -->
	<GuessInput />

	<!-- Twist: through to the target, but not to the stop yet -->
	{#if game.missingStop}
		<p role="status" class="-mt-3 font-note text-lg leading-snug">
			you reached {game.target}. now connect {game.stop} too.
		</p>
	{/if}

	<!-- Hints (opt in) -->
	<Hints />

	<!-- Guesses -->
	<Guesses />
</div>

<!-- What journy is and how to play -->
<About />
