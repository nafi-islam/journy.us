// tests for the hand-drawn map data and the route lines

import { describe, expect, it } from 'vitest';
import { statesGraph } from '../engine/statesGraph';
import { MAP_HEIGHT, MAP_WIDTH, mapStates } from './mapData';
import { routePath } from './routes';

// Function to list the points of an svg path
function points(path: string): string[] {
	return path.match(/-?[\d.]+,-?[\d.]+/g) ?? [];
}

describe('mapData', () => {
	it('has exactly the 48 states of the graph', () => {
		expect(mapStates.map((state) => state.name).sort()).toEqual(Object.keys(statesGraph).sort());
	});

	it('gives neighbors the exact same hand-drawn border (no gaps)', () => {
		const byName = new Map(mapStates.map((state) => [state.name, new Set(points(state.path))]));
		for (const [state, neighbors] of Object.entries(statesGraph)) {
			for (const neighbor of neighbors) {
				const shared = [...byName.get(state)!].filter((p) => byName.get(neighbor)!.has(p));
				expect(shared.length, `${state} - ${neighbor}`).toBeGreaterThanOrEqual(2);
			}
		}
	});

	it('keeps every center and mark on the map', () => {
		for (const { name, center, mark } of mapStates) {
			for (const [x, y] of [center, mark ?? center]) {
				expect(x > 20 && x < MAP_WIDTH - 20 && y > 20 && y < MAP_HEIGHT - 20, name).toBe(true);
			}
		}
	});
});

describe('routePath', () => {
	it('starts and ends in the middle of the first and last state', () => {
		const [iowa, ohio] = ['Iowa', 'Ohio'].map((n) => mapStates.find((s) => s.name === n)!.center);
		const path = routePath(['Iowa', 'Illinois', 'Indiana', 'Ohio']);
		expect(path.startsWith(`M${iowa[0]},${iowa[1]}C`)).toBe(true);
		expect(path.endsWith(` ${ohio[0]} ${ohio[1]}`)).toBe(true);
		expect(path.match(/C/g)).toHaveLength(3);
	});

	it('is empty when there is nothing to draw', () => {
		expect(routePath([])).toBe('');
		expect(routePath(['Iowa'])).toBe('');
		expect(routePath(['Narnia', 'Iowa'])).toBe('');
	});
});
