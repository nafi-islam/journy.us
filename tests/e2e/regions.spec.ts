// practice by region: its own map, its own puzzles, and the daily never notices (spec f4)

import { expect, test, type Page } from '@playwright/test';
import {
	closeModal,
	guess,
	guessChips,
	mainButton,
	mapStates,
	openDaily,
	openDialog,
	readStorage,
	toggleGameMode
} from './helpers';
import {
	getRegionGraph,
	getRegionPool,
	regionNames,
	regions,
	type Region
} from '../../src/lib/engine/regions';
import { findShortestPath } from '../../src/lib/engine/search';
import { statesGraph } from '../../src/lib/engine/statesGraph';

const picker = (page: Page) => page.getByTestId('region-picker');
const picked = (page: Page) => picker(page).getByRole('radio', { checked: true });
const pick = (page: Page, region: string) =>
	picker(page).getByText(region, { exact: true }).click();
const inRegion = (page: Page) =>
	page.locator('[data-testid="map-fills"] path:not([data-role="context"])');

// Function to read the start and target of the puzzle on screen
async function readPuzzle(page: Page): Promise<[string, string]> {
	const text = (await page.getByText('to go from').innerText()).replace(/\s+/g, ' ');
	const [, start, target] = text.match(/to go from (.+) to (.+)/)!;
	return [start.trim(), target.trim()];
}

// Function to open practice in a region
async function openRegion(page: Page, region: Region) {
	await openDaily(page);
	await toggleGameMode(page);
	await pick(page, region);
}

test('f4-r1: the picker is only in practice, and starts with all states', async ({ page }) => {
	await openDaily(page);
	await expect(picker(page)).toHaveCount(0);
	await toggleGameMode(page);
	await expect(picked(page)).toHaveValue('all');
	await expect(mapStates(page)).toHaveCount(48);
	await expect(page.locator('[data-role="context"]')).toHaveCount(0);
	expect(await readStorage(page, 'journySettings')).toBeNull(); // nothing saved until it's used
});

test('f4-r1, r2: every region starts a puzzle inside it', async ({ page }) => {
	await openDaily(page);
	await toggleGameMode(page);
	for (const region of regionNames) {
		await pick(page, region);
		await expect(inRegion(page)).toHaveCount(regions[region].length);
		for (const state of await readPuzzle(page)) expect(regions[region]).toContain(state);
	}
	await pick(page, 'all');
	await expect(page.locator('[data-role="context"]')).toHaveCount(0);
});

test('f4-r2: a state outside the region is explained and costs nothing', async ({ page }) => {
	await openRegion(page, 'west');
	await guess(page, 'Texas');
	await expect(page.getByText("that state isn't in the west")).toBeVisible();
	await expect(guessChips(page)).toHaveCount(0);
	await expect(mainButton(page)).toContainText('Guess (1 /');

	// the suggestions only have states of the region
	await page.getByPlaceholder('Enter a state...').fill('a');
	const suggestions = page.getByRole('option');
	await expect(suggestions.first()).toBeVisible();
	for (const option of await suggestions.allInnerTexts()) {
		expect(regions.west).toContain(option.trim());
	}
	await guess(page, 'Narnia');
	await expect(page.getByText('invalid state name')).toBeVisible();
});

test('f4-r2: a region game can be won, and play again stays in the region', async ({ page }) => {
	await openRegion(page, 'northeast');
	const [start, target] = await readPuzzle(page);
	const route = findShortestPath(start, target, getRegionGraph('northeast'))!;
	await expect(mainButton(page)).toHaveText(`Guess (1 / ${route.length + 1})`); // par + 3
	expect(route.length).toBeGreaterThan(3); // at least two states in between
	for (const state of route.slice(1, -1)) await guess(page, state);
	await expect(openDialog(page)).toContainText('nobody can do it in fewer');
	await openDialog(page).getByRole('button', { name: 'Play Again' }).click();
	await expect(openDialog(page)).toHaveCount(0);
	await expect(picked(page)).toHaveValue('northeast');
	for (const state of await readPuzzle(page)) expect(regions.northeast).toContain(state);
	await expect(guessChips(page)).toHaveCount(0);
});

