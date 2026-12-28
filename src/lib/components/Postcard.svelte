<script lang="ts">
	// the postcard at the end of a game: a greeting from the target, both routes and one state fact.
	// used by the daily (DailyPostcard), the twist (TwistPostcard) and practice (PracticeModal)
	import { onMount } from 'svelte';
	import { countRouteStates } from '#lib/engine/search.ts';
	import { mapStates } from '#lib/map/mapData.ts';
	import type { FactPick } from '#lib/facts/pickFact.ts';
	import type { StateFact } from '#lib/facts/stateFacts.ts';

	interface Props {
		won: boolean;
		start: string;
		target: string;
		guessCount: number;
		yourRoute: string[] | null; // null when the guesses never connected
		bestRoute: string[];
		stamp: string; // the text on the stamp, e.g. "#657"
		factPick: FactPick;
		stop?: string | null; // a scenic twist's stop, given like the start and the target
		via?: string; // the twist's rule in the message, e.g. " around Missouri"
	}

	let {
		won,
		start,
		target,
		guessCount,
		yourRoute,
		bestRoute,
		stamp,
		factPick,
		stop = null,
		via = ''
	}: Props = $props();

	const id = $props.id();
	const count = (route: string[]) => countRouteStates(route, [start, target, stop ?? start]);
	const best = $derived(count(bestRoute));
	const isBest = $derived(yourRoute !== null && count(yourRoute) === best);

	// the longest word in the target (plus the "!"), used to size the greeting
	const longestWord = $derived(Math.max(...target.split(' ').map((word) => word.length)) + 1);

	// Function to write "1 guess" or "3 guesses"
	const guesses = (count: number) => `${count} ${count === 1 ? 'guess' : 'guesses'}`;

	const message = $derived.by(() => {
		if (!won)
			return `you didn't make it from ${start}${via} this time. the best route takes ${best} ${best === 1 ? 'state' : 'states'}.`;
		if (guessCount === best)
			return `you made it from ${start}${via} in ${guesses(best)}. nobody can do it in fewer!`;
		return `you made it from ${start}${via} in ${guesses(guessCount)}. the best possible is ${best}.`;
	});

	const routes = $derived([
		...(yourRoute ? [{ label: 'your route', color: 'yours', states: yourRoute }] : []),
		...(isBest ? [] : [{ label: 'best route', color: 'best', states: bestRoute }])
	]);

	// the target's shape, cropped to fit the stamp
	const drawing = $derived.by(() => {
		const path = mapStates.find((state) => state.name === target)?.path ?? '';
		const numbers = (path.match(/-?[\d.]+/g) ?? []).map(Number);
		const xs = numbers.filter((_, i) => i % 2 === 0);
		const ys = numbers.filter((_, i) => i % 2 === 1);
		const [left, top] = [Math.min(...xs), Math.min(...ys)];
		const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top];
		const pad = Math.max(width, height) * 0.06;
		return {
			path,
			viewBox: `${left - pad} ${top - pad} ${width + pad * 2} ${height + pad * 2}`,
			scale: Math.max(width, height) / 90
		};
	});

	// the facts load on their own. if that fails, the postcard simply has no fact
	let facts: Record<string, StateFact[]> | null = $state(null);
	onMount(async () => {
		try {
			facts = (await import('#lib/facts/stateFacts.ts')).stateFacts;
		} catch (err) {
			console.error('Failed to load the state facts:', err);
		}
	});
	const fact = $derived.by(() => {
		const ofState = facts?.[factPick.state];
		return ofState ? ofState[factPick.turn % ofState.length] : null;
	});
	const reportUrl = $derived(
		`https://github.com/nafi-islam/journy.us/issues/new?title=${encodeURIComponent(`state fact: ${factPick.state}`)}`
	);
</script>

<div data-testid="postcard" class="postcard space-y-3 p-4">
	<!-- Greeting and stamp -->
	<div class="flex items-start justify-between gap-3">
		<h3 class="greeting min-w-0 flex-1 font-note text-xl leading-tight">
			{won ? 'greetings from' : 'wish you were here, in'}
			<span class="state-name block font-hand leading-snug" style="--letters: {longestWord}"
				>{target}{won ? '!' : ''}</span
			>
		</h3>
		<div class="stamp" aria-hidden="true">
			<svg viewBox={drawing.viewBox} class="h-12 w-14 sm:h-16 sm:w-18">
				<defs>
					<pattern
						id="{id}-hatch"
						width="8"
						height="8"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(-45) scale({drawing.scale})"
					>
						<rect width="8" height="8" fill="var(--map-target)" fill-opacity="0.2" />
						<path d="M0 4H8" stroke="var(--map-target)" stroke-width="4" />
					</pattern>
				</defs>
				<path
					d={drawing.path}
					fill="url(#{id}-hatch)"
					stroke="var(--map-pencil)"
					stroke-width={2.4 * drawing.scale}
					stroke-linejoin="round"
				/>
			</svg>
			<span class="font-note text-sm leading-none">{stamp}</span>
		</div>
	</div>

	<p class="font-note text-lg leading-snug">{message}</p>

	<!-- Routes -->
	<dl class="space-y-2 text-sm">
		{#each routes as { label, color, states } (label)}
			<div data-testid="postcard-{color}">
				<dt class="font-semibold" style="color: var(--map-{color})">{label}</dt>
				<dd>{states.join(' → ')}</dd>
			</div>
		{/each}
	</dl>

	<!-- State fact -->
	{#if fact}
		<div
			data-testid="fact"
			class="border-t border-dashed pt-3"
			style="border-color: var(--map-fog)"
		>
			<h4 class="font-note text-lg leading-tight">did you know? ({factPick.state})</h4>
			<p>{fact.text}</p>
			<!-- both links leave the site, so they don't need resolve() -->
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<p class="mt-1 flex flex-wrap gap-x-3 text-xs">
				<a href={fact.url} target="_blank" rel="noopener noreferrer" class="anchor underline"
					>source: {fact.source}</a
				>
				<a href={reportUrl} target="_blank" rel="noopener noreferrer" class="anchor underline"
					>something wrong?</a
				>
			</p>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>
	{/if}
</div>

<style>
	/* paper with an airmail stripe along the top */
	.postcard {
		background: linear-gradient(
				-45deg,
				var(--map-yours) 25%,
				var(--map-paper) 25% 50%,
				var(--map-best) 50% 75%,
				var(--map-paper) 75%
			)
			top / 28px 6px repeat-x var(--map-paper);
		border: 1px solid var(--map-fog);
		border-radius: 3px;
		padding-top: 1.25rem;
	}
	/* the state's name is as big as fits: a letter is about 0.6em wide, and "Massachusetts!" can't wrap */
	.greeting {
		container-type: inline-size;
	}
	.state-name {
		color: var(--map-target);
		font-size: min(2.25rem, calc(100cqi / (var(--letters) * 0.6)));
	}
	.stamp {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		padding: 6px;
		border: 2px dashed var(--map-fog);
		margin-right: 4px; /* room for the tilt */
		transform: rotate(3deg);
	}
</style>
