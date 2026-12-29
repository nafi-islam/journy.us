// shared helpers for the journy browser tests

import { expect, type Page } from '@playwright/test';
import { getGeneratedPuzzle } from '../../src/lib/engine/daily';
import { addDays } from '../../src/lib/engine/dates';

// the daily on 2027-01-23 (challenge #657): utah -> tennessee, optimal 3, budget 6
// best path: utah -> wyoming -> nebraska -> missouri -> tennessee
export const TEST_DAY = new Date('2027-01-23T15:00:00Z');
export const TEST_DATE_KEY = '2027-01-23';
export const OPTIMAL_GUESSES = ['Wyoming', 'Nebraska', 'Missouri'];

// Function to set the browser clock to a moment and let it keep running
// (a frozen clock would also freeze the modal animations)
export async function setClock(page: Page, time: Date) {
	await page.clock.install({ time });
	await page.clock.resume();
}

// Function to open the daily challenge on the test day
export async function openDaily(page: Page) {
	await setClock(page, TEST_DAY);
	await page.goto('/');
	await expect(page.getByText('to go from')).toContainText('Utah');
	await expect(page.getByText('to go from')).toContainText('Tennessee');
}

// Function to type a state into the guess input and press enter (like a player would)
export async function guess(page: Page, state: string) {
	const input = page.getByPlaceholder('Enter a state...');
	await input.fill(state);
	await input.press('Enter');
}

// Function to get the guess chips under "past guesses:"
export function guessChips(page: Page) {
	return page.getByTestId('guess-chip');
}

// Function to get the main button (guess / practice / play again)
export function mainButton(page: Page) {
	return page.getByTestId('main-button');
}

// Function to get the drawn map states
export function mapStates(page: Page) {
	return page.locator('[data-testid="map-fills"] path');
}

// Function to get the open dialog (closed dialogs stay in the page, hidden)
export function openDialog(page: Page) {
	return page.getByRole('dialog').filter({ visible: true });
}

// Function to get the backdrop of the open dialog (skeleton 5 keeps closed dialogs hidden)
function openBackdrop(page: Page) {
	return page.getByTestId('dialog-backdrop').filter({ visible: true });
}

// Function to open one of the header modals (icon buttons labelled for screen readers)
export async function openHeaderModal(page: Page, which: 'stats' | 'settings' | 'help') {
	const label = { stats: 'statistics', settings: 'settings', help: 'how to play' }[which];
	await page.getByRole('button', { name: label, exact: true }).click();
	await expect(openBackdrop(page)).toHaveCount(1);
	// skeleton only listens for escape once it has taken the focus (a few ms after opening)
	await expect
		.poll(() => openDialog(page).evaluate((dialog) => dialog.contains(document.activeElement)))
		.toBe(true);
}

// Function to close whatever modal is open and wait for its fade-out to finish
// (the backdrop disappears first; the dialog itself keeps fading out for a moment, and a click
// during that fade can land on the old dialog, so wait for both)
export async function closeModal(page: Page) {
	// a result dialog opens ~500ms after the last guess, so first wait for a dialog to be open
	await expect(openDialog(page)).toHaveCount(1);
	// skeleton ignores escape for the first few ms after a dialog opens, so press again if needed
	await expect(async () => {
		if (await openBackdrop(page).count()) await page.keyboard.press('Escape');
		await expect(openBackdrop(page)).toHaveCount(0, { timeout: 1_000 });
	}).toPass();
	await expect(openDialog(page)).toHaveCount(0);
}

// Function to go from the postcard to the all-time stats
export async function openStatsFromPostcard(page: Page) {
	await openDialog(page).getByRole('button', { name: 'My Stats' }).click();
	await expect(page.getByTestId('stat-Played').filter({ visible: true })).toHaveCount(1);
	await expect(openDialog(page)).toHaveCount(1); // the postcard has finished fading out
}

// Function to read one of the stat tiles in the stats modal (played, win rate, streaks)
export function statTile(
	page: Page,
	label: 'Played' | 'Win Rate' | 'Current Streak' | 'Max Streak'
) {
	return page.getByTestId(`stat-${label}`).locator('p').first();
}

// Function to keep what the page copies, so tests can read it in every browser
// (safari and firefox don't let a page read the clipboard without asking the player)
export async function captureClipboard(page: Page) {
	await page.addInitScript(() => {
		const copied: string[] = [];
		Object.assign(window, { copied });
		navigator.clipboard.writeText = async (text: string) => void copied.push(text);
	});
}

// Function to read the last text the page copied (needs captureClipboard first)
export async function readCopied(page: Page): Promise<string | undefined> {
	return page.evaluate(() => (window as unknown as { copied: string[] }).copied.at(-1));
}

// Function to read a localStorage key as json
export async function readStorage(page: Page, key: string) {
	return page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), key);
}

// Function to flip the game mode switch in the settings modal (daily <-> practice)
// (settings closes itself after a game mode change, so the new puzzle is visible)
export async function toggleGameMode(page: Page) {
	await openHeaderModal(page, 'settings');
	const modes = page.getByTestId('game-mode-switch');
	const practicing = await modes.getByRole('radio', { name: 'practice' }).isChecked();
	await modes.getByText(practicing ? 'daily' : 'practice', { exact: true }).click();
	await expect(openBackdrop(page)).toHaveCount(0);
	await expect(openDialog(page)).toHaveCount(0);
}

// Function to open the twist of the test day (a detour) or a later one, with that day's daily won
// 2027-01-23 is detour #23, 2027-01-24 is scenic route #24
export async function openTwist(page: Page, daysLater = 0) {
	const { start, target, dateKey, shortestPath } = getGeneratedPuzzle(
		addDays(TEST_DATE_KEY, daysLater)
	);
	const guessedStates = shortestPath.slice(1, -1);
	await page.addInitScript(
		([day, guessed]) => {
			if (localStorage.getItem('journyDailyStats')) return; // don't undo progress on a reload
			const [won, guessCount] = [true, guessed.length];
			const progress = { guessedStates: guessed, guessCount, won, resultSeen: true };
			const result = { won, guessCount, shortestPathLength: guessCount, isDaily: true };
			localStorage.setItem('journyDailyStats', JSON.stringify({ [day]: progress }));
			localStorage.setItem('journyStats', JSON.stringify({ [day]: result }));
		},
		[dateKey, guessedStates] as const
	);
	await setClock(page, new Date(TEST_DAY.getTime() + daysLater * 24 * 60 * 60 * 1000));
	await page.goto('/');
	await expect(page.getByText('to go from')).toHaveText(`to go from ${start} to ${target}`);
	await openHeaderModal(page, 'settings');
	await page.getByTestId('game-mode-switch').getByText('twist').click();
	await expect(openDialog(page)).toHaveCount(0);
	await expect(page.getByTestId('twist-state')).toBeVisible();
}
