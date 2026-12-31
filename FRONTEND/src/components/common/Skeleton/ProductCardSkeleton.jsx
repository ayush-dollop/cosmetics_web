export default function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs animate-pulse flex flex-col justify-between">
      {/* Thumbnail area */}
      <div className="relative aspect-square w-full rounded-xl bg-slate-200 dark:bg-slate-800 mb-4 overflow-hidden">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-linear-to-r from-transparent via-white/20 dark:via-white/5 to-transparent" />
      </div>

      {/* Content lines */}
      <div className="space-y-2.5">
        <div className="h-3 w-1/3 rounded-md bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-4/5 rounded-md bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-1/2 rounded-md bg-slate-200 dark:bg-slate-800" />

        {/* Pricing & rating line */}
        <div className="pt-2 flex items-center justify-between">
          <div className="h-5 w-20 rounded-md bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-10 rounded-md bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      {/* Button */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="h-9 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

