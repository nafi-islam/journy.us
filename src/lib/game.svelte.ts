// the game state for the ui (svelte 5 runes)
// v1 spread this across 20 stores and the Prompt / GuessInput / GameStatus components.
// it now lives in one object; the rules themselves stay in src/lib/engine (plain typescript)

import { statesGraph, type StatesGraph } from './engine/statesGraph.ts';
import {
	evaluateGame,
	isGameOver,
	isValidAlternativePath,
	isWin,
	type GameEvaluation
} from './engine/rules.ts';
import { checkGuess, type GuessCheck } from './engine/game.ts';
import { getRandomStatePair, getRegionStatePair } from './engine/practice.ts';
import { getRegionGraph, type RegionChoice } from './engine/regions.ts';
import { countRouteStates, findGuessedRoute } from './engine/search.ts';
import {
	evaluateTwist,
	findTwistGuessedRoute,
	getStop,
	getTwist,
	getTwistGraph,
	type TwistPuzzle
} from './engine/twist.ts';
import { findHintStates, keepHintStates, MAX_HINTS, readUsedHints } from './engine/hints.ts';
import { getGeneratedPuzzle, getTodayKey, type DailyPuzzle } from './engine/daily.ts';
import {
	ensureStorageVersion,
	loadDailyProgress,
	loadPracticeRegion,
	markDailyResultSeen,
	recordDailyResult,
	saveDailyProgress,
	savePracticeRegion,
	type SavedMode
} from './engine/storage.ts';
import { celebrate } from './confetti.ts';
import { planReveal } from './map/routes.ts';

export type GameMode = 'daily' | 'twist' | 'practice';

export type DialogName =
	| 'postcard'
	| 'stats'
	| 'twist-postcard'
	| 'twist-stats'
	| 'settings'
	| 'help'
	| 'practice-result'
	| null;

// the dialog that shows each mode's result
const resultDialogs = {
	daily: 'postcard',
	twist: 'twist-postcard',
	practice: 'practice-result'
} as const;

// v1 showed "finding your journy..." for a moment on first load
const FIRST_LOAD_DELAY = 800;
// v1 opened the result modal shortly after the last guess (still used when nothing is animated)
const RESULT_DELAY = 500;

// Function to check if the player asked their device for less motion
function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Function to put a phone's on-screen keyboard away, so it doesn't cover the drawing
function hideTouchKeyboard() {
	if (!window.matchMedia('(pointer: coarse)').matches) return;
	(document.activeElement as HTMLElement | null)?.blur();
}

class JournyGame {
	// the puzzle on screen (daily or practice)
	start = $state('');
	target = $state('');
	graph = $state.raw<StatesGraph>(statesGraph); // the map this puzzle is played on
	guessedStates = $state<string[]>([]);

	// today's daily (kept so switching back from practice doesn't rebuild it)
	daily = $state.raw<DailyPuzzle | null>(null);

	mode = $state<GameMode>('daily');
	twist = $state.raw<TwistPuzzle | null>(null); // today's twist, once it was opened (spec f5)
	practiceRegion = $state<RegionChoice>('all'); // the picked region (spec f4)
	isLoading = $state(true);

	// today's daily is finished, so the twist is unlocked
	dailyFinished = $state(false);
	// v1 flag: the practice result was closed (the button becomes play again)
	showPlayAgain = $state(false);

	// hints used in this game (spec f3), and the unnamed states a hint is showing on the map
	hintsUsed = $state(0);
	hintStates = $state.raw<string[]>([]);

	// which dialog is open (the daily postcard, stats, settings, help or the practice result)
	dialog = $state<DialogName>(null);

	// bumped whenever a daily result is saved, so the stats dialog re-reads localStorage
	resultsVersion = $state(0);

	// Deriving game status dynamically (rules live in engine/rules.ts)
	status: GameEvaluation = $derived(
		this.mode === 'twist' && this.twist
			? evaluateTwist(this.twist, this.guessedStates)
			: evaluateGame(this.start, this.target, this.guessedStates, this.graph)
	);

	// the twist's extra state: a closed one (detour) or a stop (scenic route)
	stop = $derived(this.mode === 'twist' ? getStop(this.twist) : null);
	closed = $derived(this.mode === 'twist' && this.twist && !this.stop ? this.twist.state : null);

	// the guesses reach the target, but not the stop yet
	missingStop = $derived(
		this.stop !== null &&
			this.status.status === 'playing' &&
			isValidAlternativePath(this.guessedStates, this.start, this.target, this.graph)
	);

	// the daily or the twist on screen is finished: the main button offers practice
	hasPlayedToday = $derived(this.mode !== 'practice' && isGameOver(this.status.status));

