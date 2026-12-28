import { describe, expect, it } from 'vitest';
import { getGeneratedPuzzle, hashString } from './daily';
import { addDays } from './dates';
import { findHelpfulStates, findHintStates } from './hints';
import { getGuessScore, isWin } from './rules';
import { countToConnect, findAllShortestPaths, findShortestPath } from './search';
import { statesGraph } from './statesGraph';
import {
	STATE_REPEAT_WINDOW,
	TWIST_START_DATE,
	closeState,
	evaluateTwist,
	findTwistGuessedRoute,
	findTwistPaths,
	findTwistRoute,
	getStop,
	getTwist,
	getTwistGraph,
	listDetours,
	listScenicRoutes,
	type TwistPuzzle
} from './twist';

const between = (a: string, b: string, graph = statesGraph) =>
	findShortestPath(a, b, graph)!.length - 2;

describe('f5-r2: fair twists', () => {
	it('detours: the closed state is on every shortest route, and there is a way around', () => {
		const detours = listDetours();
		expect(detours).toHaveLength(637);
		for (const { pair, state } of detours) {
			const [a, b] = pair;
			expect(findAllShortestPaths(a, b).every((path) => path.includes(state))).toBe(true);
			const par = between(a, b, closeState(state));
			expect(par).toBeGreaterThan(between(a, b));
			expect(par).toBeGreaterThanOrEqual(3);
			expect(par).toBeLessThanOrEqual(5);
		}
	});

	it('scenic routes: the stop is out of the way, and par is the true minimum', () => {
		const routes = listScenicRoutes();
		expect(routes).toHaveLength(3370);
		for (const { pair, state } of routes) {
			const [a, b] = pair;
			expect([...statesGraph[a], ...statesGraph[b]]).not.toContain(state);
			expect(findHelpfulStates(a, b, [])).not.toContain(state);
			const par = between(a, state) + between(state, b);
			expect(countToConnect([a, b, state], [])).toBe(par);
			expect(par).toBeGreaterThanOrEqual(3);
			expect(par).toBeLessThanOrEqual(5);
			// passing the stop costs 1 or 2 states more than the direct way
			expect([1, 2]).toContain(par + 1 - between(a, b));
		}
	});
});

describe('f5-r3: the same twist for everyone', () => {
	const days = (count: number) =>
		Array.from({ length: count }, (_, i) => getTwist(addDays(TWIST_START_DATE, i)));

	// if this changes, every player's twist changed. that should never happen after release
	it('is pinned for the first two years', () => {
		const text = days(730).map((t) => `${t.number}:${t.type}:${t.start}>${t.target}:${t.state}`);
		expect(hashString(text.join(';'))).toBe(1193073947);
	});

	it('starts at #1 on the release day, and takes turns', () => {
		expect(getTwist(TWIST_START_DATE)).toMatchObject({ number: 1, type: 'detour' });
		expect(getTwist('2027-01-02')).toMatchObject({ number: 2, type: 'scenic' });
		expect(getTwist('2026-12-28').number).toBe(0); // only previews see these
	});

	it('keeps pairs 60 days apart, closed states and stops a week apart, for 12 years', () => {
		const lastPair = new Map<string, number>();
		const lastState = new Map<string, number>();
		days(4400).forEach((twist, day) => {
			const pair = [twist.start, twist.target].sort().join('|');
			expect(day - (lastPair.get(pair) ?? -1000), pair).toBeGreaterThan(60);
			expect(day - (lastState.get(twist.state) ?? -1000)).toBeGreaterThan(STATE_REPEAT_WINDOW);
			lastPair.set(pair, day);
			lastState.set(twist.state, day);
			const daily = getGeneratedPuzzle(twist.dateKey);
			expect([daily.start, daily.target].sort().join('|')).not.toBe(pair);
		});
	});

	it('does not depend on which day is asked for first', () => {
		const later = getTwist('2027-06-01');
		getTwist('2029-01-01');
		expect(getTwist('2027-06-01')).toEqual(later);
	});
});

