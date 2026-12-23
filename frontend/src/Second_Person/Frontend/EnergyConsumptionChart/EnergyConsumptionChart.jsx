
// // // import { Maximize2, X } from "lucide-react";
// // // import React, { useEffect, useMemo, useState } from "react";

// // // import {
// // //   ResponsiveContainer,
// // //   LineChart,
// // //   Line,
// // //   CartesianGrid,
// // //   XAxis,
// // //   YAxis,
// // //   Tooltip,
// // //   Legend,
// // //   ReferenceArea,
// // // } from "recharts";

// // // import { HISTORY_URL, getJSON, scopeToParams } from "../shared/api";
// // // import { IndexZoomFrame } from "../shared/chartZoom";
// // // import { isWindowed, resolveTimeRange, useTimeRange } from "../shared/TimeRangeContext";

// // // // History comes from the backend's own database (telemetry_aggregate), never from ThingsBoard.
// // // const REFRESH_MS = 2_000;
// // // const BUCKET_SECONDS = 1800;

// // // const MONTH_NAMES = [
// // //   "Jan", "Feb", "Mar", "Apr", "May", "Jun",
// // //   "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
// // // ];

// // // const GRANULARITY_OPTIONS = [
// // //   { value: "daily", label: "Daily" },
// // //   { value: "weekly", label: "Weekly" },
// // //   { value: "monthly", label: "Monthly" },
// // // ];

// // // // X-axis title + tooltip prefix per granularity.
// // // // Daily buckets are hours → "Time (hour)"; weekly/monthly buckets are calendar days → "Date".
// // // const X_AXIS_META = {
// // //   quarter: {
// // //     axisLabel: "Time (Hours)",
// // //     tooltipPrefix: "Time",
// // //   },
// // //   daily: {
// // //     axisLabel: "Time (Hours)",
// // //     tooltipPrefix: "Time",
// // //   },
// // //   weekly: {
// // //     axisLabel: "Date (Days)",
// // //     tooltipPrefix: "Date",
// // //   },
// // //   monthly: {
// // //     axisLabel: "Date (Days)",
// // //     tooltipPrefix: "Date",
// // //   },
// // // };

// // // const pad2 = (n) => String(n).padStart(2, "0");

// // // /* =========================================================
// // //    DATA HELPERS (unchanged)
// // // ========================================================= */
// // // function parseDate(item) {
// // //   const raw =
// // //     item?.bucket ??
// // //     item?.ts ??
// // //     item?.timestamp ??
// // //     item?.date ??
// // //     item?.created_at ??
// // //     item?.bucket_start;

// // //   if (raw === undefined || raw === null || raw === "") return null;

// // //   const numeric = Number(raw);
// // //   const isNumeric = String(raw).trim() !== "" && Number.isFinite(numeric);

// // //   const date = isNumeric
// // //     ? new Date(numeric < 1e12 ? numeric * 1000 : numeric)
// // //     : new Date(raw);

// // //   return Number.isNaN(date.getTime()) ? null : date;
// // // }

// // // function getEnergy(item) {
// // //   const value = item?.avg ?? item?.energy_delta;
// // //   if (value === undefined || value === null || value === "") return null;
// // //   const number = Number(value);
// // //   return Number.isFinite(number) ? number : null;
// // // }

// // // // function getEnergy(item) {
// // // //   const value = item?.energy_delta ?? item?.sum ?? item?.total ?? item?.avg;
// // // //   if (value === undefined || value === null || value === "") return null;
// // // //   const number = Number(value);
// // // //   return Number.isFinite(number) ? number : null;
// // // // }

// // // function normalizeRows(payload) {
// // //   if (Array.isArray(payload)) return payload;
// // //   if (!payload || typeof payload !== "object") return [];

// // //   for (const key of ["data", "results", "records", "items"]) {
// // //     if (Array.isArray(payload[key])) return payload[key];
// // //   }

// // //   if (payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)) {
// // //     return [payload.data];
// // //   }

// // //   return [];
// // // }

// // // //  CHART BUCKETS
// // // function getBucket(date, granularity) {
// // //   if (granularity === "quarter") {
// // //     const start = new Date(date);
// // //     start.setMinutes(Math.floor(start.getMinutes() / 15) * 15, 0, 0);
// // //     return {
// // //       key: String(start.getTime()),
// // //       label: `${pad2(start.getHours())}:${pad2(start.getMinutes())}`,
// // //       sort: start.getTime(),
// // //     };
// // //   }

// // //   if (granularity === "daily") {
// // //     const start = new Date(date);
// // //     start.setMinutes(0, 0, 0);
// // //     return {
// // //       key: String(start.getTime()),
// // //       label: `${pad2(start.getHours())}:00`,
// // //       sort: start.getTime(),
// // //     };
// // //   }

// // //   const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
// // //   return {
// // //     key: `${start.getFullYear()}-${pad2(start.getMonth() + 1)}-${pad2(start.getDate())}`,
// // //     label: `${start.getDate()} ${MONTH_NAMES[start.getMonth()]}`,
// // //     sort: start.getTime(),
// // //   };
// // // }

// // // function getDisplayRange(granularity, now = new Date()) {
// // //   const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// // //   if (granularity === "daily") {
// // //     return { from: today, to: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
// // //   }

// // //   if (granularity === "weekly") {
// // //     const from = new Date(today);
// // //     from.setDate(from.getDate() - 6);
// // //     return { from, to: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
// // //   }

// // //   return {
// // //     from: new Date(today.getFullYear(), today.getMonth(), 1),
// // //     to: new Date(today.getTime() + 24 * 60 * 60 * 1000),
// // //   };
// // // }

// // // // Bucket size for an explicit window picked in the dashboard time filter.
// // // function granularityForSpan(spanMs) {
// // //   const HOUR = 60 * 60 * 1000;
// // //   if (spanMs <= 6 * HOUR) return "quarter";
// // //   if (spanMs <= 26 * HOUR) return "daily"; // hourly buckets
// // //   return "weekly";                          // one bucket per calendar day
// // // }

// // // function buildChartData(rows, granularity, now = new Date(), window = null) {
// // //   const { from, to } = window
// // //     ? { from: new Date(window.from), to: new Date(window.to + 1) }
// // //     : getDisplayRange(granularity, now);
// // //   const buckets = new Map();

// // //   rows.forEach((item) => {
// // //     const date = parseDate(item);
// // //     if (!date || date < from || date >= to) return;

// // //     const energy = getEnergy(item);
// // //     if (energy === null) return;

// // //     const bucket = getBucket(date, granularity);
// // //     const entry = buckets.get(bucket.key);
// // //     if (entry) entry.total += energy;
// // //     else buckets.set(bucket.key, { name: bucket.label, sort: bucket.sort, total: energy });
// // //   });

// // //   return [...buckets.values()]
// // //     .sort((a, b) => a.sort - b.sort)
// // //     .map(({ name, total }) => ({
// // //       name,
// // //       currentMonth: Number(Math.max(0, total).toFixed(2)),
// // //     }));
// // // }

// // // /* =========================================================
// // //    NETWORK HELPERS (unchanged)
// // // ========================================================= */
// // // async function fetchEnergyHistory({ deviceId, scope, from, to, signal }) {
// // //   const params = new URLSearchParams({
// // //     key: "energy",
// // //     period: "today",
// // //     interval_seconds: String(BUCKET_SECONDS),
// // //     from: String(from.getTime()),
// // //     to: String(to.getTime()),
// // //   });

