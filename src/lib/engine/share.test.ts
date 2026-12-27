import { describe, expect, it } from 'vitest';
import { buildShareText } from './share';

const result = {
	challengeNumber: 629,
	guessCount: 4,
	maxGuesses: 6,
	scores: ['green', 'orange', 'green', 'red'] as const
};
const share = (hintsUsed?: number) =>
	buildShareText({ ...result, scores: [...result.scores], hintsUsed });

describe('f3-r5: buildShareText', () => {
	it("is exactly v1's text without hints", () => {
		expect(share()).toBe('journy #629 4/6\n🟩🟧🟩🟥\nhttps://www.journy.us/');
		expect(share(0)).toBe(share());
	});

	it('adds one 💡 per hint', () => {
		expect(share(1)).toBe('journy #629 4/6 💡\n🟩🟧🟩🟥\nhttps://www.journy.us/');
		expect(share(2)).toBe('journy #629 4/6 💡💡\n🟩🟧🟩🟥\nhttps://www.journy.us/');
	});

	it('never gets long or fails on a damaged count', () => {
		expect(share(99)).toBe(share(2));
		expect(share(-1)).toBe(share());
	});
});
