// the field notebook map: fog of war, marks and the route drawing at the end of a game (spec f1)

import { expect, test, type Page } from '@playwright/test';
import {
	OPTIMAL_GUESSES,
	closeModal,
	guess,
	mainButton,
	openDaily,
	openDialog,
	toggleGameMode
} from './helpers';

// a longer way from utah to tennessee: nevada isn't needed, so the route itself has 4 states
const LONG_WAY = ['Nevada', 'Arizona', 'New Mexico', 'Oklahoma', 'Missouri'];
const LOSING = ['Maine', 'Florida', 'Oregon', 'Vermont', 'Texas', 'Idaho'];

const yourRoute = (page: Page) => page.getByTestId('your-route');
const bestRoute = (page: Page) => page.getByTestId('best-route');
const drawing = (page: Page) => page.locator('[data-testid="map-routes"].revealing');

// Function to list what is drawn on the map, e.g. ['start', 'target', 'guess']
async function roles(page: Page): Promise<string[]> {
	return page
		.locator('[data-testid="map-fills"] path')
		.evaluateAll((paths) => paths.map((path) => path.getAttribute('data-role')!).sort());
}

test('f1-r2: the fog gives nothing away', async ({ page }) => {
	await openDaily(page);
	expect(await roles(page)).toEqual(['start', 'target']);
	await expect(page.getByTestId('map-outline').locator('path')).toHaveCount(2);
	await expect(page.getByTestId('map-borders').locator('path')).toHaveCount(2);
	// nothing on the map names a state, not even for a screen reader
	const markup = await page.getByTestId('map').evaluate((svg) => svg.outerHTML);
	expect(markup).not.toMatch(/Wyoming|Nebraska|Missouri/);

	await guess(page, 'Wyoming');
	await expect.poll(() => roles(page)).toEqual(['guess', 'start', 'target']);
});

test('f1-r3: the start and the target have their own marks', async ({ page }) => {
	await openDaily(page);
	const shapes = await Promise.all(
		['start-mark', 'target-mark'].map((id) =>
			page.getByTestId(id).evaluate((mark) => mark.innerHTML.replace(/var\([^)]*\)/g, ''))
		)
	);
	expect(shapes[0]).not.toBe(shapes[1]); // different shapes, not only different colors
});

test('f1-r3: small states are shaded like every other guess, with finer lines', async ({
	page
}) => {
	await openDaily(page);
	for (const state of ['Texas', 'Vermont', 'Rhode Island']) await guess(page, state);
	const fills = await page
		.locator('[data-role="guess"]')
		.evaluateAll((paths) => paths.map((path) => path.getAttribute('fill')).sort());
	expect(fills).toEqual(['url(#hatch-guess)', 'url(#hatch-guess-fine)', 'url(#hatch-guess-fine)']);
	await expect(page.locator('#hatch-guess-fine')).toHaveCount(1); // a missing pattern draws nothing
});

test('f1-r4: the best possible game draws one route, then shows the result', async ({ page }) => {
	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);

	await expect(drawing(page)).toHaveCount(1);
	await expect(openDialog(page)).toHaveCount(0); // not over the drawing
	await expect(yourRoute(page)).toHaveCount(1);
	await expect(bestRoute(page)).toHaveCount(0);

	await expect(openDialog(page).getByText('Congratulations!')).toBeVisible();
	await expect(drawing(page)).toHaveCount(0);
	await closeModal(page);
	await expect(page.getByTestId('route-key')).toHaveText('your route: 3 states');
});

test('f1-r4: a longer win draws your route and the best one', async ({ page }) => {
	await openDaily(page);
	for (const state of LONG_WAY) await guess(page, state);

	await expect(yourRoute(page)).toHaveCount(1);
	await expect(bestRoute(page)).toHaveCount(1);
	await closeModal(page);
	await expect(page.getByTestId('route-key').locator('li')).toHaveText([
		'your route: 4 states',
		'best route: 3 states'
	]);
	// the states you missed (wyoming and nebraska) are drawn without shading
	expect((await roles(page)).filter((role) => role === 'missed')).toHaveLength(2);
	await expect(page.locator('[data-role="missed"]').first()).toHaveAttribute('fill', 'none');
});