// // //   if (deviceId) params.set("device_id", String(deviceId));
// // //   else scopeToParams(scope, params);

// // //   return normalizeRows(await getJSON(`${HISTORY_URL}?${params}`, signal));
// // // }

// // // /* =========================================================
// // //    COMPONENT
// // // ========================================================= */
// // // function EnergyConsumptionChart({ deviceId = "", scope = {} }) {
// // //   const globalTime = useTimeRange();
// // //   const windowed = Boolean(globalTime) && isWindowed(globalTime);
// // //   const timeKey = globalTime ? `${globalTime.preset}|${globalTime.customFrom}|${globalTime.customTo}` : "";

// // //   const [isExpanded, setIsExpanded] = useState(false);
// // //   const [localGranularity, setGranularity] = useState("daily");
// // //   // Window chosen in the dashboard time filter (re-resolved on every refresh).
// // //   const [window_, setWindow] = useState(null);
// // //   const granularity = windowed && window_
// // //     ? granularityForSpan(window_.to - window_.from)
// // //     : localGranularity;
// // //   const [historyRows, setHistoryRows] = useState([]);
// // //   const [loading, setLoading] = useState(true);
// // //   const [error, setError] = useState("");

// // //   const scopeJson = JSON.stringify(scope || {});

// // //   // One effect + one timer; changing device/scope aborts the previous request.
// // //   useEffect(() => {
// // //     let controller = null;
// // //     let disposed = false;

// // //     setHistoryRows([]);
// // //     setError("");
// // //     setLoading(true);

// // //     const load = async () => {
// // //       controller?.abort();
// // //       controller = new AbortController();
// // //       const { signal } = controller;

// // //       try {
// // //         const now = new Date();
// // //         const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
// // //         const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
// // //         let from = monthStart < weekStart ? monthStart : weekStart;
// // //         let end = now;

// // //         // Dashboard time filter overrides the built-in daily / weekly / monthly window.
// // //         if (windowed) {
// // //           const range = resolveTimeRange(globalTime, now);
// // //           from = new Date(range.from);
// // //           end = new Date(range.to);
// // //           setWindow(range);
// // //         } else {
// // //           setWindow(null);
// // //         }

// // //         const rows = await fetchEnergyHistory({
// // //           deviceId,
// // //           scope: JSON.parse(scopeJson),
// // //           from,
// // //           to: end,
// // //           signal,
// // //         });
// // //         if (disposed || signal.aborted) return;
// // //         setHistoryRows(rows);
// // //         setError("");
// // //       } catch (err) {
// // //         if (err?.name === "AbortError" || disposed) return;
// // //         setError(err?.message || "Unable to load historical energy data.");
// // //       } finally {
// // //         if (!disposed && !signal.aborted) setLoading(false);
// // //       }
// // //     };

// // //     load();
// // //     const timer = window.setInterval(() => {
// // //       if (!document.hidden) load();
// // //     }, REFRESH_MS);

// // //     return () => {
// // //       disposed = true;
// // //       controller?.abort();
// // //       window.clearInterval(timer);
// // //     };
// // //   }, [deviceId, scopeJson, timeKey]);

// // //   // Close the expanded chart with Escape and prevent background scrolling.
// // //   useEffect(() => {
// // //     if (!isExpanded) return;

// // //     const onKeyDown = (event) => {
// // //       if (event.key === "Escape") setIsExpanded(false);
// // //     };

// // //     const oldOverflow = document.body.style.overflow;
// // //     document.body.style.overflow = "hidden";
// // //     document.addEventListener("keydown", onKeyDown);

// // //     return () => {
// // //       document.body.style.overflow = oldOverflow;
// // //       document.removeEventListener("keydown", onKeyDown);
// // //     };
// // //   }, [isExpanded]);

// // //   const chartData = useMemo(
// // //     () => buildChartData(historyRows, granularity, new Date(), windowed ? window_ : null),
// // //     [historyRows, granularity, windowed, window_]
// // //   );

// // //   const chartHeight = isExpanded ? 520 : 250;

// // //   // Label driven by the dropdown
// // //   const { axisLabel, tooltipPrefix } = X_AXIS_META[granularity] || X_AXIS_META.daily;

// // //   const renderChart = (rows, chartProps, selection) => (
// // //     <ResponsiveContainer width="100%" height={chartHeight}>
// // //       <LineChart
// // //         data={rows}
// // //         // Increased bottom margin to make room for the label and legend
// // //         margin={{ top: 8, right: 16, bottom: 0, left: 0 }}
// // //         {...chartProps}
// // //       >
// // //         <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

// // //         <XAxis
// // //           dataKey="name"
// // //           tick={{ fontSize: 11 }}
// // //           minTickGap={12}
// // //           height={20}
// // //           label={{
// // //             value: axisLabel,
// // //             position: "bottom", // "bottom" lets Recharts stack it nicely above the legend
// // //             offset: 10,         // Pushes it just slightly below the tick numbers
// // //             fontSize: 11,
// // //           }}
// // //         />

// // //         <YAxis
// // //           tick={{ fontSize: 11 }}
// // //           width={40}
// // //           label={{
// // //             value: "Energy (kWh)",
// // //             angle: -90,
// // //             position: "insideLeft",
// // //             fontSize: 11,
// // //           }}
// // //         />

// // //         <Tooltip
// // //           formatter={(value) => [`${Number(value).toFixed(2)} kWh`, "Energy consumed"]}
// // //           labelFormatter={(label) => `${tooltipPrefix}: ${label}`}
// // //         />

// // //         {/* <Legend wrapperStyle={{ paddingTop: 10 }} /> */}
// // //           <Legend
// // //             verticalAlign="bottom"
// // //             align="center"
// // //             wrapperStyle={{
// // //               paddingTop: 10,
// // //               position: "relative",
// // //             }}
// // //           />

// // //         {selection && (
// // //           <ReferenceArea
// // //             x1={selection.x1}
// // //             x2={selection.x2}
// // //             fill="#2563eb"
// // //             fillOpacity={0.12}
// // //             stroke="#2563eb"
// // //             strokeOpacity={0.35}
// // //           />
// // //         )}

// // //         <Line
// // //           type="monotone"
// // //           dataKey="currentMonth"
// // //           // name="Time"
// // //           // name="Energy Consumption"
// // //           stroke="#3182BD"
// // //           strokeWidth={3}
// // //           dot={{ r: 3 }}
// // //           activeDot={{ r: 5 }}
// // //           connectNulls={false}
// // //         />
// // //       </LineChart>
// // //     </ResponsiveContainer>
// // //   );

// // //   const renderContent = () => {
// // //     if (loading) {
// // //       return <div className="chart-empty">Loading historical energy data...</div>;
// // //     }

// // //     if (error && chartData.length === 0) {
// // //       return <div className="chart-empty">{error}</div>;
// // //     }

// // //     if (chartData.length === 0) {
// // //       return (
// // //         <div className="chart-empty">
// // //           No energy readings are stored for the selected period.
// // //         </div>
// // //       );
// // //     }

