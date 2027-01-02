// things that go wrong: bad input, broken or blocked storage, no clipboard, no connection, and a
// page left open past midnight. the game must keep working and never lie to the player

import { expect, test, type Page } from '@playwright/test';
import {
	OPTIMAL_GUESSES,
	captureClipboard,
	closeModal,
	guess,
	guessChips,
	mainButton,
	openDaily,
	openDialog,
	openHeaderModal,
	openStatsFromPostcard,
	readCopied,
	readStorage,
	setClock,
	statTile
} from './helpers';

// Function to collect the page's uncaught errors
// (webkit also reports the confetti's worker, a blob: url, being cut off by a reload. not a bug)
function collectErrors(page: Page): string[] {
	const errors: string[] = [];
	page.on('pageerror', (error) => {
		if (!error.message.endsWith('due to access control checks.')) errors.push(error.message);
	});
	return errors;
}

test('odd input never uses up a guess', async ({ page }) => {
	await openDaily(page);
	// empty, spaces, not in the lower 48, and the start and target themselves
	for (const text of ['', '   ', 'Alaska', 'Hawaii', 'Utah', 'Tennessee', '<b>Ohio</b>']) {
		await guess(page, text);
	}
	await expect(guessChips(page)).toHaveCount(0);

	// messy but valid input counts once
	await guess(page, '  wYOMing ');
	await guess(page, 'Wyoming');
	await expect(guessChips(page)).toHaveText(['🟩 Wyoming']);
	await expect(mainButton(page)).toHaveText('Guess (2 / 6)');
});

test('losing the daily records a loss and shares every guess', async ({ page }) => {
	await captureClipboard(page);
	await openDaily(page);
	for (const state of ['Maine', 'Florida', 'Oregon', 'Vermont', 'Texas', 'Idaho']) {
		await guess(page, state);
	}

	await expect(openDialog(page).getByText('wish you were here')).toBeVisible();
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect.poll(() => readCopied(page)).toMatch(/^journy #657 X\/6\n(🟩|🟧|🟥){6}\nhttps/u);

	await openStatsFromPostcard(page);
	await expect(statTile(page, 'Win Rate')).toHaveText('0%');
	await expect(statTile(page, 'Current Streak')).toHaveText('0');
});

test('a longer route still wins, and the share shows the extra guess', async ({ page }) => {
	await captureClipboard(page);
	await openDaily(page);
	for (const state of ['Maine', ...OPTIMAL_GUESSES]) await guess(page, state);

	await expect(openDialog(page).getByText('greetings from')).toBeVisible();
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect
		.poll(() => readCopied(page))
		.toBe('journy #657 4/6\n🟥🟩🟩🟩\nhttps://www.journy.us/');
});

test('a win on the last guess shares the number, not an X', async ({ page }) => {
	await captureClipboard(page);
	await openDaily(page);
	for (const state of ['Maine', 'Florida', 'Oregon', ...OPTIMAL_GUESSES]) await guess(page, state);

	await expect(openDialog(page).getByText('greetings from')).toBeVisible();
	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect.poll(() => readCopied(page)).toMatch(/^journy #657 6\/6\n/);
});

test('share says so when the browser refuses to copy', async ({ page }) => {
	await page.addInitScript(() => {
		navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
	});
	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);

	await openDialog(page).getByRole('button', { name: 'Share' }).click();
	await expect(page.getByText("couldn't copy your result")).toBeVisible();
	// nothing was copied, so the button never claims it was, and it can be tried again
	await expect(openDialog(page).getByRole('button', { name: 'Share' })).toBeEnabled();
});

for (const broken of ['not json', 'null', '[]', '42', '{"2027-01-23":null}']) {
	test(`broken saved data (${broken}) starts fresh instead of crashing`, async ({ page }) => {
		const errors = collectErrors(page);
		await page.addInitScript((value) => {
			if (sessionStorage.getItem('seeded')) return; // only break it on the first load
			sessionStorage.setItem('seeded', '1');
			localStorage.setItem('journyStats', value);
			localStorage.setItem('journyDailyStats', value);
		}, broken);

		await openDaily(page);
		await openHeaderModal(page, 'stats');
		await expect(statTile(page, 'Played')).toHaveText('0');
		await closeModal(page);

		for (const state of OPTIMAL_GUESSES) await guess(page, state);
		await openStatsFromPostcard(page);
		await expect(statTile(page, 'Played')).toHaveText('1');
		await page.reload();
		await expect(guessChips(page)).toHaveCount(3);
		expect(errors).toEqual([]);
	});
}

test('the game is playable when the browser blocks storage', async ({ page }) => {
	const errors = collectErrors(page);
	await page.addInitScript(() => {
		Object.defineProperty(window, 'localStorage', {
			get() {
				throw new DOMException('blocked', 'SecurityError');
			}
		});
	});

	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);
	await expect(openDialog(page)).toBeVisible();
	expect(errors).toEqual([]);
});

test('losing the connection after the page loads changes nothing', async ({ page, context }) => {
	await openDaily(page);
	await openHeaderModal(page, 'help'); // the dialogs load after the first paint
	await closeModal(page);

	await context.setOffline(true);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);
	await expect(openDialog(page).getByText('greetings from')).toBeVisible();
	await context.setOffline(false);
});

test('a game finished after midnight counts for the day it belongs to', async ({ page }) => {
	await setClock(page, new Date(2027, 0, 23, 23, 59, 50));
	await page.goto('/');
	await expect(page.getByText('to go from')).toContainText('Utah');
	await guess(page, OPTIMAL_GUESSES[0]);

	await page.clock.fastForward('00:30');
	for (const state of OPTIMAL_GUESSES.slice(1)) await guess(page, state);

	await expect(openDialog(page).getByText('Challenge #657')).toBeVisible();
	const stats = await readStorage(page, 'journyStats');
	expect(Object.keys(stats)).toEqual(['2027-01-23']);

	// a reload picks up the new day's puzzle
	await page.reload();
	await expect(page.getByText('to go from')).not.toContainText('Utah to Tennessee');
	await expect(guessChips(page)).toHaveCount(0);
});
