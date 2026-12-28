import { describe, expect, it } from 'vitest';
import { getRegionGraph, getRegionPool, readRegion, regionNames, regions } from './regions';
import { countStatesBetween } from './search';
import { statesGraph } from './statesGraph';

describe('f4: the regions', () => {
	it('cover all 48 states exactly once', () => {
		expect(Object.values(regions).flat().sort()).toEqual(Object.keys(statesGraph).sort());
	});

	it('only keep borders inside the region, both ways', () => {
		for (const region of regionNames) {
			const graph = getRegionGraph(region);
			for (const [state, neighbors] of Object.entries(graph)) {
				for (const neighbor of neighbors) expect(graph[neighbor]).toContain(state);
			}
		}
	});

	it('all is the whole map', () => {
		expect(getRegionGraph('all')).toBe(statesGraph);
	});

	// puzzles with 1, 2, 3 and 4 states in between (the table in the spec)
	it.each([
		['northeast', [14, 7, 2, 0]],
		['midwest', [23, 16, 6, 0]],
		['south', [36, 34, 18, 4]],
		['west', [24, 10, 1, 0]]
	] as const)('f4-r2: %s has the right puzzles', (region, counts) => {
		const between = getRegionPool(region).map(([start, target]) =>
			countStatesBetween(start, target, getRegionGraph(region))
		);
		expect([1, 2, 3, 4].map((n) => between.filter((b) => b === n).length)).toEqual(counts);
		expect(between).toHaveLength(counts.reduce<number>((a, b) => a + b, 0));
	});

	it('f4-r2: 5 puzzles are longer than on the whole map, so they need the region map', () => {
		const longer = regionNames.flatMap((region) =>
			getRegionPool(region).filter(
				([start, target]) =>
					countStatesBetween(start, target, getRegionGraph(region)) !==
					countStatesBetween(start, target)
			)
		);
		expect(longer).toHaveLength(5);
	});

	it('f4-r1: an unknown saved region means the whole map', () => {
		expect(readRegion('west')).toBe('west');
		for (const value of ['all', 'narnia', 'constructor', 7, null, undefined, {}]) {
			expect(readRegion(value)).toBe('all');
		}
	});
});