// // //     // Zoom: Ctrl+scroll / pinch / drag / toolbar zoom the graph (a window of buckets), not the page.
// // //     return (
// // //       <IndexZoomFrame data={chartData} resetKey={`${granularity}|${deviceId}|${scopeJson}|${timeKey}`}>
// // //         {(visible, { chartProps, selection }) => renderChart(visible, chartProps, selection)}
// // //       </IndexZoomFrame>
// // //     );
// // //   };

// // //   return (
// // //     <div
// // //       className={`chart-box current-history-card${isExpanded ? " ac-dashboard-chart-expanded" : ""}`}
// // //     >
// // //       <div className="chart-header">
// // //         <div>
// // //           <h3>▥ Energy Consumption Trend</h3>
// // //         </div>

// // //         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
// // //           {/* {!windowed && (
// // //           <select
// // //             className="chart-select"
// // //             value={granularity}
// // //             onChange={(event) => setGranularity(event.target.value)}
// // //             aria-label="Trend time period"
// // //           >
// // //             {GRANULARITY_OPTIONS.map((option) => (
// // //               <option key={option.value} value={option.value}>
// // //                 {option.label}
// // //               </option>
// // //             ))}
// // //           </select>
// // //           )} */}

// // //           <button
// // //             type="button"
// // //             className="chart-expand-btn"
// // //             onClick={() => setIsExpanded((prev) => !prev)}
// // //             title={isExpanded ? "Restore Window" : "Expand Window"}
// // //             aria-label={isExpanded ? "Restore Window" : "Expand Window"}
// // //           >
// // //             {isExpanded ? <X size={18} /> : <Maximize2 size={18} />}
// // //           </button>
// // //         </div>
// // //       </div>

// // //       {renderContent()}
// // //     </div>
// // //   );
// // // }

// // // export default EnergyConsumptionChart;


// // import { Maximize2, X } from "lucide-react";
// // import React, { useEffect, useMemo, useState } from "react";

// // import {
// //   ResponsiveContainer,
// //   LineChart,
// //   Line,
// //   CartesianGrid,
// //   XAxis,
// //   YAxis,
// //   Tooltip,
// //   Legend,
// //   ReferenceArea,
// // } from "recharts";

// // import { HISTORY_URL, getJSON, scopeToParams } from "../shared/api";
// // import { IndexZoomFrame } from "../shared/chartZoom";
// // import { isWindowed, resolveTimeRange, useTimeRange } from "../shared/TimeRangeContext";

// // // History comes from the backend's own database (telemetry_aggregate), never from ThingsBoard.
// // const REFRESH_MS = 15_000; // Historical aggregates change much more slowly than live device status.
// // const BUCKET_SECONDS = 3600; // Hourly source buckets keep organization-wide queries compact.

// // const MONTH_NAMES = [
// //   "Jan", "Feb", "Mar", "Apr", "May", "Jun",
// //   "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
// // ];

// // const GRANULARITY_OPTIONS = [
// //   { value: "daily", label: "Daily" },
// //   { value: "weekly", label: "Weekly" },
// //   { value: "monthly", label: "Monthly" },
// // ];

// // // X-axis title + tooltip prefix per granularity.
// // // Daily buckets are hours → "Time (hour)"; weekly/monthly buckets are calendar days → "Date".
// // const X_AXIS_META = {
// //   quarter: {
// //     axisLabel: "Time (Hours)",
// //     tooltipPrefix: "Time",
// //   },
// //   daily: {
// //     axisLabel: "Time (Hours)",
// //     tooltipPrefix: "Time",
// //   },
// //   weekly: {
// //     axisLabel: "Date (Days)",
// //     tooltipPrefix: "Date",
// //   },
// //   monthly: {
// //     axisLabel: "Date (Days)",
// //     tooltipPrefix: "Date",
// //   },
// // };

// // const pad2 = (n) => String(n).padStart(2, "0");

// // /* =========================================================
// //    DATA HELPERS (unchanged)
// // ========================================================= */
// // function parseDate(item) {
// //   const raw =
// //     item?.bucket ??
// //     item?.ts ??
// //     item?.timestamp ??
// //     item?.date ??
// //     item?.created_at ??
// //     item?.bucket_start;

// //   if (raw === undefined || raw === null || raw === "") return null;

// //   const numeric = Number(raw);
// //   const isNumeric = String(raw).trim() !== "" && Number.isFinite(numeric);

// //   const date = isNumeric
// //     ? new Date(numeric < 1e12 ? numeric * 1000 : numeric)
// //     : new Date(raw);

// //   return Number.isNaN(date.getTime()) ? null : date;
// // }

// // function getEnergy(item) {
// //   const value = item?.avg ?? item?.energy_delta;
// //   if (value === undefined || value === null || value === "") return null;
// //   const number = Number(value);
// //   return Number.isFinite(number) ? number : null;
// // }

// // // function getEnergy(item) {
// // //   const value = item?.energy_delta ?? item?.sum ?? item?.total ?? item?.avg;
// // //   if (value === undefined || value === null || value === "") return null;
// // //   const number = Number(value);
// // //   return Number.isFinite(number) ? number : null;
// // // }

// // function normalizeRows(payload) {
// //   if (Array.isArray(payload)) return payload;
// //   if (!payload || typeof payload !== "object") return [];

// //   for (const key of ["data", "results", "records", "items"]) {
// //     if (Array.isArray(payload[key])) return payload[key];
// //   }

// //   if (payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)) {
// //     return [payload.data];
// //   }

// //   return [];
// // }

// // //  CHART BUCKETS
// // function getBucket(date, granularity) {
// //   if (granularity === "quarter") {
// //     const start = new Date(date);
// //     start.setMinutes(Math.floor(start.getMinutes() / 15) * 15, 0, 0);
// //     return {
// //       key: String(start.getTime()),
// //       label: `${pad2(start.getHours())}:${pad2(start.getMinutes())}`,
// //       sort: start.getTime(),
// //     };
// //   }

// //   if (granularity === "daily") {
// //     const start = new Date(date);
// //     start.setMinutes(0, 0, 0);
// //     return {
// //       key: String(start.getTime()),
// //       label: `${pad2(start.getHours())}:00`,
// //       sort: start.getTime(),
// //     };
// //   }

// //   const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
// //   return {
// //     key: `${start.getFullYear()}-${pad2(start.getMonth() + 1)}-${pad2(start.getDate())}`,
// //     label: `${start.getDate()} ${MONTH_NAMES[start.getMonth()]}`,
// //     sort: start.getTime(),
// //   };
// // }

// // function getDisplayRange(granularity, now = new Date()) {
// //   const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// //   if (granularity === "daily") {
// //     return { from: today, to: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
// //   }

// //   if (granularity === "weekly") {
// //     const from = new Date(today);
// //     from.setDate(from.getDate() - 6);
// //     return { from, to: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
// //   }

// //   return {
// //     from: new Date(today.getFullYear(), today.getMonth(), 1),
// //     to: new Date(today.getTime() + 24 * 60 * 60 * 1000),
// //   };
// // }

// // // Bucket size for an explicit window picked in the dashboard time filter.
// // function granularityForSpan(spanMs) {
// //   const HOUR = 60 * 60 * 1000;
// //   if (spanMs <= 6 * HOUR) return "quarter";
// //   if (spanMs <= 26 * HOUR) return "daily"; // hourly buckets
// //   return "weekly";                          // one bucket per calendar day
// // }