test('f4-r2: a region game can be lost', async ({ page }) => {
	await openRegion(page, 'south');
	const [start, target] = await readPuzzle(page);
	const route = findShortestPath(start, target, getRegionGraph('south'))!;
	// states that never touch the start can't connect it to the target
	const useless = regions.south.filter(
		(state) => ![start, target].includes(state) && !statesGraph[start].includes(state)
	);
	for (const state of useless.slice(0, route.length + 1)) await guess(page, state);
	await expect(openDialog(page)).toContainText("you didn't make it");
	await closeModal(page);
	await expect(mainButton(page)).toHaveText('Play Again');
	await expect(picker(page)).toBeVisible();
});

test('f4-r3: the marks are never cut off by the zoomed map', async ({ page }) => {
	await openDaily(page);
	// oklahoma to delaware: delaware's flag sits beside it, close to the edge of the south
	const pool = getRegionPool('south');
	const index = pool.findIndex(([a, b]) => a === 'Delaware' && b === 'Oklahoma');
	await toggleGameMode(page);
	await page.evaluate((value) => (Math.random = () => value), (index + 0.5) / pool.length);
	await pick(page, 'south');
	await expect(page.getByText('to go from')).toContainText('Delaware');
	const map = (await page.getByTestId('map').boundingBox())!;
	for (const mark of ['start-mark', 'target-mark']) {
		const box = (await page.getByTestId(mark).boundingBox())!;
		expect(box.x).toBeGreaterThan(map.x);
		expect(box.x + box.width).toBeLessThan(map.x + map.width);
	}
});

test('f4-r1: the picker works with the keyboard', async ({ page }) => {
	await openRegion(page, 'northeast');
	await picked(page).focus();
	await page.keyboard.press('ArrowRight');
	await expect(picked(page)).toHaveValue('midwest');
	await expect(inRegion(page)).toHaveCount(12);
});

test('f4: hints stay inside the region', async ({ page }) => {
	await openRegion(page, 'northeast');
	await page.getByRole('button', { name: 'hint', exact: true }).click();
	const hinted = page.locator('[data-testid="map-hint"] path');
	await expect(hinted.first()).toBeVisible();
	const shapes = await hinted.evaluateAll((paths) => paths.map((path) => path.getAttribute('d')));
	const region = await inRegion(page).evaluateAll((paths) => paths.map((p) => p.getAttribute('d')));
	for (const shape of shapes) expect(region).toContain(shape);
});

test('f4-r1: the region is remembered, and the daily never changes', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Wyoming');
	await toggleGameMode(page);
	await pick(page, 'midwest');
	expect(await readStorage(page, 'journySettings')).toEqual({ practiceRegion: 'midwest' });
	await toggleGameMode(page);
	await expect(page.getByText('to go from')).toHaveText('to go from Utah to Tennessee');
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']);
	await expect(page.getByTestId('map')).toHaveAttribute('viewBox', '0 0 960 600');

	await page.reload();
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']);
	await toggleGameMode(page);
	await expect(picked(page)).toHaveValue('midwest');
	await expect(inRegion(page)).toHaveCount(12);
});

for (const damaged of ['{"practiceRegion":"narnia"}', '[1]', 'not json']) {
	test(`f4: damaged settings mean all states: ${damaged}`, async ({ page }) => {
		await page.addInitScript((value) => localStorage.setItem('journySettings', value), damaged);
		await openDaily(page);
		await toggleGameMode(page);
		await expect(picked(page)).toHaveValue('all');
		await pick(page, 'west');
		expect(await readStorage(page, 'journySettings')).toMatchObject({ practiceRegion: 'west' });
	});
}

test.describe('on a 320px phone', () => {
	test.use({ viewport: { width: 320, height: 640 } });

	test('f4-r3: northeast states are big enough to see', async ({ page }) => {
		await openRegion(page, 'northeast');
		await expect(inRegion(page)).toHaveCount(9);
		const widths = await inRegion(page).evaluateAll((paths) =>
			paths.map((path) => path.getBoundingClientRect().width)
		);
		// rhode island is really that small, so only that one may be under 12px
		expect(widths.filter((width) => width < 12).length).toBeLessThanOrEqual(1);
	});
});
