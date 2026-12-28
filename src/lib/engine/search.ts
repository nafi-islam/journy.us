// breadth-first search over the states graph (ported from v1 utils.ts)
// every function takes an optional graph so a puzzle can be played on a different map

import { statesGraph, type StatesGraph } from './statesGraph';

// Function to find the shortest path using BFS
// returns the first shortest path found (order follows the adjacency list)
export function findShortestPath(
	start: string,
	target: string,
	graph: StatesGraph = statesGraph
): string[] | null {
	if (!start || !target) {
		console.error('findShortestPath called with empty states!');
		return null;
	}

	if (start === target) {
		return [start];
	}

	const queue: [string, string[]][] = [[start, [start]]];
	const visited = new Set<string>([start]);

	while (queue.length > 0) {
		const [currentState, path] = queue.shift()!;

		for (const neighbor of graph[currentState] || []) {
			if (!visited.has(neighbor)) {
				const newPath = [...path, neighbor];

				if (neighbor === target) {
					return newPath;
				}

				queue.push([neighbor, newPath]);
				visited.add(neighbor);
			}
		}
	}

	console.error(`No valid path found from ${start} to ${target}`);
	return null;
}

// Function to find all shortest paths using BFS
export function findAllShortestPaths(
	start: string,
	target: string,
	graph: StatesGraph = statesGraph
): string[][] {
	if (!start || !target) return [];

	const queue: [string, string[]][] = [[start, [start]]];
	const paths: string[][] = [];
	const visited = new Map<string, number>();
	let shortestLength = Infinity;

	while (queue.length > 0) {
		const [current, path] = queue.shift()!;

		if (path.length > shortestLength) continue;

		if (current === target) {
			if (path.length < shortestLength) {
				shortestLength = path.length;
				paths.length = 0; // reset shorter paths
			}
			paths.push(path);
			continue;
		}

		for (const neighbor of graph[current] || []) {
			if (!visited.has(neighbor) || visited.get(neighbor)! >= path.length + 1) {
				visited.set(neighbor, path.length + 1);
				queue.push([neighbor, [...path, neighbor]]);
			}
		}
	}

	return paths;
}

// Function to count the states strictly between start and target on a shortest path
// (the "optimal" number of guesses). returns null when there is no path
export function countStatesBetween(
	start: string,
	target: string,
	graph: StatesGraph = statesGraph
): number | null {
	const path = findShortestPath(start, target, graph);
	return path ? path.length - 2 : null;
}

// Function to count the states a player has to name on a route (not the ones that are given)
export function countRouteStates(route: string[], given: string[]): number {
	return new Set(route.filter((state) => !given.includes(state))).size;
}

// Function to find the shortest route that only uses guessed states (null if they don't connect)
// used to draw the player's own route when the game ends. extra guesses are simply left out
export function findGuessedRoute(
	start: string,
	target: string,
	guessed: string[],
	graph: StatesGraph = statesGraph
): string[] | null {
	const known = new Set([start, ...guessed, target]);
	const guessedGraph: StatesGraph = {};
	for (const state of known) {
		guessedGraph[state] = (graph[state] ?? []).filter((neighbor) => known.has(neighbor));
	}
	return findShortestPath(start, target, guessedGraph);
}

// Function to count the unnamed states between one state and every other (counting the other one)
// it's a bfs where a named state costs nothing, so those are visited first
export function countUnnamed(
	from: string,
	named: string[],
	graph: StatesGraph = statesGraph
): Record<string, number> {
	const isKnown = new Set(named);
	const counts: Record<string, number> = { [from]: 0 };
	const queue = [from];
	while (queue.length > 0) {
		const state = queue.shift()!;
		for (const neighbor of graph[state] ?? []) {
			const isNamed = isKnown.has(neighbor);
			const count = counts[state] + (isNamed ? 0 : 1);
			if (counts[neighbor] <= count) continue;
			counts[neighbor] = count;
			if (isNamed) queue.unshift(neighbor);
			else queue.push(neighbor);
		}
	}
	return counts;
}

// Function to count the unnamed states still needed to connect two or three states
// the cheapest way always meets in one state, so try every state as the meeting point
export function countToConnect(
	states: string[],
	guessed: string[],
	graph: StatesGraph = statesGraph
): number {
	const named = [...states, ...guessed];
	const counts = states.map((state) => countUnnamed(state, named, graph));
	const totals = Object.keys(graph).map((meeting) => {
		const total = counts.reduce((sum, count) => sum + (count[meeting] ?? Infinity), 0);
		// an unnamed meeting point was counted once from every side
		return named.includes(meeting) ? total : total - (states.length - 1);
	});
	return Math.min(...totals);
}
