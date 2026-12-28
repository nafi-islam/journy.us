// the hint: two unnamed shapes, one a day, never changes the game and always shows in the share (spec f3)

import { expect, test, type Page } from '@playwright/test';
import {
	OPTIMAL_GUESSES,
	TEST_DATE_KEY,
	captureClipboard,
	closeModal,
	guess,
	guessChips,
	mainButton,
	openDaily,
	openDialog,
	readCopied,
	readStorage,
	toggleGameMode
} from './helpers';
import { statesGraph } from '../../src/lib/engine/statesGraph';

const hintButton = (page: Page) => page.getByRole('button', { name: 'hint', exact: true });
const shapes = (page: Page) => page.locator('[data-testid="map-hint"] path');
const savedToday = async (page: Page) =>
	(await readStorage(page, 'journyDailyStats'))?.[TEST_DATE_KEY];

test('f3-r1, r2: one tap shows two shapes next to the latest guess', async ({ page }) => {
	await openDaily(page);
	await expect(shapes(page)).toHaveCount(0);
	await guess(page, 'Nebraska');
	await hintButton(page).click();
	await expect(shapes(page)).toHaveCount(2);
	await expect(hintButton(page)).toBeDisabled();
	expect((await savedToday(page)).hintStates).toEqual(['Missouri', 'Iowa']);
	await expect(mainButton(page)).toHaveText('Guess (2 / 6)'); // it doesn't cost a guess

	// naming the right one clears both, and there's no second hint
	await guess(page, 'Missouri');
	await expect(shapes(page)).toHaveCount(0);
	await expect(hintButton(page)).toBeDisabled();
	await hintButton(page).click({ force: true });
	await expect(shapes(page)).toHaveCount(0);
	expect((await savedToday(page)).hintsUsed).toBe(1);
});

test('f3-r2: the hint works before the first guess', async ({ page }) => {
	await openDaily(page);
	await hintButton(page).click();
	await expect(shapes(page)).toHaveCount(2);
	await page.reload();
	await expect(shapes(page)).toHaveCount(2);
	await expect(guessChips(page)).toHaveCount(0);
});

test('f3-r4: after the wrong choice, the shape that helps stays', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Nebraska');
	await hintButton(page).click();
	await guess(page, 'Maine'); // something else changes nothing
	await expect(shapes(page)).toHaveCount(2);
	await guess(page, 'Iowa');
	await expect(shapes(page)).toHaveCount(1);
	expect((await savedToday(page)).hintStates).toEqual(['Missouri']);
});

test('f3-r8: the shapes look the same and are never named', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Nebraska');
	await hintButton(page).focus(); // with the keyboard (safari doesn't focus a clicked button)
	await page.keyboard.press('Enter');
	await expect(shapes(page)).toHaveCount(2);
	const looks = await shapes(page).evaluateAll((paths) =>
		paths.map((path) =>
			path
				.getAttributeNames()
				.filter((name) => name !== 'd')
				.map((name) => `${name}=${path.getAttribute(name)}`)
				.join()
		)
	);
	expect(looks[0]).toBe(looks[1]);
	expect(await page.getByTestId('map-frame').innerHTML()).not.toMatch(/Missouri|Iowa/);
	await expect(page.getByTestId('hint-status')).toHaveText('2 shapes are sketched on the map');
	await expect(hintButton(page)).toBeFocused();
});

test.describe('on a short phone', () => {
	test.use({ viewport: { width: 375, height: 560 } });

	test('f3-r1: using the hint brings the map back into view', async ({ page }) => {
		await openDaily(page);
		await guess(page, 'Wyoming');
		await page.evaluate(() => window.scrollTo(0, 400)); // the map is scrolled away
		await expect(page.getByTestId('map-frame')).not.toBeInViewport({ ratio: 0.9 });
		await hintButton(page).click();
		await expect(page.getByTestId('map-frame')).toBeInViewport({ ratio: 1 });
	});
});

