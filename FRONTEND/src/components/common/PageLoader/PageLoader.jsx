export default function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8 bg-[#FAF7F2] dark:bg-[#120E0D] transition-colors"
    >
      <div className="relative grid h-14 w-14 place-items-center">
        <span className="absolute inset-0 rounded-full border-2 border-[#EDE3D8] dark:border-[#362B27]" />
        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#3B2926] dark:border-t-[#D9A6A0] animate-spin" />
        <span className="font-serif text-sm font-bold text-[#3B2926] dark:text-[#D9A6A0]">
          L
        </span>
      </div>
      <div className="text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
          Lumina Beauté
        </p>
        <span className="mt-1 block text-xs font-medium text-[#242120]/60 dark:text-[#D6CCC2]/70 animate-pulse">
          Preparing your experience...
        </span>
      </div>
    </div>
  );
}

