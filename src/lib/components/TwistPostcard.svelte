<script lang="ts">
	// the twist's result (spec f5), with the same postcard as the daily
	import IconMailbox from '@tabler/icons-svelte-runes/icons/mailbox';
	import Modal from './Modal.svelte';
	import Postcard from './Postcard.svelte';
	import ShareButton from './ShareButton.svelte';
	import { game } from '#lib/game.svelte.ts';
	import { findTwistGuessedRoute, findTwistRoute, getStop } from '#lib/engine/twist.ts';
	import { loadDailyProgress, loadStats } from '#lib/engine/storage.ts';
	import { pickPracticeFact } from '#lib/facts/pickFact.ts';

	const twist = $derived(game.twist);
	const bestRoute = $derived(twist ? findTwistRoute(twist) : []);
	const result = $derived.by(() => {
		void game.resultsVersion; // read it again when a result is saved
		return twist ? (loadStats('twist')[twist.dateKey] ?? null) : null;
	});
	const guessed = $derived.by(() => {
		void game.resultsVersion;
		return twist ? (loadDailyProgress(twist.dateKey, 'twist')?.guessedStates ?? []) : [];
	});
</script>

<Modal
	name="twist-postcard"
	title="{twist?.type === 'detour' ? 'Detour' : 'Scenic route'} #{twist?.number ?? ''}"
>
	{#snippet icon()}
		<IconMailbox class="size-6 text-primary-500" />
	{/snippet}

	{#if twist && result}
		<Postcard
			won={result.won}
			start={twist.start}
			target={twist.target}
			stop={getStop(twist)}
			via={twist.type === 'detour' ? ` around ${twist.state}` : ` with a stop in ${twist.state}`}
			guessCount={result.guessCount}
			yourRoute={result.won ? findTwistGuessedRoute(twist, guessed) : null}
			{bestRoute}
			stamp="#{twist.number}"
			factPick={pickPracticeFact(bestRoute, [])}
		/>

		<div class="flex flex-wrap items-center justify-center gap-3">
			<ShareButton today={twist.dateKey} {result} {twist} />
			<button type="button" class="btn preset-tonal" onclick={() => (game.dialog = 'twist-stats')}>
				Twist Stats
			</button>
		</div>
	{/if}
</Modal>