// // function buildChartData(rows, granularity, now = new Date(), window = null) {
// //   const { from, to } = window
// //     ? { from: new Date(window.from), to: new Date(window.to + 1) }
// //     : getDisplayRange(granularity, now);
// //   const buckets = new Map();

// //   rows.forEach((item) => {
// //     const date = parseDate(item);
// //     if (!date || date < from || date >= to) return;

// //     const energy = getEnergy(item);
// //     if (energy === null) return;

// //     const bucket = getBucket(date, granularity);
// //     const entry = buckets.get(bucket.key);
// //     if (entry) entry.total += energy;
// //     else buckets.set(bucket.key, { name: bucket.label, sort: bucket.sort, total: energy });
// //   });

// //   return [...buckets.values()]
// //     .sort((a, b) => a.sort - b.sort)
// //     .map(({ name, total }) => ({
// //       name,
// //       currentMonth: Number(Math.max(0, total).toFixed(2)),
// //     }));
// // }

// // /* =========================================================
// //    NETWORK HELPERS (unchanged)
// // ========================================================= */
// // async function fetchEnergyHistory({ deviceId, scope, from, to, signal }) {
// //   const params = new URLSearchParams({
// //     key: "energy",
// //     period: "today",
// //     interval_seconds: String(BUCKET_SECONDS),
// //     from: String(from.getTime()),
// //     to: String(to.getTime()),
// //   });

// //   if (deviceId) params.set("device_id", String(deviceId));
// //   else scopeToParams(scope, params);

// //   return normalizeRows(await getJSON(`${HISTORY_URL}?${params}`, signal));
// // }

// // /* =========================================================
// //    COMPONENT
// // ========================================================= */
// // function EnergyConsumptionChart({ deviceId = "", scope = {} }) {
// //   const globalTime = useTimeRange();
// //   const windowed = Boolean(globalTime) && isWindowed(globalTime);
// //   const timeKey = globalTime ? `${globalTime.preset}|${globalTime.customFrom}|${globalTime.customTo}` : "";

// //   const [isExpanded, setIsExpanded] = useState(false);
// //   const [localGranularity, setGranularity] = useState("daily");
// //   // Window chosen in the dashboard time filter (re-resolved on every refresh).
// //   const [window_, setWindow] = useState(null);
// //   const granularity = windowed && window_
// //     ? granularityForSpan(window_.to - window_.from)
// //     : localGranularity;
// //   const [historyRows, setHistoryRows] = useState([]);
// //   const historyRowsRef = React.useRef([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState("");

// //   const scopeJson = JSON.stringify(scope || {});

// //   // One effect + one timer; changing device/scope aborts the previous request.
// //   useEffect(() => {
// //     let controller = null;
// //     let disposed = false;

// //     setError("");
// //     // Keep the previous graph visible while the next filtered range loads.
// //     setLoading(historyRowsRef.current.length === 0);

// //     const load = async () => {
// //       controller?.abort();
// //       controller = new AbortController();
// //       const { signal } = controller;

// //       try {
// //         const now = new Date();
// //         const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
// //         const weekStart = new Date(todayStart);
// //         weekStart.setDate(weekStart.getDate() - 6);
// //         const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
// //         // Fetch only the range currently shown. The old implementation always
// //         // loaded month-to-date even when the chart was displaying today.
// //         let from = localGranularity === "monthly"
// //           ? monthStart
// //           : localGranularity === "weekly"
// //             ? weekStart
// //             : todayStart;
// //         let end = now;

// //         // Dashboard time filter overrides the built-in daily / weekly / monthly window.
// //         if (windowed) {
// //           const range = resolveTimeRange(globalTime, now);
// //           from = new Date(range.from);
// //           end = new Date(range.to);
// //           setWindow(range);
// //         } else {
// //           setWindow(null);
// //         }

// //         const rows = await fetchEnergyHistory({
// //           deviceId,
// //           scope: JSON.parse(scopeJson),
// //           from,
// //           to: end,
// //           signal,
// //         });
// //         if (disposed || signal.aborted) return;
// //         historyRowsRef.current = rows;
// //         setHistoryRows(rows);
// //         setError("");
// //       } catch (err) {
// //         if (err?.name === "AbortError" || disposed) return;
// //         setError(err?.message || "Unable to load historical energy data.");
// //       } finally {
// //         if (!disposed && !signal.aborted) setLoading(false);
// //       }
// //     };

// //     load();
// //     const timer = window.setInterval(() => {
// //       if (!document.hidden) load();
// //     }, REFRESH_MS);

// //     return () => {
// //       disposed = true;
// //       controller?.abort();
// //       window.clearInterval(timer);
// //     };
// //   }, [deviceId, scopeJson, timeKey, localGranularity]);

// //   // Close the expanded chart with Escape and prevent background scrolling.
// //   useEffect(() => {
// //     if (!isExpanded) return;

// //     const onKeyDown = (event) => {
// //       if (event.key === "Escape") setIsExpanded(false);
// //     };

// //     const oldOverflow = document.body.style.overflow;
// //     document.body.style.overflow = "hidden";
// //     document.addEventListener("keydown", onKeyDown);

// //     return () => {
// //       document.body.style.overflow = oldOverflow;
// //       document.removeEventListener("keydown", onKeyDown);
// //     };
// //   }, [isExpanded]);

// //   const chartData = useMemo(
// //     () => buildChartData(historyRows, granularity, new Date(), windowed ? window_ : null),
// //     [historyRows, granularity, windowed, window_]
// //   );

// //   const chartHeight = isExpanded ? 520 : 250;

// //   // Label driven by the dropdown
// //   const { axisLabel, tooltipPrefix } = X_AXIS_META[granularity] || X_AXIS_META.daily;

// //   const renderChart = (rows, chartProps, selection) => (
// //     <ResponsiveContainer width="100%" height={chartHeight}>
// //       <LineChart
// //         data={rows}
// //         // Increased bottom margin to make room for the label and legend
// //         margin={{ top: 8, right: 16, bottom: 0, left: 0 }}
// //         {...chartProps}
// //       >
// //         <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

// //         <XAxis
// //           dataKey="name"
// //           tick={{ fontSize: 11 }}
// //           minTickGap={12}
// //           height={20}
// //           label={{
// //             value: axisLabel,
// //             position: "bottom", // "bottom" lets Recharts stack it nicely above the legend
// //             offset: 10,         // Pushes it just slightly below the tick numbers
// //             fontSize: 11,
// //           }}
// //         />

// //         <YAxis
// //           tick={{ fontSize: 11 }}
// //           width={40}
// //           label={{
// //             value: "Energy (kWh)",
// //             angle: -90,
// //             position: "insideLeft",
// //             fontSize: 11,
// //           }}
// //         />

// //         <Tooltip
// //           formatter={(value) => [`${Number(value).toFixed(2)} kWh`, "Energy consumed"]}
// //           labelFormatter={(label) => `${tooltipPrefix}: ${label}`}
// //         />

// //         {/* <Legend wrapperStyle={{ paddingTop: 10 }} /> */}
// //           <Legend
// //             verticalAlign="bottom"
// //             align="center"
// //             wrapperStyle={{
// //               paddingTop: 10,
// //               position: "relative",
// //             }}
// //           />

