// tests for practice puzzles

import { describe, expect, it } from 'vitest';
import { getRandomStatePair, getRegionStatePair } from './practice';
import { getRegionPool, regionNames } from './regions';
import { findShortestPath } from './search';
import { statesGraph } from './statesGraph';

describe('getRandomStatePair', () => {
	it('always picks 2 to 5 states in between on the current graph', () => {
		for (let i = 0; i < 300; i++) {
			const { start, target, length } = getRandomStatePair();
			expect(start).not.toBe(target);
			expect(length).toBeGreaterThanOrEqual(2);
			expect(length).toBeLessThanOrEqual(5);
			expect(findShortestPath(start, target, statesGraph)!.length - 2).toBe(length);
		}
	});
});

describe('f4-r4: getRegionStatePair', () => {
	it.each(regionNames)('plays every %s puzzle once before one comes back', (region) => {
		const all = getRegionPool(region).map((pair) => [...pair].sort().join());
		for (let round = 0; round < 2; round++) {
			const played = all.map(() => {
				const { start, target } = getRegionStatePair(region);
				return [start, target].sort().join();
			});
			expect(played.sort()).toEqual([...all].sort());
		}
	});
});
