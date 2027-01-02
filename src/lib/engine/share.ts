// the text the share button copies (v1 format, plus an X for a loss and a 💡 for the hint)

import type { GuessScore } from './rules';
import { MAX_HINTS } from './hints';

export const guessIcons: Record<GuessScore, string> = {
	green: '🟩',
	orange: '🟧',
	red: '🟥'
};

interface ShareResult {
	challengeNumber: number;
	won: boolean;
	guessCount: number;
	maxGuesses: number;
	scores: GuessScore[];
	hintsUsed?: number;
	twist?: 'detour' | 'scenic';
}

// Function to write the share message. a win without hints is exactly v1's text
export function buildShareText(result: ShareResult): string {
	const { challengeNumber, won, guessCount, maxGuesses, scores, hintsUsed = 0, twist } = result;
	const hints = '💡'.repeat(Math.min(Math.max(hintsUsed, 0), MAX_HINTS));
	const score = won ? guessCount : 'X'; // a loss and a win on the last guess are never the same
	const firstLine = `journy ${twist ? `${twist} ` : ''}#${challengeNumber} ${score}/${maxGuesses}${hints && ` ${hints}`}`;
	const icons = scores.map((score) => guessIcons[score]).join('');
	return `${firstLine}\n${icons}\nhttps://www.journy.us/`;
}