// //         {selection && (
// //           <ReferenceArea
// //             x1={selection.x1}
// //             x2={selection.x2}
// //             fill="#2563eb"
// //             fillOpacity={0.12}
// //             stroke="#2563eb"
// //             strokeOpacity={0.35}
// //           />
// //         )}

// //         <Line
// //           isAnimationActive={false}
// //           dot={false}
// //           type="monotone"
// //           dataKey="currentMonth"
// //           // name="Time"
// //           // name="Energy Consumption"
// //           stroke="#3182BD"
// //           strokeWidth={3}
// //           // dot={{ r: 3 }}
// //           activeDot={{ r: 5 }}
// //           connectNulls={false}
// //         />
// //       </LineChart>
// //     </ResponsiveContainer>
// //   );

// //   const renderContent = () => {
// //     if (loading && chartData.length === 0) {
// //       return <div className="chart-empty">Loading historical energy data...</div>;
// //     }

// //     if (error && chartData.length === 0) {
// //       return <div className="chart-empty">{error}</div>;
// //     }

// //     if (chartData.length === 0) {
// //       return (
// //         <div className="chart-empty">
// //           No energy readings are stored for the selected period.
// //         </div>
// //       );
// //     }

// //     // Zoom: Ctrl+scroll / pinch / drag / toolbar zoom the graph (a window of buckets), not the page.
// //     return (
// //       <IndexZoomFrame data={chartData} resetKey={`${granularity}|${deviceId}|${scopeJson}|${timeKey}`}>
// //         {(visible, { chartProps, selection }) => renderChart(visible, chartProps, selection)}
// //       </IndexZoomFrame>
// //     );
// //   };

// //   return (
// //     <div
// //       className={`chart-box current-history-card${isExpanded ? " ac-dashboard-chart-expanded" : ""}`}
// //     >
// //       <div className="chart-header">
// //         <div>
// //           <h3>▥ Energy Consumption Trend</h3>
// //         </div>

// //         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
// //           {/* {!windowed && (
// //           <select
// //             className="chart-select"
// //             value={granularity}
// //             onChange={(event) => setGranularity(event.target.value)}
// //             aria-label="Trend time period"
// //           >
// //             {GRANULARITY_OPTIONS.map((option) => (
// //               <option key={option.value} value={option.value}>
// //                 {option.label}
// //               </option>
// //             ))}
// //           </select>
// //           )} */}

// //           <button
// //             type="button"
// //             className="chart-expand-btn"
// //             onClick={() => setIsExpanded((prev) => !prev)}
// //             title={isExpanded ? "Restore Window" : "Expand Window"}
// //             aria-label={isExpanded ? "Restore Window" : "Expand Window"}
// //           >
// //             {isExpanded ? <X size={18} /> : <Maximize2 size={18} />}
// //           </button>
// //         </div>
// //       </div>

// //       {renderContent()}
// //     </div>
// //   );
// // }

// // export default EnergyConsumptionChart;


// import { Maximize2, X } from "lucide-react";
// import React, { useEffect, useMemo, useState } from "react";

// import {
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   CartesianGrid,
//   XAxis,
//   YAxis,
//   Tooltip,
//   Legend,
//   ReferenceArea,
// } from "recharts";

// import { HISTORY_URL, getJSON, scopeToParams } from "../shared/api";
// import { IndexZoomFrame } from "../shared/chartZoom";
// import { isWindowed, resolveTimeRange, useTimeRange } from "../shared/TimeRangeContext";

// // History comes from the backend's own database (telemetry_aggregate), never from ThingsBoard.
// const REFRESH_MS = 15_000; // Historical aggregates change much more slowly than live device status.
// const BUCKET_SECONDS = 3600; // Hourly source buckets keep organization-wide queries compact.

// const MONTH_NAMES = [
//   "Jan", "Feb", "Mar", "Apr", "May", "Jun",
//   "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
// ];

// const GRANULARITY_OPTIONS = [
//   { value: "daily", label: "Daily" },
//   { value: "weekly", label: "Weekly" },
//   { value: "monthly", label: "Monthly" },
// ];

// // X-axis title + tooltip prefix per granularity.
// // Daily buckets are hours → "Time (hour)"; weekly/monthly buckets are calendar days → "Date".
// const X_AXIS_META = {
//   quarter: {
//     axisLabel: "Time (Hours)",
//     tooltipPrefix: "Time",
//   },
//   daily: {
//     axisLabel: "Time (Hours)",
//     tooltipPrefix: "Time",
//   },
//   weekly: {
//     axisLabel: "Date (Days)",
//     tooltipPrefix: "Date",
//   },
//   monthly: {
//     axisLabel: "Date (Days)",
//     tooltipPrefix: "Date",
//   },
// };

// const pad2 = (n) => String(n).padStart(2, "0");

// /* =========================================================
//    DATA HELPERS (unchanged)
// ========================================================= */
// function parseDate(item) {
//   const raw =
//     item?.bucket ??
//     item?.ts ??
//     item?.timestamp ??
//     item?.date ??
//     item?.created_at ??
//     item?.bucket_start;

//   if (raw === undefined || raw === null || raw === "") return null;

//   const numeric = Number(raw);
//   const isNumeric = String(raw).trim() !== "" && Number.isFinite(numeric);

//   const date = isNumeric
//     ? new Date(numeric < 1e12 ? numeric * 1000 : numeric)
//     : new Date(raw);

//   return Number.isNaN(date.getTime()) ? null : date;
// }

// function getEnergy(item) {
//   const value = item?.avg ?? item?.energy_delta;
//   if (value === undefined || value === null || value === "") return null;
//   const number = Number(value);
//   return Number.isFinite(number) ? number : null;
// }

// // function getEnergy(item) {
// //   const value = item?.energy_delta ?? item?.sum ?? item?.total ?? item?.avg;
// //   if (value === undefined || value === null || value === "") return null;
// //   const number = Number(value);
// //   return Number.isFinite(number) ? number : null;
// // }

// function normalizeRows(payload) {
//   if (Array.isArray(payload)) return payload;
//   if (!payload || typeof payload !== "object") return [];

//   for (const key of ["data", "results", "records", "items"]) {
//     if (Array.isArray(payload[key])) return payload[key];
//   }

//   if (payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)) {
//     return [payload.data];
//   }

//   return [];
// }

// //  CHART BUCKETS
// function getBucket(date, granularity) {
//   if (granularity === "quarter") {
//     const start = new Date(date);
//     start.setMinutes(Math.floor(start.getMinutes() / 15) * 15, 0, 0);
//     return {
//       key: String(start.getTime()),
//       label: `${pad2(start.getHours())}:${pad2(start.getMinutes())}`,
//       sort: start.getTime(),
//     };
//   }

//   if (granularity === "daily") {
//     const start = new Date(date);
//     start.setMinutes(0, 0, 0);
//     return {
//       key: String(start.getTime()),
//       label: `${pad2(start.getHours())}:00`,
//       sort: start.getTime(),
//     };
//   }

//   const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
//   return {
//     key: `${start.getFullYear()}-${pad2(start.getMonth() + 1)}-${pad2(start.getDate())}`,
//     label: `${start.getDate()} ${MONTH_NAMES[start.getMonth()]}`,
//     sort: start.getTime(),
//   };
// }

