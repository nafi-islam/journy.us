// what search engines and shared links see. most of it is read from the raw html, because crawlers
// and chat apps don't always run javascript

import { expect, test } from '@playwright/test';
import { openDaily } from './helpers';

test('the prerendered page says what the game is', async ({ request }) => {
	const html = await (await request.get('/')).text();
	expect(html).toContain('<title>journy: the daily US states geography game</title>');
	expect(html).toMatch(/<meta name="description" content="Connect two US states[^"]+"/);
	expect(html).toContain('<link rel="canonical" href="https://www.journy.us/"');
	expect(html).toContain('How to play');
	expect(html).toContain('Name the states in between');
	expect(html.match(/<h1/g)).toHaveLength(1);
});

test('the structured data is valid json about a free game', async ({ page }) => {
	await page.goto('/');
	const text = await page.locator('script[type="application/ld+json"]').textContent();
	expect(JSON.parse(text!)).toMatchObject({ name: 'journy', isAccessibleForFree: true });
});

test('robots.txt, the sitemap and the link preview exist', async ({ request }) => {
	const robots = await request.get('/robots.txt');
	expect(await robots.text()).toContain('Sitemap: https://www.journy.us/sitemap.xml');
	const sitemap = await request.get('/sitemap.xml');
	expect(await sitemap.text()).toContain('<loc>https://www.journy.us/</loc>');

	// a png stores its width and height in bytes 16 to 23
	const image = await (await request.get('/link-preview.png')).body();
	expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
});

test('the guide sits below the game, not in its way', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 740 });
	await openDaily(page);
	const button = await page.getByTestId('main-button').boundingBox();
	const guide = await page.getByRole('heading', { level: 1 }).boundingBox();
	expect(button!.y + button!.height).toBeLessThan(740);
	expect(guide!.y).toBeGreaterThan(button!.y + button!.height);
});