	// a hint can be used now. a new one waits until the shapes on the map are gone
	canUseHint = $derived(
		this.status.status === 'playing' &&
			this.hintStates.length === 0 &&
			(this.mode === 'practice' || this.hintsUsed < MAX_HINTS)
	);

	// the routes drawn on the map when the game is over
	// your route is null when the guesses never connected. the best one is null when yours is as short
	yourRoute = $derived.by(() => {
		if (!isWin(this.status.status)) return null;
		if (this.mode === 'twist' && this.twist) {
			return findTwistGuessedRoute(this.twist, this.guessedStates);
		}
		return findGuessedRoute(this.start, this.target, this.guessedStates, this.graph);
	});
	bestRoute = $derived.by(() => {
		if (!isGameOver(this.status.status)) return null;
		const best = this.status.shortestPath;
		return this.yourRoute && this.countStates(this.yourRoute) === this.countStates(best)
			? null
			: best;
	});

	// Function to count the states to name on a route
	countStates(route: string[]): number {
		return countRouteStates(route, [this.start, this.target, this.stop ?? this.start]);
	}

	// how long each part of the drawing takes (the map and the result dialog both follow this)
	revealPlan = $derived(planReveal(this.yourRoute, this.bestRoute));

	// the routes are being drawn right now (a tap or a key skips to the result)
	revealing = $state(false);

	private resultShown = false; // the result of the game on screen was already shown

	// the result dialog opens shortly after the last guess. if a new puzzle starts first (e.g. the
	// player taps practice right away) the pending result is cancelled, so a practice result never
	// pops up for a practice game that hasn't been played
	private resultTimer: ReturnType<typeof setTimeout> | null = null;
	private showResult = () => {};

	// Function to cancel a result dialog that hasn't opened yet
	private cancelPendingResult() {
		if (this.resultTimer) clearTimeout(this.resultTimer);
		this.resultTimer = null;
		this.revealing = false;
	}

	// Function to start the game when the page loads
	init() {
		ensureStorageVersion(); // marks journyStorageVersion, never rewrites v1 data
		this.practiceRegion = loadPracticeRegion();

		const started = Date.now();
		this.loadDailyChallengeAndProgress();

		const remaining = FIRST_LOAD_DELAY - (Date.now() - started);
		setTimeout(() => (this.isLoading = false), Math.max(0, remaining));
	}

	// Load today's challenge (generated from the date)
	setDailyChallenge() {
		const today = getTodayKey(); // YYYY-MM-DD format

		if (this.daily?.dateKey === today) return; // already generated

		this.daily = getGeneratedPuzzle(today);
	}

	// Function to show today's daily with any saved progress
	loadDailyChallengeAndProgress() {
		this.cancelPendingResult();
		this.setDailyChallenge();
		if (!this.daily) return;

		this.mode = 'daily';
		this.showPlayAgain = false;
		this.start = this.daily.start;
		this.target = this.daily.target;
		this.graph = statesGraph;
		this.restoreProgress('daily');
	}

	// Function to show today's twist with any saved progress. it opens once the daily is finished
	loadTwistAndProgress() {
		if (!this.daily || !this.dailyFinished) return;
		this.cancelPendingResult();

		this.twist = getTwist(this.daily.dateKey);
		this.mode = 'twist';
		this.showPlayAgain = false;
		this.start = this.twist.start;
		this.target = this.twist.target;
		this.graph = getTwistGraph(this.twist);
		this.restoreProgress('twist');
	}

	// Function to restore today's guesses (and clean up older days, as v1 did)
	private restoreProgress(mode: SavedMode) {
		const todayProgress = loadDailyProgress(this.daily!.dateKey, mode);

		this.guessedStates = todayProgress?.guessedStates ?? [];

		const hints = readUsedHints(todayProgress, this.graph);
		this.hintsUsed = hints.hintsUsed;
		this.hintStates = hints.hintStates;
		this.updateHintStates();

		// the result modal was already shown for today's game, don't replay it
		this.resultShown = !!todayProgress?.resultSeen;

		// only a *finished* daily counts as played today (v1 bug 9)
		const finished = isGameOver(this.status.status);
		if (mode === 'daily') this.dailyFinished = finished;

		// a finished daily whose result was never shown (e.g. finished in v1) shows it once
		if (finished && !this.resultShown) this.onGameOver(false);
	}

	// Generate new practice mode states (always a new puzzle, never the daily: v1 bug 2)
	setPracticeMode() {
		this.cancelPendingResult();
		const region = this.practiceRegion;
		const { start, target } = region === 'all' ? getRandomStatePair() : getRegionStatePair(region);

		this.mode = 'practice';
		this.showPlayAgain = false;
		this.graph = getRegionGraph(region);
		this.start = start;
		this.target = target;
		this.guessedStates = [];
		this.hintsUsed = 0;
		this.hintStates = [];
		this.resultShown = false;
	}