// function getDisplayRange(granularity, now = new Date()) {
//   const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

//   if (granularity === "daily") {
//     return { from: today, to: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
//   }

//   if (granularity === "weekly") {
//     const from = new Date(today);
//     from.setDate(from.getDate() - 6);
//     return { from, to: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
//   }

//   return {
//     from: new Date(today.getFullYear(), today.getMonth(), 1),
//     to: new Date(today.getTime() + 24 * 60 * 60 * 1000),
//   };
// }

// // Bucket size for an explicit window picked in the dashboard time filter.
// function granularityForSpan(spanMs) {
//   const HOUR = 60 * 60 * 1000;
//   if (spanMs <= 6 * HOUR) return "quarter";
//   if (spanMs <= 26 * HOUR) return "daily"; // hourly buckets
//   return "weekly";                          // one bucket per calendar day
// }

// function buildChartData(rows, granularity, now = new Date(), window = null) {
//   const { from, to } = window
//     ? { from: new Date(window.from), to: new Date(window.to + 1) }
//     : getDisplayRange(granularity, now);
//   const buckets = new Map();

//   rows.forEach((item) => {
//     const date = parseDate(item);
//     if (!date || date < from || date >= to) return;

//     const energy = getEnergy(item);
//     if (energy === null) return;

//     const bucket = getBucket(date, granularity);
//     const entry = buckets.get(bucket.key);
//     if (entry) entry.total += energy;
//     else buckets.set(bucket.key, { name: bucket.label, sort: bucket.sort, total: energy });
//   });

//   return [...buckets.values()]
//     .sort((a, b) => a.sort - b.sort)
//     .map(({ name, total }) => ({
//       name,
//       currentMonth: Number(Math.max(0, total).toFixed(2)),
//     }));
// }

// /* =========================================================
//    NETWORK HELPERS (unchanged)
// ========================================================= */
// async function fetchEnergyHistory({ deviceId, scope, from, to, signal }) {
//   const params = new URLSearchParams({
//     key: "energy",
//     period: "today",
//     interval_seconds: String(BUCKET_SECONDS),
//     from: String(from.getTime()),
//     to: String(to.getTime()),
//   });

//   if (deviceId) params.set("device_id", String(deviceId));
//   else scopeToParams(scope, params);

//   return normalizeRows(await getJSON(`${HISTORY_URL}?${params}`, signal));
// }

// /* =========================================================
//    COMPONENT
// ========================================================= */
// function EnergyConsumptionChart({ deviceId = "", scope = {} }) {
//   const globalTime = useTimeRange();
//   const windowed = Boolean(globalTime) && isWindowed(globalTime);
//   const timeKey = globalTime ? `${globalTime.preset}|${globalTime.customFrom}|${globalTime.customTo}` : "";

//   const [isExpanded, setIsExpanded] = useState(false);
//   const [localGranularity, setGranularity] = useState("daily");
//   // Window chosen in the dashboard time filter (re-resolved on every refresh).
//   const [window_, setWindow] = useState(null);
//   const granularity = windowed && window_
//     ? granularityForSpan(window_.to - window_.from)
//     : localGranularity;
//   const [historyRows, setHistoryRows] = useState([]);
//   const historyRowsRef = React.useRef([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const scopeJson = JSON.stringify(scope || {});

//   // One effect + one timer; changing device/scope aborts the previous request.
//   useEffect(() => {
//     let controller = null;
//     let disposed = false;

//     setError("");
//     // Keep the previous graph visible while the next filtered range loads.
//     setLoading(historyRowsRef.current.length === 0);

//     const load = async () => {
//       controller?.abort();
//       controller = new AbortController();
//       const { signal } = controller;

//       try {
//         const now = new Date();
//         const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//         const weekStart = new Date(todayStart);
//         weekStart.setDate(weekStart.getDate() - 6);
//         const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
//         // Fetch only the range currently shown. The old implementation always
//         // loaded month-to-date even when the chart was displaying today.
//         let from = localGranularity === "monthly"
//           ? monthStart
//           : localGranularity === "weekly"
//             ? weekStart
//             : todayStart;
//         let end = now;

//         // Dashboard time filter overrides the built-in daily / weekly / monthly window.
//         if (windowed) {
//           const range = resolveTimeRange(globalTime, now);
//           from = new Date(range.from);
//           end = new Date(range.to);
//           setWindow(range);
//         } else {
//           setWindow(null);
//         }

//         const rows = await fetchEnergyHistory({
//           deviceId,
//           scope: JSON.parse(scopeJson),
//           from,
//           to: end,
//           signal,
//         });
//         if (disposed || signal.aborted) return;
//         historyRowsRef.current = rows;
//         setHistoryRows(rows);
//         setError("");
//       } catch (err) {
//         if (err?.name === "AbortError" || disposed) return;
//         setError(err?.message || "Unable to load historical energy data.");
//       } finally {
//         if (!disposed && !signal.aborted) setLoading(false);
//       }
//     };

//     load();
//     const timer = window.setInterval(() => {
//       if (!document.hidden) load();
//     }, REFRESH_MS);

//     return () => {
//       disposed = true;
//       controller?.abort();
//       window.clearInterval(timer);
//     };
//   }, [deviceId, scopeJson, timeKey, localGranularity]);

//   // Close the expanded chart with Escape and prevent background scrolling.
//   useEffect(() => {
//     if (!isExpanded) return;

//     const onKeyDown = (event) => {
//       if (event.key === "Escape") setIsExpanded(false);
//     };

//     const oldOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     document.addEventListener("keydown", onKeyDown);

//     return () => {
//       document.body.style.overflow = oldOverflow;
//       document.removeEventListener("keydown", onKeyDown);
//     };
//   }, [isExpanded]);

//   const chartData = useMemo(
//     () => buildChartData(historyRows, granularity, new Date(), windowed ? window_ : null),
//     [historyRows, granularity, windowed, window_]
//   );

//   const chartHeight = isExpanded ? "100%" : 250;

//   // Label driven by the dropdown
//   const { axisLabel, tooltipPrefix } = X_AXIS_META[granularity] || X_AXIS_META.daily;

//   const renderChart = (rows, chartProps, selection) => (
//     <ResponsiveContainer width="100%" height={chartHeight}>
//       <LineChart
//         data={rows}
//         // Keep axis label and legend spacing consistent with the other history charts.
//         margin={{ top: 8, right: 16, bottom: 28, left: 0 }}
//         {...chartProps}
//       >
//         <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

//         <XAxis
//           dataKey="name"
//           tick={{ fontSize: 11 }}
//           minTickGap={12}
//           height={20}
//           label={{
//             value: axisLabel,
//             position: "bottom", // "bottom" lets Recharts stack it nicely above the legend
//             offset: 10,         // Pushes it just slightly below the tick numbers
//             fontSize: 11,
//           }}
//         />

//         <YAxis
//           tick={{ fontSize: 11 }}
//           width={40}
//           label={{
//             value: "Energy (kWh)",
//             angle: -90,
//             position: "insideLeft",
//             fontSize: 11,
//           }}
//         />

