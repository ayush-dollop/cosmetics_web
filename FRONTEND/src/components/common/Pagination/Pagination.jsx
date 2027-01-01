function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage = 12,
  totalItems = 0,
}) {
  const pageNumbers = [];

  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return pageNumbers;
    }

    if (currentPage <= 3) {
      return [...pageNumbers.slice(0, 5), "...", totalPages];
    }

    if (currentPage >= totalPages - 2) {
      return [1, "...", ...pageNumbers.slice(totalPages - 5)];
    }

    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  const visiblePages = getVisiblePages();

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="mt-8 w-full flex flex-col items-center gap-4 border-t border-[#EDE3D8] dark:border-[#362B27] py-6">
      <div className="text-xs sm:text-sm text-[#242120]/70 dark:text-[#D6CCC2] font-medium">
        Showing {startItem}–{endItem} of {totalItems} items
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#3B2926] dark:text-[#FAF7F2] transition hover:border-[#D9A6A0] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] disabled:cursor-not-allowed disabled:opacity-45"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-1.5">
          {visiblePages.map((page, index) =>
            page === "..." ? (
              <span
                key={`ellipsis-${index}`}
                className="px-2 text-xs sm:text-sm text-[#242120]/50 dark:text-[#9E9188]"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                aria-current={currentPage === page ? "page" : undefined}
                className={`min-w-9 h-9 sm:min-w-10 sm:h-10 cursor-pointer rounded-xl border px-3 text-xs sm:text-sm font-bold transition ${
                  currentPage === page
                    ? "border-[#3B2926] dark:border-[#D9A6A0] bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm"
                    : "border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-[#3B2926] dark:text-[#FAF7F2] hover:border-[#D9A6A0] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F]"
                }`}
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#3B2926] dark:text-[#FAF7F2] transition hover:border-[#D9A6A0] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] disabled:cursor-not-allowed disabled:opacity-45"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <span>Next</span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default Pagination;
