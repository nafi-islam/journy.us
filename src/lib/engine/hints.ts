// hints (spec f3): "how far?" first, then "lift the fog". using them never changes the rules

import { statesGraph, type StatesGraph } from './statesGraph';
import { findShortestPath } from './search';

export const MAX_HINTS = 2; // per daily, always in the same order

export interface UsedHints {
	hintsUsed: number;
	fogLiftedFrom: string | null; // the state whose neighbors were outlined
}

// Function to count the borders to cross between two states (next to each other = 1)
export function findDistance(
	from: string,
	target: string,
	graph: StatesGraph = statesGraph
): number | null {
	const path = findShortestPath(from, target, graph);
	return path ? path.length - 1 : null;
}

// Function to find how far the player got: among the start and the guesses connected to it,
// the state closest to the target. ties go to the most recent guess
export function findFurthestState(
	start: string,
	target: string,
	guessed: string[],
	graph: StatesGraph = statesGraph
): string {
	// walk from the start through guessed states only
	const connected = [start];
	for (const state of connected) {
		for (const neighbor of graph[state] ?? []) {
			if (guessed.includes(neighbor) && !connected.includes(neighbor)) connected.push(neighbor);
		}
	}

	let furthest = start;
	let shortest = findDistance(start, target, graph) ?? Infinity;
	// guesses are in the order they were made, so <= lets the most recent one win a tie
	for (const state of guessed) {
		if (!connected.includes(state)) continue;
		const distance = findDistance(state, target, graph) ?? Infinity;
		if (distance <= shortest) {
			furthest = state;
			shortest = distance;
		}
	}
	return furthest;
}

// Function to list the states "lift the fog" outlines: the neighbors not on the map yet
export function findFogStates(
	from: string,
	known: string[],
	graph: StatesGraph = statesGraph
): string[] {
	return (graph[from] ?? []).filter((state) => !known.includes(state));
}

// Function to read the hints saved with today's progress (damaged values count as not used)
export function readUsedHints(
	saved: { hintsUsed?: unknown; fogLiftedFrom?: unknown } | null,
	graph: StatesGraph = statesGraph
): UsedHints {
	const from = saved?.fogLiftedFrom;
	if (typeof from === 'string' && Object.hasOwn(graph, from)) {
		return { hintsUsed: MAX_HINTS, fogLiftedFrom: from };
	}
	return { hintsUsed: Number(saved?.hintsUsed) >= 1 ? 1 : 0, fogLiftedFrom: null };
}
