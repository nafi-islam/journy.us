// hints: opt in, at most two a day, never change the game, and always show in the share (spec f3)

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
	openHeaderModal,
	readCopied,
	readStorage,
	toggleGameMode
} from './helpers';

const hintButton = (page: Page) => page.getByRole('button', { name: 'hint', exact: true });
const confirmButton = (page: Page) => page.getByRole('button', { name: 'use hint' });
const hints = (page: Page) => page.getByTestId('hints');
const fog = (page: Page) => page.locator('[data-testid="map-fills"] [data-role="fog"]');

// Function to use the next hint, including the confirm step
async function applyHint(page: Page) {
	await hintButton(page).click();
	await confirmButton(page).click();
	await expect(confirmButton(page)).toHaveCount(0);
}

test('f3-r1: a hint asks first, and needs a guess', async ({ page }) => {
	await openDaily(page);
	await hintButton(page).click();
	await expect(hints(page)).toContainText('make a guess first');
	await expect(confirmButton(page)).toHaveCount(0);

	await guess(page, 'Wyoming');
	await expect(hints(page)).toContainText('how far?');
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']); // nothing shows before confirming

	await page.getByRole('button', { name: 'not now' }).click();
	await expect(confirmButton(page)).toHaveCount(0);
	const saved = await readStorage(page, 'journyDailyStats');
	expect(saved[TEST_DATE_KEY]).toEqual({ guessedStates: ['Wyoming'], guessCount: 1, won: false });
});

test('f3-r2: how far? shows the distance of past and future guesses', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Wyoming');
	await applyHint(page);
	await expect(guessChips(page)).toHaveText([/Wyoming\s+3 away/]);
	await guess(page, 'Missouri');
	await expect(guessChips(page)).toHaveText([/Wyoming\s+3 away/, /Missouri\s+1 away/]);
	await expect(fog(page)).toHaveCount(0);
});

test('f3-r3: lift the fog outlines the neighbors without naming them', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Wyoming');
	await applyHint(page);
	await applyHint(page);

	await expect(fog(page)).toHaveCount(5); // utah is the start, so it isn't outlined again
	await expect(fog(page).first()).toHaveAttribute('fill', 'none');
	await expect(hints(page)).toContainText('5 unnamed states border Wyoming');
	await expect(hints(page).locator('p')).toBeFocused(); // screen readers hear it
	await expect(hintButton(page)).toHaveCount(0); // two a day
	const markup = await page.locator('main, body').first().innerHTML();
	const game = markup.slice(markup.indexOf('data-testid="map"'), markup.indexOf('guess-chip'));
	expect(game).not.toMatch(/Nebraska|Montana|Idaho|South Dakota|Colorado/);

	// a guess fills in its outline, and the others don't move to the new state
	await guess(page, 'Nebraska');
	await expect(fog(page)).toHaveCount(4);
	await expect(hints(page)).toContainText('4 unnamed states border Wyoming');
});

test.describe('on a short phone', () => {
	test.use({ viewport: { width: 375, height: 560 } });

	test('f3-r3: lifting the fog brings the map back into view', async ({ page }) => {
		await openDaily(page);
		await guess(page, 'Wyoming');
		await applyHint(page);
		await hintButton(page).click();
		await page.evaluate(() => window.scrollTo(0, 400)); // the map is scrolled away
		await expect(page.getByTestId('map-frame')).not.toBeInViewport({ ratio: 0.9 });
		await confirmButton(page).click();
		await expect(page.getByTestId('map-frame')).toBeInViewport({ ratio: 1 });
	});
});

test('f3-r4, r5: hints cost nothing, and the share shows them', async ({ page }) => {
	await captureClipboard(page);
	await openDaily(page);
	await guess(page, 'Wyoming');
	await applyHint(page);
	await applyHint(page);
	await expect(mainButton(page)).toHaveText('Guess (2 / 6)');
	await guess(page, 'Nebraska');
	await guess(page, 'Missouri');

	await expect(openDialog(page)).toContainText('nobody can do it in fewer');
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect
		.poll(() => readCopied(page))
		.toBe('journy #657 3/6 💡💡\n🟩🟩🟩\nhttps://www.journy.us/');
	expect((await readStorage(page, 'journyStats'))[TEST_DATE_KEY]).toEqual({
		won: true,
		guessCount: 3,
		shortestPathLength: 3,
		isDaily: true,
		hintsUsed: 2
	});

	// the hints leave with the game, and a reload doesn't lose the 💡
	await closeModal(page);
	await expect(hints(page)).toHaveCount(0);
	await expect(fog(page)).toHaveCount(0);
	await page.reload();
	await expect(mainButton(page)).toHaveText('Practice');
	expect((await readStorage(page, 'journyStats'))[TEST_DATE_KEY].hintsUsed).toBe(2);
});

test('f3-r6: a reload and a visit to practice keep the hints', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Wyoming');
	await applyHint(page);
	await page.reload();
	await expect(guessChips(page)).toHaveText([/3 away/]);
	await applyHint(page);
	await guess(page, 'Nebraska');

	await page.reload();
	await expect(fog(page)).toHaveCount(4); // still from wyoming, not from nebraska
	await toggleGameMode(page);
	await expect(fog(page)).toHaveCount(0);
	await toggleGameMode(page);
	await expect(fog(page)).toHaveCount(4);
	await expect(hintButton(page)).toHaveCount(0);
});

test('f3-r6: damaged hint data is ignored', async ({ page }) => {
	await page.addInitScript((day) => {
		const progress = { guessedStates: ['Wyoming'], guessCount: 1, won: false };
		const damaged = { ...progress, hintsUsed: 'lots', fogLiftedFrom: 'Narnia' };
		localStorage.setItem('journyDailyStats', JSON.stringify({ [day]: damaged }));
	}, TEST_DATE_KEY);
	await openDaily(page);
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']);
	await expect(fog(page)).toHaveCount(0);
	await applyHint(page);
	await expect(guessChips(page)).toHaveText([/3 away/]);
});

test('f3: a game without hints is saved exactly as before', async ({ page }) => {
	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);
	await expect(openDialog(page)).toHaveCount(1);
	expect((await readStorage(page, 'journyDailyStats'))[TEST_DATE_KEY]).toEqual({
		guessedStates: OPTIMAL_GUESSES,
		guessCount: 3,
		won: true,
		resultSeen: true
	});
	expect(await readStorage(page, 'journyPracticeDistance')).toBeNull();
});

test('f3-r7: practice hints need no confirm step and never touch the daily', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Wyoming');
	await toggleGameMode(page);
	await hintButton(page).click();
	await expect(confirmButton(page)).toHaveCount(0);
	await expect(hintButton(page)).toHaveCount(0); // practice has no fog to lift
	await expect(hints(page)).toContainText('1 away');
	await toggleGameMode(page);
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']);
});

test('f3-r7: "always show distance" is remembered, for practice only', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Wyoming');
	await openHeaderModal(page, 'settings');
	await page.getByTestId('practice-distance-switch').click();
	await closeModal(page);
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']); // the daily stays the same

	await page.reload();
	await toggleGameMode(page);
	await expect(hintButton(page)).toHaveCount(0);
	// the puzzle is random: one of these is neither its start nor its target
	for (const state of ['Maine', 'Florida', 'Oregon']) await guess(page, state);
	await expect(guessChips(page).first()).toContainText(/\d+ away/);
});
