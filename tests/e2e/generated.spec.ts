// generated dailies: computed from the date in the browser, no puzzle download,
// rolling over at the player's local midnight

import { expect, test } from '@playwright/test';
import { getGeneratedPuzzle } from '../../src/lib/engine/daily';
import {
	captureClipboard,
	readCopied,
	closeModal,
	guess,
	mainButton,
	openDialog,
	setClock
} from './helpers';

// Function to read the "to go from x to y" prompt
function promptText(page: import('@playwright/test').Page) {
	return page.getByText('to go from');
}

test.describe('in utc', () => {
	test.use({ timezoneId: 'UTC' });

	test('a generated daily plays without downloading any puzzle data', async ({ page }) => {
		const puzzle = getGeneratedPuzzle('2030-04-10');
		const jsonRequests: string[] = [];
		page.on('request', (request) => {
			if (request.url().endsWith('.json') && !request.url().includes('/_app/'))
				jsonRequests.push(request.url());
		});

		await setClock(page, new Date('2030-04-10T15:00:00Z'));
		await page.goto('/');
		await expect(promptText(page)).toHaveText(`to go from ${puzzle.start} to ${puzzle.target}`);

		const optimal = puzzle.shortestPath.length - 2;
		await expect(mainButton(page)).toHaveText(`Guess (1 / ${optimal + 3})`);
		expect(jsonRequests).toEqual([]);
	});

	test('winning a generated daily shares the right challenge number', async ({ page }) => {
		await captureClipboard(page);
		const puzzle = getGeneratedPuzzle('2030-04-10');
		const optimal = puzzle.shortestPath.length - 2;

		await setClock(page, new Date('2030-04-10T15:00:00Z'));
		await page.goto('/');
		for (const state of puzzle.shortestPath.slice(1, -1)) await guess(page, state);

		await expect(openDialog(page).getByText(`Challenge #${puzzle.challengeNumber}`)).toBeVisible();
		await page.getByRole('button', { name: 'Share' }).click();
		const clipboard = await readCopied(page);
		expect(clipboard).toBe(
			`journy #${puzzle.challengeNumber} ${optimal}/${optimal + 3}\n${'🟩'.repeat(optimal)}\nhttps://www.journy.us/`
		);
		await closeModal(page);
	});
});

test.describe('in chicago', () => {
	test.use({ timezoneId: 'America/Chicago' });

	test("generated dailies roll over at the player's local midnight", async ({ page }) => {
		// 03:00 utc on apr 10 is still 10 pm on apr 9 in chicago
		const puzzle = getGeneratedPuzzle('2030-04-09');
		await setClock(page, new Date('2030-04-10T03:00:00Z'));
		await page.goto('/');
		await expect(promptText(page)).toHaveText(`to go from ${puzzle.start} to ${puzzle.target}`);
	});
});