test('f3-r5, r6: the hint costs nothing, and the share shows it', async ({ page }) => {
	await captureClipboard(page);
	await openDaily(page);
	await guess(page, 'Wyoming');
	await hintButton(page).click();
	await guess(page, 'Nebraska');
	await guess(page, 'Missouri');

	await expect(openDialog(page)).toContainText('nobody can do it in fewer');
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect
		.poll(() => readCopied(page))
		.toBe('journy #657 3/6 💡\n🟩🟩🟩\nhttps://www.journy.us/');
	expect((await readStorage(page, 'journyStats'))[TEST_DATE_KEY]).toEqual({
		won: true,
		guessCount: 3,
		shortestPathLength: 3,
		isDaily: true,
		hintsUsed: 1
	});

	// the button leaves with the game, and a reload doesn't lose the 💡
	await closeModal(page);
	await expect(hintButton(page)).toHaveCount(0);
	await page.reload();
	await expect(mainButton(page)).toHaveText('Practice');
	expect((await readStorage(page, 'journyStats'))[TEST_DATE_KEY].hintsUsed).toBe(1);
});

test('f3-r4: the shapes go away when the game is lost', async ({ page }) => {
	await openDaily(page);
	await hintButton(page).click();
	for (const state of ['Maine', 'Vermont', 'Florida', 'Georgia', 'Oregon'])
		await guess(page, state);
	await expect(shapes(page)).toHaveCount(2);
	await guess(page, 'Washington');
	await expect(mainButton(page)).toHaveText('Practice');
	await expect(shapes(page)).toHaveCount(0);
});

test('f3-r7: a reload and a visit to practice keep the hint', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Nebraska');
	await hintButton(page).click();
	await page.reload();
	await expect(shapes(page)).toHaveCount(2);
	await expect(hintButton(page)).toBeDisabled();
	await toggleGameMode(page);
	await expect(shapes(page)).toHaveCount(0);
	await expect(hintButton(page)).toBeEnabled();
	await toggleGameMode(page);
	await expect(shapes(page)).toHaveCount(2);
	await expect(hintButton(page)).toBeDisabled();
});

test('f3-r7: damaged hint data is ignored', async ({ page }) => {
	await page.addInitScript((day) => {
		const progress = { guessedStates: ['Wyoming'], guessCount: 1, won: false };
		const damaged = { ...progress, hintsUsed: 'lots', hintStates: 'Narnia' };
		localStorage.setItem('journyDailyStats', JSON.stringify({ [day]: damaged }));
	}, TEST_DATE_KEY);
	await openDaily(page);
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']);
	await expect(shapes(page)).toHaveCount(0);
	await hintButton(page).click();
	await expect(shapes(page)).toHaveCount(2);
});

test('f3: a game without a hint is saved exactly as before', async ({ page }) => {
	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);
	await expect(openDialog(page)).toHaveCount(1);
	expect(await savedToday(page)).toEqual({
		guessedStates: OPTIMAL_GUESSES,
		guessCount: 3,
		won: true,
		resultSeen: true
	});
});

test('f3-r9: practice has more than one hint, and never touches the daily', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Wyoming');

	// practice picks its start and target at random: make it pick utah and tennessee
	const states = Object.keys(statesGraph);
	const picks = ['Utah', 'Tennessee'].map((state) => (states.indexOf(state) + 0.5) / states.length);
	await page.evaluate((values) => {
		let calls = 0;
		Math.random = () => values[calls++ % 2];
	}, picks);
	await toggleGameMode(page);
	await expect(page.getByText('to go from')).toContainText('Utah');

	await guess(page, 'Nebraska');
	await hintButton(page).click();
	await expect(shapes(page)).toHaveCount(2);
	await expect(hintButton(page)).toBeDisabled(); // one at a time
	await guess(page, 'Missouri');
	await expect(shapes(page)).toHaveCount(0);
	await hintButton(page).click(); // and as many as you like
	await expect(shapes(page)).toHaveCount(2);

	await toggleGameMode(page);
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']);
	await expect(shapes(page)).toHaveCount(0);
	await expect(hintButton(page)).toBeEnabled();
	expect((await savedToday(page)).hintsUsed).toBeUndefined();
});
