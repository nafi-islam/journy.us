import { describe, expect, it } from 'vitest';
import { findDistance, findFogStates, findFurthestState, readUsedHints } from './hints';
import { statesGraph } from './statesGraph';

const states = Object.keys(statesGraph);

describe('f3-r2: findDistance', () => {
	it('counts borders, so a neighbor is 1 away', () => {
		expect(findDistance('Missouri', 'Tennessee')).toBe(1);
		expect(findDistance('Utah', 'Tennessee')).toBe(4);
		expect(findDistance('Maine', 'Maine')).toBe(0);
	});

	it('is the same both ways and drops by one towards the target, for every pair', () => {
		for (const from of states) {
			for (const target of states) {
				if (from === target) continue;
				const distance = findDistance(from, target)!;
				expect(findDistance(target, from)).toBe(distance);
				const closest = Math.min(...statesGraph[from].map((next) => findDistance(next, target)!));
				expect(closest).toBe(distance - 1);
			}
		}
	});
});

describe('f3-r3: findFurthestState', () => {
	const furthest = (...guessed: string[]) => findFurthestState('Utah', 'Tennessee', guessed);

	it('is the start with no guesses, or when none connect to it', () => {
		expect(furthest()).toBe('Utah');
		expect(furthest('Missouri', 'Maine')).toBe('Utah');
	});

	it('is the connected guess closest to the target, in any guess order', () => {
		expect(furthest('Wyoming', 'Nebraska')).toBe('Nebraska');
		expect(furthest('Nebraska', 'Wyoming')).toBe('Nebraska');
		expect(furthest('Wyoming', 'Nebraska', 'Idaho')).toBe('Nebraska');
	});

	it('gives a tie to the most recent guess', () => {
		expect(findDistance('Wyoming', 'Tennessee')).toBe(findDistance('Colorado', 'Tennessee'));
		expect(furthest('Wyoming', 'Colorado')).toBe('Colorado');
		expect(furthest('Colorado', 'Wyoming')).toBe('Wyoming');
	});
});

describe('f3-r3: findFogStates', () => {
	it('leaves out the states already on the map', () => {
		const known = ['Utah', 'Tennessee', 'Wyoming', 'Colorado'];
		expect(findFogStates('Wyoming', known).sort()).toEqual([
			'Idaho',
			'Montana',
			'Nebraska',
			'South Dakota'
		]);
	});

	it('is empty once every neighbor is named', () => {
		expect(findFogStates('Maine', ['New Hampshire'])).toEqual([]);
	});
});

describe('f3-r6: readUsedHints', () => {
	it('reads what was saved', () => {
		expect(readUsedHints(null)).toEqual({ hintsUsed: 0, fogLiftedFrom: null });
		expect(readUsedHints({ hintsUsed: 1 })).toEqual({ hintsUsed: 1, fogLiftedFrom: null });
		expect(readUsedHints({ hintsUsed: 2, fogLiftedFrom: 'Ohio' })).toEqual({
			hintsUsed: 2,
			fogLiftedFrom: 'Ohio'
		});
	});

	it.each([{ hintsUsed: 'lots' }, { hintsUsed: -1 }, { fogLiftedFrom: 'constructor' }])(
		'ignores damaged values: %o',
		(saved) => {
			expect(readUsedHints(saved)).toEqual({ hintsUsed: 0, fogLiftedFrom: null });
		}
	);
});
