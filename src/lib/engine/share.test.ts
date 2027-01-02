import { describe, expect, it } from 'vitest';
import { buildShareText } from './share';

const result = {
	challengeNumber: 629,
	won: true,
	guessCount: 4,
	maxGuesses: 6,
	scores: ['green', 'orange', 'green', 'red'] as const
};
const share = (hintsUsed?: number) =>
	buildShareText({ ...result, scores: [...result.scores], hintsUsed });

describe('f3-r6: buildShareText', () => {
	it("is exactly v1's text without hints", () => {
		expect(share()).toBe('journy #629 4/6\n🟩🟧🟩🟥\nhttps://www.journy.us/');
		expect(share(0)).toBe(share());
	});

	it('shows an X instead of the guess count for a loss', () => {
		const lastGuess = { ...result, scores: [...result.scores], guessCount: 6 };
		const firstLine = (changes: object) =>
			buildShareText({ ...lastGuess, ...changes }).split('\n')[0];

		expect(firstLine({ won: true })).toBe('journy #629 6/6');
		expect(firstLine({ won: false })).toBe('journy #629 X/6');
		expect(firstLine({ won: false, hintsUsed: 1 })).toBe('journy #629 X/6 💡');
		expect(firstLine({ won: false, twist: 'scenic' })).toBe('journy scenic #629 X/6');
	});

	it('adds a 💡 for the hint', () => {
		expect(share(1)).toBe('journy #629 4/6 💡\n🟩🟧🟩🟥\nhttps://www.journy.us/');
	});

	it('never gets long or fails on a damaged count', () => {
		expect(share(99)).toBe(share(1));
		expect(share(-1)).toBe(share());
	});

	it('f5-r5: names the kind of twist', () => {
		const text = buildShareText({ ...result, scores: [...result.scores], twist: 'detour' });
		expect(text.split('\n')[0]).toBe('journy detour #629 4/6');
	});
});