//         <Tooltip
//           formatter={(value) => [`${Number(value).toFixed(2)} kWh`, "Energy consumed"]}
//           labelFormatter={(label) => `${tooltipPrefix}: ${label}`}
//         />

//         <Legend
//           verticalAlign="bottom"
//           align="center"
//           height={5}
//           wrapperStyle={{ paddingTop: 4, fontSize: 12 }}
//         />

//         {selection && (
//           <ReferenceArea
//             x1={selection.x1}
//             x2={selection.x2}
//             fill="#2563eb"
//             fillOpacity={0.12}
//             stroke="#2563eb"
//             strokeOpacity={0.35}
//           />
//         )}

//         <Line
//           isAnimationActive={false}
//           dot={false}
//           type="monotone"
//           dataKey="currentMonth"
//           // name="Time"
//           // name="Energy Consumption"
//           name="Energy Consumption"
//           stroke="#3182BD"
//           strokeWidth={2.5}
//           // dot={{ r: 3 }}
//           activeDot={{ r: 5 }}
//           connectNulls={false}
//         />
//       </LineChart>
//     </ResponsiveContainer>
//   );

//   const renderContent = () => {
//     if (loading && chartData.length === 0) {
//       return <div className="chart-empty">Loading historical energy data...</div>;
//     }

//     if (error && chartData.length === 0) {
//       return <div className="chart-empty">{error}</div>;
//     }

//     if (chartData.length === 0) {
//       return (
//         <div className="chart-empty">
//           No energy readings are stored for the selected period.
//         </div>
//       );
//     }

//     // Zoom: Ctrl+scroll / pinch / drag / toolbar zoom the graph (a window of buckets), not the page.
//     return (
//       <div className="energy-chart-content">
//         <IndexZoomFrame data={chartData} resetKey={`${granularity}|${deviceId}|${scopeJson}|${timeKey}`}>
//           {(visible, { chartProps, selection }) => renderChart(visible, chartProps, selection)}
//         </IndexZoomFrame>
//       </div>
//     );
//   };

//   return (
//     <div
//       className={`chart-box current-history-card${isExpanded ? " ac-dashboard-chart-expanded" : ""}`}
//     >
//       <div className="chart-header">
//         <div>
//           <h3>▥ Energy Consumption Trend</h3>
//           <span>Historical energy consumption in the selected scope</span>
//         </div>

//         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//           {!windowed && (
//             <select
//               className="chart-select"
//               value={granularity}
//               onChange={(event) => setGranularity(event.target.value)}
//               aria-label="Trend time period"
//             >
//               {GRANULARITY_OPTIONS.map((option) => (
//                 <option key={option.value} value={option.value}>
//                   {option.label}
//                 </option>
//               ))}
//             </select>
//           )}

//           <button
//             type="button"
//             className="chart-expand-btn"
//             onClick={() => setIsExpanded((prev) => !prev)}
//             title={isExpanded ? "Restore Window" : "Expand Window"}
//             aria-label={isExpanded ? "Restore Window" : "Expand Window"}
//           >
//             {isExpanded ? <X size={18} /> : <Maximize2 size={18} />}
//           </button>
//         </div>
//       </div>

//       {renderContent()}
//     </div>
//   );
// }

// export default EnergyConsumptionChart;

import { Maximize2, X } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceArea,
} from "recharts";

import { HISTORY_URL, getJSON, scopeToParams } from "../shared/api";
import { IndexZoomFrame } from "../shared/chartZoom";
import { isWindowed, resolveTimeRange, useTimeRange } from "../shared/TimeRangeContext";

// History comes from the backend's own database (telemetry_aggregate), never from ThingsBoard.
const REFRESH_MS = 15_000; // Historical aggregates change much more slowly than live device status.
const BUCKET_SECONDS = 3600; // Hourly source buckets keep organization-wide queries compact.

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const GRANULARITY_OPTIONS = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

// X-axis title + tooltip prefix per granularity.
// Daily buckets are hours → "Time (hour)"; weekly/monthly buckets are calendar days → "Date".
const X_AXIS_META = {
  quarter: {
    axisLabel: "Time (Hours)",
    tooltipPrefix: "Time",
  },
  daily: {
    axisLabel: "Time (Hours)",
    tooltipPrefix: "Time",
  },
  weekly: {
    axisLabel: "Date (Days)",
    tooltipPrefix: "Date",
  },
  monthly: {
    axisLabel: "Date (Days)",
    tooltipPrefix: "Date",
  },
};

const pad2 = (n) => String(n).padStart(2, "0");

/* =========================================================
   DATA HELPERS
========================================================= */
function parseDate(item) {
  const raw =
    item?.bucket ??
    item?.ts ??
    item?.timestamp ??
    item?.date ??
    item?.created_at ??
    item?.bucket_start;

  if (raw === undefined || raw === null || raw === "") return null;

  const numeric = Number(raw);
  const isNumeric = String(raw).trim() !== "" && Number.isFinite(numeric);

  const date = isNumeric
    ? new Date(numeric < 1e12 ? numeric * 1000 : numeric)
    : new Date(raw);

  return Number.isNaN(date.getTime()) ? null : date;
}

function getEnergy(item) {
  const value = item?.avg ?? item?.energy_delta;
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function normalizeRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];

  for (const key of ["data", "results", "records", "items"]) {
    if (Array.isArray(payload[key])) return payload[key];
  }

  if (payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)) {
    return [payload.data];
  }

  return [];
}

//  CHART BUCKETS
function getBucket(date, granularity) {
  if (granularity === "quarter") {
    const start = new Date(date);
    start.setMinutes(Math.floor(start.getMinutes() / 15) * 15, 0, 0);
    return {
      key: String(start.getTime()),
      label: `${pad2(start.getHours())}:${pad2(start.getMinutes())}`,
      sort: start.getTime(),
    };
  }

  if (granularity === "daily") {
    const start = new Date(date);
    start.setMinutes(0, 0, 0);
    return {
      key: String(start.getTime()),
      label: `${pad2(start.getHours())}:00`,
      sort: start.getTime(),
    };
  }

  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return {
    key: `${start.getFullYear()}-${pad2(start.getMonth() + 1)}-${pad2(start.getDate())}`,
    label: `${start.getDate()} ${MONTH_NAMES[start.getMonth()]}`,
    sort: start.getTime(),
  };
}

