export default function CartSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
      {/* Left 2 Cols: Cart Items */}
      <div className="lg:col-span-2 space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex gap-4"
          >
            <div className="w-24 h-24 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
            <div className="flex-1 space-y-2.5 py-1">
              <div className="h-4 w-3/5 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-1/4 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-8 w-28 rounded-lg bg-slate-200 dark:bg-slate-800 mt-2" />
            </div>
          </div>
        ))}
      </div>

      {/* Right 1 Col: Summary Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 h-fit">
        <div className="h-5 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2 pt-2">
          <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 h-6 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-11 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