	// Function to pick a region for practice: remembered, and a new puzzle starts right away
	setPracticeRegion(region: RegionChoice) {
		this.practiceRegion = region;
		savePracticeRegion(region);
		if (this.mode === 'practice') this.setPracticeMode();
	}

	// Function to switch between the daily challenge, the twist and practice
	setMode(mode: GameMode) {
		if (mode === 'practice') {
			this.setPracticeMode();
		} else if (mode === 'twist') {
			this.loadTwistAndProgress();
		} else {
			this.loadDailyChallengeAndProgress();
		}
	}

	// Function for the main button: guess, start practice after the daily, or play again
	async mainAction(input: string): Promise<GuessCheck | null> {
		if (this.showPlayAgain && this.mode === 'practice') {
			this.setPracticeMode();
			return null;
		}
		if (this.hasPlayedToday) {
			this.setPracticeMode();
			return null;
		}
		return this.submitGuess(input);
	}

	// Submit Guess with Validation (the engine decides if a guess is allowed)
	submitGuess(input: string): GuessCheck {
		const check = checkGuess(input, {
			start: this.start,
			target: this.target,
			guessed: this.guessedStates,
			status: this.status.status,
			graph: this.graph,
			stop: this.stop
		});

		if (!check.ok) return check;

		this.guessedStates = [...this.guessedStates, check.state];
		this.updateHintStates();
		this.saveDailyProgress();

		if (isGameOver(this.status.status)) this.onGameOver();

		return check;
	}

	// Function to use a hint: two shapes appear on the map, and only one of them helps
	useHint() {
		if (!this.canUseHint) return;

		this.hintStates = findHintStates(
			this.start,
			this.target,
			this.guessedStates,
			this.graph,
			this.stop
		);
		this.hintsUsed++;
		this.saveDailyProgress();
	}

	// Function to take the shapes away once they're named or don't help any more
	private updateHintStates() {
		this.hintStates = isGameOver(this.status.status)
			? []
			: keepHintStates(
					this.hintStates,
					this.start,
					this.target,
					this.guessedStates,
					this.graph,
					this.stop
				);
	}

	// Function to save today's progress in the daily or the twist (practice is never saved)
	saveDailyProgress() {
		if (this.mode === 'practice' || !this.daily) return;

		saveDailyProgress(
			this.daily.dateKey,
			{
				guessedStates: this.guessedStates,
				guessCount: this.guessedStates.length,
				won: isWin(this.status.status),
				// only added when a hint was used, so a game without hints is saved exactly as before
				...(this.hintsUsed > 0 && { hintsUsed: this.hintsUsed, hintStates: this.hintStates })
			},
			this.mode
		);
	}

	// Function to record a finished daily or twist in its own stats history
	recordDailyResult() {
		if (this.mode === 'practice' || !this.daily) return;

		recordDailyResult(
			this.daily.dateKey,
			{
				won: isWin(this.status.status),
				guessCount: this.guessedStates.length,
				shortestPathLength: this.status.optimalGuesses,
				isDaily: true,
				...(this.hintsUsed > 0 && { hintsUsed: this.hintsUsed })
			},
			this.mode
		);
		this.resultsVersion++;
	}

	// Function to handle the end of a game: save, draw the routes, then celebrate and show the result
	// (a finished daily that is only being restored after a reload doesn't replay the drawing)
	onGameOver(reveal = true) {
		this.recordDailyResult();
		if (this.mode === 'daily') this.dailyFinished = true;
		if (this.resultShown) return;
		this.resultShown = true;

		// decide which result to show now, not when the timer fires
		const mode = this.mode;
		const dailyDate = this.daily?.dateKey;
		const won = isWin(this.status.status);
		this.cancelPendingResult();

		this.showResult = () => {
			this.cancelPendingResult();
			if (won) celebrate();
			this.dialog = resultDialogs[mode];
			// only a result that was really shown counts as seen (no replay after a reload)
			if (mode !== 'practice' && dailyDate) markDailyResultSeen(dailyDate, mode);
		};

		this.revealing = reveal && !prefersReducedMotion();
		if (this.revealing) hideTouchKeyboard();
		const delay = this.revealing ? this.revealPlan.total : RESULT_DELAY;
		this.resultTimer = setTimeout(this.showResult, delay);
	}

	// Function to skip the rest of the drawing and show the result now
	skipReveal() {
		if (this.revealing) this.showResult();
	}

	// Function to close the open dialog (closing the practice result offers "play again")
	closeDialog() {
		if (this.dialog === 'practice-result') this.showPlayAgain = true;
		this.dialog = null;
	}
}

export const game = new JournyGame();
