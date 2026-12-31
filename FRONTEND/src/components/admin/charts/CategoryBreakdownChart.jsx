import { useState } from "react";
import { motion } from "framer-motion";
import { FiPieChart } from "react-icons/fi";

const CATEGORY_DATA = [
  { name: "Lipstick & Gloss", share: 42, color: "#e11d48", count: "148 orders" },
  { name: "Skincare Serums", share: 26, color: "#9333ea", count: "92 orders" },
  { name: "Foundations & Primer", share: 18, color: "#2563eb", count: "64 orders" },
  { name: "Fragrances & Mist", share: 14, color: "#d97706", count: "49 orders" },
];

export default function CategoryBreakdownChart() {
  const [hoveredCategory, setHoveredCategory] = useState(null);

  return (
    <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs p-5 flex flex-col justify-between">
      {/* Header */}
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <FiPieChart className="text-rose-500" />
            Category Revenue Share
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Consumer demand distribution across beauty lines
          </p>
        </div>
      </div>

      {/* Donut & Interactive Bars Layout */}
      <div className="mt-4 space-y-4">
        {/* Animated Multi-segment Progress Bar */}
        <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden p-0.5 gap-0.5">
          {CATEGORY_DATA.map((cat, i) => (
            <motion.div
              key={i}
              initial={{ width: 0 }}
              animate={{ width: `${cat.share}%` }}
              transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
              style={{ backgroundColor: cat.color }}
              className="h-full rounded-sm hover:opacity-85 transition cursor-pointer"
              onMouseEnter={() => setHoveredCategory(cat.name)}
              onMouseLeave={() => setHoveredCategory(null)}
              title={`${cat.name}: ${cat.share}%`}
            />
          ))}
        </div>

        {/* Detailed Item Breakdown List */}
        <div className="space-y-2.5 pt-1">
          {CATEGORY_DATA.map((cat, i) => {
            const isHovered = hoveredCategory === cat.name;

            return (
              <motion.div
                key={i}
                onMouseEnter={() => setHoveredCategory(cat.name)}
                onMouseLeave={() => setHoveredCategory(null)}
                whileHover={{ x: 3 }}
                transition={{ duration: 0.15 }}
                className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                  isHovered
                    ? "bg-slate-50 dark:bg-slate-800/80 shadow-2xs"
                    : "hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {cat.name}
                    </p>
                    <p className="text-[10px] text-slate-400">{cat.count}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono font-bold text-xs text-slate-900 dark:text-white tabular-nums">
                    {cat.share}%
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

