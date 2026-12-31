export default function PageLoader() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 p-8">
      <div className="w-9 h-9 border-3 border-slate-200 border-t-rose-600 rounded-full animate-spin dark:border-slate-800 dark:border-t-rose-500" />
      <span className="text-xs font-medium text-slate-400 animate-pulse tracking-wide uppercase text-[10px]">
        Loading Content...
      </span>
    </div>
  );
}

