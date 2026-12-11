import { CheckCircle2, Clock } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDateTime } from '../utils/formatters';

export default function BookingTimeline({ history = [] }) {
  if (!history.length) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        No status history recorded yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-5 border-s border-slate-200 ps-6 dark:border-slate-800">
      {history.map((entry, idx) => {
        const isLatest = idx === history.length - 1;
        return (
          <li key={`${entry.status}-${idx}`} className="relative">
            <span
              className={`absolute -start-9 flex h-6 w-6 items-center justify-center rounded-full border ${
                isLatest
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900'
              }`}
            >
              {isLatest ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
            </span>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={entry.status} />
              <span className="text-xs text-slate-400">
                {formatDateTime(entry.changedAt)}
              </span>
            </div>

            {entry.note && (
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                {entry.note}
              </p>
            )}

            {entry.changedBy?.name && (
              <p className="mt-0.5 text-xs text-slate-400">
                Updated by {entry.changedBy.name} ({entry.changedBy.role})
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

