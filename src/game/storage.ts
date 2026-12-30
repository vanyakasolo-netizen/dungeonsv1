import { GameSettings, GameState, MatchHistoryRecord } from './types';

const KEY_SAVE = 'podzemelye_active_game_v1';
const KEY_HISTORY = 'podzemelye_history_v1';
const KEY_GAMES_COUNT = 'podzemelye_games_count_v1';
const KEY_SETTINGS = 'podzemelye_settings_v1';

export function loadActiveGame(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY_SAVE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.grid) || parsed.grid.length !== 11) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveGame(state: GameState | null): void {
  try {
    if (!state || state.phase === 'GAME_OVER') {
      localStorage.removeItem(KEY_SAVE);
    } else {
      localStorage.setItem(KEY_SAVE, JSON.stringify(state));
    }
  } catch {
    // Ignore quota/privacy errors
  }
}

export function loadHistory(): MatchHistoryRecord[] {
  try {
    const raw = localStorage.getItem(KEY_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: MatchHistoryRecord[]): void {
  try {
    localStorage.setItem(KEY_HISTORY, JSON.stringify(records.slice(0, 40)));
  } catch {
    // Ignore
  }
}

export function loadGamesCount(): number {
  try {
    const raw = localStorage.getItem(KEY_GAMES_COUNT);
    const num = Number(raw || '0');
    return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
  } catch {
    return 0;
  }
}

export function saveGamesCount(count: number): void {
  try {
    localStorage.setItem(KEY_GAMES_COUNT, String(Math.max(0, Math.floor(count))));
  } catch {
    // Ignore
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(KEY_SETTINGS);
    if (!raw) return { soundEnabled: true, animationsEnabled: true };
    const parsed = JSON.parse(raw);
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      animationsEnabled: typeof parsed.animationsEnabled === 'boolean' ? parsed.animationsEnabled : true,
    };
  } catch {
    return { soundEnabled: true, animationsEnabled: true };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}
