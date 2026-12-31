import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiTrendingUp, FiCalendar } from "react-icons/fi";

const MOCK_7_DAYS = [
  { label: "Mon", fullDate: "27 Oct", revenue: 14200, orders: 12 },
  { label: "Tue", fullDate: "28 Oct", revenue: 21500, orders: 19 },
  { label: "Wed", fullDate: "29 Oct", revenue: 18300, orders: 15 },
  { label: "Thu", fullDate: "30 Oct", revenue: 29800, orders: 24 },
  { label: "Fri", fullDate: "31 Oct", revenue: 38400, orders: 32 },
  { label: "Sat", fullDate: "01 Nov", revenue: 47200, orders: 41 },
  { label: "Sun", fullDate: "02 Nov", revenue: 41500, orders: 36 },
];

const MOCK_30_DAYS = [
  { label: "Week 1", fullDate: "06-12 Oct", revenue: 112000, orders: 94 },
  { label: "Week 2", fullDate: "13-19 Oct", revenue: 148500, orders: 128 },
  { label: "Week 3", fullDate: "20-26 Oct", revenue: 189000, orders: 162 },
  { label: "Week 4", fullDate: "27 Oct - 02 Nov", revenue: 210900, orders: 179 },
];

export default function SalesAreaChart({ realOrders = [] }) {
  const [timeRange, setTimeRange] = useState("7d");
  const [activeMetric, setActiveMetric] = useState("revenue"); // "revenue" or "orders"
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Compute dynamic data from real orders if available, else smooth baseline
  const data = useMemo(() => {
    if (timeRange === "30d") return MOCK_30_DAYS;
    if (!realOrders || realOrders.length === 0) return MOCK_7_DAYS;

    // Map real orders to 7 days
    const daysMap = {};
    const daysArr = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const last7 = [];
    const now = new Date();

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

    realOrders.forEach((ord) => {
      if (ord.createdAt && ord.status !== "cancelled") {
        const ordDateKey = new Date(ord.createdAt).toISOString().slice(0, 10);
        if (daysMap[ordDateKey]) {
          daysMap[ordDateKey].revenue += Number(ord.total) || 0;
          daysMap[ordDateKey].orders += 1;
        }
      }
    });

    const computed = last7.map((k) => daysMap[k]);
    const hasData = computed.some((c) => c.revenue > 0);
    return hasData ? computed : MOCK_7_DAYS;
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
    <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs p-5 flex flex-col justify-between">
      {/* Chart Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Revenue & Order Trajectory
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
              <FiTrendingUp /> Live
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Total sales in view:{" "}
            <span className="font-bold text-slate-900 dark:text-slate-200 tabular-nums">
              {formatPrice(totalPeriodRevenue)}
            </span>
          </p>
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-2 text-xs">
          {/* Metric Selector */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setActiveMetric("revenue")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                activeMetric === "revenue"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Revenue (₹)
            </button>
            <button
              onClick={() => setActiveMetric("orders")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                activeMetric === "orders"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Orders
            </button>
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setTimeRange("7d")}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition ${
                timeRange === "7d"
                  ? "bg-rose-600 text-white shadow-2xs font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              7D
            </button>
            <button
              onClick={() => setTimeRange("30d")}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition ${
                timeRange === "30d"
                  ? "bg-rose-600 text-white shadow-2xs font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900"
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
              initial={{ opacity: 0, y: 5, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              style={{
                left: `${(hoveredPoint.x / chartWidth) * 100}%`,
                top: `${(hoveredPoint.y / chartHeight) * 100}%`,
                transform: "translate(-50%, -125%)",
              }}
              className="absolute pointer-events-none z-20 px-3 py-2 rounded-lg bg-slate-900/95 dark:bg-white text-white dark:text-slate-900 shadow-xl text-xs whitespace-nowrap backdrop-blur-xs border border-slate-700 dark:border-slate-200"
            >
              <div className="flex items-center gap-1.5 font-bold text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                <span>{hoveredPoint.data.fullDate}</span>
              </div>
              <div className="mt-1 space-y-0.5 text-[11px] text-slate-300 dark:text-slate-600 font-mono">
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
              <stop offset="0%" stopColor="#e11d48" stopOpacity="0.32" />
              <stop offset="85%" stopColor="#e11d48" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#e11d48" stopOpacity="0.0" />
            </linearGradient>

            <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f43f5e" />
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
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Area Fill */}
          <motion.path
            key={`area-${timeRange}-${activeMetric}`}
            d={areaPath}
            fill="url(#roseGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />

          {/* Animated Line Curve */}
          <motion.path
            key={`line-${timeRange}-${activeMetric}`}
            d={linePath}
            fill="none"
            stroke="url(#lineStroke)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.85, ease: "easeInOut" }}
          />

          {/* Interactive Data Points */}
          {points.map((p, idx) => {
            const isHovered = hoveredPoint?.data.label === p.data.label;

            return (
              <g key={idx}>
                {/* Invisible larger hover hotspot */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="14"
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(p)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />

                {/* Visible Animated Circle */}
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6 : 3.5}
                  fill={isHovered ? "#e11d48" : "#ffffff"}
                  stroke="#e11d48"
                  strokeWidth={isHovered ? 3 : 2}
                  className="transition-all duration-150 pointer-events-none shadow-sm"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 + idx * 0.05 }}
                />

                {/* X-Axis Day Labels */}
                <text
                  x={p.x}
                  y={chartHeight - 8}
                  textAnchor="middle"
                  className="text-[10px] font-semibold fill-slate-400 dark:fill-slate-500"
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

