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
