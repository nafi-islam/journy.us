// practice by region (spec f4): the four u.s. census bureau regions, limited to journy's 48 states
// https://www2.census.gov/geo/pdfs/maps-data/maps/reference/us_regdiv.pdf

import { statesGraph, type StatesGraph } from './statesGraph';
import { findShortestPath } from './search';

// prettier-ignore
export const regions = {
	northeast: [
		'Connecticut', 'Maine', 'Massachusetts', 'New Hampshire', 'New Jersey', 'New York',
		'Pennsylvania', 'Rhode Island', 'Vermont'
	],
	midwest: [
		'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Michigan', 'Minnesota', 'Missouri', 'Nebraska',
		'North Dakota', 'Ohio', 'South Dakota', 'Wisconsin'
	],
	south: [
		'Alabama', 'Arkansas', 'Delaware', 'Florida', 'Georgia', 'Kentucky', 'Louisiana', 'Maryland',
		'Mississippi', 'North Carolina', 'Oklahoma', 'South Carolina', 'Tennessee', 'Texas',
		'Virginia', 'West Virginia'
	],
	west: [
		'Arizona', 'California', 'Colorado', 'Idaho', 'Montana', 'Nevada', 'New Mexico', 'Oregon',
		'Utah', 'Washington', 'Wyoming'
	]
};

export type Region = keyof typeof regions;
export type RegionChoice = Region | 'all';

export const regionNames = Object.keys(regions) as Region[];

// Function to read a saved or picked region (anything unknown means the whole map)
export function readRegion(value: unknown): RegionChoice {
	return regionNames.find((region) => region === value) ?? 'all';
}

// Function to get the map a region is played on: its states and the borders between them
export function getRegionGraph(choice: RegionChoice): StatesGraph {
	if (choice === 'all') return statesGraph;
	const states = regions[choice];
	return Object.fromEntries(
		states.map((state) => [
			state,
			statesGraph[state].filter((neighbor) => states.includes(neighbor))
		])
	);
}

// Function to list every puzzle of a region: each pair once, with at least two states in
// between (like the whole map). one is too easy when the region is zoomed in
export function getRegionPool(region: Region): [string, string][] {
	const graph = getRegionGraph(region);
	const states = regions[region];
	return states.flatMap((start, i) =>
		states
			.slice(i + 1)
			.filter((target) => findShortestPath(start, target, graph)!.length > 3)
			.map((target): [string, string] => [start, target])
	);
}
