<script lang="ts">
	// the us map, drawn like a page in a field notebook. the daily only draws the start, target and
	// guessed states (fog of war); practice draws every state so players can learn the map.
	// when a game ends your route is drawn in red, then the best route as a blue dashed line
	import { MAP_HEIGHT, MAP_WIDTH, mapOutline, mapStates, type MapState } from '#lib/map/mapData.ts';
	import { routePath } from '#lib/map/routes.ts';
	import { game } from '#lib/game.svelte.ts';

	type Role = 'start' | 'target' | 'guess' | 'missed' | 'unplayed' | 'hidden';

	// each kind of state is hatched at its own angle, so they differ by more than color
	const hatches = [
		{ role: 'start', color: 'var(--map-start)', angle: 45, width: 4, tint: 0.2 },
		{ role: 'target', color: 'var(--map-target)', angle: -45, width: 4, tint: 0.2 },
		{ role: 'guess', color: 'var(--map-guess)', angle: 20, width: 4, tint: 0.2 },
		{ role: 'unplayed', color: 'var(--map-unplayed)', angle: 70, width: 1.2, tint: 0.08 }
	];

	// Function to decide how a state is drawn
	function roleOf(name: string): Role {
		if (name === game.start) return 'start';
		if (name === game.target) return 'target';
		if (game.guessedStates.includes(name)) return 'guess';
		if (game.practiceMode) return 'unplayed';
		// after the game, states on the best route that were never guessed appear without shading
		if (game.bestRoute?.includes(name)) return 'missed';
		return 'hidden';
	}

	// Function to get a state's fill. small states use the same shading with finer lines
	function fillOf(state: MapState, role: Role): string {
		if (role === 'missed') return 'none';
		return `url(#hatch-${role}${state.mark ? '-fine' : ''})`;
	}

	const drawnStates = $derived(
		mapStates
			.map((state) => ({ ...state, role: roleOf(state.name) }))
			.filter((state) => state.role !== 'hidden')
	);

	// the two unnamed shapes of a hint, drawn on top so they also stand out on the practice map
	const hintShapes = $derived(mapStates.filter((state) => game.hintStates.includes(state.name)));

	// the start and target marks. small states get theirs beside them, on a short line
	const marks = $derived(
		mapStates
			.filter((state) => state.name === game.start || state.name === game.target)
			.map((state) => ({ ...state, isStart: state.name === game.start }))
	);

	// the two routes are shifted a little so they never hide each other
	const yourPath = $derived(routePath(game.yourRoute ?? [], -5));
	const bestPath = $derived(routePath(game.bestRoute ?? [], 9));
	const yourStops = $derived(
		mapStates.filter((state) => game.yourRoute?.slice(1, -1).includes(state.name))
	);
	const plan = $derived(game.revealPlan);
	const yourTiming = $derived(
		`animation-delay: ${plan.start}ms; animation-duration: ${plan.yourDraw}ms`
	);

	// the daily draws each new state (practice shows the whole map at once)
	const drawClass = $derived(game.practiceMode ? '' : 'animate-draw');
	const shadeClass = $derived(game.practiceMode ? '' : 'animate-shade');

	// on small screens the map can be scrolled away when the last guess is made: bring it back
	let frame: HTMLElement;
	$effect(() => {
		if (game.revealing) frame.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	});
	// the same when a hint is used
	$effect(() => {
		if (game.hintsUsed > 0) frame.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	});

	// Function to skip the route drawing with a tap or a key. buttons and links still do their own job
	function skip(event: Event) {
		const onControl = (event.target as Element | null)?.closest?.('button, a');
		if (event instanceof KeyboardEvent) {
			if (event.repeat || ['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
			if (onControl && [' ', 'Enter'].includes(event.key)) return;
		} else if (onControl) return;
		game.skipReveal();
	}
</script>

<svelte:window onpointerdown={skip} onkeydown={skip} />

<!-- Render the map -->
<div
	bind:this={frame}
	data-testid="map-frame"
	class="relative flex aspect-[8/5] w-full max-w-xl scroll-mt-16 items-center justify-center overflow-hidden rounded-sm border"
	style="background: var(--map-paper); border-color: var(--map-fog)"
>
	{#if game.isLoading}
		<!-- loading spinner -->
		<div
			class="size-12 animate-spin rounded-full border-4 border-surface-300-700 border-t-primary-500 motion-reduce:animate-none"
			role="status"
			aria-label="loading the map"
		></div>
	{:else}
		<svg
			data-testid="map"
			class="h-full w-full"
			viewBox="0 0 {MAP_WIDTH} {MAP_HEIGHT}"
			fill="none"
			stroke-linecap="round"
			stroke-linejoin="round"
			role="img"
			aria-label="map of the united states"
		>
			<defs>
				<!-- grid paper -->
				<pattern id="map-grid" width="32" height="32" patternUnits="userSpaceOnUse">
					<path d="M0 0H32M0 0V32" stroke="var(--map-grid)" stroke-width="2" />
				</pattern>
				<!-- pencil shading, one per kind of state -->
				{#each hatches as { role, color, angle, width, tint } (role)}
					{#each [{ suffix: '', scale: 1 }, { suffix: '-fine', scale: 0.55 }] as { suffix, scale } (suffix)}
						<pattern
							id="hatch-{role}{suffix}"
							width="8"
							height="8"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate({angle}) scale({scale})"
						>
							<rect width="8" height="8" fill={color} fill-opacity={tint} />
							<path d="M0 4H8" stroke={color} stroke-width={width} stroke-linecap="butt" />
						</pattern>
					{/each}
				{/each}
			</defs>

			<rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#map-grid)" />

			<!-- the fog: only a sketch of the country, so it gives nothing away -->
			<g data-testid="map-outline" stroke="var(--map-fog)">
				<path d={mapOutline[0]} stroke-width="1.8" />
				<path d={mapOutline[1]} stroke-width="1" opacity="0.7" />
			</g>

			<!-- shading first, then every border on top: drawing each state's border with its own
			     shading let the next state cover half of the shared line, so outlines looked broken -->
			<g data-testid="map-fills">
				{#each drawnStates as state (state.name)}
					<path
						d={state.path}
						data-role={state.role}
						fill={fillOf(state, state.role)}
						class={shadeClass}
					></path>
				{/each}
			</g>
			<g data-testid="map-borders" stroke="var(--map-pencil)">
				{#each drawnStates as state (state.name)}
					<path
						d={state.path}
						pathLength="1"
						stroke-width={state.mark ? 1.4 : 2.2}
						class={drawClass}
					/>
				{/each}
			</g>

			<!-- the hint: two shapes, drawn the same way so they don't say which one helps -->
			<g data-testid="map-hint" stroke="var(--map-hint)" fill="var(--map-hint-fill)">
				{#each hintShapes as state (state.name)}
					<path
						d={state.path}
						pathLength="1"
						fill-opacity="0.6"
						stroke-width={state.mark ? 2.4 : 3.5}
						class="animate-draw"
					/>
				{/each}
			</g>

			<!-- your route, then the best route -->
			{#if yourPath || bestPath}
				<g data-testid="map-routes" class:revealing={game.revealing}>
					{#if bestPath}
						<!-- the mask is what gets drawn: a dashed line can't be drawn directly -->
						<mask id="best-route" maskUnits="userSpaceOnUse" width={MAP_WIDTH} height={MAP_HEIGHT}>
							<path
								class="route"
								style="animation-delay: {plan.bestDelay}ms; animation-duration: {plan.bestDraw}ms"
								d={bestPath}
								pathLength="1"
								stroke="#fff"
								stroke-width="16"
							/>
						</mask>
						<g data-testid="best-route" mask="url(#best-route)">
							<path d={bestPath} stroke="var(--map-paper)" stroke-width="9" />
							<path
								d={bestPath}
								stroke="var(--map-best)"
								stroke-width="4.5"
								stroke-dasharray="4 11"
							/>
						</g>
					{/if}
					{#if yourPath}
						<g data-testid="your-route">
							<path
								class="route"
								style={yourTiming}
								d={yourPath}
								pathLength="1"
								stroke="var(--map-paper)"
								stroke-width="13"
							/>
							<path
								class="route"
								style={yourTiming}
								d={yourPath}
								pathLength="1"
								stroke="var(--map-yours)"
								stroke-width="6.5"
							/>
							{#each yourStops as { name, center: [x, y], mark } (name)}
								{@const size = mark ? 6 : 9}
								<path
									class="stop"
									style="animation-delay: {plan.start + plan.yourDraw - 100}ms"
									d="M{x - size} {y - 5 - size}l{size * 2} {size * 2}m0-{size * 2}l-{size *
										2} {size * 2}"
									stroke="var(--map-yours)"
									stroke-width={size / 2}
								/>
							{/each}
						</g>
					{/if}
				</g>
			{/if}

			<!-- start (A) and target (flag) marks: they differ by shape, not only by color -->
			{#each marks as { name, center, mark, isStart } (name)}
				{@const [x, y] = mark ?? center}
				{@const color = isStart ? 'var(--map-start)' : 'var(--map-target)'}
				<g data-testid={isStart ? 'start-mark' : 'target-mark'}>
					{#if mark}
						<path d="M{center}L{mark}" stroke="var(--map-pencil)" stroke-width="2" />
					{/if}
					<g transform="translate({x} {y})" stroke={color} stroke-width="5" fill="var(--map-paper)">
						{#if isStart}
							<path d="M-25 1Q-24-26 1-25Q28-24 25 3Q22 27-2 25Q-26 24-25 1Z" />
							<path d="M-11 11L0-12L11 11M-7 4H7" fill="none" />
						{:else}
							<path d="M-26-2Q-22-27 3-26Q29-22 25 4Q20 28-4 25Q-27 22-26-2Z" />
							<path d="M-10 14V-13L13-6L-10 2" fill="none" />
						{/if}
					</g>
				</g>
			{/each}
		</svg>
	{/if}
</div>

<!-- Route key (only when the game is over) -->
{#if !game.isLoading && (yourPath || bestPath)}
	<ul
		data-testid="route-key"
		class="-mt-3 flex flex-wrap justify-center gap-x-5 font-note text-lg leading-tight"
	>
		{#each [{ route: game.yourRoute, label: 'your route', color: 'yours', dash: '' }, { route: game.bestRoute, label: 'best route', color: 'best', dash: '4 8' }] as { route, label, color, dash } (label)}
			{#if route}
				<li class="flex items-center gap-2">
					<svg width="38" height="12" viewBox="0 0 38 12" aria-hidden="true">
						<path
							d="M5 6H33"
							stroke="var(--map-{color})"
							stroke-width="5"
							stroke-dasharray={dash}
							stroke-linecap="round"
						/>
					</svg>
					{label}: {route.length - 2} states
				</li>
			{/if}
		{/each}
	</ul>
{/if}

<style>
	/* the end-of-game drawing. planReveal (map/routes.ts) decides how long each part takes */
	.revealing .route {
		stroke-dasharray: 1;
		animation: draw-route 850ms ease-in-out both; /* the real times come from planReveal */
	}
	.revealing .stop {
		animation: show-stop 200ms ease-out both;
	}
	@keyframes draw-route {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes show-stop {
		from {
			opacity: 0;
		}
	}
</style>
