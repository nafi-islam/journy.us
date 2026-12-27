// the postcard at the end of a game and its state fact (spec f2)

import { expect, test, type Page } from '@playwright/test';
import {
	OPTIMAL_GUESSES,
	closeModal,
	guess,
	mainButton,
	openDaily,
	openDialog,
	openHeaderModal,
	openStatsFromPostcard,
	toggleGameMode
} from './helpers';
import { pickDailyFact } from '../../src/lib/facts/pickFact';
import { stateFacts } from '../../src/lib/facts/stateFacts';

const LOSING = ['Maine', 'Florida', 'Oregon', 'Vermont', 'Texas', 'Idaho'];
const postcard = (page: Page) => openDialog(page).getByTestId('postcard');

test('f2-r1: the best possible win', async ({ page }) => {
	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);

	await expect(postcard(page)).toContainText('greetings from Tennessee!');
	await expect(postcard(page)).toContainText('in 3 guesses');
	await expect(postcard(page).getByTestId('postcard-yours')).toContainText(
		'Utah → Wyoming → Nebraska → Missouri → Tennessee'
	);
	await expect(postcard(page).getByTestId('postcard-best')).toHaveCount(0); // yours was the best
});

test('f2-r1: a longer win shows both routes, without the guesses that did not help', async ({
	page
}) => {
	await openDaily(page);
	for (const state of ['Nevada', 'Arizona', 'New Mexico', 'Oklahoma', 'Missouri']) {
		await guess(page, state);
	}
	await expect(postcard(page)).toContainText('in 5 guesses. the best possible is 3.');
	await expect(postcard(page).getByTestId('postcard-yours')).not.toContainText('Nevada');
	await expect(postcard(page).getByTestId('postcard-best')).toContainText('→ Tennessee');
});

test('f2-r1: a loss is kind and shows the best route', async ({ page }) => {
	await openDaily(page);
	for (const state of LOSING) await guess(page, state);
	await expect(postcard(page)).toContainText('wish you were here, in Tennessee');
	await expect(postcard(page).getByTestId('postcard-yours')).toHaveCount(0);
	await expect(postcard(page).getByTestId('postcard-best')).toContainText('Utah →');
});

test('f2-r1: stats are one tap away, and the postcard can be opened again', async ({ page }) => {
	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);
	await openStatsFromPostcard(page);
	await expect(openDialog(page).getByText('Guess Distribution')).toBeVisible();
	await closeModal(page);

	// also after a reload, and while a practice puzzle is on screen
	await page.reload();
	await expect(mainButton(page)).toHaveText('Practice');
	await mainButton(page).click();
	await openHeaderModal(page, 'stats');
	await openDialog(page).getByRole('button', { name: 'Postcard' }).click();
	await expect(page.getByText('greetings from Tennessee!').filter({ visible: true })).toHaveCount(
		1
	);
	await expect(postcard(page)).toContainText('in 3 guesses');
});

test('f2-r1: practice gets a postcard, and play again starts a new puzzle', async ({ page }) => {
	await openDaily(page);
	await toggleGameMode(page);
	for (const state of [...LOSING, 'Michigan', 'Nevada', 'Kansas', 'Georgia', 'Montana']) {
		if (await page.getByTestId('map-routes').count()) break;
		await guess(page, state);
	}
	await expect(postcard(page)).toBeVisible();
	await expect(postcard(page).getByTestId('fact')).toBeVisible();
	await expect(openDialog(page).getByRole('button', { name: 'Share' })).toHaveCount(0);

	await openDialog(page).getByRole('button', { name: 'Play Again' }).click();
	await expect(openDialog(page)).toHaveCount(0);
	await expect(mainButton(page)).toContainText('Guess (1 /');
	await expect(page.getByTestId('guess-chip')).toHaveCount(0);
});

test('f2-r2: everyone sees the same fact, with its source', async ({ page }) => {
	const { state, turn } = pickDailyFact('2027-01-23');
	const { text, url } = stateFacts[state][turn % 2];

	await openDaily(page);
	for (const guessed of OPTIMAL_GUESSES) await guess(page, guessed);
	const fact = postcard(page).getByTestId('fact');
	await expect(fact).toContainText(text);
	const source = fact.getByRole('link', { name: 'source' });
	await expect(source).toHaveAttribute('href', url);
	await expect(source).toHaveAttribute('target', '_blank');
});

test('f2-r2: without the facts file the postcard still works', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	// the file's name is a hash, so find it by what's inside
	await page.route('**/_app/immutable/**/*.js', async (route) => {
		const response = await route.fetch();
		const body = await response.text();
		if (body.includes('Little River is a rare one')) return route.abort();
		return route.fulfill({ response, body });
	});

	await openDaily(page);
	for (const state of OPTIMAL_GUESSES) await guess(page, state);
	await expect(postcard(page)).toContainText('greetings from Tennessee!');
	await expect(postcard(page).getByTestId('fact')).toHaveCount(0);
	await expect(openDialog(page).getByRole('button', { name: 'Share' })).toBeEnabled();
	expect(errors).toEqual([]);
});
