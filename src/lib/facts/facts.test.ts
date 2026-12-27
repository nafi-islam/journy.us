// tests for the state facts and the daily rotation

import { describe, expect, it } from 'vitest';
import { statesGraph } from '../engine/statesGraph';
import { addDays } from '../engine/dates';
import { getGeneratedPuzzle } from '../engine/daily';
import { pickDailyFact, pickPracticeFact } from './pickFact';
import { stateFacts } from './stateFacts';

// official sources only: no wikipedia, blogs or travel sites
const ALLOWED = [
	'www.nps.gov',
	'www.usgs.gov',
	'www.census.gov',
	'guides.loc.gov',
	'wvculture.org' // west virginia's department of arts, culture and history
];

describe('stateFacts', () => {
	it('has two facts for each of the 48 states', () => {
		expect(Object.keys(stateFacts).sort()).toEqual(Object.keys(statesGraph).sort());
		for (const [state, facts] of Object.entries(stateFacts)) {
			expect(facts, state).toHaveLength(2);
			expect(facts[0].text, state).not.toBe(facts[1].text);
		}
	});

	it('keeps every fact short, with an official source', () => {
		for (const { text, source, url } of Object.values(stateFacts).flat()) {
			expect(text.length, text).toBeLessThanOrEqual(140);
			expect(text, text).toMatch(/\.$/);
			expect(source, text).not.toBe('');
			expect(url, text).toMatch(/^https:/);
			expect(ALLOWED, text).toContain(new URL(url).hostname);
		}
	});
});

describe('pickDailyFact', () => {
	it('is the same every time, and about a state on the route of the day', () => {
		for (const day of ['2025-04-07', '2026-12-26', '2027-01-23', '2031-06-30']) {
			const pick = pickDailyFact(day);
			expect(pickDailyFact(day)).toEqual(pick);
			expect(getGeneratedPuzzle(day).shortestPath).toContain(pick.state);
			expect(pick.turn).toBeGreaterThanOrEqual(0);
		}
	});

	it('shows every state about equally often, and both of its facts (465 days)', () => {
		const start = '2026-07-16'; // the first day of the second cycle
		const shown: Record<string, number> = {};
		const facts = new Set<string>();
		for (let i = 0; i < 465; i += 1) {
			const { state, turn } = pickDailyFact(addDays(start, i));
			shown[state] = (shown[state] ?? 0) + 1;
			facts.add(`${state} ${turn % 2}`);
		}
		expect(Object.keys(shown)).toHaveLength(48);
		expect(Math.min(...Object.values(shown))).toBeGreaterThanOrEqual(8);
		expect(Math.max(...Object.values(shown))).toBeLessThanOrEqual(11);
		expect(facts.size).toBe(96);
	});
});

describe('pickPracticeFact', () => {
	it('stays the same for one game and is about a state on the route', () => {
		const route = ['Utah', 'Wyoming', 'Nebraska', 'Missouri', 'Tennessee'];
		const pick = pickPracticeFact(route, ['Wyoming']);
		expect(route).toContain(pick.state);
		expect(pickPracticeFact(route, ['Wyoming'])).toEqual(pick);
	});
});
