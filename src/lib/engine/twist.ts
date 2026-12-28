// the twist: a second, harder daily that opens after the main one (spec f5)
//   detour: one state is closed, and it's on every shortest route
//   scenic: the route also has to reach a stop that is out of the way

import { EXTRA_GUESSES, evaluateGame, type GameEvaluation } from './rules';
import { countToConnect, countUnnamed, findGuessedRoute, findShortestPath } from './search';
import {
	MAX_STATES_BETWEEN,
	MIN_STATES_BETWEEN,
	REPEAT_WINDOW,
	createRandom,
	getGeneratedPuzzle,
	hashString,
	seededShuffle
} from './daily';
import { addDays, daysBetween } from './dates';
import { findHelpfulStates } from './hints';
import { statesGraph, type StatesGraph } from './statesGraph';

export type TwistType = 'detour' | 'scenic';

// a pair of states and the state that makes it a twist (closed in a detour, the stop in a scenic one)
export interface TwistCandidate {
	pair: [string, string];
	state: string;
}

export interface TwistPuzzle {
	dateKey: string;
	number: number;
	type: TwistType;
	start: string;
	target: string;
	state: string;
}

// twist #1 is the day v3.0.0 comes out
export const TWIST_START_DATE = '2027-01-01';
// the list begins a few days earlier, so previews have twists before the release (they are all #0)
const FIRST_DAY = '2026-12-27';
// the same closed state or stop doesn't come back within a week
export const STATE_REPEAT_WINDOW = 7;

// changing the salt changes every twist. never change it after release
const TWIST_SALT = 'journy-twist-v1';

// Function to get the map without a closed state
export function closeState(state: string): StatesGraph {
	return Object.fromEntries(
		Object.entries(statesGraph)
			.filter(([name]) => name !== state)
			.map(([name, neighbors]) => [name, neighbors.filter((neighbor) => neighbor !== state)])
	);
}

// Function to get the map a twist is played on
export function getTwistGraph(twist: { type: TwistType; state: string }): StatesGraph {
	return twist.type === 'detour' ? closeState(twist.state) : statesGraph;
}

// Function to count the borders between every two states of a map
function countBorders(graph: StatesGraph): Record<string, Record<string, number>> {
	return Object.fromEntries(
		Object.keys(graph).map((state) => [state, countUnnamed(state, [], graph)])
	);
}

// Function to check that a twist takes 3 to 5 states, like the daily
const isFairLength = (states: number) =>
	states >= MIN_STATES_BETWEEN && states <= MAX_STATES_BETWEEN;

// Function to list every pair of states, each pair once
function listPairs(): [string, string][] {
	const states = Object.keys(statesGraph).sort();
	return states.flatMap((a, i) => states.slice(i + 1).map((b): [string, string] => [a, b]));
}

// Function to list every fair detour: without the closed state the best route is always longer
export function listDetours(): TwistCandidate[] {
	const borders = countBorders(statesGraph);
	const detours: TwistCandidate[] = [];
	for (const state of Object.keys(statesGraph).sort()) {
		const without = countBorders(closeState(state));
		for (const pair of listPairs()) {
			const [a, b] = pair;
			if (pair.includes(state)) continue;
			if (borders[a][b] < 3) continue; // at least two states in between even without the twist
			// undefined when closing the state cuts the map in two
			const around = without[a][b];
			if (around > borders[a][b] && isFairLength(around - 1)) detours.push({ pair, state });
		}
	}
	return detours;
}

// Function to list every fair scenic route: the stop is out of the way, but not by much
export function listScenicRoutes(): TwistCandidate[] {
	const borders = countBorders(statesGraph);
	const states = Object.keys(statesGraph).sort();
	const routes: TwistCandidate[] = [];
	for (const pair of listPairs()) {
		const [a, b] = pair;
		for (const state of states) {
			if (pair.includes(state)) continue;
			const [toStop, fromStop] = [borders[a][state], borders[state][b]];
			if (toStop < 2 || fromStop < 2) continue; // next to the start or the target
			const extra = toStop + fromStop - borders[a][b];
			if (extra < 1 || extra > 2) continue;
			// the stop is given, so it doesn't count
			const best = toStop - 1 + (fromStop - 1);
			if (!isFairLength(best)) continue;
			// the two halves can't share states, or there would be a shorter answer
			// (countToConnect says the same, but this runs for thousands of routes on a phone)
			const shorter = states.some(
				(meeting) => borders[a][meeting] + borders[b][meeting] + borders[state][meeting] - 2 < best
			);
			const detoursBack = borders[a][b] + Math.min(toStop, fromStop) - 2 < best;
			if (!shorter && !detoursBack) routes.push({ pair, state });
		}
	}
	return routes;
}

// Function to pick the first twist that is far enough from the recent ones
function pickCandidate(
	left: TwistCandidate[],
	recent: TwistCandidate[],
	daily: string[]
): TwistCandidate | undefined {
	const recentPairs = new Set(recent.slice(-REPEAT_WINDOW).map(({ pair }) => pair.join('|')));
	const recentStates = new Set(recent.slice(-STATE_REPEAT_WINDOW).map(({ state }) => state));
	const index = left.findIndex(
		({ pair, state }) =>
			!recentPairs.has(pair.join('|')) &&
			!recentStates.has(state) &&
			!pair.every((name) => daily.includes(name))
	);
	return index === -1 ? undefined : left.splice(index, 1)[0];
}

