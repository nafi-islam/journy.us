// the text the share button copies (v1 format, plus a 💡 for the hint)

import type { GuessScore } from './rules';
import { MAX_HINTS } from './hints';

export const guessIcons: Record<GuessScore, string> = {
	green: '🟩',
	orange: '🟧',
	red: '🟥'
};

interface ShareResult {
	challengeNumber: number;
	guessCount: number;
	maxGuesses: number;
	scores: GuessScore[];
	hintsUsed?: number;
	twist?: 'detour' | 'scenic';
}

// Function to write the share message. without hints it's exactly v1's text
export function buildShareText(result: ShareResult): string {
	const { challengeNumber, guessCount, maxGuesses, scores, hintsUsed = 0, twist } = result;
	const hints = '💡'.repeat(Math.min(Math.max(hintsUsed, 0), MAX_HINTS));
	const firstLine = `journy ${twist ? `${twist} ` : ''}#${challengeNumber} ${guessCount}/${maxGuesses}${hints && ` ${hints}`}`;
	const icons = scores.map((score) => guessIcons[score]).join('');
	return `${firstLine}\n${icons}\nhttps://www.journy.us/`;
}
