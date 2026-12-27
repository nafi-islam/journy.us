// decides which state fact a postcard shows

import { CHALLENGE_START_DATE, addDays, daysBetween } from '../engine/dates';
import { getDailyPool, getGeneratedPuzzle, hashString } from '../engine/daily';

export interface FactPick {
	state: string;
	turn: number; // how often this state had a turn before. the facts of a state take turns
}

// Function to pick the state for a day's fact. everyone gets the same one, because it's worked out
// from the date: go through the current cycle of dailies and always take the state on that day's
// route that was shown the least so far, so no state is shown all the time
export function pickDailyFact(dateKey: string): FactPick {
	const cycleLength = getDailyPool().length;
	const dayIndex = daysBetween(CHALLENGE_START_DATE, dateKey);
	const cycle = Math.floor(dayIndex / cycleLength);
	const position = dayIndex - cycle * cycleLength;

	const shown: Record<string, number> = {};
	let pick = '';
	for (let i = 0; i <= position; i++) {
		const day = addDays(dateKey, i - position);
		const route = getGeneratedPuzzle(day).shortestPath;
		const least = Math.min(...route.map((state) => shown[state] ?? 0));
		const candidates = route.filter((state) => (shown[state] ?? 0) === least);
		pick = candidates[hashString(day) % candidates.length];
		shown[pick] = least + 1;
	}
	return { state: pick, turn: shown[pick] - 1 + cycle };
}

// Function to pick a random state on a practice route. the same game always gives the same pick, so
// the fact doesn't change while the postcard is open
export function pickPracticeFact(route: string[], guesses: string[]): FactPick {
	const seed = hashString([...route, ...guesses].join('|'));
	return { state: route[seed % route.length], turn: seed >>> 8 };
}
