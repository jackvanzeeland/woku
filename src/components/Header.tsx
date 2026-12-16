import { formatTime } from '../lib/history';

interface HeaderProps {
  elapsed: number;
  dayIndex: number;
  penalty: number;
  filledCount: number;
  onHelpClick: () => void;
  onStatsClick: () => void;
  onArchiveClick: () => void;
}

const iconButton = 'w-7 h-7 rounded-full border border-slate-300 text-slate-500 hover:bg-slate-100 text-sm font-semibold transition-colors flex items-center justify-center';

export function Header({ elapsed, dayIndex, penalty, filledCount, onHelpClick, onStatsClick, onArchiveClick }: HeaderProps) {
  const baseTime = elapsed - penalty;
  return (
    <div className="flex items-center justify-between w-full max-w-[500px] mx-auto">
      <h1 className="text-2xl font-bold tracking-tight text-slate-800">
        <span className="text-indigo-600">W</span>oku
        <span className="text-sm font-normal text-slate-400 ml-1">#{dayIndex + 1}</span>
      </h1>
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-400 font-mono tabular-nums">{filledCount}/81</span>
        <button onClick={onArchiveClick} className={iconButton} aria-label="Past puzzles" title="Past puzzles">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
        </button>
        <button onClick={onStatsClick} className={iconButton} aria-label="Your stats" title="Your stats">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 20V12M12 20V5M19 20v-6" />
          </svg>
        </button>
        <button onClick={onHelpClick} className={iconButton} aria-label="How to play" title="How to play">
          ?
        </button>
        <span className="text-sm text-slate-500 font-mono tabular-nums">
          {penalty > 0 ? (
            <>{formatTime(baseTime)} <span className="text-red-400">+{formatTime(penalty)}</span></>
          ) : (
            formatTime(elapsed)
          )}
        </span>
      </div>
    </div>
  );
}
