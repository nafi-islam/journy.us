// localStorage persistence
// v2 keeps v1's keys and shapes and only ever *adds* optional fields, so:
//   - returning players keep their stats with no migration step
//   - rolling back to v1 still works (v1 ignores fields it doesn't know)
// see CLAUDE.md "localStorage contract"

import type { DailyResult, StatsHistory } from './stats';
import { readRegion, type RegionChoice } from './regions';

// the twist (v3) has its own keys with the same shapes, so it never touches the daily's stats
export type SavedMode = 'daily' | 'twist';
const STORAGE_KEYS = { daily: 'journyStats', twist: 'journyTwistStats' }; // finished games, one entry per date
const PROGRESS_KEYS = { daily: 'journyDailyStats', twist: 'journyTwistProgress' }; // today's game in progress
const SETTINGS_KEY = 'journySettings'; // v3: choices that are remembered, like the practice region
const VERSION_KEY = 'journyStorageVersion'; // added in v2, for future migrations

export const STORAGE_VERSION = 2;

// today's daily in progress (v1 shape + optional v2 fields)
export interface DailyProgress {
	guessedStates: string[];
	guessCount: number;
	won: boolean;
	resultSeen?: boolean; // v2: the result modal was already shown (no replay on reload)
	hintsUsed?: number; // v3: only saved once a hint is used
	hintStates?: string[]; // v3: the shapes the hint still shows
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

// Function to read a json object. anything else (damaged data) starts fresh
function readObject(key: string): Record<string, unknown> {
	const value = readJson<unknown>(key, {});
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
	return value as Record<string, unknown>;
}

// Function to read a { [date]: ... } record. single days that aren't objects are left out
function readRecord<T>(key: string): Record<string, T> {
	return Object.fromEntries(
		Object.entries(readObject(key)).filter(([, day]) => typeof day === 'object' && day !== null)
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
export function loadStats(mode: SavedMode = 'daily'): StatsHistory {
	return readRecord<StatsHistory[string]>(STORAGE_KEYS[mode]);
}

// Function to save the finished dailies
export function saveStats(stats: StatsHistory, mode: SavedMode = 'daily') {
	writeJson(STORAGE_KEYS[mode], stats);
}

// Function to record one finished daily
export function recordDailyResult(dateKey: string, result: DailyResult, mode: SavedMode = 'daily') {
	const stats = loadStats(mode);
	stats[dateKey] = result;
	saveStats(stats, mode);
}

// Function to load today's daily progress, cleaning up older days (as v1 did)
export function loadDailyProgress(
	todayKey: string,
	mode: SavedMode = 'daily'
): DailyProgress | null {
	const progress = readRecord<DailyProgress>(PROGRESS_KEYS[mode]);

	// Clean up old progress
	let changed = false;
	for (const date in progress) {
		if (date !== todayKey) {
			delete progress[date];
			changed = true;
		}
	}
	if (changed) writeJson(PROGRESS_KEYS[mode], progress);

	return progress[todayKey] ?? null;
}

// Function to save today's daily progress (keeps v2 fields already saved for today)
export function saveDailyProgress(
	todayKey: string,
	update: DailyProgress,
	mode: SavedMode = 'daily'
) {
	const progress = readRecord<DailyProgress>(PROGRESS_KEYS[mode]);
	progress[todayKey] = { ...progress[todayKey], ...update };
	writeJson(PROGRESS_KEYS[mode], progress);
}

// Function to remember that today's result modal was shown
export function markDailyResultSeen(todayKey: string, mode: SavedMode = 'daily') {
	const progress = readRecord<DailyProgress>(PROGRESS_KEYS[mode]);
	if (!progress[todayKey]) return;
	progress[todayKey].resultSeen = true;
	writeJson(PROGRESS_KEYS[mode], progress);
}

// Function to load the region picked for practice
export function loadPracticeRegion(): RegionChoice {
	return readRegion(readObject(SETTINGS_KEY).practiceRegion);
}

// Function to remember the region picked for practice (keeps any other setting)
export function savePracticeRegion(practiceRegion: RegionChoice) {
	writeJson(SETTINGS_KEY, { ...readObject(SETTINGS_KEY), practiceRegion });
}
