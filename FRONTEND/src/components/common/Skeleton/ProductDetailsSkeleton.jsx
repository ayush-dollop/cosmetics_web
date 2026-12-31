export default function ProductDetailsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 animate-pulse">
      {/* Breadcrumb line */}
      <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-800 mb-8" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square w-full rounded-3xl bg-slate-200 dark:bg-slate-800" />
          <div className="flex gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-16 h-16 rounded-xl bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        </div>

        {/* Details info */}
        <div className="space-y-5 py-2">
          <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-40 rounded bg-slate-200 dark:bg-slate-800 pt-2" />

          <div className="space-y-2 pt-4">
            <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
          </div>

          <div className="pt-6 flex gap-4">
            <div className="h-12 w-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-12 w-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    </div>
  );
}

