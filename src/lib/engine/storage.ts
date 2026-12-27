// localStorage persistence
// v2 keeps v1's keys and shapes and only ever *adds* optional fields, so:
//   - returning players keep their stats with no migration step
//   - rolling back to v1 still works (v1 ignores fields it doesn't know)
// see CLAUDE.md "localStorage contract"

import type { DailyResult, StatsHistory } from './stats';

const STORAGE_KEY = 'journyStats'; // finished dailies, one entry per date
const DAILY_PROGRESS_KEY = 'journyDailyStats'; // today's daily in progress
const VERSION_KEY = 'journyStorageVersion'; // added in v2, for future migrations
const PRACTICE_DISTANCE_KEY = 'journyPracticeDistance'; // v3: practice always shows distances

export const STORAGE_VERSION = 2;

// today's daily in progress (v1 shape + optional v2 fields)
export interface DailyProgress {
	guessedStates: string[];
	guessCount: number;
	won: boolean;
	resultSeen?: boolean; // v2: the result modal was already shown (no replay on reload)
	hintsUsed?: number; // v3: only saved once a hint is used
	fogLiftedFrom?: string; // v3: the state whose neighbors were outlined
}

// Function to read a json value from localStorage without ever throwing
// (even touching localStorage throws when the browser blocks storage, so it's inside the try)
function readJson<T>(key: string, fallback: T): T {
	try {
		if (typeof localStorage === 'undefined') return fallback;
		const raw = localStorage.getItem(key);
		return raw ? JSON.parse(raw) : fallback;
	} catch (err) {
		console.error(`Failed to load ${key}:`, err);
		return fallback;
	}
}

// Function to read a { [date]: ... } record. anything else (damaged data) starts fresh, and so do
// single days that aren't objects
function readRecord<T>(key: string): Record<string, T> {
	const value = readJson<unknown>(key, {});
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
	return Object.fromEntries(
		Object.entries(value).filter(([, day]) => typeof day === 'object' && day !== null)
	) as Record<string, T>;
}

// Function to write a json value to localStorage without ever throwing
function writeJson(key: string, value: unknown) {
	try {
		if (typeof localStorage === 'undefined') return;
		localStorage.setItem(key, JSON.stringify(value));
	} catch (err) {
		console.error(`Failed to save ${key}:`, err);
	}
}

// Function to mark the storage version (never rewrites the v1 data itself)
export function ensureStorageVersion() {
	if (readJson<number | null>(VERSION_KEY, null) !== STORAGE_VERSION) {
		writeJson(VERSION_KEY, STORAGE_VERSION);
	}
}

// Function to load the finished dailies
export function loadStats(): StatsHistory {
	return readRecord<StatsHistory[string]>(STORAGE_KEY);
}

// Function to save the finished dailies
export function saveStats(stats: StatsHistory) {
	writeJson(STORAGE_KEY, stats);
}

// Function to record one finished daily
export function recordDailyResult(dateKey: string, result: DailyResult) {
	const stats = loadStats();
	stats[dateKey] = result;
	saveStats(stats);
}

// Function to load today's daily progress, cleaning up older days (as v1 did)
export function loadDailyProgress(todayKey: string): DailyProgress | null {
	const progress = readRecord<DailyProgress>(DAILY_PROGRESS_KEY);

	// Clean up old progress
	let changed = false;
	for (const date in progress) {
		if (date !== todayKey) {
			delete progress[date];
			changed = true;
		}
	}
	if (changed) writeJson(DAILY_PROGRESS_KEY, progress);

	return progress[todayKey] ?? null;
}

// Function to save today's daily progress (keeps v2 fields already saved for today)
export function saveDailyProgress(todayKey: string, update: DailyProgress) {
	const progress = readRecord<DailyProgress>(DAILY_PROGRESS_KEY);
	progress[todayKey] = { ...progress[todayKey], ...update };
	writeJson(DAILY_PROGRESS_KEY, progress);
}

// Function to remember that today's result modal was shown
export function markDailyResultSeen(todayKey: string) {
	const progress = readRecord<DailyProgress>(DAILY_PROGRESS_KEY);
	if (!progress[todayKey]) return;
	progress[todayKey].resultSeen = true;
	writeJson(DAILY_PROGRESS_KEY, progress);
}

// Function to load the "always show distance" setting for practice
export function loadPracticeDistance(): boolean {
	return readJson<unknown>(PRACTICE_DISTANCE_KEY, false) === true;
}

// Function to save the "always show distance" setting for practice
export function savePracticeDistance(always: boolean) {
	writeJson(PRACTICE_DISTANCE_KEY, always);
}