// Function to get a day's type: they take turns, and #1 is a detour
function getTwistType(dateKey: string): TwistType {
	return daysBetween(TWIST_START_DATE, dateKey) % 2 === 0 ? 'detour' : 'scenic';
}

// every twist since the first day, in order. each one depends on the days before it, so the list
// is worked out once and only gets longer (10 years take a few milliseconds)
const history: TwistCandidate[] = [];
const lists = {
	detour: { all: null as TwistCandidate[] | null, left: [] as TwistCandidate[], round: 0 },
	scenic: { all: null as TwistCandidate[] | null, left: [] as TwistCandidate[], round: 0 }
};

// Function to add the next day to the list
function addNextTwist() {
	const dateKey = addDays(FIRST_DAY, history.length);
	const type = getTwistType(dateKey);
	const list = lists[type];
	list.all ??= type === 'detour' ? listDetours() : listScenicRoutes();

	const { start, target } = getGeneratedPuzzle(dateKey);
	let next = pickCandidate(list.left, history, [start, target]);
	while (!next) {
		// the list is used up: shuffle all of it again
		list.round++;
		const seed = hashString(`${TWIST_SALT}:${type}:${list.round}`);
		list.left = seededShuffle(list.all, createRandom(seed));
		next = pickCandidate(list.left, history, [start, target]);
	}
	history.push(next);
}

// Function to get the twist for any date (deterministic: same date, same twist)
export function getTwist(dateKey: string): TwistPuzzle {
	const index = Math.max(0, daysBetween(FIRST_DAY, dateKey));
	while (history.length <= index) addNextTwist();
	const { pair, state } = history[index];
	const day = addDays(FIRST_DAY, index);

	// seeded coin flip for which state is the start
	const flip = createRandom(hashString(`${TWIST_SALT}:day:${day}`))() < 0.5;
	return {
		dateKey,
		number: Math.max(0, daysBetween(TWIST_START_DATE, day) + 1),
		type: getTwistType(day),
		start: flip ? pair[1] : pair[0],
		target: flip ? pair[0] : pair[1],
		state
	};
}

// Function to get the stop of a scenic route (a detour has none)
export function getStop(twist: TwistPuzzle | null): string | null {
	return twist?.type === 'scenic' ? twist.state : null;
}

// Function to get the best route of a twist
export function findTwistRoute(twist: TwistPuzzle): string[] {
	const { start, target } = twist;
	const graph = getTwistGraph(twist);
	const stop = getStop(twist);
	if (!stop) return findShortestPath(start, target, graph)!;
	return [
		...findShortestPath(start, stop, graph)!,
		...findShortestPath(stop, target, graph)!.slice(1)
	];
}

// Function to find the player's own route through their guesses (null if it isn't complete)
export function findTwistGuessedRoute(twist: TwistPuzzle, guessed: string[]): string[] | null {
	const { start, target } = twist;
	const graph = getTwistGraph(twist);
	const stop = getStop(twist);
	if (!stop) return findGuessedRoute(start, target, guessed, graph);
	if (countToConnect([start, target, stop], guessed, graph) > 0) return null;
	const toStop = findGuessedRoute(start, stop, [...guessed, target], graph)!;
	return [...toStop, ...findGuessedRoute(stop, target, [...guessed, start], graph)!.slice(1)];
}

// Function to evaluate a twist. a detour has the daily's rules on its own map. a scenic route is
// won when the guesses connect the start, the stop and the target
export function evaluateTwist(twist: TwistPuzzle, guessed: string[]): GameEvaluation {
	const { start, target } = twist;
	const graph = getTwistGraph(twist);
	const stop = getStop(twist);
	if (!stop) return evaluateGame(start, target, guessed, graph);

	const optimalGuesses = countToConnect([start, target, stop], [], graph);
	const maxGuesses = optimalGuesses + EXTRA_GUESSES;
	const connected = countToConnect([start, target, stop], guessed, graph) === 0;
	const result = { optimalGuesses, maxGuesses, shortestPath: findTwistRoute(twist) };

	if (connected && guessed.length <= maxGuesses) {
		const status = guessed.length === optimalGuesses ? 'win' : 'sub-win';
		return { status, message: 'connected with the stop', ...result };
	}
	if (guessed.length >= maxGuesses)
		return { status: 'lose', message: 'no guesses left', ...result };
	return { status: 'playing', message: 'keep guessing', ...result };
}

// Function to list the states that score green in a twist, with the given ones. it has the same shape
// as findAllShortestPaths, so getGuessScore works for twists too
export function findTwistPaths(twist: TwistPuzzle): string[][] {
	const { start, target } = twist;
	const stop = getStop(twist);
	const best = findHelpfulStates(start, target, [], getTwistGraph(twist), stop);
	return [[start, target, ...(stop ? [stop] : []), ...best]];
}
