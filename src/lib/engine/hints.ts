// the hint (spec f3): "a fork in the road" shows two unnamed states next to where the player is.
// one helps, the other is a tempting neighbor that doesn't. using it never changes the rules

import { statesGraph, type StatesGraph } from './statesGraph';
import { mapStates } from '../map/mapData';

export const MAX_HINTS = 1; // per daily. practice has no limit

export interface UsedHints {
	hintsUsed: number;
	hintStates: string[]; // the shapes still on the map
}

// Function to count the unnamed states between one state and every other (counting the other one)
// it's a bfs where a named state costs nothing, so those are visited first
function countUnnamed(
	from: string,
	named: string[],
	graph: StatesGraph = statesGraph
): Record<string, number> {
	const counts: Record<string, number> = { [from]: 0 };
	const queue = [from];
	while (queue.length > 0) {
		const state = queue.shift()!;
		for (const neighbor of graph[state] ?? []) {
			const isNamed = named.includes(neighbor);
			const count = counts[state] + (isNamed ? 0 : 1);
			if (counts[neighbor] <= count) continue;
			counts[neighbor] = count;
			if (isNamed) queue.unshift(neighbor);
			else queue.push(neighbor);
		}
	}
	return counts;
}

// Function to measure how far apart two states are on the map
function mapDistance(from: string, to: string): number {
	const [a, b] = [from, to].map((name) => mapStates.find((state) => state.name === name)!.center);
	return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

// Function to find the states that help from here: naming one brings the player closer to finishing
export function findHelpfulStates(
	start: string,
	target: string,
	guessed: string[],
	graph: StatesGraph = statesGraph
): string[] {
	const named = [start, target, ...guessed];
	const fromStart = countUnnamed(start, named, graph);
	const fromTarget = countUnnamed(target, named, graph);
	// a state counts itself from both sides, so take one off
	return Object.keys(graph).filter(
		(state) =>
			!named.includes(state) && fromStart[state] + fromTarget[state] - 1 === fromStart[target]
	);
}

// Function to pick the two shapes of a hint (one if the state it starts from has no other neighbor)
export function findHintStates(
	start: string,
	target: string,
	guessed: string[],
	graph: StatesGraph = statesGraph
): string[] {
	const named = [start, target, ...guessed];
	const fromStart = countUnnamed(start, named, graph);
	const fromTarget = countUnnamed(target, named, graph);
	const helpful = findHelpfulStates(start, target, guessed, graph);
	const green = findHelpfulStates(start, target, [], graph); // on a shortest route of the puzzle

	// the latest guess that is on a shortest way to finish, or the start
	for (const from of [...guessed].reverse().concat(start)) {
		if (fromStart[from] + fromTarget[from] !== fromStart[target]) continue;

		// towards the target first. if that side is done, back towards the start
		const next = graph[from].filter((state) => helpful.includes(state));
		const onward = next.filter((state) => fromStart[state] > fromStart[from]);
		const back = next.filter((state) => fromTarget[state] > fromTarget[from]);
		const right = onward.length > 0 ? onward : back;
		if (right.length === 0) continue;

		// the decoy: fewest states to go, then closest on the map. it never scores green
		const goal = onward.length > 0 ? target : start;
		const toGo = countUnnamed(goal, [start, target], graph);
		const [decoy] = graph[from]
			.filter((state) => !named.includes(state) && !right.includes(state) && !green.includes(state))
			.sort((a, b) => toGo[a] - toGo[b] || mapDistance(a, goal) - mapDistance(b, goal));

		return [right[0], decoy ?? right[1]].filter(Boolean);
	}
	return [];
}

// Function to update the shapes after a guess: named ones leave, and so do the others once none helps
export function keepHintStates(
	hintStates: string[],
	start: string,
	target: string,
	guessed: string[],
	graph: StatesGraph = statesGraph
): string[] {
	const unnamed = hintStates.filter((state) => ![start, target, ...guessed].includes(state));
	const helpful = findHelpfulStates(start, target, guessed, graph);
	return unnamed.some((state) => helpful.includes(state)) ? unnamed : [];
}

// Function to read the hint saved with today's progress (damaged values count as not used)
export function readUsedHints(
	saved: { hintsUsed?: unknown; hintStates?: unknown } | null,
	graph: StatesGraph = statesGraph
): UsedHints {
	if (typeof saved?.hintsUsed !== 'number' || !(saved.hintsUsed >= 1)) {
		return { hintsUsed: 0, hintStates: [] };
	}
	const states: unknown[] = Array.isArray(saved.hintStates) ? saved.hintStates : [];
	return {
		hintsUsed: MAX_HINTS,
		hintStates: states.filter(
			(state): state is string => typeof state === 'string' && Object.hasOwn(graph, state)
		)
	};
}
