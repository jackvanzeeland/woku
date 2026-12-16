import { useEffect, useRef } from 'react';
import { formatTime, type Stats } from '../lib/history';

export function StatsRow({ stats }: { stats: Stats }) {
  const items = [
    { label: 'Played', value: String(stats.played) },
    { label: 'Win %', value: String(stats.winPct) },
    { label: 'Streak', value: String(stats.currentStreak) },
    { label: 'Best streak', value: String(stats.maxStreak) },
  ];
  return (
    <div className="grid grid-cols-4 gap-2">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col items-center">
          <span className="text-2xl font-bold text-slate-800 tabular-nums">{item.value}</span>
          <span className="text-[11px] leading-tight text-slate-500">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

interface StatsModalProps {
  stats: Stats;
  onClose: () => void;
}

export function StatsModal({ stats, onClose }: StatsModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-6 max-w-sm w-full text-center space-y-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="stats-title" className="text-xl font-bold text-slate-800">Your Stats</h2>
        <StatsRow stats={stats} />
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-slate-50 py-2">
            <p className="text-slate-500 text-xs">Best time</p>
            <p className="font-mono font-semibold text-slate-700 tabular-nums">
              {stats.bestTime === null ? '–' : formatTime(stats.bestTime)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 py-2">
            <p className="text-slate-500 text-xs">Average time</p>
            <p className="font-mono font-semibold text-slate-700 tabular-nums">
              {stats.averageTime === null ? '–' : formatTime(stats.averageTime)}
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-400">
          Counts daily puzzles played on their own day. Archive puzzles don't change your streak.
          Stats stay on this device.
        </p>
        <button
          ref={closeRef}
          onClick={onClose}
          className="w-full py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
