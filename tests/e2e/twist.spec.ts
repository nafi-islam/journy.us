// the twist: a second daily that opens after the first, and never touches its stats (spec f5)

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
	openTwist,
	readCopied,
	readStorage,
	statTile
} from './helpers';

const mark = (page: Page, name: string) => page.getByTestId(`${name}-mark`);
const modeRadio = (page: Page, name: string) =>
	page.getByTestId('game-mode-switch').getByRole('radio', { name });

// #23, new york to north carolina without pennsylvania (par 4)
const DETOUR = ['New Jersey', 'Delaware', 'Maryland', 'Virginia'];
// #24, ohio to idaho with a stop in south dakota (par 4)
const SCENIC = ['Michigan', 'Wisconsin', 'Minnesota', 'Wyoming'];

test('f5-r1: the twist is locked until the daily is finished', async ({ page }) => {
	await openDaily(page);
	await guess(page, 'Wyoming');
	await openHeaderModal(page, 'settings');
	await expect(modeRadio(page, 'twist')).toBeDisabled();
	await expect(openDialog(page)).toContainText("Finish today's daily to unlock the twist");
	await page.getByTestId('game-mode-switch').getByText('twist').click({ force: true });
	await closeModal(page);
	await expect(page.getByText('to go from')).toContainText('Utah');

	// finishing it unlocks the twist, but doesn't open it
	await guess(page, 'Nebraska');
	await guess(page, 'Missouri');
	await expect(openDialog(page)).toContainText('Challenge #657');
	await openDialog(page).getByRole('button', { name: "Today's Twist" }).click();
	await expect(page.getByText('your detour today is...')).toBeVisible();
	await expect(page.getByText('to go from')).toContainText('New York');
	await expect(page.getByText('to go from')).toHaveText(
		/^\s*to go from New York\s+to North Carolina\s+but\s+Pennsylvania\s+is closed\s*$/
	);
	await expect(guessChips(page)).toHaveCount(0);
	await expect(mainButton(page)).toHaveText('Guess (1 / 7)');
});

test('f5-r1: a lost daily unlocks it too, from the settings', async ({ page }) => {
	await openDaily(page);
	for (const state of ['Maine', 'Vermont', 'Florida', 'Georgia', 'Oregon', 'Ohio']) {
		await guess(page, state);
	}
	await closeModal(page);
	await openHeaderModal(page, 'settings');
	await page.getByTestId('game-mode-switch').getByText('twist').click();
	await expect(openDialog(page)).toHaveCount(0);
	await expect(page.getByText('your detour today is...')).toBeVisible();
});

test('f5-r4: the closed state is explained and costs nothing', async ({ page }) => {
	await openTwist(page);
	await expect(mark(page, 'closed')).toHaveCount(1);
	await expect(mark(page, 'stop')).toHaveCount(0);
	await guess(page, 'Pennsylvania');
	await expect(page.getByText('Pennsylvania is closed today')).toBeVisible();
	await expect(guessChips(page)).toHaveCount(0);
	await page.getByPlaceholder('Enter a state...').fill('penn');
	await expect(page.getByRole('option')).toHaveCount(0);
});

test('f5-r4, r5: a perfect detour, its share text and its own stats', async ({ page }) => {
	await captureClipboard(page);
	await openTwist(page);
	const dailyStats = await readStorage(page, 'journyStats');
	const dailyProgress = await readStorage(page, 'journyDailyStats');
	for (const state of DETOUR) await guess(page, state);

	await expect(openDialog(page)).toContainText('Detour #23');
	await expect(openDialog(page)).toContainText(
		'you made it from New York around Pennsylvania in 4 guesses. nobody can do it in fewer!'
	);
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect
		.poll(() => readCopied(page))
		.toBe('journy detour #23 4/7\n🟩🟩🟩🟩\nhttps://www.journy.us/');

	await openDialog(page).getByRole('button', { name: 'Twist Stats' }).click();
	const played = page.getByTestId('stat-Played').filter({ visible: true });
	await expect(played).toHaveCount(1);
	await expect(played).toContainText('1');

	expect(await readStorage(page, 'journyTwistStats')).toEqual({
		[TEST_DATE_KEY]: { won: true, guessCount: 4, shortestPathLength: 4, isDaily: true }
	});
	expect(await readStorage(page, 'journyTwistProgress')).toEqual({
		[TEST_DATE_KEY]: { guessedStates: DETOUR, guessCount: 4, won: true, resultSeen: true }
	});
	// nothing of the daily changed
	expect(await readStorage(page, 'journyStats')).toEqual(dailyStats);
	expect(await readStorage(page, 'journyDailyStats')).toEqual(dailyProgress);

	await closeModal(page);
	await expect(page.getByTestId('route-key')).toContainText('your route: 4 states');
	await expect(mainButton(page)).toHaveText('Practice');
});

test('f5-r4: a detour can be lost, and shows the best route', async ({ page }) => {
	await captureClipboard(page);
	await openTwist(page);
	for (const state of ['Maine', 'Oregon', 'Florida', 'Texas', 'Utah', 'Idaho', 'Iowa']) {
		await guess(page, state);
	}
	await expect(openDialog(page)).toContainText("you didn't make it from New York");
	await expect(openDialog(page)).toContainText('the best route takes 4 states');
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect.poll(() => readCopied(page)).toContain('journy detour #23 X/7');
	await closeModal(page);
	await expect(page.getByTestId('route-key')).toHaveText(/best route: 4\s+states/);
	expect((await readStorage(page, 'journyTwistStats'))[TEST_DATE_KEY].won).toBe(false);
});