function getDisplayRange(granularity, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (granularity === "daily") {
    return { from: today, to: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
  }

  if (granularity === "weekly") {
    const from = new Date(today);
    from.setDate(from.getDate() - 6);
    return { from, to: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
  }

  return {
    from: new Date(today.getFullYear(), today.getMonth(), 1),
    to: new Date(today.getTime() + 24 * 60 * 60 * 1000),
  };
}

// Bucket size for an explicit window picked in the dashboard time filter.
function granularityForSpan(spanMs) {
  const HOUR = 60 * 60 * 1000;
  if (spanMs <= 6 * HOUR) return "quarter";
  if (spanMs <= 26 * HOUR) return "daily"; // hourly buckets
  return "weekly";                          // one bucket per calendar day
}

function buildChartData(rows, granularity, now = new Date(), window = null) {
  const { from, to } = window
    ? { from: new Date(window.from), to: new Date(window.to + 1) }
    : getDisplayRange(granularity, now);
  const buckets = new Map();

  rows.forEach((item) => {
    const date = parseDate(item);
    if (!date || date < from || date >= to) return;

    const energy = getEnergy(item);
    if (energy === null) return;

    const bucket = getBucket(date, granularity);
    const entry = buckets.get(bucket.key);
    if (entry) entry.total += energy;
    else buckets.set(bucket.key, { name: bucket.label, sort: bucket.sort, total: energy });
  });

  return [...buckets.values()]
    .sort((a, b) => a.sort - b.sort)
    .map(({ name, total }) => ({
      name,
      currentMonth: Number(Math.max(0, total).toFixed(2)),
    }));
}

/* =========================================================
   NETWORK HELPERS
========================================================= */
async function fetchEnergyHistory({ deviceId, scope, from, to, signal }) {
  const params = new URLSearchParams({
    key: "energy",
    period: "today",
    interval_seconds: String(BUCKET_SECONDS),
    from: String(from.getTime()),
    to: String(to.getTime()),
  });

  if (deviceId) params.set("device_id", String(deviceId));
  else scopeToParams(scope, params);

  return normalizeRows(await getJSON(`${HISTORY_URL}?${params}`, signal));
}

/* =========================================================
   COMPONENT
========================================================= */
function EnergyConsumptionChart({ deviceId = "", scope = {} }) {
  const globalTime = useTimeRange();
  const windowed = Boolean(globalTime) && isWindowed(globalTime);
  const timeKey = globalTime ? `${globalTime.preset}|${globalTime.customFrom}|${globalTime.customTo}` : "";

  const [isExpanded, setIsExpanded] = useState(false);
  const [localGranularity, setGranularity] = useState("daily");
  // Window chosen in the dashboard time filter (re-resolved on every refresh).
  const [window_, setWindow] = useState(null);
  const granularity = windowed && window_
    ? granularityForSpan(window_.to - window_.from)
    : localGranularity;
  const [historyRows, setHistoryRows] = useState([]);
  const historyRowsRef = React.useRef([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const scopeJson = JSON.stringify(scope || {});

  // Refresh history periodically and cancel requests when the scope changes.
  useEffect(() => {
    let controller = null;
    let disposed = false;

    setError("");
    // Keep the previous graph visible while the next range loads.
    setLoading(historyRowsRef.current.length === 0);

    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;

      try {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(todayStart);
        weekStart.setDate(weekStart.getDate() - 6);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        // Fetch only the range currently displayed.
        let from = localGranularity === "monthly"
          ? monthStart
          : localGranularity === "weekly"
            ? weekStart
            : todayStart;
        let end = now;

        // The dashboard time filter overrides the local granularity.
        if (windowed) {
          const range = resolveTimeRange(globalTime, now);
          from = new Date(range.from);
          end = new Date(range.to);
          setWindow(range);
        } else {
          setWindow(null);
        }

        const rows = await fetchEnergyHistory({
          deviceId,
          scope: JSON.parse(scopeJson),
          from,
          to: end,
          signal,
        });
        if (disposed || signal.aborted) return;
        historyRowsRef.current = rows;
        setHistoryRows(rows);
        setError("");
      } catch (err) {
        if (err?.name === "AbortError" || disposed) return;
        setError(err?.message || "Unable to load historical energy data.");
      } finally {
        if (!disposed && !signal.aborted) setLoading(false);
      }
    };

    load();
    const timer = window.setInterval(() => {
      if (!document.hidden) load();
    }, REFRESH_MS);

    return () => {
      disposed = true;
      controller?.abort();
      window.clearInterval(timer);
    };
  }, [deviceId, scopeJson, timeKey, localGranularity]);

  // Close the expanded chart with Escape and lock background scrolling.
  useEffect(() => {
    if (!isExpanded) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setIsExpanded(false);
    };

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isExpanded]);

  const chartData = useMemo(
    () => buildChartData(historyRows, granularity, new Date(), windowed ? window_ : null),
    [historyRows, granularity, windowed, window_]
  );

  const chartHeight = isExpanded ? "100%" : 250;

  // Label driven by the dropdown
  const { axisLabel, tooltipPrefix } = X_AXIS_META[granularity] || X_AXIS_META.daily;

  const renderChart = (rows, chartProps, selection) => (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <LineChart
        data={rows}
        margin={{ top: 8, right: 16, bottom: 28, left: 0 }}
        {...chartProps}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

        <XAxis
          dataKey="name"
          tick={{ fontSize: 11 }}
          minTickGap={12}
          height={25}
          label={{
            value: axisLabel,
            position: "bottom",
            offset: -3,
            fontSize: 11,
          }}
        />

        <YAxis
          tick={{ fontSize: 11 }}
          width={40}
          label={{
            value: "Energy (kWh)",
            angle: -90,
            position: "insideLeft",
            fontSize: 11,
          }}
        />

        <Tooltip
          formatter={(value) => [`${Number(value).toFixed(2)} kWh`, "Energy consumed"]}
          labelFormatter={(label) => `${tooltipPrefix}: ${label}`}
        />

        <Legend
          verticalAlign="bottom"
          align="center"
          height={5}
          wrapperStyle={{ paddingTop: 5, fontSize: 12 }}
        />

        {selection && (
          <ReferenceArea
            x1={selection.x1}
            x2={selection.x2}
            fill="#2563eb"
            fillOpacity={0.12}
            stroke="#2563eb"
            strokeOpacity={0.35}
          />
        )}

        <Line
          isAnimationActive={false}
          dot={false}
          type="monotone"
          dataKey="currentMonth"
          name="Energy Consumption"
          stroke="#3182BD"
          strokeWidth={2.5}
          activeDot={{ r: 5 }}
          connectNulls={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );

  const renderContent = () => {
    if (loading && chartData.length === 0) {
      return <div className="chart-empty">Loading historical energy data...</div>;
    }

    if (error && chartData.length === 0) {
      return <div className="chart-empty">{error}</div>;
    }

    if (chartData.length === 0) {
      return (
        <div className="chart-empty">
          No energy readings are stored for the selected period.
        </div>
      );
    }

    // Zoom interactions are handled by IndexZoomFrame.
    return (
      <div className="energy-chart-content">
        <IndexZoomFrame data={chartData} resetKey={`${granularity}|${deviceId}|${scopeJson}|${timeKey}`}>
          {(visible, { chartProps, selection }) => renderChart(visible, chartProps, selection)}
        </IndexZoomFrame>
      </div>
    );
  };

  return (
    <div
      className={`chart-box current-history-card${isExpanded ? " ac-dashboard-chart-expanded" : ""}`}
    >
      <div className="chart-header">
        <div>
          <h3>▥ Energy Consumption Trend</h3>
          <span>Historical energy consumption in the selected scope</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {!windowed && (
            <select
              className="chart-select"
              value={granularity}
              onChange={(event) => setGranularity(event.target.value)}
              aria-label="Trend time period"
            >
              {GRANULARITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            className="chart-expand-btn"
            onClick={() => setIsExpanded((prev) => !prev)}
            title={isExpanded ? "Restore Window" : "Expand Window"}
            aria-label={isExpanded ? "Restore Window" : "Expand Window"}
          >
            {isExpanded ? <X size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
      </div>

      {renderContent()}
    </div>
  );
}

export default EnergyConsumptionChart;