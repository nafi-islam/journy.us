/**
 * Prints upcoming daily puzzles so they can be checked before players see them.
 * They are generated from the date (src/lib/engine/daily.ts). Days before 2026-11-01 were played
 * from v1's puzzle file, so what this prints for them is not what players saw.
 *
 * usage: npm run puzzles -- --from 2026-11-01 --days 30
 */

import { getGeneratedPuzzle, getTodayKey } from '../src/lib/engine/daily';
import { addDays } from '../src/lib/engine/dates';

// Function to read a --name value from the command line
function readArg(name: string): string | undefined {
	const index = process.argv.indexOf(`--${name}`);
	return index === -1 ? undefined : process.argv[index + 1];
}

const from = readArg('from') ?? getTodayKey();
const days = Number(readArg('days') ?? 14);

if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !Number.isInteger(days) || days < 1) {
	console.error('usage: npm run puzzles -- --from YYYY-MM-DD --days N');
	process.exit(1);
}

console.log('date        #      guesses  puzzle');

let dateKey = from;
for (let i = 0; i < days; i++) {
	const puzzle = getGeneratedPuzzle(dateKey);
	const optimal = puzzle.shortestPath.length - 2;
	console.log(
		[
			dateKey,
			`#${puzzle.challengeNumber}`.padEnd(6),
			`${optimal}/${optimal + 3}`.padEnd(8),
			`${puzzle.start} -> ${puzzle.target}  (${puzzle.shortestPath.join(' -> ')})`
		].join(' ')
	);

	dateKey = addDays(dateKey, 1);
}