test('f5-r4: a scenic route needs its stop', async ({ page }) => {
	await captureClipboard(page);
	await openTwist(page, 1);
	await expect(page.getByText('your scenic route is...')).toBeVisible();
	await expect(page.getByTestId('twist-state')).toHaveText('South Dakota');
	await expect(mark(page, 'stop')).toHaveCount(1);
	await guess(page, 'South Dakota'); // given, so it isn't a guess
	await expect(guessChips(page)).toHaveCount(0);

	const missing = page.getByText('you reached Idaho. now connect South Dakota too.');
	for (const state of ['Kentucky', 'Missouri', 'Kansas', 'Colorado']) await guess(page, state);
	await expect(missing).toHaveCount(0);
	await guess(page, 'Utah');
	await expect(missing).toBeVisible();
	await expect(mainButton(page)).toHaveText('Guess (6 / 7)');

	await guess(page, 'Nebraska');
	await expect(openDialog(page)).toContainText('Scenic route #24');
	await expect(openDialog(page)).toContainText(
		'you made it from Ohio with a stop in South Dakota in 6 guesses. the best possible is 4.'
	);
	await expect(missing).toHaveCount(0);
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect.poll(() => readCopied(page)).toContain('journy scenic #24 6/7\n');
});

test('f5-r4: a perfect scenic route has no second route to show', async ({ page }) => {
	await openTwist(page, 1);
	for (const state of SCENIC) await guess(page, state);
	await expect(openDialog(page)).toContainText('nobody can do it in fewer');
	await closeModal(page);
	await expect(page.getByTestId('route-key')).toHaveText(/^\s*your route: 4\s+states\s*$/);
	await expect(guessChips(page)).toHaveText(SCENIC.map((state) => `🟩 ${state}`));
});

test('f5: a reload opens the daily, and the twist keeps its guesses and hint', async ({ page }) => {
	await openTwist(page);
	await guess(page, 'New Jersey');
	await page.getByRole('button', { name: 'hint', exact: true }).click();
	const shapes = page.locator('[data-testid="map-hint"] path');
	await expect(shapes.first()).toBeVisible();
	const count = await shapes.count();

	await page.reload();
	await expect(page.getByText('to go from')).toContainText('Utah');
	await expect(guessChips(page)).toHaveCount(3);
	await openHeaderModal(page, 'settings');
	await page.getByTestId('game-mode-switch').getByText('twist').click();
	await expect(guessChips(page)).toHaveText(['🟩 New Jersey']);
	await expect(shapes).toHaveCount(count);
	await expect(page.getByRole('button', { name: 'hint', exact: true })).toBeDisabled();
	expect((await readStorage(page, 'journyDailyStats'))[TEST_DATE_KEY].hintsUsed).toBeUndefined();
});

test('f5: a finished twist does not replay its result', async ({ page }) => {
	await openTwist(page);
	for (const state of DETOUR) await guess(page, state);
	await closeModal(page);
	await page.reload();
	await openHeaderModal(page, 'settings');
	await page.getByTestId('game-mode-switch').getByText('twist').click();
	await expect(mainButton(page)).toHaveText('Practice');
	await expect(guessChips(page)).toHaveCount(4);
	await page.waitForTimeout(1200); // a result would open about half a second later
	await expect(openDialog(page)).toHaveCount(0);

	// the stats button shows the twist's records here, and the daily's on the daily
	await page.getByRole('button', { name: 'statistics' }).click();
	await expect(openDialog(page)).toContainText('Twist stats');
	await closeModal(page);
	await mainButton(page).click();
	await expect(page.getByText('your journy now is...')).toBeVisible();
	await openHeaderModal(page, 'stats');
	await expect(openDialog(page)).toContainText('Challenge #657');
	await expect(statTile(page, 'Played')).toHaveText('1');
});

for (const damaged of ['[1, 2]', 'not json', `{"${TEST_DATE_KEY}": "broken"}`]) {
	test(`f5: damaged twist data starts fresh: ${damaged}`, async ({ page }) => {
		await page.addInitScript((value) => {
			localStorage.setItem('journyTwistStats', value);
			localStorage.setItem('journyTwistProgress', value);
		}, damaged);
		await openTwist(page);
		await expect(guessChips(page)).toHaveCount(0);
		for (const state of DETOUR) await guess(page, state);
		await expect(openDialog(page)).toContainText('Detour #23');
	});
}

test('f5: without a finished daily nothing about the twist is saved', async ({ page }) => {
	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);
	await expect(openDialog(page)).toHaveCount(1);
	expect(await readStorage(page, 'journyTwistStats')).toBeNull();
	expect(await readStorage(page, 'journyTwistProgress')).toBeNull();
});

test('f5-r5: a finished twist can be shared again from its stats', async ({ page }) => {
	await captureClipboard(page);
	await openTwist(page);

	// nothing to share before it's finished
	await openHeaderModal(page, 'stats');
	await expect(openDialog(page)).toContainText('Twist stats');
	await expect(openDialog(page).getByRole('button', { name: 'Share' })).toHaveCount(0);
	await expect(openDialog(page).getByRole('button', { name: 'Postcard' })).toHaveCount(0);
	await closeModal(page);

	for (const state of DETOUR) await guess(page, state);
	await closeModal(page);

	// after the postcard is closed, the stats button still leads to the result
	await openHeaderModal(page, 'stats');
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect.poll(() => readCopied(page)).toContain('journy detour #23 4/7');
	await openDialog(page).getByRole('button', { name: 'Postcard' }).click();
	await expect(openDialog(page)).toHaveCount(1);
	await expect(openDialog(page)).toContainText('Detour #23');
});
