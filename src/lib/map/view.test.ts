import { describe, expect, it } from 'vitest';
import { frameStates } from './view';
import { mapStates } from './mapData';
import { regionNames, regions } from '../engine/regions';

describe('f4-r3: frameStates', () => {
	it.each(regionNames)('zooms in on the %s and keeps every state in the frame', (region) => {
		const view = frameStates(regions[region]);
		expect(view.scale).toBeLessThan(0.8);
		expect(view.width / view.height).toBeCloseTo(8 / 5);
		for (const { center, name } of mapStates.filter((s) => regions[region].includes(s.name))) {
			expect(center[0], name).toBeGreaterThan(view.x);
			expect(center[0], name).toBeLessThan(view.x + view.width);
			expect(center[1], name).toBeGreaterThan(view.y);
			expect(center[1], name).toBeLessThan(view.y + view.height);
		}
	});
});
