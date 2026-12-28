import { describe, expect, it } from 'vitest';
import { findHelpfulStates, findHintStates, keepHintStates, readUsedHints } from './hints';
import { getGeneratedPuzzle } from './daily';
import { addDays } from './dates';
import { getGuessScore } from './rules';
import { findAllShortestPaths } from './search';
import { statesGraph } from './statesGraph';

const hint = (...guessed: string[]) => findHintStates('Utah', 'Tennessee', guessed);

describe('f3-r2: where the shapes appear', () => {
	it('starts next to the start state', () => {
		expect(hint()).toEqual(['Wyoming', 'Arizona']);
	});

	it('follows the latest guess, even when it is not connected to the start yet', () => {
		expect(hint('Wyoming')).toEqual(['Nebraska', 'South Dakota']);
		expect(hint('Nebraska')).toEqual(['Missouri', 'Iowa']);
	});

	it('skips a guess that does not help', () => {
		expect(hint('Nebraska', 'Montana')).toEqual(['Missouri', 'Iowa']);
	});

	it('goes back towards the start once the target side is done', () => {
		expect(hint('Missouri')).toEqual(['Nebraska', 'Iowa']);
	});

	it('carries on from a detour', () => {
		expect(hint('Nevada', 'Arizona')[0]).toBe('New Mexico');
	});

	it('gives one shape when there is only one neighbor', () => {
		expect(findHintStates('Maine', 'Ohio', [])).toEqual(['New Hampshire']);
	});

	it('has nothing to show once the route is connected', () => {
		expect(hint('Wyoming', 'Nebraska', 'Missouri')).toEqual([]);
	});
});

describe('f3-r3: a fair hint on every daily of a cycle', () => {
	it('always has a shape that helps, and a decoy that never scores green', () => {
		let day = '2027-01-01';
		for (let i = 0; i < 465; i++, day = addDays(day, 1)) {
			const { start, target, shortestPath } = getGeneratedPuzzle(day);
			const paths = findAllShortestPaths(start, target);
			const guessed: string[] = [];
			// following the shape that helps finishes in the best number of guesses
			for (let left = shortestPath.length - 2; left > 0; left--) {
				const shapes = findHintStates(start, target, guessed);
				const helpful = findHelpfulStates(start, target, guessed);
				expect(helpful, `${day} after ${guessed}`).toContain(shapes[0]);
				for (const shape of shapes) {
					expect(statesGraph).toHaveProperty([shape]);
					if (!helpful.includes(shape)) {
						expect(getGuessScore(shape, paths), `${day}: ${shape}`).not.toBe('green');
					}
				}
				guessed.push(shapes[0]);
			}
			expect(findHintStates(start, target, guessed)).toEqual([]);
		}
	});
});

describe('f3-r4: keepHintStates', () => {
	const keep = (...guessed: string[]) =>
		keepHintStates(['Missouri', 'Iowa'], 'Utah', 'Tennessee', guessed);

	it('keeps the shape that helps after the wrong one is named', () => {
		expect(keep('Nebraska', 'Iowa')).toEqual(['Missouri']);
	});

	it('clears the decoy after the right one is named', () => {
		expect(keep('Nebraska', 'Missouri')).toEqual([]);
	});

	it('keeps both when the guess was something else', () => {
		expect(keep('Nebraska', 'Maine')).toEqual(['Missouri', 'Iowa']);
	});
});

describe('f3-r7: readUsedHints', () => {
	const none = { hintsUsed: 0, hintStates: [] };

	it('reads what was saved', () => {
		expect(readUsedHints(null)).toEqual(none);
		expect(readUsedHints({ hintsUsed: 1, hintStates: ['Ohio'] })).toEqual({
			hintsUsed: 1,
			hintStates: ['Ohio']
		});
	});

	it.each([
		{ hintsUsed: 'lots' },
		{ hintsUsed: -1 },
		{ hintsUsed: null },
		{ hintStates: ['Ohio'] }
	])('ignores a damaged count: %o', (saved) => expect(readUsedHints(saved)).toEqual(none));

	it.each([{ hintStates: 'Ohio' }, { hintStates: ['Narnia', 'constructor', 7, null] }, {}])(
		'keeps the hint used but drops damaged shapes: %o',
		(saved) => {
			expect(readUsedHints({ hintsUsed: 1, ...saved })).toEqual({ hintsUsed: 1, hintStates: [] });
		}
	);
});
