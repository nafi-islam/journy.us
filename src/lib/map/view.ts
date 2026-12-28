// which part of the map is shown: the whole country, or zoomed in on some states (practice by region)

import { MAP_HEIGHT, MAP_WIDTH, mapStates } from './mapData';

export interface MapView {
	x: number;
	y: number;
	width: number;
	height: number;
	scale: number; // 1 = the whole map. pens and marks are multiplied by it, so they never grow
}

export const wholeMap: MapView = { x: 0, y: 0, width: MAP_WIDTH, height: MAP_HEIGHT, scale: 1 };

// Function to frame some states with a margin, keeping the shape of the map
export function frameStates(names: string[]): MapView {
	const xs: number[] = [];
	const ys: number[] = [];
	for (const state of mapStates) {
		if (!names.includes(state.name)) continue;
		// the paths only have absolute x,y points
		for (const [, x, y] of state.path.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) {
			xs.push(Number(x));
			ys.push(Number(y));
		}
	}
	const [left, right, top, bottom] = [
		Math.min(...xs),
		Math.max(...xs),
		Math.min(...ys),
		Math.max(...ys)
	];
	const margin = 1.1;
	const scale = Math.min(
		1,
		margin * Math.max((right - left) / MAP_WIDTH, (bottom - top) / MAP_HEIGHT)
	);
	const [width, height] = [MAP_WIDTH * scale, MAP_HEIGHT * scale];
	return {
		x: (left + right - width) / 2,
		y: (top + bottom - height) / 2,
		width,
		height,
		scale
	};
}
