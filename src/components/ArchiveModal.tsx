import { useEffect, useMemo, useRef } from 'react';
import { getDateForDay } from '../lib/daily';
import { formatTime, loadHistory } from '../lib/history';

interface ArchiveModalProps {
  todayIndex: number;
  onPick: (dayIndex: number) => void;
  onClose: () => void;
}

const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

export function ArchiveModal({ todayIndex, onPick, onClose }: ArchiveModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const history = useMemo(() => loadHistory(), []);
  const days = useMemo(
    () => Array.from({ length: todayIndex }, (_, i) => todayIndex - 1 - i),
    [todayIndex]
  );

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
      aria-labelledby="archive-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="archive-title" className="text-xl font-bold text-slate-800 text-center">Past Puzzles</h2>
        {days.length === 0 ? (
          <p className="text-sm text-slate-500 text-center">No past puzzles yet. Check back tomorrow.</p>
        ) : (
          <ul className="overflow-y-auto -mx-2 divide-y divide-slate-100">
            {days.map((day) => {
              const result = history[day];
              return (
                <li key={day}>
                  <button
                    onClick={() => onPick(day)}
                    className="w-full flex items-center justify-between px-2 py-2.5 text-left rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <span>
                      <span className="font-semibold text-slate-800">#{day + 1}</span>
                      <span className="ml-2 text-sm text-slate-500">{dateFormat.format(getDateForDay(day))}</span>
                    </span>
                    <span className="text-sm tabular-nums">
                      {result?.status === 'won' && <span className="text-emerald-600">✓ {formatTime(result.time)}</span>}
                      {result?.status === 'lost' && <span className="text-red-400">✗</span>}
                      {!result && <span className="text-indigo-500">Play</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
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
