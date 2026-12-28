// the game state for the ui (svelte 5 runes)
// v1 spread this across 20 stores and the Prompt / GuessInput / GameStatus components.
// it now lives in one object; the rules themselves stay in src/lib/engine (plain typescript)

import { statesGraph, type StatesGraph } from './engine/statesGraph.ts';
import { evaluateGame, isGameOver, isWin, type GameEvaluation } from './engine/rules.ts';
import { checkGuess, type GuessCheck } from './engine/game.ts';
import { getRandomStatePair, getRegionStatePair } from './engine/practice.ts';
import { getRegionGraph, type RegionChoice } from './engine/regions.ts';
import { findGuessedRoute } from './engine/search.ts';
import { findHintStates, keepHintStates, MAX_HINTS, readUsedHints } from './engine/hints.ts';
import { getGeneratedPuzzle, getTodayKey, type DailyPuzzle } from './engine/daily.ts';
import {
	ensureStorageVersion,
	loadDailyProgress,
	loadPracticeRegion,
	markDailyResultSeen,
	recordDailyResult,
	saveDailyProgress,
	savePracticeRegion
} from './engine/storage.ts';
import { celebrate } from './confetti.ts';
import { planReveal } from './map/routes.ts';

export type GameMode = 'daily' | 'practice';

export type DialogName = 'postcard' | 'stats' | 'settings' | 'help' | 'practice-result' | null;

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
	practiceRegion = $state<RegionChoice>('all'); // the picked region (spec f4)
	isLoading = $state(true);

	// v1 flags: the daily is finished (button becomes practice) / practice result was closed
	showPractice = $state(false);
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
		evaluateGame(this.start, this.target, this.guessedStates, this.graph)
	);

	// the daily is finished and we're not in practice: the main button offers practice
	hasPlayedToday = $derived(this.showPractice && this.mode !== 'practice');

	// a hint can be used now. a new one waits until the shapes on the map are gone
	canUseHint = $derived(
		this.status.status === 'playing' &&
			this.hintStates.length === 0 &&
			(this.mode === 'practice' || this.hintsUsed < MAX_HINTS)
	);

	// the routes drawn on the map when the game is over
	// your route is null when the guesses never connected. the best one is null when yours is as short
	yourRoute = $derived(
		isWin(this.status.status)
			? findGuessedRoute(this.start, this.target, this.guessedStates, this.graph)
			: null
	);
	bestRoute = $derived.by(() => {
		if (!isGameOver(this.status.status)) return null;
		const best = this.status.shortestPath;
		return this.yourRoute?.length === best.length ? null : best;
	});

	// how long each part of the drawing takes (the map and the result dialog both follow this)
	revealPlan = $derived(planReveal(this.yourRoute, this.bestRoute));

	// the routes are being drawn right now (a tap or a key skips to the result)
	revealing = $state(false);

	private resultShownDaily = false;
	private resultShownPractice = false;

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
		this.restoreDailyProgress();
	}

	// Function to restore today's guesses (and clean up older days, as v1 did)
	restoreDailyProgress() {
		const todayProgress = loadDailyProgress(this.daily!.dateKey);

		this.guessedStates = todayProgress?.guessedStates ?? [];

		const hints = readUsedHints(todayProgress, this.graph);
		this.hintsUsed = hints.hintsUsed;
		this.hintStates = hints.hintStates;
		this.updateHintStates();

		// the result modal was already shown for today's daily, don't replay it
		this.resultShownDaily = !!todayProgress?.resultSeen;

		// only a *finished* daily counts as played today (v1 bug 9)
		this.showPractice = isGameOver(this.status.status);

		// a finished daily whose result was never shown (e.g. finished in v1) shows it once
		if (this.showPractice && !this.resultShownDaily) this.onGameOver(false);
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
		this.resultShownPractice = false;
	}

	// Function to pick a region for practice: remembered, and a new puzzle starts right away
	setPracticeRegion(region: RegionChoice) {
		this.practiceRegion = region;
		savePracticeRegion(region);
		if (this.mode === 'practice') this.setPracticeMode();
	}

	// Function to switch between the daily challenge and practice (settings switch)
	setMode(mode: GameMode) {
		if (mode === 'practice') {
			this.setPracticeMode();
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
			graph: this.graph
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

		this.hintStates = findHintStates(this.start, this.target, this.guessedStates, this.graph);
		this.hintsUsed++;
		this.saveDailyProgress();
	}

	// Function to take the shapes away once they're named or don't help any more
	private updateHintStates() {
		this.hintStates = isGameOver(this.status.status)
			? []
			: keepHintStates(this.hintStates, this.start, this.target, this.guessedStates, this.graph);
	}

	// Function to save today's daily progress (practice is never saved)
	saveDailyProgress() {
		if (this.mode === 'practice' || !this.daily) return;

		saveDailyProgress(this.daily.dateKey, {
			guessedStates: this.guessedStates,
			guessCount: this.guessedStates.length,
			won: isWin(this.status.status),
			// only added when a hint was used, so a game without hints is saved exactly as before
			...(this.hintsUsed > 0 && { hintsUsed: this.hintsUsed, hintStates: this.hintStates })
		});
	}

	// Function to record a finished daily in the stats history
	recordDailyResult() {
		if (!this.daily) return;

		recordDailyResult(this.daily.dateKey, {
			won: isWin(this.status.status),
			guessCount: this.guessedStates.length,
			shortestPathLength: this.status.optimalGuesses,
			isDaily: true,
			...(this.hintsUsed > 0 && { hintsUsed: this.hintsUsed })
		});
		this.resultsVersion++;
	}

	// Function to handle the end of a game: save, draw the routes, then celebrate and show the result
	// (a finished daily that is only being restored after a reload doesn't replay the drawing)
	onGameOver(reveal = true) {
		if (this.mode === 'practice') {
			if (this.resultShownPractice) return;
			this.resultShownPractice = true;
		} else {
			this.recordDailyResult();
			this.showPractice = true; // the button becomes practice (even if the modal is closed)
			if (this.resultShownDaily) return;
			this.resultShownDaily = true;
		}

		// decide which result to show now, not when the timer fires
		const resultDialog: DialogName = this.mode === 'practice' ? 'practice-result' : 'postcard';
		const dailyDate = this.daily?.dateKey;
		const won = isWin(this.status.status);
		this.cancelPendingResult();

		this.showResult = () => {
			this.cancelPendingResult();
			if (won) celebrate();
			this.dialog = resultDialog;
			// only a result that was really shown counts as seen (no replay after a reload)
			if (resultDialog === 'postcard' && dailyDate) markDailyResultSeen(dailyDate);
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
