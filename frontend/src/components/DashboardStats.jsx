export default function DashboardStats({ items = [] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              {Icon && (
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <Icon className="h-4 w-4" />
                </div>
              )}
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {item.value}
            </p>
            {item.hint && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.hint}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

