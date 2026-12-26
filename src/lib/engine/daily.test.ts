// tests for the daily puzzle (generated from the date)

import { describe, expect, it } from 'vitest';
import { addDays } from './dates';
import { findShortestPath } from './search';
import { statesGraph } from './statesGraph';
import {
	MAX_STATES_BETWEEN,
	MIN_STATES_BETWEEN,
	REPEAT_WINDOW,
	getDailyPool,
	getGeneratedPuzzle,
	getTodayKey,
	hashString
} from './daily';

// Function to get a pair's key that ignores direction (a -> b is the same pair as b -> a)
function pairKey(start: string, target: string): string {
	return [start, target].sort().join('|');
}

// the first day that was generated instead of read from v1's puzzle file (v2 cutover)
const FIRST_GENERATED_DAY = '2026-11-01';

describe('getTodayKey', () => {
	it("is the player's local date, right up to midnight", () => {
		expect(getTodayKey(new Date(2027, 0, 23, 0, 0, 0))).toBe('2027-01-23');
		expect(getTodayKey(new Date(2027, 0, 23, 23, 59, 59))).toBe('2027-01-23');
		expect(getTodayKey(new Date(2027, 0, 24, 0, 0, 0))).toBe('2027-01-24');
	});
});

describe('getDailyPool', () => {
	it('has every pair with 3 to 5 states in between, each pair once', () => {
		const pool = getDailyPool();
		expect(pool).toHaveLength(465);
		expect(new Set(pool.map(([a, b]) => pairKey(a, b))).size).toBe(465);
		for (const [a, b] of pool) {
			const between = findShortestPath(a, b, statesGraph)!.length - 2;
			expect(between).toBeGreaterThanOrEqual(MIN_STATES_BETWEEN);
			expect(between).toBeLessThanOrEqual(MAX_STATES_BETWEEN);
		}
	});
});

describe('getGeneratedPuzzle', () => {
	// pinned puzzles: if one of these changes, every player's daily changed. that should never
	// happen after release (don't touch DAILY_SALT, the pool rules or the shuffle)
	it('is pinned for known dates', () => {
		const pinned = [
			['2026-11-01', 574, 'South Dakota', 'Maryland'],
			['2030-04-06', 1826, 'North Carolina', 'Washington'],
			['2030-04-07', 1827, 'Kentucky', 'Rhode Island'],
			['2031-01-01', 2096, 'Wyoming', 'South Carolina'],
			['2100-01-01', 27298, 'Virginia', 'Utah']
		] as const;
		for (const [dateKey, challengeNumber, start, target] of pinned) {
			expect(getGeneratedPuzzle(dateKey)).toMatchObject({ challengeNumber, start, target });
		}
	});

	it('gives the same two cycles of puzzles as v2.0.1 (930 days from 2026-11-01)', () => {
		let puzzles = '';
		let dateKey = FIRST_GENERATED_DAY;
		for (let i = 0; i < 930; i++) {
			const { start, target } = getGeneratedPuzzle(dateKey);
			puzzles += `${dateKey}:${start}>${target};`;
			dateKey = addDays(dateKey, 1);
		}
		expect(hashString(puzzles)).toBe(632608390);
	});

	it('is the same every time for the same date', () => {
		expect(getGeneratedPuzzle('2031-05-05')).toEqual(getGeneratedPuzzle('2031-05-05'));
	});

	it('makes valid puzzles on the current graph for 4 years (3+ cycles)', () => {
		let dateKey = FIRST_GENERATED_DAY;
		for (let i = 0; i < 1500; i++) {
			const puzzle = getGeneratedPuzzle(dateKey);
			const between = puzzle.shortestPath.length - 2;
			expect(puzzle.shortestPath[0]).toBe(puzzle.start);
			expect(puzzle.shortestPath[puzzle.shortestPath.length - 1]).toBe(puzzle.target);
			expect(between).toBeGreaterThanOrEqual(MIN_STATES_BETWEEN);
			expect(between).toBeLessThanOrEqual(MAX_STATES_BETWEEN);
			dateKey = addDays(dateKey, 1);
		}
	});

	it(`never repeats a pair (either direction) within ${REPEAT_WINDOW} days, across cycles`, () => {
		const lastSeen = new Map<string, number>();
		let dateKey = FIRST_GENERATED_DAY;
		for (let day = 0; day < 2000; day++) {
			const { start, target } = getGeneratedPuzzle(dateKey);
			const key = pairKey(start, target);
			const seen = lastSeen.get(key);
			if (seen !== undefined) {
				expect(day - seen, `${key} repeated on ${dateKey}`).toBeGreaterThan(REPEAT_WINDOW);
			}
			lastSeen.set(key, day);
			dateKey = addDays(dateKey, 1);
		}
	});

	it('uses every pair exactly once per cycle', () => {
		// cycle 4 starts at day index 4 * 465 = 1860 after 2025-04-07
		let dateKey = addDays('2025-04-07', 4 * 465);
		const seen = new Set<string>();
		for (let i = 0; i < 465; i++) {
			const { start, target } = getGeneratedPuzzle(dateKey);
			seen.add(pairKey(start, target));
			dateKey = addDays(dateKey, 1);
		}
		expect(seen.size).toBe(465);
	});

	it('keeps a difficulty mix close to v1 (about 42 / 32 / 26%)', () => {
		// one full cycle uses every pair once, so the mix is exactly the pool's mix
		// (cycle 4 starts at day index 4 * 465 after 2025-04-07)
		const mix = { 3: 0, 4: 0, 5: 0 } as Record<number, number>;
		let dateKey = addDays('2025-04-07', 4 * 465);
		for (let i = 0; i < 465; i++) {
			mix[getGeneratedPuzzle(dateKey).shortestPath.length - 2]++;
			dateKey = addDays(dateKey, 1);
		}
		// the cycle's mix is exactly the pool's mix
		const poolMix = { 3: 0, 4: 0, 5: 0 } as Record<number, number>;
		for (const [a, b] of getDailyPool()) poolMix[findShortestPath(a, b, statesGraph)!.length - 2]++;
		expect(mix).toEqual(poolMix);

		// about 42 / 32 / 26% like v1's json (768 / 599 / 458 of 1,825)
		expect(Math.round((mix[3] / 465) * 100)).toBe(42);
		expect(Math.round((mix[4] / 465) * 100)).toBe(32);
		expect(Math.round((mix[5] / 465) * 100)).toBe(26);
	});
});
