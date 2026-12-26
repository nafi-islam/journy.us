// draws a route as one smooth line through the middle of each state

import { mapStates } from './mapData';

type Point = [number, number];

const centers = new Map(mapStates.map((state) => [state.name, state.center]));

// Function to turn a list of states into a smooth svg path (a catmull-rom curve)
// shift moves the whole line up or down a little, so two routes never hide each other
export function routePath(states: string[], shift = 0): string {
	const points = states
		.map((state) => centers.get(state))
		.filter((point): point is Point => point !== undefined)
		.map(([x, y]): Point => [x, y + shift]);
	if (points.length < 2) return '';

	let path = `M${points[0]}`;
	for (let i = 0; i < points.length - 1; i++) {
		// each bend looks at the point before and the point after, so the line has no corners
		const before = points[i - 1] ?? points[i];
		const from = points[i];
		const to = points[i + 1];
		const after = points[i + 2] ?? to;
		const curve = [
			from[0] + (to[0] - before[0]) / 6,
			from[1] + (to[1] - before[1]) / 6,
			to[0] - (after[0] - from[0]) / 6,
			to[1] - (after[1] - from[1]) / 6
		].map((n) => Math.round(n * 10) / 10);
		path += `C${curve.join(' ')} ${to.join(' ')}`;
	}
	return path;
}

// Function to decide how long a route takes to draw, in ms. a long route takes longer than a short
// one, so the pencil always moves at a natural speed (never a crawl, never a blur)
function drawTime(states: string[]): number {
	const points = states.map((state) => centers.get(state)).filter((p) => p !== undefined);
	let length = 0;
	for (let i = 1; i < points.length; i++) {
		length += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
	}
	return Math.round(Math.min(900, 400 + length * 0.75));
}

// Function to plan the end-of-game drawing (all in ms). Map.svelte draws with these times and
// game.svelte.ts waits for `total` before the result opens. it never takes more than 2.5s
export function planReveal(yourRoute: string[] | null, bestRoute: string[] | null) {
	const start = 350; // the last guess gets shaded in first
	const pause = 100;
	const look = 450; // time to look at the finished map
	const yourDraw = yourRoute ? drawTime(yourRoute) : 0;
	const bestDelay = yourRoute ? start + yourDraw + pause : start;
	// the second line is drawn a bit faster: it's an extra, the player already waited once
	const bestDraw = bestRoute ? Math.round(drawTime(bestRoute) * (yourRoute ? 0.75 : 1)) : 0;
	const total = (bestRoute ? bestDelay + bestDraw : start + yourDraw) + look;
	return { start, yourDraw, bestDelay, bestDraw, total };
}
