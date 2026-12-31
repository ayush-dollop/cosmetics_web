function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  totalItems,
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

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="mt-10 flex flex-col items-center gap-5 border-t border-[var(--border-color)] py-[30px] max-[768px]:py-5">
      <div className="font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] text-[var(--text-secondary)] max-[768px]:text-[13px]">
        Showing {startItem}-{endItem} of {totalItems} items
      </div>

      <div className="flex items-center gap-[10px] max-[768px]:flex-wrap max-[768px]:justify-center">
        <button
          className="flex cursor-pointer items-center gap-2 rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-semibold text-[var(--text-primary)] transition-all duration-300 enabled:hover:border-[var(--primary-color)] enabled:hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-50 max-[768px]:px-3 max-[768px]:py-2 max-[768px]:text-[13px]"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Previous
        </button>

        <div className="flex items-center gap-[5px] max-[480px]:gap-[3px]">
          {visiblePages.map((page, index) =>
            page === "..." ? (
              <span
                key={`ellipsis-${index}`}
                className="px-2 text-[14px] text-[var(--text-secondary)]"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                className={`min-w-10 h-10 cursor-pointer rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-3 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-semibold text-[var(--text-primary)] transition-all duration-300 hover:border-[var(--primary-color)] hover:bg-[var(--bg-hover)] max-[768px]:h-9 max-[768px]:min-w-9 max-[768px]:text-[13px] max-[480px]:h-8 max-[480px]:min-w-8 max-[480px]:px-2 max-[480px]:text-xs ${currentPage === page ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-[var(--text-inverse)]" : ""}`}
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            ),
          )}
        </div>

        <button
          className="flex cursor-pointer items-center gap-2 rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-semibold text-[var(--text-primary)] transition-all duration-300 enabled:hover:border-[var(--primary-color)] enabled:hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-50 max-[768px]:px-3 max-[768px]:py-2 max-[768px]:text-[13px]"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
          <svg
            width="16"
            height="16"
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
