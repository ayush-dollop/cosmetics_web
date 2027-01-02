import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiPieChart } from "react-icons/fi";

const PALETTE = ["#D9A6A0", "#9333ea", "#3B2926", "#d97706", "#059669"];

export default function CategoryBreakdownChart({ categories = [] }) {
  const [hoveredCategory, setHoveredCategory] = useState(null);

  const items = useMemo(() => {
    if (!Array.isArray(categories) || categories.length === 0) return [];
    return categories.map((cat, idx) => ({
      name: cat.name || "Other",
      share: Number(cat.share) || 0,
      orders: Number(cat.orders) || 0,
      revenue: Number(cat.revenue) || 0,
      color: PALETTE[idx % PALETTE.length],
    }));
  }, [categories]);

  return (
    <div className="rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs p-5 flex flex-col justify-between transition-colors h-full">
      {/* Header */}
      <div className="pb-3 border-b border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-between">
        <div>
          <h3 className="font-serif text-base font-bold text-[#3B2926] dark:text-[#FAF7F2] flex items-center gap-1.5">
            <FiPieChart className="text-[#D9A6A0]" />
            Category Revenue Share
          </h3>
          <p className="text-[11px] text-[#242120]/65 dark:text-[#D6CCC2] mt-0.5">
            Live demand distribution across beauty lines
          </p>
        </div>
      </div>

      {/* Animated Progress Segments & Breakdown */}
      {items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
          <FiPieChart className="text-2xl text-[#D9A6A0]/60 mb-2" />
          <p className="text-xs font-medium text-[#3B2926] dark:text-[#FAF7F2]">
            No category sales recorded yet
          </p>
          <p className="text-[11px] text-[#242120]/55 dark:text-[#9E9188] mt-1">
            Category share updates automatically as orders arrive.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="h-3 rounded-full bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] flex overflow-hidden p-0.5 gap-0.5">
            {items.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(cat.share, 3)}%` }}
                transition={{ duration: 0.85, delay: i * 0.1, ease: "easeOut" }}
                style={{ backgroundColor: cat.color }}
                className={`h-full rounded-full transition cursor-pointer ${
                  hoveredCategory && hoveredCategory !== cat.name
                    ? "opacity-40"
                    : "opacity-100"
                }`}
                onMouseEnter={() => setHoveredCategory(cat.name)}
                onMouseLeave={() => setHoveredCategory(null)}
                title={`${cat.name}: ${cat.share}% (₹${cat.revenue.toLocaleString("en-IN")})`}
              />
            ))}
          </div>

          <div className="space-y-2.5 pt-1">
            {items.map((cat) => {
              const isHovered = hoveredCategory === cat.name;

              return (
                <motion.div
                  key={cat.name}
                  onMouseEnter={() => setHoveredCategory(cat.name)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.15 }}
                  className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition ${
                    isHovered
                      ? "bg-[#FAF7F2] dark:bg-[#2B221F] shadow-2xs"
                      : "hover:bg-[#FAF7F2]/60 dark:hover:bg-[#2B221F]/50"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2] truncate capitalize">
                        {cat.name}
                      </p>
                      <p className="text-[10px] text-[#242120]/55 dark:text-[#9E9188]">
                        {cat.orders} {cat.orders === 1 ? "order" : "orders"} • ₹{cat.revenue.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-mono font-bold text-xs text-[#3B2926] dark:text-[#D9A6A0] tabular-nums">
                      {cat.share}%
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
