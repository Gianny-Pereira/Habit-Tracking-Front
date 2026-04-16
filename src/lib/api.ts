/**
 * API service layer for Executive Flow.
 *
 * All backend communication lives here. Components and the data context
 * import from this module — never call fetch() directly elsewhere.
 *
 * Base URL resolution:
 *   Development  — empty string; Vite dev-proxy forwards /api/* → localhost:5000
 *   Production   — set VITE_API_BASE_URL in the frontend .env
 *
 * Date format contract:
 *   All dates travel as YYYY-MM-DD strings. Use getLocalDateString() when
 *   you need today's date — never new Date().toISOString().split('T')[0]
 *   because toISOString() returns UTC and can produce the wrong date in
 *   non-UTC timezones.
 */

import { CheckInEntry, HabitSelections, Landman } from '../types';

// ---------------------------------------------------------------------------
// Reporting response types
// ---------------------------------------------------------------------------

export interface DashboardSummary {
  period: { start: string; end: string };
  team_streak: number;
  completion_rate: number;
  completion_mix: { done: number; partial: number; none: number };
  habit_trends: {
    btaps: number; email: number; gchat: number; asana: number; drive: number;
  };
}

export interface InsightsLeaderEntry {
  id: string;
  name: string;
  avatar: string;
  role: string;
  rank: number;
  total_done: number;
  streak: number;
}

export interface InsightsData {
  period: { start: string; end: string };
  completion_rates: {
    btaps: number; email: number; gchat: number; asana: number; drive: number;
  };
  most_productive_day: { day: string; rate: number };
  leaderboard: InsightsLeaderEntry[];
}

export interface TeamProgressDay {
  date: string;
  weekday: string;
  habits: { btaps: string; email: string; gchat: string; asana: string; drive: string } | null;
}

export interface TeamProgressRow {
  landman: { id: string; name: string; avatar: string; role: string };
  days: TeamProgressDay[];
}

export interface TeamProgressData {
  period: { start: string; end: string; num_days: number };
  team_velocity: number;
  team_velocity_strict: number;
  grid: TeamProgressRow[];
}

// Injected at build time by Vite's define config (see vite.config.ts).
// Empty string in development — the Vite dev-proxy handles /api/* forwarding.
// Set VITE_API_BASE_URL in Front/.env for production.
const API_BASE: string = (process.env.VITE_API_BASE_URL as string) || '';

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

/** Returns today's date as YYYY-MM-DD in the user's local timezone. */
export function getLocalDateString(d: Date = new Date()): string {
  const year  = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day   = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// ---------------------------------------------------------------------------
// Core fetch helper
// ---------------------------------------------------------------------------

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = (body as { error?: string }).error ?? `HTTP ${res.status}`;
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Backend response shape
// (the backend returns more fields than the frontend CheckInEntry type had
//  originally; they are now stored in CheckInEntry as optional fields)
// ---------------------------------------------------------------------------

interface BackendCheckIn {
  id: number;
  landmanId: string;
  date: string;
  habits: HabitSelections;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Mapping helper — preserve all backend fields
// ---------------------------------------------------------------------------

function toCheckInEntry(raw: BackendCheckIn): CheckInEntry {
  return {
    landmanId: raw.landmanId,
    date:      raw.date,
    habits:    raw.habits,
    id:        raw.id,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

// ---------------------------------------------------------------------------
// Public API functions
// ---------------------------------------------------------------------------

/** Fetch all team members. */
export async function getLandmen(): Promise<Landman[]> {
  return apiFetch<Landman[]>('/api/v1/landmen');
}

/**
 * Fetch check-in entries.
 * All parameters are optional — omitting them returns the full history.
 */
export async function getEntries(params?: {
  start_date?: string;
  end_date?: string;
  landman_id?: string;
}): Promise<CheckInEntry[]> {
  const qs = new URLSearchParams();
  if (params?.start_date) qs.set('start_date', params.start_date);
  if (params?.end_date)   qs.set('end_date',   params.end_date);
  if (params?.landman_id) qs.set('landman_id', params.landman_id);

  const query = qs.toString() ? `?${qs.toString()}` : '';
  const raw   = await apiFetch<BackendCheckIn[]>(`/api/v1/entries${query}`);
  return raw.map(toCheckInEntry);
}

/**
 * Create or update (upsert) a single check-in.
 * Returns the full saved record, including backend-assigned id and timestamps.
 */
export async function saveCheckIn(entry: CheckInEntry): Promise<CheckInEntry> {
  const raw = await apiFetch<BackendCheckIn>('/api/v1/check-in', {
    method: 'POST',
    body: JSON.stringify({
      landmanId: entry.landmanId,
      date:      entry.date,
      habits:    entry.habits,
    }),
  });
  return toCheckInEntry(raw);
}

// ---------------------------------------------------------------------------
// Reporting endpoints
// ---------------------------------------------------------------------------

/** Pre-aggregated data for the Dashboard (last 7 days). */
export async function getDashboardSummary(): Promise<DashboardSummary> {
  return apiFetch<DashboardSummary>('/api/v1/dashboard/summary');
}

/** 30-day completion rates, most productive day, and leaderboard. */
export async function getInsights(): Promise<InsightsData> {
  return apiFetch<InsightsData>('/api/v1/insights');
}

/**
 * 7-day team grid with per-habit statuses and velocity metrics.
 * Omit params to get the default last-7-days window.
 * habits: null  → no check-in submitted (missing / not submitted)
 * habits: {...} → check-in exists; individual habit values may be 'none'
 */
export async function getTeamProgress(params?: {
  start_date?: string;
  end_date?: string;
}): Promise<TeamProgressData> {
  const qs = new URLSearchParams();
  if (params?.start_date) qs.set('start_date', params.start_date);
  if (params?.end_date)   qs.set('end_date',   params.end_date);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return apiFetch<TeamProgressData>(`/api/v1/team-progress${query}`);
}
