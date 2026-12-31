import { useTheme } from "../../../context/useTheme.js";
function ThemeToggle() {
  const { toggleTheme, isDark } = useTheme();

  return (
    <div className="ml-[15px] flex items-center justify-center max-[768px]:ml-[10px]">
      <button
        className="group flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 transition-transform duration-200 hover:scale-[1.05] active:scale-[0.95] focus:outline-none focus-visible:[&_.toggle-track]:outline focus-visible:[&_.toggle-track]:outline-2 focus-visible:[&_.toggle-track]:outline-[var(--primary-color)] focus-visible:[&_.toggle-track]:outline-offset-2 motion-reduce:transition-none"
        onClick={toggleTheme}
        aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
        title={`Switch to ${isDark ? "light" : "dark"} mode`}
      >
        <div className="relative h-[26px] w-[50px] rounded-[50px] border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] transition-all duration-300 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] group-hover:border-[var(--primary-color)] group-hover:shadow-[0_0_0_3px_var(--primary-light),inset_0_2px_4px_rgba(0,0,0,0.1)] max-[768px]:h-6 max-[768px]:w-11 motion-reduce:transition-none">
          <div className={`absolute left-[2px] top-[2px] flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--primary-color),var(--secondary-color))] shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-all duration-300 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] group-hover:shadow-[0_0_15px_rgba(255,63,108,0.5),0_2px_6px_rgba(0,0,0,0.2)] max-[768px]:h-4 max-[768px]:w-4 motion-reduce:transition-none ${isDark ? "left-[26px] bg-[linear-gradient(135deg,#667eea,#764ba2)] max-[768px]:left-[22px] group-hover:shadow-[0_0_15px_rgba(102,126,234,0.5),0_2px_6px_rgba(0,0,0,0.2)]" : ""}`}>
            <div className="relative flex h-4 w-4 items-center justify-center">
              <svg
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 origin-center text-white opacity-0 transition-[opacity,scale,rotate] duration-[400ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] [stroke-width:2.5] motion-reduce:transition-none motion-reduce:animate-none ${!isDark ? "rotate-0 scale-100 animate-[spin_20s_linear_infinite] opacity-100" : "rotate-[-180deg] scale-0 animate-none"}`}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>

              <svg
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 origin-center text-white opacity-0 transition-[opacity,scale,rotate] duration-[400ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] [stroke-width:2.5] motion-reduce:transition-none ${isDark ? "rotate-0 scale-100 opacity-100" : "rotate-[-180deg] scale-0"}`}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

export default ThemeToggle;