const twist = (type: TwistPuzzle['type'], start: string, target: string, state: string) =>
	({ dateKey: '2027-01-01', number: 1, type, start, target, state }) as TwistPuzzle;

describe('f5-r4: playing a detour', () => {
	const detour = twist('detour', 'Kansas', 'Tennessee', 'Missouri');
	it('wins around the closed state and never through it', () => {
		expect(evaluateTwist(detour, []).status).toBe('playing');
		expect(findTwistRoute(detour)).not.toContain('Missouri');
		const route = findTwistRoute(detour).slice(1, -1);
		expect(evaluateTwist(detour, route).status).toBe('win');
		expect(getTwistGraph(detour)).not.toHaveProperty('Missouri');
	});
});

describe('f5-r4: playing a scenic route', () => {
	// a fair one from the list: utah to tennessee with a stop in texas
	const scenic = twist('scenic', 'Utah', 'Tennessee', 'Texas');
	const play = (...guessed: string[]) => evaluateTwist(scenic, guessed).status;

	it('needs the stop, not only the start and the target', () => {
		const { optimalGuesses, maxGuesses } = evaluateTwist(scenic, []);
		expect(maxGuesses).toBe(optimalGuesses + 3);
		expect(play('Wyoming', 'Nebraska', 'Missouri')).toBe('playing');
		expect(findTwistGuessedRoute(scenic, ['Wyoming', 'Nebraska', 'Missouri'])).toBeNull();
	});

	it('wins in any order, also when the stop is beyond the target', () => {
		const route = findTwistRoute(scenic).filter((s) => !['Utah', 'Tennessee', 'Texas'].includes(s));
		expect(play(...route)).toBe('win');
		expect(play(...[...route].reverse())).toBe('win');
		const beyond = twist('scenic', 'Utah', 'Kansas', 'Illinois');
		expect(isWin(evaluateTwist(beyond, ['Colorado', 'Missouri', 'Iowa']).status)).toBe(true);
		expect(findTwistGuessedRoute(beyond, ['Colorado', 'Missouri'])).toContain('Illinois');
	});

	it('is lost when the guesses run out', () => {
		const wrong = ['Maine', 'Vermont', 'Florida', 'Oregon', 'Georgia', 'Ohio', 'Idaho', 'Iowa'];
		expect(play(...wrong.slice(0, evaluateTwist(scenic, []).maxGuesses))).toBe('lose');
	});
});

describe('f5: twists can be finished with par, green states and hints', () => {
	it('follows the hints to a perfect win', () => {
		for (let i = 0; i < 100; i++) {
			const today = getTwist(addDays(TWIST_START_DATE, i));
			const { start, target } = today;
			const [graph, stop] = [getTwistGraph(today), getStop(today)];
			const paths = findTwistPaths(today);
			const guessed: string[] = [];
			const { optimalGuesses } = evaluateTwist(today, []);
			for (let step = 0; step < optimalGuesses; step++) {
				const shapes = findHintStates(start, target, guessed, graph, stop);
				const helpful = findHelpfulStates(start, target, guessed, graph, stop);
				expect(helpful, `#${today.number}`).toContain(shapes[0]);
				for (const shape of shapes) {
					expect([start, target, today.state, ...guessed]).not.toContain(shape);
					if (!helpful.includes(shape)) {
						expect(getGuessScore(shape, paths, graph)).not.toBe('green');
					}
				}
				expect(getGuessScore(shapes[0], paths, graph)).toBe('green');
				guessed.push(shapes[0]);
			}
			expect(evaluateTwist(today, guessed).status).toBe('win');
			const route = findTwistGuessedRoute(today, guessed)!;
			const named = new Set(route.filter((s) => ![start, target, stop].includes(s)));
			expect(named.size).toBe(optimalGuesses);
		}
	});
});
