const HISTORY_KEY = 'woku-history';

export interface DayResult {
  status: 'won' | 'lost';
  /** Seconds including penalties */
  time: number;
  penalty: number;
  guessed: boolean;
  /** Played from the archive after its own day had passed */
  archive: boolean;
}

export type History = Record<number, DayResult>;

export interface Stats {
  played: number;
  wins: number;
  winPct: number;
  currentStreak: number;
  maxStreak: number;
  bestTime: number | null;
  averageTime: number | null;
}

export function loadHistory(): History {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed as History;
    }
  } catch { /* ignore */ }
  return {};
}

/** Keeps the first result for a day, so replaying a puzzle can't rewrite it. */
export function recordResult(dayIndex: number, result: DayResult): History {
  const history = loadHistory();
  if (history[dayIndex]) return history;
  const next = { ...history, [dayIndex]: result };
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
  return next;
}

/** Stats count only puzzles finished on their own day; archive plays don't move streaks. */
export function computeStats(history: History, todayIndex: number): Stats {
  const daily = Object.entries(history)
    .map(([day, result]) => [Number(day), result] as const)
    .filter(([, result]) => !result.archive)
    .sort((a, b) => a[0] - b[0]);

  const played = daily.length;
  const wonTimes = daily.filter(([, r]) => r.status === 'won').map(([, r]) => r.time);
  const wins = wonTimes.length;

  let maxStreak = 0;
  let run = 0;
  let prevDay: number | null = null;
  for (const [day, result] of daily) {
    if (result.status === 'won') {
      run = prevDay !== null && day === prevDay + 1 && run > 0 ? run + 1 : 1;
    } else {
      run = 0;
    }
    maxStreak = Math.max(maxStreak, run);
    prevDay = day;
  }

  // Today's puzzle not finished yet doesn't break the streak; a loss does.
  let currentStreak = 0;
  let day = history[todayIndex] && !history[todayIndex].archive ? todayIndex : todayIndex - 1;
  while (day >= 0) {
    const result = history[day];
    if (!result || result.archive || result.status !== 'won') break;
    currentStreak++;
    day--;
  }

  return {
    played,
    wins,
    winPct: played ? Math.round((wins / played) * 100) : 0,
    currentStreak,
    maxStreak,
    bestTime: wins ? Math.min(...wonTimes) : null,
    averageTime: wins ? Math.round(wonTimes.reduce((a, b) => a + b, 0) / wins) : null,
  };
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** The game's own result may not be saved yet when its end screen first renders. */
export function withResult(history: History, dayIndex: number, result: DayResult | null): History {
  if (!result || history[dayIndex]) return history;
  return { ...history, [dayIndex]: result };
}