test('f1-r4: a loss only draws the best route', async ({ page }) => {
	await openDaily(page);
	for (const state of LOSING) await guess(page, state);

	await expect(bestRoute(page)).toHaveCount(1);
	await expect(yourRoute(page)).toHaveCount(0);
	await expect(openDialog(page).getByText('Better luck next time!')).toBeVisible();
	expect((await roles(page)).filter((role) => role === 'missed')).toHaveLength(3);
});

for (const how of ['a tap', 'a key'] as const) {
	test(`f1-r4: ${how} skips the drawing`, async ({ page }) => {
		await openDaily(page);
		for (const state of LONG_WAY) await guess(page, state);
		await expect(drawing(page)).toHaveCount(1);

		if (how === 'a tap') await page.getByTestId('map').click({ position: { x: 5, y: 5 } });
		else await page.keyboard.press('Escape');

		// the full drawing takes 2.4s
		await expect(openDialog(page)).toHaveCount(1, { timeout: 1_000 });
		await expect(drawing(page)).toHaveCount(0);
	});
}

test('f1-r4: starting practice during the drawing never shows a result', async ({ page }) => {
	await openDaily(page);
	for (const state of LONG_WAY) await guess(page, state);
	await expect(drawing(page)).toHaveCount(1);
	await mainButton(page).click(); // practice

	await expect(page.getByText('your journy now is...')).toBeVisible();
	await expect(page.getByTestId('map-routes')).toHaveCount(0);
	await page.waitForTimeout(2_600); // longer than the whole drawing
	await expect(openDialog(page)).toHaveCount(0);
});

test('f1-r4: a reload shows the finished map without drawing it again', async ({ page }) => {
	await openDaily(page);
	for (const state of LONG_WAY) await guess(page, state);
	await expect(openDialog(page)).toHaveCount(1);
	await closeModal(page);

	await page.reload();
	await expect(yourRoute(page)).toHaveCount(1);
	await expect(bestRoute(page)).toHaveCount(1);
	await expect(drawing(page)).toHaveCount(0);
});

test('f1-r4: practice draws the routes too, and a new puzzle clears them', async ({ page }) => {
	await openDaily(page);
	await toggleGameMode(page);
	const states = ['Maine', 'Florida', 'Oregon', 'Vermont', 'Michigan', 'Idaho', 'Texas'];
	for (const state of [...states, 'Nevada', 'Kansas', 'Georgia', 'Montana']) {
		// the puzzle is random, so stop as soon as the game is over
		if (await page.getByTestId('map-routes').count()) break;
		await guess(page, state);
	}
	await expect(page.getByTestId('map-routes')).toHaveCount(1);
	await closeModal(page);
	await mainButton(page).click(); // play again
	await expect(page.getByTestId('map-routes')).toHaveCount(0);
});

test.describe('with less motion', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });

	test('f1-r5: the routes are simply there', async ({ page }) => {
		await openDaily(page);
		for (const state of LONG_WAY) await guess(page, state);
		await expect(yourRoute(page)).toHaveCount(1);
		await expect(drawing(page)).toHaveCount(0);
		await expect(openDialog(page)).toHaveCount(1, { timeout: 1_500 });
	});
});

test('f1-r6: a win buzzes once on phones that can, and a loss does not', async ({ page }) => {
	await page.addInitScript(() => {
		const buzzes: unknown[] = [];
		Object.assign(window, { buzzes });
		navigator.vibrate = (pattern) => buzzes.push(pattern) > 0;
	});
	const buzzes = () => page.evaluate(() => (window as unknown as { buzzes: [] }).buzzes.length);

	await openDaily(page);
	for (const state of LOSING) await guess(page, state);
	await expect(openDialog(page)).toHaveCount(1);
	expect(await buzzes()).toBe(0);

	await page.evaluate(() => localStorage.clear());
	await page.reload();
	for (const state of OPTIMAL_GUESSES) await guess(page, state);
	await expect(openDialog(page)).toHaveCount(1);
	expect(await buzzes()).toBe(1);
});
