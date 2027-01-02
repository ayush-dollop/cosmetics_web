import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiTrendingUp } from "react-icons/fi";

export default function SalesAreaChart({ realOrders = [] }) {
  const [timeRange, setTimeRange] = useState("7d");
  const [activeMetric, setActiveMetric] = useState("revenue"); // "revenue" or "orders"
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Compute dynamic data from real orders for both 7D and 30D views
  const data = useMemo(() => {
    const now = new Date();
    const validOrders = (realOrders || []).filter(
      (ord) => ord?.createdAt && ord?.status !== "cancelled"
    );

    if (timeRange === "30d") {
      const buckets = [0, 1, 2, 3].map((idx) => {
        const endOffset = (3 - idx) * 7;
        const startOffset = endOffset + 6;
        const start = new Date(now);
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - startOffset);
        const end = new Date(now);
        end.setHours(23, 59, 59, 999);
        end.setDate(end.getDate() - endOffset);

        const label = `Wk ${idx + 1}`;
        const fullDate = `${start.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} - ${end.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`;
        return { label, fullDate, start, end, revenue: 0, orders: 0 };
      });

      validOrders.forEach((ord) => {
        const d = new Date(ord.createdAt);
        const bucket = buckets.find((b) => d >= b.start && d <= b.end);
        if (bucket) {
          bucket.revenue += Number(ord.total) || 0;
          bucket.orders += 1;
        }
      });

      return buckets.map(({ label, fullDate, revenue, orders }) => ({
        label,
        fullDate,
        revenue,
        orders,
      }));
    }

    // 7D daily buckets
    const daysMap = {};
    const daysArr = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const last7 = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayName = daysArr[d.getDay()];
      const key = d.toISOString().slice(0, 10);
      daysMap[key] = {
        label: dayName,
        fullDate: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        revenue: 0,
        orders: 0,
      };
      last7.push(key);
    }

    validOrders.forEach((ord) => {
      const ordDateKey = new Date(ord.createdAt).toISOString().slice(0, 10);
      if (daysMap[ordDateKey]) {
        daysMap[ordDateKey].revenue += Number(ord.total) || 0;
        daysMap[ordDateKey].orders += 1;
      }
    });

    return last7.map((k) => daysMap[k]);
  }, [realOrders, timeRange]);

  const maxVal = useMemo(() => {
    const values = data.map((d) =>
      activeMetric === "revenue" ? d.revenue : d.orders
    );
    const m = Math.max(...values, 10);
    return m * 1.15; // 15% head room
  }, [data, activeMetric]);

  const chartHeight = 220;
  const chartWidth = 600;
  const paddingX = 40;
  const paddingY = 30;

  // Build SVG path
  const points = useMemo(() => {
    const usableWidth = chartWidth - paddingX * 2;
    const usableHeight = chartHeight - paddingY * 2;
    const stepX = usableWidth / (data.length - 1);

    return data.map((d, index) => {
      const val = activeMetric === "revenue" ? d.revenue : d.orders;
      const x = paddingX + index * stepX;
      const y = chartHeight - paddingY - (val / maxVal) * usableHeight;
      return { x, y, data: d, val };
    });
  }, [data, maxVal, activeMetric]);

  // Curved Bezier Spline
  const { linePath, areaPath } = useMemo(() => {
    if (points.length < 2) return { linePath: "", areaPath: "" };

    let line = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      line += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];
    const baseLineY = chartHeight - paddingY;
    const area = `${line} L ${lastPoint.x} ${baseLineY} L ${firstPoint.x} ${baseLineY} Z`;

    return { linePath: line, areaPath: area };
  }, [points]);

  const formatPrice = (v) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(v || 0);

  const totalPeriodRevenue = data.reduce((acc, curr) => acc + curr.revenue, 0);

  return (
    <div className="rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs p-5 flex flex-col justify-between transition-colors">
      {/* Chart Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EDE3D8] dark:border-[#362B27]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif text-base font-bold text-[#3B2926] dark:text-[#FAF7F2]">
              Revenue &amp; Order Trajectory
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200/70 dark:border-emerald-800/60">
              <FiTrendingUp /> Live
            </span>
          </div>
          <p className="text-[11px] text-[#242120]/65 dark:text-[#D6CCC2] mt-0.5">
            Total sales in view:{" "}
            <span className="font-bold text-[#3B2926] dark:text-[#D9A6A0] tabular-nums">
              {formatPrice(totalPeriodRevenue)}
            </span>
          </p>
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-2 text-xs">
          {/* Metric Selector */}
          <div className="flex items-center bg-[#FAF7F2] dark:bg-[#120E0D] p-1 rounded-xl border border-[#EDE3D8] dark:border-[#362B27]">
            <button
              type="button"
              onClick={() => setActiveMetric("revenue")}
              className={`px-3 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                activeMetric === "revenue"
                  ? "bg-white dark:bg-[#2B221F] text-[#3B2926] dark:text-[#FAF7F2] shadow-2xs font-bold"
                  : "text-[#242120]/60 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-white"
              }`}
            >
              Revenue (₹)
            </button>
            <button
              type="button"
              onClick={() => setActiveMetric("orders")}
              className={`px-3 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                activeMetric === "orders"
                  ? "bg-white dark:bg-[#2B221F] text-[#3B2926] dark:text-[#FAF7F2] shadow-2xs font-bold"
                  : "text-[#242120]/60 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-white"
              }`}
            >
              Orders
            </button>
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center bg-[#FAF7F2] dark:bg-[#120E0D] p-1 rounded-xl border border-[#EDE3D8] dark:border-[#362B27]">
            <button
              type="button"
              onClick={() => setTimeRange("7d")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                timeRange === "7d"
                  ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-2xs"
                  : "text-[#242120]/60 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-white"
              }`}
            >
              7D
            </button>
            <button
              type="button"
              onClick={() => setTimeRange("30d")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                timeRange === "30d"
                  ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-2xs"
                  : "text-[#242120]/60 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-white"
              }`}
            >
              30D
            </button>
          </div>
        </div>
      </div>

      {/* Interactive SVG Chart Canvas */}
      <div className="relative mt-4 w-full h-[230px]">
        {/* Floating Tooltip */}
        <AnimatePresence>
          {hoveredPoint && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              style={{
                left: `${(hoveredPoint.x / chartWidth) * 100}%`,
                top: `${(hoveredPoint.y / chartHeight) * 100}%`,
                transform: "translate(-50%, -125%)",
              }}
              className="absolute pointer-events-none z-20 px-3 py-2 rounded-xl bg-[#3B2926] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#120E0D] shadow-xl text-xs whitespace-nowrap border border-[#D9A6A0]/40"
            >
              <div className="flex items-center gap-1.5 font-bold text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D9A6A0] animate-ping" />
                <span>{hoveredPoint.data.fullDate}</span>
              </div>
              <div className="mt-1 space-y-0.5 text-[11px] opacity-90 font-mono">
                <div>Sales: {formatPrice(hoveredPoint.data.revenue)}</div>
                <div>Orders: {hoveredPoint.data.orders} consignments</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="roseGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D9A6A0" stopOpacity="0.45" />
              <stop offset="85%" stopColor="#D9A6A0" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#D9A6A0" stopOpacity="0.0" />
            </linearGradient>

            <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D9A6A0" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
          </defs>

          {/* Background Grid Lines */}
          {[0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = chartHeight - paddingY - ratio * (chartHeight - paddingY * 2);
            return (
              <line
                key={i}
                x1={paddingX}
                y1={y}
                x2={chartWidth - paddingX}
                y2={y}
                stroke="currentColor"
                className="text-[#EDE3D8] dark:text-[#362B27]"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Hover Vertical Crosshair */}
          {hoveredPoint && (
            <line
              x1={hoveredPoint.x}
              y1={paddingY}
              x2={hoveredPoint.x}
              y2={chartHeight - paddingY}
              stroke="#D9A6A0"
              strokeDasharray="3 3"
              strokeWidth="1.5"
              opacity="0.7"
            />
          )}

          {/* Area Fill */}
          <motion.path
            key={`area-${timeRange}-${activeMetric}`}
            d={areaPath}
            fill="url(#roseGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65 }}
          />

          {/* Animated Line Curve */}
          <motion.path
            key={`line-${timeRange}-${activeMetric}`}
            d={linePath}
            fill="none"
            stroke="url(#lineStroke)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          />

          {/* Interactive Data Points */}
          {points.map((p, idx) => {
            const isHovered = hoveredPoint?.data.label === p.data.label;

            return (
              <g key={idx}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="16"
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(p)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />

                {isHovered && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="11"
                    fill="#D9A6A0"
                    opacity="0.25"
                    className="pointer-events-none"
                  />
                )}

                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6 : 3.8}
                  fill={isHovered ? "#D9A6A0" : "#ffffff"}
                  stroke="#e11d48"
                  strokeWidth={isHovered ? 3 : 2.2}
                  className="transition-all duration-150 pointer-events-none"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.18 + idx * 0.05 }}
                />

                <text
                  x={p.x}
                  y={chartHeight - 8}
                  textAnchor="middle"
                  className="text-[10px] font-semibold fill-[#242120]/55 dark:fill-[#9E9188]"
                >
                  {p.data.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

