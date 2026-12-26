/**
 * Builds the map data used by Map.svelte: one svg path (and a centroid) per state.
 * v1 downloaded us-atlas from a cdn and projected it with d3 in the browser on every visit.
 * v2 does the same work once, here, and commits the result (src/lib/map/mapData.ts).
 * v3 also makes the lines look drawn by hand here, so the browser never runs an svg filter.
 *
 * usage: npm run map   (only needed if the projection or the source data changes)
 */

import { readFileSync, writeFileSync } from 'fs';
import { createRequire } from 'module';
import { geoAlbersUsa, geoPath } from 'd3-geo';
import { feature, merge } from 'topojson-client';
import { presimplify, quantile, simplify } from 'topojson-simplify';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, MultiPolygon, Polygon, Topology } from 'topojson-specification';
import { statesGraph } from '../src/lib/engine/statesGraph';

type StateFeature = Feature<Geometry, { name: string }>;

const require = createRequire(import.meta.url);
const source = JSON.parse(
	readFileSync(require.resolve('us-atlas/states-10m.json'), 'utf8')
) as Topology<{ states: GeometryCollection<{ name: string }> }>;

// 1:10m detail is far more than a ~550px map needs. simplifying the topology (not each shape)
// keeps shared borders identical, so neighbors never show gaps. keep 12% of the points
const presimplified = presimplify(source);
const topology = simplify(presimplified, quantile(presimplified, 0.12)) as typeof source;

// same projection as v1 (Map.svelte): 960 x 600 viewBox
const WIDTH = 960;
const HEIGHT = 600;
const projection = geoAlbersUsa().scale(1250).translate([480, 300]);
const pathGenerator = geoPath(projection).digits(1); // 0.1px precision keeps the file small

// how far the pencil strays from the real line, and how often a long straight line gets a point
const WOBBLE = 0.9;
const STEP = 9;

type Point = [number, number];

// Function to get a smooth wave from a position. it only depends on where the point is, so two
// states that share a border get exactly the same wobbly line (no gaps, no overlaps)
function wave(x: number, y: number, seed: number): number {
	return (
		Math.sin(x / 31 + seed) +
		Math.sin(y / 27 + seed * 2) +
		0.7 * Math.sin((x + y) / 14 + seed * 3) +
		0.5 * Math.sin((x - y) / 9 + seed)
	);
}

// Function to add points along a line. it always works from the same end, so a border comes out
// the same whichever state it's drawn for
function split(from: Point, to: Point): Point[] {
	const flip = from[0] > to[0] || (from[0] === to[0] && from[1] > to[1]);
	const [a, b] = flip ? [to, from] : [from, to];
	const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
	const points: Point[] = [];
	for (let i = 1; i < count; i++) {
		points.push([a[0] + ((b[0] - a[0]) * i) / count, a[1] + ((b[1] - a[1]) * i) / count]);
	}
	return flip ? points.reverse() : points;
}

// Function to redraw an svg path as if by hand
function drawByHand(path: string, amount = WOBBLE, seed = 1): string {
	return path.replace(/M[^MZ]+Z/g, (ring) => {
		const corners = ring
			.slice(1, -1)
			.split('L')
			.map((point) => point.split(',').map(Number) as Point);
		corners.push(corners[0]);

		const points = corners.flatMap((corner, i) =>
			i === 0 ? [corner] : [...split(corners[i - 1], corner), corner]
		);
		const drawn = points
			.map(([x, y]) => [x + amount * wave(x, y, seed), y + amount * wave(y, x, seed + 1)])
			.map(([x, y]) => `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`)
			.filter((point, i, all) => point !== all[i - 1]);
		return `M${drawn.join('L')}Z`;
	});
}

// route lines and marks go through the middle of a state. these states have an odd shape, so their
// mathematical middle looks wrong (or is in the water)
const CENTERS: Record<string, Point> = {
	California: [92, 318],
	Florida: [787, 508],
	Louisiana: [578, 478],
	Michigan: [690, 222]
};

// states too small to hold the start / target mark: the mark sits beside them, on a short line
const MARKS: Record<string, Point> = {
	'Rhode Island': [44, 30],
	Connecticut: [22, 52],
	Massachusetts: [58, 4],
	'New Hampshire': [54, 26],
	Vermont: [-34, -50],
	'New Jersey': [48, 22],
	Delaware: [50, 26],
	Maryland: [58, 48]
};

// Function to read a state's name from the source data
function nameOf(geometry: { properties?: object }): string {
	return (geometry.properties as { name: string }).name;
}

const lower48 = topology.objects.states.geometries.filter(
	(geometry) => nameOf(geometry) in statesGraph
);
const states = feature(topology, {
	type: 'GeometryCollection',
	geometries: lower48
} as GeometryCollection<{ name: string }>) as FeatureCollection<Geometry, { name: string }>;

const mapStates = states.features
	.map((state: StateFeature) => {
		const { name } = state.properties;
		const [x, y] = CENTERS[name] ?? pathGenerator.centroid(state);
		const center = [Math.round(x), Math.round(y)] as Point;
		const mark = MARKS[name];
		return {
			name,
			path: drawByHand(pathGenerator(state)!),
			center,
			...(mark && { mark: [center[0] + mark[0], center[1] + mark[1]] as Point })
		};
	})
	.sort((a, b) => a.name.localeCompare(b.name));

const missing = Object.keys(statesGraph).filter((name) => !mapStates.some((s) => s.name === name));
if (missing.length > 0) throw new Error(`map is missing graph states: ${missing.join(', ')}`);

// the outline of the country (dc is included so it doesn't leave a hole)
const country = merge(
	topology,
	topology.objects.states.geometries.filter(
		(geometry) => nameOf(geometry) in statesGraph || nameOf(geometry) === 'District of Columbia'
	) as (Polygon | MultiPolygon)[]
);
const outline = pathGenerator(country)!;

const output = `// generated by \`npm run map\` (scripts/build-map.ts) from us-atlas states-10m. do not edit by hand

export interface MapState {
	name: string;
	path: string; // svg path in the ${WIDTH} x ${HEIGHT} viewBox, drawn by hand (see build-map.ts)
	center: [number, number]; // where routes and marks go
	mark?: [number, number]; // small states only: where the start / target mark goes instead
}

export const MAP_WIDTH = ${WIDTH};
export const MAP_HEIGHT = ${HEIGHT};

// the outline of the lower 48, sketched twice (the second pass is a little off, like a pencil)
// prettier-ignore
export const mapOutline = ${JSON.stringify([drawByHand(outline), drawByHand(outline, 1.5, 4)])};

// prettier-ignore
export const mapStates: MapState[] = ${JSON.stringify(mapStates, null, '\t')};
`;

writeFileSync('src/lib/map/mapData.ts', output);
console.log(
	`✅ wrote ${mapStates.length} states to src/lib/map/mapData.ts (${(output.length / 1024).toFixed(0)} kb)`
);
