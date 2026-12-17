
// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import {
//     ResponsiveContainer,
//     BarChart,
//     Bar,
//     LineChart,
//     Line,
//     CartesianGrid,
//     XAxis,
//     YAxis,
//     Tooltip,
//     Legend,
// } from "recharts";
// import { RefreshCw, BarChart3, TrendingUp, MapPin, ChartNoAxesCombined, AlertCircle, Zap } from "lucide-react";

// import FilterDashboard from "./Organization/FilterDashboard";
// import { useAuth } from "./Layout/AuthContext";
// import "../Second_Person/Frontend/Trends.css";
// import "./Analytics.css";

// const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
//     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// const PARAMETER_OPTIONS = [
//     { value: "energy", label: "Energy Consumption", unit: "kWh", color: "#3182bd" },
//     { value: "energy_cost", label: "Energy Cost", unit: "₹", color: "#16a34a" },
//     { value: "power", label: "Active Power", unit: "kW", color: "#0f989f" },
//     { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
//     { value: "current", label: "Current", unit: "A", color: "#d97706" },
//     { value: "temperature", label: "Temperature", unit: "°C", color: "#dc2626" },
//     { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
//     { value: "frequency", label: "Frequency", unit: "Hz", color: "#ca8a04" },
//     { value: "power_factor", label: "Power Factor", unit: "", color: "#6366f1" },
// ];

// const MONTHS = [
//     "January", "February", "March", "April", "May", "June",
//     "July", "August", "September", "October", "November", "December",
// ];

// const MAX_COMPARISON_PARAMETERS = PARAMETER_OPTIONS.length;

// const PERIOD_OPTIONS = [
//     { value: "MONTHLY", label: "Monthly" },
//     { value: "YEARLY", label: "Yearly" },
// ];

// const tokenFromStorage = () => {
//     const keys = ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"];
//     for (const storage of [window.localStorage, window.sessionStorage]) {
//         for (const key of keys) {
//         const value = storage.getItem(key);
//         if (value) return value;
//         }
//     }
//     return null;
// };

// const normalizeFilters = (filters = {}) => {
//     const normalized = { ...filters };
//     Object.keys(normalized).forEach((key) => {
//         if (normalized[key] === "" || normalized[key] == null) delete normalized[key];
//     });
//     return normalized;
// };

// function getFilterAccess(user) {
//   const role = String(user?.role || "").toUpperCase();
//   const hierarchy = String(
//     user?.customer_hierarchy_type || user?.customer?.hierarchy_type || "GEOGRAPHICAL"
//   ).toUpperCase();
//   const isOrgAdmin = ["ORG_SUPER_ADMIN", "SUPER_ADMIN"].includes(role);
//   const allowedHierarchies = isOrgAdmin
//     ? ["GEOGRAPHICAL", "ZONAL"]
//     : (["GEOGRAPHICAL", "ZONAL"].includes(hierarchy) ? [hierarchy] : ["GEOGRAPHICAL"]);
//   const lockedValues = {};

//   if (["BR_ADMIN", "ADMIN", "ENGINEER"].includes(role)) {
//     if (hierarchy === "GEOGRAPHICAL") {
//       const state = user?.state_name || user?.state?.name;
//       if (state) lockedValues.state = state;
//     } else {
//       const zone = user?.zone_name || user?.zone?.name;
//       if (zone) lockedValues.zone = zone;
//     }
//   }
//   if (role === "ENGINEER") {
//     const branch = user?.branch_name || user?.branch?.name;
//     if (branch) lockedValues.branch = branch;
//   }
//   return { allowedHierarchies, lockedValues };
// }

// function MetricCard({ label, value, unit, detail, tone }) {
//   return (
//     <div className={`analytics-metric-card ${tone || ""}`}>
//       <span className="analytics-muted">{label}</span>
//       <strong>{value == null ? "—" : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
//       <span className="analytics-card-unit">{unit || ""}</span>
//       {detail && <small>{detail}</small>}
//     </div>
//   );
// }

// function ChartCard({ title, subtitle, icon: Icon, children }) {
//     return (
//         <section className="analytics-chart-card">
//         <div className="analytics-chart-heading">
//             <div className="analytics-chart-title">
//             {Icon && <Icon size={18} />}
//             <div>
//                 <h3>{title}</h3>
//                 {subtitle && <p>{subtitle}</p>}
//             </div>
//             </div>
//         </div>
//         {children}
//         </section>
//     );
// }

// const getYAxisDomain = (dataMax, baseline = 100) => {
//     if (!Number.isFinite(dataMax)) return baseline;

//     return Math.max(
//         baseline,
//         Math.ceil((dataMax * 1.1) / baseline) * baseline
//     );
// };

// function Analytics() {
//     const { user } = useAuth();
//     const { allowedHierarchies, lockedValues } = useMemo(() => getFilterAccess(user), [user]);
//     const defaultHierarchy = allowedHierarchies[0] || "GEOGRAPHICAL";

//     const [globalFilters, setGlobalFilters] = useState({ hierarchy: defaultHierarchy });
//     const [activeModule, setActiveModule] = useState("comparison");
    
//     const [granularity, setGranularity] = useState("MONTHLY");
//     const [year, setYear] = useState(new Date().getFullYear());
//     const [month, setMonth] = useState(new Date().getMonth() + 1);
//     const [comparePrevious, setComparePrevious] = useState(true);
//     const [tariff, setTariff] = useState(" ");
//     const [analyticsData, setAnalyticsData] = useState(null);
//     const [multiParameterData, setMultiParameterData] = useState([]);
//     const [showParameterDetails, setShowParameterDetails] = useState(false);
//     const [selectedDetailParameter, setSelectedDetailParameter] = useState("energy");
//     const [expandedMetric, setExpandedMetric] = useState(null);
//     const [detailZoom, setDetailZoom] = useState({ start: 0, end: 0 });
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");
//     const [hasGenerated, setHasGenerated] = useState(false);
//     const [noDataAvailable, setNoDataAvailable] = useState(false);

//     const [parameters, setParameters] = useState(["energy"]);

//     const selectedParameter =
//         PARAMETER_OPTIONS.find((item) => item.value === parameters[0]) || PARAMETER_OPTIONS[0];
//     const parameter = selectedParameter.value;
    
//     const yearOptions = useMemo(() => {
//         const currentYear = new Date().getFullYear();
//         return Array.from({ length: Math.max(5, currentYear - 2020 + 1) }, (_, index) => currentYear - index);
//     }, []);

//     const toggleParameter = useCallback((value) => {
//         setParameters((prev) => {
//             if (prev.includes(value)) {
//                 return prev.length > 1 ? prev.filter((v) => v !== value) : prev;
//             }
//             if (prev.length >= MAX_COMPARISON_PARAMETERS) return prev;
//             return [...prev, value];
//         });
//     }, []);

//     const handleFilterChange = useCallback((nextFilters) => {
//         setGlobalFilters((previous) => ({ ...previous, ...nextFilters }));
//     }, []);

//     const generateComparison = useCallback(async () => {
//         if (parameters.includes("energy_cost") && !(Number(tariff) > 0)) {
//             setError("Enter a valid electricity tariff (₹ per kWh) to calculate energy cost.");
//             return;
//         }

//         setLoading(true);
//         setError("");
//         setNoDataAvailable(false);
//         setHasGenerated(true);

//         const baseParams = new URLSearchParams();
//         Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
//             baseParams.set(key, String(value));
//         });
//         baseParams.set("granularity", granularity);
//         baseParams.set("year", String(year));
//         if (granularity === "MONTHLY") baseParams.set("month", String(month));
//         baseParams.set("compare_previous", comparePrevious ? "true" : "false");
//         if (parameters.includes("energy_cost")) {
//             baseParams.set("tariff_per_kwh", String(Number(tariff)));
//         }

//         try {
//             const token = tokenFromStorage();
//             const headers = {
//                 Accept: "application/json",
//                 ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
//             };

//             // The existing backend endpoint accepts one parameter per request.
//             // Fetch each selected metric independently, then align its original
//             // values by the shared time-bucket label for the multi-axis chart.
//             const results = await Promise.all(parameters.map(async (metric) => {
//                 // Request 1: selected month and its previous month.
//                 const currentQuery = new URLSearchParams(baseParams);
//                 currentQuery.set("parameter", metric);

//                 const currentResponse = await fetch(
//                     `${API_ROOT}/analytics/comparison/?${currentQuery.toString()}`,
//                     { method: "GET", headers }
//                 );
//                 const result = await currentResponse.json();

//                 if (!currentResponse.ok) {
//                     throw new Error(result?.message || `Unable to load ${metric} analytics.`);
//                 }

//                 // Request 2: previous month and the month before it.
//                 // Its "previous" series supplies the third line in the chart.
//                 let previousPreviousResult = null;

//                 if (granularity === "MONTHLY") {
//                     const previousMonthDate = new Date(year, month - 2, 1);
//                     const previousMonthQuery = new URLSearchParams(baseParams);

//                     previousMonthQuery.set("parameter", metric);
//                     previousMonthQuery.set("year", String(previousMonthDate.getFullYear()));
//                     previousMonthQuery.set("month", String(previousMonthDate.getMonth() + 1));
//                     previousMonthQuery.set("compare_previous", "true");

//                     const previousMonthResponse = await fetch(
//                         `${API_ROOT}/analytics/comparison/?${previousMonthQuery.toString()}`,
//                         { method: "GET", headers }
//                     );
//                     previousPreviousResult = await previousMonthResponse.json();

//                     if (!previousMonthResponse.ok) {
//                         throw new Error(
//                             previousPreviousResult?.message ||
//                             `Unable to load the third-month ${metric} analytics.`
//                         );
//                     }
//                 }

//                 return { metric, result, previousPreviousResult };
//             }));

//             const primaryResult = results[0]?.result || null;
//             setAnalyticsData(primaryResult);

//             const merged = new Map();

//             results.forEach(({ metric, result, previousPreviousResult }) => {
//                 (result?.trend || []).forEach((point) => {
//                     if (!merged.has(point.label)) {
//                         merged.set(point.label, { label: point.label });
//                     }

//                     const row = merged.get(point.label);
//                     row[`metric_${metric}`] = point.current;
//                     row[`previous_metric_${metric}`] = point.previous;
//                 });

//                 (previousPreviousResult?.trend || []).forEach((point) => {
//                     if (!merged.has(point.label)) {
//                         merged.set(point.label, { label: point.label });
//                     }

//                     merged.get(point.label)[`previous_previous_metric_${metric}`] =
//                         point.previous;
//                 });
//             });

//             setMultiParameterData(Array.from(merged.values()));

//             const unavailable = results
//                 .filter(({ result }) => result?.meta?.has_data === false)
//                 .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
//             if (unavailable.length === parameters.length) {
//                 // This also covers hierarchy filters that contain no assigned AC devices.
//                 setNoDataAvailable(true);
//                 setError("");
//             } else if (unavailable.length) {
//                 setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
//             }
//         } catch (requestError) {
//             setError(requestError.message || "Unable to load analytics.");
//             setAnalyticsData(null);
//             setMultiParameterData([]);
//             setNoDataAvailable(false);
//         } finally {
//             setLoading(false);
//         }
//     }, [globalFilters, parameters, parameter, granularity, year, month, comparePrevious, tariff]);

//     useEffect(() => {
//         if (!hasGenerated) return;
//         generateComparison();
//     }, [parameter]);

//     const periodLabel = granularity === "MONTHLY"
//         ? `${MONTHS[month - 1]} ${year}`
//         : String(year);

//     const comparisonLabel = granularity === "MONTHLY"
//         ? `${MONTHS[(month + 10) % 12]} ${month === 1 ? year - 1 : year}`
//         : String(year - 1);

//     const previousPreviousDate = new Date(year, month - 3, 1);
//     const previousPreviousLabel = granularity === "MONTHLY"
//         ? `${MONTHS[previousPreviousDate.getMonth()]} ${previousPreviousDate.getFullYear()}`
//         : String(year - 2);

//     const guideOption =
//         PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];

//     const periodComparison = analyticsData?.period_comparison || [];
//     const trend = analyticsData?.trend || [];
//     const locationComparison = analyticsData?.location_comparison || [];
//     const summary = analyticsData?.summary || {};

//     return (
//         <main className={`analytics-page${showParameterDetails ? " analytics-details-page-mode" : ""}`}>
//             {!showParameterDetails && <header className="analytics-page-header">
//                 <nav className="analytics-module-tabs" aria-label="Analytics modules">
//                     <button className={activeModule === "comparison" ? "active" : ""} onClick={() => setActiveModule("comparison")}>
//                         <BarChart3 size={17} /> Comparison
//                     </button>
//                     <button className={activeModule === "alerts" ? "active" : ""} onClick={() => setActiveModule("alerts")}>
//                         <TrendingUp size={17} /> Alerts
//                     </button>
//                 </nav>
//                 <button className="analytics-refresh-button" onClick={generateComparison} disabled={loading || !hasGenerated}>
//                     <RefreshCw size={16} /> {loading ? "Refreshing…" : "Refresh data"}
//                 </button>
//             </header>}

//             {showParameterDetails ? (
//                 <section className="analytics-full-detail-view">
//                     <div className="analytics-full-detail-toolbar">
//                         <div>
//                             <h2>Parameter trend details</h2>
//                             <p>{periodLabel} · {comparisonLabel} · {previousPreviousLabel}</p>
//                         </div>
//                         <div className="analytics-full-detail-actions">
//                             <div
//                                 className="analytics-line-guide"
//                                 aria-label="Trend line guide"
//                                 style={{ "--guide-color": guideOption.color }}
//                             >
//                                 <span className="analytics-line-guide-item">
//                                     <i className="analytics-line-guide-sample" />
//                                     <span>Current <strong>{periodLabel}</strong></span>
//                                 </span>
//                                 {comparePrevious && (
//                                     <span className="analytics-line-guide-item">
//                                         <i className="analytics-line-guide-sample is-light" />
//                                         <span>Previous <strong>{comparisonLabel}</strong></span>
//                                     </span>
//                                 )}
//                                 {granularity === "MONTHLY" && (
//                                     <span className="analytics-line-guide-item">
//                                         <i className="analytics-line-guide-sample is-dotted" />
//                                         <span>Two months back <strong>{previousPreviousLabel}</strong></span>
//                                     </span>
//                                 )}
//                             </div>
//                             <button type="button" onClick={() => setShowParameterDetails(false)} aria-label="Close detailed view">×</button>
//                         </div>
//                     </div>
//                     <div className="analytics-detail-parameter-tabs" role="tablist" aria-label="Select parameter">
//                         {parameters.map((metric) => {
//                             const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
//                             return (
//                                 <button type="button" role="tab" aria-selected={selectedDetailParameter === metric}
//                                     className={selectedDetailParameter === metric ? "active" : ""} key={metric}
//                                     onClick={() => setSelectedDetailParameter(metric)}>
//                                     {option?.label || metric}
//                                 </button>
//                             );
//                         })}
//                     </div>
//                     {(() => {
//                         const option = PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];
//                         const currentKey = `metric_${selectedDetailParameter}`;
//                         const previousKey = `previous_metric_${selectedDetailParameter}`;
//                         return (
//                             <div
//                                 className="analytics-detail-content"
//                                 style={{
//                                     position: "relative",
//                                     display: "block",
//                                     width: "100%",
//                                 }}
//                             >
//                                 <div
//                                     className="analytics-full-detail-chart"
//                                     style={{ minWidth: 0, width: "100%" }}
//                                 >
//                                     <div className="analytics-full-detail-chart-heading">
//                                         <strong>{option.label}</strong>
//                                     </div>
//                                     <ResponsiveContainer width="100%" height="100%">
//                                     <LineChart data={multiParameterData} margin={{ top: 10, right: 28, left: 0, bottom: 6 }}>
//                                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
//                                         <XAxis dataKey="label" 
//                                         tick={{ fontSize: 12, fill: "#64748b" }} 
//                                         // minTickGap={24}
//                                         label={{ value: "Date / Time", position: "insideBottom", offset: -2 }}
//                                         />
//                                         <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#64748b" }}
//                                             label={{ style: { color: option.color }, value: option.unit || option.label, angle: -90, position: "insideLeft" }} 
//                                             />
//                                         <Tooltip labelFormatter={(label) => `Time: ${label}`}
//                                             formatter={(value, name) => [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option.unit || ""}`, name]} />
//                                         <Legend verticalAlign="bottom" />
//                                         <Line type="monotone" dataKey={currentKey} name={`${option.label} (${option.unit || "value"})`}
//                                             stroke={option.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} connectNulls={false} />
//                                         {comparePrevious && (
//                                             <Line
//                                                 type="monotone"
//                                                 dataKey={previousKey}
//                                                 name={comparisonLabel}
//                                                 stroke={option.color}
//                                                 strokeOpacity={0.48}
//                                                 strokeWidth={2.2}
//                                                 dot={false}
//                                                 connectNulls={false}
//                                             />
//                                         )}
//                                         {granularity === "MONTHLY" && (
//                                             <Line
//                                                 type="monotone"
//                                                 dataKey={`previous_previous_metric_${selectedDetailParameter}`}
//                                                 name={previousPreviousLabel}
//                                                 stroke={option.color}
//                                                 strokeOpacity={0.85}
//                                                 strokeDasharray="2 5"
//                                                 strokeWidth={2}
//                                                 dot={false}
//                                                 connectNulls={false}
//                                             />
//                                         )}
//                                     </LineChart>
//                                     </ResponsiveContainer>
//                                 </div>
//                             </div>
//                         );
//                     })()}
//                 </section>
//             ) : (
//                 <>
//             <FilterDashboard
//                 initialValue={globalFilters}
//                 allowedHierarchies={allowedHierarchies}
//                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
//                 lockedValues={lockedValues}
//                 onFilterChange={handleFilterChange}
//             />

//             {activeModule === "comparison" && (
//                 <>
//                     <section className="analytics-builder">
//                         <div className="analytics-section-heading">
//                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
//                             <span>Select any number of parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
//                         </div>
//                         <div className="analytics-builder-grid">
//                             <div className="analytics-field analytics-field-wide">
//                                 <span>Parameters (select any)</span>
//                                 <div className="analytics-chips" role="group" aria-label="Parameters to compare">
//                                     {PARAMETER_OPTIONS.map((item) => {
//                                         const on = parameters.includes(item.value);
//                                         return (
//                                             <button
//                                                 key={item.value}
//                                                 type="button"
//                                                 className={`analytics-chip${on ? " active" : ""}`}
//                                                 aria-pressed={on}
//                                                 disabled={!on && parameters.length >= MAX_COMPARISON_PARAMETERS}
//                                                 onClick={() => toggleParameter(item.value)}
//                                             >
//                                                 {item.label}
//                                                 {item.unit && <small>{item.unit}</small>}
//                                             </button>
//                                         );
//                                     })}
//                                 </div>
//                             </div>

//                             <div className="analytics-field analytics-field-wide">
//                                 <span>Time period</span>

//                                 <div className="analytics-period-row">
//                                     {/* Monthly / Yearly */}
//                                     <div className="analytics-chips" role="group" aria-label="Period type">
//                                         {PERIOD_OPTIONS.map((item) => (
//                                             <button
//                                                 key={item.value}
//                                                 type="button"
//                                                 className={`analytics-chip${granularity === item.value ? " active" : ""}`}
//                                                 aria-pressed={granularity === item.value}
//                                                 onClick={() => setGranularity(item.value)}
//                                             >
//                                                 {item.label}
//                                             </button>
//                                         ))}
//                                     </div>

//                                     {/* Year */}
//                                     {/* <select
//                                         className="analytics-year-select"
//                                         value={year}
//                                         onChange={(event) => setYear(Number(event.target.value))}
//                                         aria-label="Year"
//                                     >
//                                         {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
//                                     </select> */}
//                                 </div>

//                                 {/* Month chips – only for Monthly */}
//                                 {/* {granularity === "MONTHLY" && (
//                                     <div className="analytics-month-grid" role="group" aria-label="Month">
//                                         {MONTHS.map((name, index) => {
//                                             const value = index + 1;
//                                             const now = new Date();
//                                             const isFuture = year === now.getFullYear() && value > now.getMonth() + 1;
//                                             return (
//                                                 <button
//                                                     key={name}
//                                                     type="button"
//                                                     title={name}
//                                                     disabled={isFuture}
//                                                     className={`analytics-chip${month === value ? " active" : ""}`}
//                                                     aria-pressed={month === value}
//                                                     onClick={() => setMonth(value)}
//                                                 >
//                                                     {name.slice(0, 3)}
//                                                 </button>
//                                             );
//                                         })}
//                                     </div>
//                                 )} */}
//                             </div>

//                             <label className="analytics-field">
//                                 <span>Year</span>
//                                 <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
//                                     {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
//                                 </select>
//                             </label>
//                             {granularity === "MONTHLY" && (
//                                 <label className="analytics-field">
//                                     <span>Month</span>
//                                     <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
//                                         {MONTHS.map((item, index) => <option key={item} value={index + 1}>{item}</option>)}
//                                     </select>
//                                 </label>
//                             )}
//                             {parameters.includes("energy_cost") && (
//                                 <label className="analytics-field">
//                                     <span>Tariff (₹ / kWh)</span>
//                                     <input type="number" min="0.01" step="0.01" value={tariff.trim()} onChange={(event) => setTariff(event.target.value)} placeholder="e.g. 7.50" />
//                                 </label>
//                             )}
//                             <label className="analytics-compare-toggle">
//                                 <input type="checkbox" checked={comparePrevious} onChange={(event) => setComparePrevious(event.target.checked)} />
//                                 <span>Compare with previous {granularity === "MONTHLY" ? "month" : "year"}</span>
//                             </label>
//                             <button className="analytics-generate-button" onClick={generateComparison} disabled={loading}>
//                                 {loading ? "Generating..." : "Generate Comparison"}
//                             </button>
//                         </div>
//                         <div className="analytics-period-caption">
//                             Selected: <strong>{periodLabel}</strong>
//                             {comparePrevious && <> <span>vs</span> Previous: <strong>{comparisonLabel}</strong></>}
//                         </div>
//                     </section>

//                     {error && <div className="analytics-error" role="alert">{error}</div>}
//                     {loading && <div className="analytics-loading">Loading comparison data...</div>}

//                     {!loading && noDataAvailable && (
//                         <div className="dashboard-no-data">
//                             <div className="no-data-icon">📊</div>
//                             <h2>No Data Available</h2>
//                             <p>There is no data for the selected filters.</p>
//                         </div>
//                     )}

//                     {!loading && !noDataAvailable && analyticsData && (
//                         <>
//                         <section className="analytics-kpi-grid">
//                             <MetricCard label="Selected period" 
//                                 value={summary.current_value} 
//                                 unit={selectedParameter.unit} 
//                                 detail={periodLabel} 
//                             />
//                             <MetricCard label="Previous period" 
//                                 value={comparePrevious ? summary.previous_value : null} 
//                                 unit={selectedParameter.unit} 
//                                 detail={comparePrevious ? comparisonLabel : "Comparison disabled"} 
//                             />
//                             <MetricCard 
//                                 label="Difference" 
//                                 value={comparePrevious ? summary.difference : null} 
//                                 unit={selectedParameter.unit} 
//                                 detail="Selected minus previous" 
//                             />
//                             <MetricCard 
//                                 label="Percentage change" 
//                                 value={comparePrevious ? summary.percentage_change : null} 
//                                 unit="%" detail="Compared with previous period" 
//                                 tone={Number(summary.percentage_change) > 0 ? "warning" : "positive"} 
//                             />
//                         </section>

//                         <div className="analytics-chart-grid">
//                             <ChartCard
//                                 title="Multi-parameter Trend Comparison"
//                                 subtitle="Original telemetry readings with independent Y-axes. No normalization or index calculation."
//                                 icon={TrendingUp}
//                             >
//                                 {multiParameterData.length ? (
//                                     <>
//                                         <div className="analytics-axis-legend">
//                                             {parameters.map((metric) => {
//                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
//                                                 return (
//                                                     <span key={metric}>
//                                                         <i style={{ backgroundColor: option?.color || "#475569" }} />
//                                                         <strong>{option?.label}</strong>
//                                                         {option?.unit ? ` (${option.unit})` : ""}
//                                                     </span>
//                                                 );
//                                             })}
//                                         </div>
//                                         <button
//                                             type="button"
//                                             className="analytics-scan-details-link"
//                                             onClick={() => {
//                                                 setSelectedDetailParameter(parameters[0] || "energy");
//                                                 setShowParameterDetails(true);
//                                             }}
//                                         >
//                                             Scan in details
//                                             <span aria-hidden="true"> ↗</span>
//                                         </button>
//                                         <ResponsiveContainer width="100%" height={360}>
//                                             <LineChart
//                                                 data={multiParameterData}
//                                                 margin={{
//                                                     top: 18,
//                                                     // right: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
//                                                     // left: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
//                                                     right: parameters.length === 3 ? 12 : parameters.length === 2 ? 88 : 28,
//                                                     left: 12,
//                                                 bottom: 15,
//                                                 }}
//                                             >
//                                                 <CartesianGrid
//                                                     strokeDasharray="3 3"
//                                                     vertical={false}
//                                                     stroke="#e2e8f0"
//                                                 />

//                                                 <XAxis
//                                                     dataKey="label"
//                                                     tick={{ fontSize: 11, fill: "#64748b" }}
//                                                     axisLine={{ stroke: "#cbd5e1" }}
//                                                     tickLine={{ stroke: "#cbd5e1" }}
//                                                 />

//                                                 {parameters.map((metric, index) => {
//                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
//                                                     const axisId = `axis-${metric}`;
//                                                     const isRight = index % 2 === 1;
//                                                     const sideAxisIndex = Math.floor(index / 2);

//                                                     return (
//                                                         <YAxis
//                                                             key={axisId}
//                                                             yAxisId={axisId}
//                                                             orientation={isRight ? "right" : "left"}
//                                                             width={55}
//                                                             offset={sideAxisIndex * 58}
//                                                             domain={["auto", "auto"]}
//                                                             tick={{
//                                                                 fontSize: 11,
//                                                                 fontWeight: 650,
//                                                                 fill: option?.color || "#64748b",
//                                                             }}
//                                                             tickMargin={7}
//                                                             axisLine={{
//                                                                 stroke: option?.color || "#94a3b8",
//                                                                 strokeWidth: 1.5,
//                                                             }}
//                                                             tickLine={{
//                                                                 stroke: option?.color || "#94a3b8",
//                                                             }}
//                                                             label={{
//                                                                 value: option?.unit || option?.label,
//                                                                 angle: isRight ? 90 : -90,
//                                                                 position: isRight ? "insideRight" : "insideLeft",
//                                                                 offset: 18,
//                                                                 style: {
//                                                                     fill: option?.color || "#64748b",
//                                                                     fontSize: 13,
//                                                                     fontWeight: 800,
//                                                                     stroke: "#ffffff",
//                                                                     strokeWidth: 4,
//                                                                     paintOrder: "stroke",
//                                                                 },
//                                                             }}
//                                                         />
//                                                     );
//                                                 })}

//                                                 <Tooltip
//                                                     labelFormatter={(label) => `Time: ${label}`}
//                                                     contentStyle={{
//                                                         borderRadius: "10px",
//                                                         border: "1px solid #e2e8f0",
//                                                         boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
//                                                     }}
//                                                     formatter={(value, name) => {
//                                                         const option = PARAMETER_OPTIONS.find((item) => item.label === name);
//                                                         const formattedValue = value == null
//                                                             ? "No reading"
//                                                             : `${Number(value).toLocaleString("en-IN", {
//                                                                 maximumFractionDigits: 4,
//                                                             })} ${option?.unit || ""}`.trim();

//                                                         return [formattedValue, option?.label || name];
//                                                     }}
//                                                 />

//                                                 <Legend />

//                                                 {parameters.map((metric) => {
//                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);

//                                                     return (
//                                                         <Line
//                                                             key={metric}
//                                                             yAxisId={`axis-${metric}`}
//                                                             type="monotone"
//                                                             dataKey={`metric_${metric}`}
//                                                             name={option?.label || metric}
//                                                             stroke={option?.color || "#3182bd"}
//                                                             strokeWidth={2.5}
//                                                             dot={false}
//                                                             activeDot={{
//                                                                 r: 5,
//                                                                 strokeWidth: 2,
//                                                                 fill: "#ffffff",
//                                                             }}
//                                                             connectNulls={false}
//                                                         />
//                                                     );
//                                                 })}
//                                             </LineChart>
//                                         </ResponsiveContainer>
//                                     </>
//                                 ) : <p className="analytics-empty">No trend data available for the selected parameters.</p>}
//                             </ChartCard>

//                             <ChartCard title="Period Comparison" subtitle="Selected period vs previous period by location" icon={BarChart3}>
//                                 {periodComparison.length ? (
//                                     <ResponsiveContainer width="100%" height={310}>
//                                         <BarChart data={periodComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
//                                             <CartesianGrid 
//                                                 strokeDasharray="3 3" 
//                                                 vertical={false} 
//                                             />
//                                             <XAxis 
//                                                 dataKey="label" 
//                                                 angle={-25} 
//                                                 textAnchor="end" 
//                                                 interval={0} 
//                                                 height={45} 
//                                             />
//                                             <YAxis />
//                                             {/* <YAxis
//                                                 domain={[0, (dataMax) => getYAxisDomain(dataMax, 100)]}
//                                                 allowDataOverflow={false}
//                                             /> */}
//                                             <Tooltip
//                                                 shared={true}
//                                                 formatter={(value, name) => [
//                                                     `${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`,
//                                                     name
//                                                 ]}
//                                             />
//                                             <Legend />
//                                             <Bar
//                                                 dataKey="current"
//                                                 name={periodLabel}
//                                                 fill="#3182BD"
//                                                 barSize={comparePrevious ? 30 : 48}
//                                                 radius={[5, 5, 0, 0]}
//                                             />

//                                             {comparePrevious && (
//                                                 <Bar
//                                                     dataKey="previous"
//                                                     name={comparisonLabel}
//                                                     fill="#94a3b8"
//                                                     barSize={30}
//                                                     radius={[5, 5, 0, 0]}
//                                                 />
//                                             )}
//                                         </BarChart>
//                                     </ResponsiveContainer>
//                                 ) : <p className="analytics-empty">No location comparison data for this selection.</p>}
//                             </ChartCard>

//                             {/* <ChartCard title="Period Trend" subtitle={granularity === "MONTHLY" ? "Daily values across both months" : "Monthly values across both years"} icon={TrendingUp}>
//                                 {trend.length ? (
//                                     <ResponsiveContainer width="100%" height={310}>
//                                         <LineChart data={trend} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
//                                             <CartesianGrid 
//                                                 strokeDasharray="3 3" 
//                                                 vertical={false} 
//                                             />
//                                             <XAxis dataKey="label" />
//                                             <YAxis />
//                                             <Tooltip />
//                                             <Legend />
//                                             <Line 
//                                                 type="monotone" 
//                                                 dataKey="current" 
//                                                 name={periodLabel} 
//                                                 stroke="#3182BD" 
//                                                 strokeWidth={2.5} 
//                                                 dot={false} 
//                                                 connectNulls={false} 
//                                             />
//                                             {comparePrevious && 
//                                                 <Line 
//                                                     type="monotone" 
//                                                     dataKey="previous" 
//                                                     name={comparisonLabel} 
//                                                     stroke="#94a3b8" 
//                                                     strokeWidth={2.5} 
//                                                     dot={false} 
//                                                     connectNulls={false} 
//                                                 />
//                                             }
//                                         </LineChart>
//                                     </ResponsiveContainer>
//                                 ) : <p className="analytics-empty">No trend data for this selection.</p>}
//                             </ChartCard> */}

//                             <ChartCard title="Location-wise Comparison" subtitle="Breakdown for the selected period" icon={MapPin}>
//                                 {locationComparison.length ? (
//                                     <ResponsiveContainer width="100%" height={310}>
//                                         <BarChart data={locationComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
//                                             <CartesianGrid 
//                                                 strokeDasharray="3 3" 
//                                                 vertical={false} 
//                                             />
//                                             <XAxis 
//                                                 dataKey="label" 
//                                                 angle={-25} 
//                                                 textAnchor="end" 
//                                                 interval={0} 
//                                                 height={45} 
//                                             />
//                                             <YAxis />
//                                             <Tooltip 
//                                                 formatter={(value) => [`${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`, 
//                                                 selectedParameter.label]} 
//                                             />
//                                             <Bar
//                                                 dataKey="value"
//                                                 name={selectedParameter.label}
//                                                 fill="#0f989f"
//                                                 barSize={48}
//                                                 radius={[5, 5, 0, 0]}
//                                             />
//                                             <Legend />

//                                         </BarChart>
//                                     </ResponsiveContainer>
//                                 ) : <p className="analytics-empty">No location breakdown available.</p>}
//                             </ChartCard>
//                         </div>
//                         {analyticsData.meta?.note && <p className="analytics-data-note">{analyticsData.meta.note}</p>}
//                         </>
//                     )}

//                     {!hasGenerated && !loading && (
//                         <div className="analytics-empty-state">
//                             <BarChart3 size={34} />
//                             <h3>Build your comparison</h3>
//                             <p>Choose any telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
//                         </div>
//                     )}
//                 </>
//             )}

//             {activeModule === "alerts" && (
//                 <section className="analytics-placeholder trends-panel">
//                     <div className="analytics-placeholder-icon"><AlertCircle size={28} /></div>
//                     <h2>Alerts analytics</h2>
//                     <p>This module will use the selected dashboard filters to show energy spikes, abnormal readings, and device communication alerts.</p>
//                     <span className="analytics-coming-soon">Module coming next</span>
//                 </section>
//             )}
//             {activeModule === "utilization" && (
//                 <section className="analytics-placeholder trends-panel">
//                     <div className="analytics-placeholder-icon"><Zap size={28} /></div>
//                     <h2>On/Off utilization</h2>
//                     <p>This module will use the selected dashboard filters to show AC operating hours, idle hours, and utilization percentages.</p>
//                     <span className="analytics-coming-soon">Module coming next</span>
//                 </section>
//             )}
//                 </>
//             )}
//         </main>
//     );
// }

// export default Analytics;



import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
} from "recharts";
import { RefreshCw, BarChart3, TrendingUp, MapPin, ChartNoAxesCombined, AlertCircle, Zap } from "lucide-react";

import FilterDashboard from "./Organization/FilterDashboard";
import { useAuth } from "./Layout/AuthContext";
import "../Second_Person/Frontend/Trends.css";
import "./Analytics.css";

const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
    `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

const PARAMETER_OPTIONS = [
    { value: "energy", label: "Energy Consumption", unit: "kWh", color: "#3182bd" },
    { value: "energy_cost", label: "Energy Cost", unit: "₹", color: "#16a34a" },
    { value: "power", label: "Active Power", unit: "kW", color: "#0f989f" },
    // { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
    // { value: "current", label: "Current", unit: "A", color: "#d97706" },
    // { value: "temperature", label: "Temperature", unit: "°C", color: "#dc2626" },
    // { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
    { value: "frequency", label: "Frequency", unit: "Hz", color: "#ca8a04" },
    { value: "power_factor", label: "Power Factor", unit: "", color: "#6366f1" },
];

// Same colour as the parameter, mixed with white: used for the previous-month line.
const lightShade = (hex, amount = 0.55) => {
    const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
    if (!match) return "#cbd5e1";
    const value = parseInt(match[1], 16);
    const mix = (channel) => Math.round(channel + (255 - channel) * amount);
    return `#${[(value >> 16) & 255, (value >> 8) & 255, value & 255]
        .map((c) => mix(c).toString(16).padStart(2, "0"))
        .join("")}`;
};

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const MAX_COMPARISON_PARAMETERS = PARAMETER_OPTIONS.length;

const PERIOD_OPTIONS = [
    { value: "MONTHLY", label: "Monthly" },
    { value: "YEARLY", label: "Yearly" },
];

const tokenFromStorage = () => {
    const keys = ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"];
    for (const storage of [window.localStorage, window.sessionStorage]) {
        for (const key of keys) {
        const value = storage.getItem(key);
        if (value) return value;
        }
    }
    return null;
};

const normalizeFilters = (filters = {}) => {
    const normalized = { ...filters };
    Object.keys(normalized).forEach((key) => {
        if (normalized[key] === "" || normalized[key] == null) delete normalized[key];
    });
    return normalized;
};

function getFilterAccess(user) {
  const role = String(user?.role || "").toUpperCase();
  const hierarchy = String(
    user?.customer_hierarchy_type || user?.customer?.hierarchy_type || "GEOGRAPHICAL"
  ).toUpperCase();
  const isOrgAdmin = ["ORG_SUPER_ADMIN", "SUPER_ADMIN"].includes(role);
  const allowedHierarchies = isOrgAdmin
    ? ["GEOGRAPHICAL", "ZONAL"]
    : (["GEOGRAPHICAL", "ZONAL"].includes(hierarchy) ? [hierarchy] : ["GEOGRAPHICAL"]);
  const lockedValues = {};

  if (["BR_ADMIN", "ADMIN", "ENGINEER"].includes(role)) {
    if (hierarchy === "GEOGRAPHICAL") {
      const state = user?.state_name || user?.state?.name;
      if (state) lockedValues.state = state;
    } else {
      const zone = user?.zone_name || user?.zone?.name;
      if (zone) lockedValues.zone = zone;
    }
  }
  if (role === "ENGINEER") {
    const branch = user?.branch_name || user?.branch?.name;
    if (branch) lockedValues.branch = branch;
  }
  return { allowedHierarchies, lockedValues };
}

function MetricCard({ label, value, unit, detail, tone }) {
  return (
    <div className={`analytics-metric-card ${tone || ""}`}>
      <span className="analytics-muted">{label}</span>
      <strong>{value == null ? "—" : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
      <span className="analytics-card-unit">{unit || ""}</span>
      {detail && <small>{detail}</small>}
    </div>
  );
}

function ChartCard({ title, subtitle, icon: Icon, children }) {
    return (
        <section className="analytics-chart-card">
        <div className="analytics-chart-heading">
            <div className="analytics-chart-title">
            {Icon && <Icon size={18} />}
            <div>
                <h3>{title}</h3>
                {subtitle && <p>{subtitle}</p>}
            </div>
            </div>
        </div>
        {children}
        </section>
    );
}

const getYAxisDomain = (dataMax, baseline = 100) => {
    if (!Number.isFinite(dataMax)) return baseline;

    return Math.max(
        baseline,
        Math.ceil((dataMax * 1.1) / baseline) * baseline
    );
};

function Analytics() {
    const { user } = useAuth();
    const { allowedHierarchies, lockedValues } = useMemo(() => getFilterAccess(user), [user]);
    const defaultHierarchy = allowedHierarchies[0] || "GEOGRAPHICAL";

    const [globalFilters, setGlobalFilters] = useState({ hierarchy: defaultHierarchy });
    const [activeModule, setActiveModule] = useState("comparison");
    
    const [granularity, setGranularity] = useState("MONTHLY");
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [comparePrevious, setComparePrevious] = useState(true);
    const [tariff, setTariff] = useState(" ");
    const [analyticsData, setAnalyticsData] = useState(null);
    const [multiParameterData, setMultiParameterData] = useState([]);
    const [showParameterDetails, setShowParameterDetails] = useState(false);
    const [selectedDetailParameter, setSelectedDetailParameter] = useState("energy");
    const [expandedMetric, setExpandedMetric] = useState(null);
    const [detailZoom, setDetailZoom] = useState({ start: 0, end: 0 });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [hasGenerated, setHasGenerated] = useState(false);
    const [noDataAvailable, setNoDataAvailable] = useState(false);

    const [parameters, setParameters] = useState(["energy"]);

    const selectedParameter =
        PARAMETER_OPTIONS.find((item) => item.value === parameters[0]) || PARAMETER_OPTIONS[0];
    const parameter = selectedParameter.value;
    
    const yearOptions = useMemo(() => {
        const currentYear = new Date().getFullYear();
        return Array.from({ length: Math.max(5, currentYear - 2020 + 1) }, (_, index) => currentYear - index);
    }, []);

    const toggleParameter = useCallback((value) => {
        setParameters((prev) => {
            if (prev.includes(value)) {
                return prev.length > 1 ? prev.filter((v) => v !== value) : prev;
            }
            if (prev.length >= MAX_COMPARISON_PARAMETERS) return prev;
            return [...prev, value];
        });
    }, []);

    const handleFilterChange = useCallback((nextFilters) => {
        setGlobalFilters((previous) => ({ ...previous, ...nextFilters }));
    }, []);

    const generateComparison = useCallback(async () => {
        if (parameters.includes("energy_cost") && !(Number(tariff) > 0)) {
            setError("Enter a valid electricity tariff (₹ per kWh) to calculate energy cost.");
            return;
        }

        setLoading(true);
        setError("");
        setNoDataAvailable(false);
        setHasGenerated(true);

        const baseParams = new URLSearchParams();
        Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
            baseParams.set(key, String(value));
        });
        baseParams.set("granularity", granularity);
        baseParams.set("year", String(year));
        if (granularity === "MONTHLY") baseParams.set("month", String(month));
        baseParams.set("compare_previous", comparePrevious ? "true" : "false");
        if (parameters.includes("energy_cost")) {
            baseParams.set("tariff_per_kwh", String(Number(tariff)));
        }

        try {
            const token = tokenFromStorage();
            const headers = {
                Accept: "application/json",
                ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
            };

            // The existing backend endpoint accepts one parameter per request.
            // Fetch each selected metric independently, then align its original
            // values by the shared time-bucket label for the multi-axis chart.
            const results = await Promise.all(parameters.map(async (metric) => {
                // Request 1: selected month and its previous month.
                const currentQuery = new URLSearchParams(baseParams);
                currentQuery.set("parameter", metric);

                const currentResponse = await fetch(
                    `${API_ROOT}/analytics/comparison/?${currentQuery.toString()}`,
                    { method: "GET", headers }
                );
                const result = await currentResponse.json();

                if (!currentResponse.ok) {
                    throw new Error(result?.message || `Unable to load ${metric} analytics.`);
                }

                // Request 2: previous month and the month before it.
                // Its "previous" series supplies the third line in the chart.
                let previousPreviousResult = null;

                if (granularity === "MONTHLY") {
                    const previousMonthDate = new Date(year, month - 2, 1);
                    const previousMonthQuery = new URLSearchParams(baseParams);

                    previousMonthQuery.set("parameter", metric);
                    previousMonthQuery.set("year", String(previousMonthDate.getFullYear()));
                    previousMonthQuery.set("month", String(previousMonthDate.getMonth() + 1));
                    previousMonthQuery.set("compare_previous", "true");

                    const previousMonthResponse = await fetch(
                        `${API_ROOT}/analytics/comparison/?${previousMonthQuery.toString()}`,
                        { method: "GET", headers }
                    );
                    previousPreviousResult = await previousMonthResponse.json();

                    if (!previousMonthResponse.ok) {
                        throw new Error(
                            previousPreviousResult?.message ||
                            `Unable to load the third-month ${metric} analytics.`
                        );
                    }
                }

                return { metric, result, previousPreviousResult };
            }));

            const primaryResult = results[0]?.result || null;
            setAnalyticsData(primaryResult);

            const merged = new Map();

            results.forEach(({ metric, result, previousPreviousResult }) => {
                (result?.trend || []).forEach((point) => {
                    if (!merged.has(point.label)) {
                        merged.set(point.label, { label: point.label });
                    }

                    const row = merged.get(point.label);
                    row[`metric_${metric}`] = point.current;
                    row[`previous_metric_${metric}`] = point.previous;
                });

                (previousPreviousResult?.trend || []).forEach((point) => {
                    if (!merged.has(point.label)) {
                        merged.set(point.label, { label: point.label });
                    }

                    merged.get(point.label)[`previous_previous_metric_${metric}`] =
                        point.previous;
                });
            });

            setMultiParameterData(Array.from(merged.values()));

            const unavailable = results
                .filter(({ result }) => result?.meta?.has_data === false)
                .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
            if (unavailable.length === parameters.length) {
                // This also covers hierarchy filters that contain no assigned AC devices.
                setNoDataAvailable(true);
                setError("");
            } else if (unavailable.length) {
                setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
            }
        } catch (requestError) {
            setError(requestError.message || "Unable to load analytics.");
            setAnalyticsData(null);
            setMultiParameterData([]);
            setNoDataAvailable(false);
        } finally {
            setLoading(false);
        }
    }, [globalFilters, parameters, parameter, granularity, year, month, comparePrevious, tariff]);

    useEffect(() => {
        if (!hasGenerated) return;
        generateComparison();
    }, [parameter]);

    const periodLabel = granularity === "MONTHLY"
        ? `${MONTHS[month - 1]} ${year}`
        : String(year);

    const comparisonLabel = granularity === "MONTHLY"
        ? `${MONTHS[(month + 10) % 12]} ${month === 1 ? year - 1 : year}`
        : String(year - 1);

    const previousPreviousDate = new Date(year, month - 3, 1);
    const previousPreviousLabel = granularity === "MONTHLY"
        ? `${MONTHS[previousPreviousDate.getMonth()]} ${previousPreviousDate.getFullYear()}`
        : String(year - 2);

    const guideOption =
        PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];

    const periodComparison = analyticsData?.period_comparison || [];
    const trend = analyticsData?.trend || [];
    const locationComparison = analyticsData?.location_comparison || [];
    const summary = analyticsData?.summary || {};

    return (
        <main className={`analytics-page${showParameterDetails ? " analytics-details-page-mode" : ""}`}>
            {!showParameterDetails && <header className="analytics-page-header">
                <nav className="analytics-module-tabs" aria-label="Analytics modules">
                    <button className={activeModule === "comparison" ? "active" : ""} onClick={() => setActiveModule("comparison")}>
                        <BarChart3 size={17} /> Comparison
                    </button>
                    <button className={activeModule === "alerts" ? "active" : ""} onClick={() => setActiveModule("alerts")}>
                        <TrendingUp size={17} /> Alerts
                    </button>
                </nav>
                <button className="analytics-refresh-button" onClick={generateComparison} disabled={loading || !hasGenerated}>
                    <RefreshCw size={16} /> {loading ? "Refreshing…" : "Refresh data"}
                </button>
            </header>}

            {showParameterDetails ? (
                <section className="analytics-full-detail-view">
                    <div className="analytics-full-detail-toolbar">
                        <div>
                            <h2>Parameter trend details</h2>
                            <p>{periodLabel} · {comparisonLabel} · {previousPreviousLabel}</p>
                        </div>
                        <div className="analytics-full-detail-actions">
                            <div
                                className="analytics-line-guide"
                                aria-label="Trend line guide"
                                style={{ "--guide-color": guideOption.color }}
                            >
                                <span className="analytics-line-guide-item">
                                    <i className="analytics-line-guide-sample" />
                                    <span>Current <strong>{periodLabel}</strong></span>
                                </span>
                                {comparePrevious && (
                                    <span className="analytics-line-guide-item">
                                        <i className="analytics-line-guide-sample is-light" />
                                        <span>Previous <strong>{comparisonLabel}</strong></span>
                                    </span>
                                )}
                                {granularity === "MONTHLY" && (
                                    <span className="analytics-line-guide-item">
                                        <i className="analytics-line-guide-sample is-dotted" />
                                        <span>Two months back <strong>{previousPreviousLabel}</strong></span>
                                    </span>
                                )}
                            </div>
                            <button type="button" onClick={() => setShowParameterDetails(false)} aria-label="Close detailed view">×</button>
                        </div>
                    </div>
                    <div className="analytics-detail-parameter-tabs" role="tablist" aria-label="Select parameter">
                        {parameters.map((metric) => {
                            const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
                            return (
                                <button type="button" role="tab" aria-selected={selectedDetailParameter === metric}
                                    className={selectedDetailParameter === metric ? "active" : ""} key={metric}
                                    onClick={() => setSelectedDetailParameter(metric)}>
                                    {option?.label || metric}
                                </button>
                            );
                        })}
                    </div>
                    {(() => {
                        const option = PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];
                        const currentKey = `metric_${selectedDetailParameter}`;
                        const previousKey = `previous_metric_${selectedDetailParameter}`;
                        return (
                            <div
                                className="analytics-detail-content"
                                style={{
                                    position: "relative",
                                    display: "block",
                                    width: "100%",
                                }}
                            >
                                <div
                                    className="analytics-full-detail-chart"
                                    style={{ minWidth: 0, width: "100%" }}
                                >
                                    <div className="analytics-full-detail-chart-heading">
                                        <strong>{option.label}</strong>
                                    </div>
                                    <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={multiParameterData} margin={{ top: 10, right: 28, left: 0, bottom: 6 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="label" 
                                        tick={{ fontSize: 12, fill: "#64748b" }} 
                                        // minTickGap={24}
                                        label={{ value: "Date / Time", position: "insideBottom", offset: -2 }}
                                        />
                                        <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#64748b" }}
                                            label={{ style: { color: option.color }, value: option.unit || option.label, angle: -90, position: "insideLeft" }} 
                                            />
                                        <Tooltip labelFormatter={(label) => `Time: ${label}`}
                                            formatter={(value, name) => [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option.unit || ""}`, name]} />
                                        <Legend verticalAlign="bottom" />
                                        <Line type="monotone" dataKey={currentKey} name={`${option.label} (${option.unit || "value"})`}
                                            stroke={option.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} connectNulls={false} />
                                        {comparePrevious && (
                                            <Line
                                                type="monotone"
                                                dataKey={previousKey}
                                                name={comparisonLabel}
                                                stroke={option.color}
                                                strokeOpacity={0.48}
                                                strokeWidth={2.2}
                                                dot={false}
                                                connectNulls={false}
                                            />
                                        )}
                                        {granularity === "MONTHLY" && (
                                            <Line
                                                type="monotone"
                                                dataKey={`previous_previous_metric_${selectedDetailParameter}`}
                                                name={previousPreviousLabel}
                                                stroke={option.color}
                                                strokeOpacity={0.85}
                                                strokeDasharray="2 5"
                                                strokeWidth={2}
                                                dot={false}
                                                connectNulls={false}
                                            />
                                        )}
                                    </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        );
                    })()}
                </section>
            ) : (
                <>
            <FilterDashboard
                initialValue={globalFilters}
                allowedHierarchies={allowedHierarchies}
                zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
                lockedValues={lockedValues}
                onFilterChange={handleFilterChange}
            />

            {activeModule === "comparison" && (
                <>
                    <section className="analytics-builder">
                        <div className="analytics-section-heading">
                            <h2><BarChart3 size={18} /> Comparison configuration</h2>
                            <span>Select any number of parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
                        </div>
                        <div className="analytics-builder-grid">
                            <div className="analytics-field analytics-field-wide">
                                <span>Parameters (select any)</span>
                                <div className="analytics-chips" role="group" aria-label="Parameters to compare">
                                    {PARAMETER_OPTIONS.map((item) => {
                                        const on = parameters.includes(item.value);
                                        return (
                                            <button
                                                key={item.value}
                                                type="button"
                                                className={`analytics-chip${on ? " active" : ""}`}
                                                aria-pressed={on}
                                                disabled={!on && parameters.length >= MAX_COMPARISON_PARAMETERS}
                                                onClick={() => toggleParameter(item.value)}
                                            >
                                                {item.label}
                                                {item.unit && <small>{item.unit}</small>}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="analytics-field analytics-field-wide">
                                <span>Time period</span>

                                <div className="analytics-period-row">
                                    {/* Monthly / Yearly */}
                                    <div className="analytics-chips" role="group" aria-label="Period type">
                                        {PERIOD_OPTIONS.map((item) => (
                                            <button
                                                key={item.value}
                                                type="button"
                                                className={`analytics-chip${granularity === item.value ? " active" : ""}`}
                                                aria-pressed={granularity === item.value}
                                                onClick={() => setGranularity(item.value)}
                                            >
                                                {item.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Year */}
                                    {/* <select
                                        className="analytics-year-select"
                                        value={year}
                                        onChange={(event) => setYear(Number(event.target.value))}
                                        aria-label="Year"
                                    >
                                        {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                                    </select> */}
                                </div>

                                {/* Month chips – only for Monthly */}
                                {/* {granularity === "MONTHLY" && (
                                    <div className="analytics-month-grid" role="group" aria-label="Month">
                                        {MONTHS.map((name, index) => {
                                            const value = index + 1;
                                            const now = new Date();
                                            const isFuture = year === now.getFullYear() && value > now.getMonth() + 1;
                                            return (
                                                <button
                                                    key={name}
                                                    type="button"
                                                    title={name}
                                                    disabled={isFuture}
                                                    className={`analytics-chip${month === value ? " active" : ""}`}
                                                    aria-pressed={month === value}
                                                    onClick={() => setMonth(value)}
                                                >
                                                    {name.slice(0, 3)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )} */}
                            </div>

                            <label className="analytics-field">
                                <span>Year</span>
                                <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
                                    {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                                </select>
                            </label>
                            {granularity === "MONTHLY" && (
                                <label className="analytics-field">
                                    <span>Month</span>
                                    <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
                                        {MONTHS.map((item, index) => <option key={item} value={index + 1}>{item}</option>)}
                                    </select>
                                </label>
                            )}
                            {parameters.includes("energy_cost") && (
                                <label className="analytics-field">
                                    <span>Tariff (₹ / kWh)</span>
                                    <input type="number" min="0.01" step="0.01" value={tariff.trim()} onChange={(event) => setTariff(event.target.value)} placeholder="e.g. 7.50" />
                                </label>
                            )}
                            <label className="analytics-compare-toggle">
                                <input type="checkbox" checked={comparePrevious} onChange={(event) => setComparePrevious(event.target.checked)} />
                                <span>Compare with previous {granularity === "MONTHLY" ? "month" : "year"}</span>
                            </label>
                            <button className="analytics-generate-button" onClick={generateComparison} disabled={loading}>
                                {loading ? "Generating..." : "Generate Comparison"}
                            </button>
                        </div>
                        <div className="analytics-period-caption">
                            Selected: <strong>{periodLabel}</strong>
                            {comparePrevious && <> <span>vs</span> Previous: <strong>{comparisonLabel}</strong></>}
                        </div>
                    </section>

                    {error && <div className="analytics-error" role="alert">{error}</div>}
                    {loading && <div className="analytics-loading">Loading comparison data...</div>}

                    {!loading && noDataAvailable && (
                        <div className="dashboard-no-data">
                            <div className="no-data-icon">📊</div>
                            <h2>No Data Available</h2>
                            <p>There is no data for the selected filters.</p>
                        </div>
                    )}

                    {!loading && !noDataAvailable && analyticsData && (
                        <>
                        <section className="analytics-kpi-grid">
                            <MetricCard label="Selected period" 
                                value={summary.current_value} 
                                unit={selectedParameter.unit} 
                                detail={periodLabel} 
                            />
                            <MetricCard label="Previous period" 
                                value={comparePrevious ? summary.previous_value : null} 
                                unit={selectedParameter.unit} 
                                detail={comparePrevious ? comparisonLabel : "Comparison disabled"} 
                            />
                            <MetricCard 
                                label="Difference" 
                                value={comparePrevious ? summary.difference : null} 
                                unit={selectedParameter.unit} 
                                detail="Selected minus previous" 
                            />
                            <MetricCard 
                                label="Percentage change" 
                                value={comparePrevious ? summary.percentage_change : null} 
                                unit="%" detail="Compared with previous period" 
                                tone={Number(summary.percentage_change) > 0 ? "warning" : "positive"} 
                            />
                        </section>

                        <div className="analytics-chart-grid">
                            <ChartCard
                                title="Multi-parameter Trend Comparison (Daywise Avg. Of Parameters)"
                                subtitle="Original telemetry readings with independent Y-axes. No normalization or index calculation."
                                icon={TrendingUp}
                            >
                                {multiParameterData.length ? (
                                    <>
                                        <div className="analytics-axis-legend">
                                            {parameters.map((metric) => {
                                                const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
                                                return (
                                                    <span key={metric}>
                                                        <i style={{ backgroundColor: option?.color || "#475569" }} />
                                                        <strong>{option?.label}</strong>
                                                        {option?.unit ? ` (${option.unit})` : ""}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                        <button
                                            type="button"
                                            className="analytics-scan-details-link"
                                            onClick={() => {
                                                setSelectedDetailParameter(parameters[0] || "energy");
                                                setShowParameterDetails(true);
                                            }}
                                        >
                                            Scan in details
                                            <span aria-hidden="true"> ↗</span>
                                        </button>
                                        <ResponsiveContainer width="100%" height={360}>
                                            <LineChart
                                                data={multiParameterData}
                                                margin={{
                                                    top: 18,
                                                    // right: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
                                                    // left: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
                                                    right: parameters.length === 3 ? 12 : parameters.length === 2 ? 88 : 28,
                                                    left: 12,
                                                bottom: 15,
                                                }}
                                            >
                                                <CartesianGrid
                                                    strokeDasharray="3 3"
                                                    vertical={false}
                                                    stroke="#e2e8f0"
                                                />

                                                <XAxis
                                                    dataKey="label"
                                                    tick={{ fontSize: 11, fill: "#64748b" }}
                                                    axisLine={{ stroke: "#cbd5e1" }}
                                                    tickLine={{ stroke: "#cbd5e1" }}
                                                />

                                                {parameters.map((metric, index) => {
                                                    const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
                                                    const axisId = `axis-${metric}`;
                                                    const isRight = index % 2 === 1;
                                                    const sideAxisIndex = Math.floor(index / 2);

                                                    return (
                                                        <YAxis
                                                            key={axisId}
                                                            yAxisId={axisId}
                                                            orientation={isRight ? "right" : "left"}
                                                            width={55}
                                                            offset={sideAxisIndex * 58}
                                                            domain={["auto", "auto"]}
                                                            tick={{
                                                                fontSize: 11,
                                                                fontWeight: 650,
                                                                fill: option?.color || "#64748b",
                                                            }}
                                                            tickMargin={7}
                                                            axisLine={{
                                                                stroke: option?.color || "#94a3b8",
                                                                strokeWidth: 1.5,
                                                            }}
                                                            tickLine={{
                                                                stroke: option?.color || "#94a3b8",
                                                            }}
                                                            label={{
                                                                value: option?.unit || option?.label,
                                                                angle: isRight ? 90 : -90,
                                                                position: isRight ? "insideRight" : "insideLeft",
                                                                offset: 18,
                                                                style: {
                                                                    fill: option?.color || "#64748b",
                                                                    fontSize: 13,
                                                                    fontWeight: 800,
                                                                    stroke: "#ffffff",
                                                                    strokeWidth: 4,
                                                                    paintOrder: "stroke",
                                                                },
                                                            }}
                                                        />
                                                    );
                                                })}

                                                <Tooltip
                                                    labelFormatter={(label) => `Time: ${label}`}
                                                    contentStyle={{
                                                        borderRadius: "10px",
                                                        border: "1px solid #e2e8f0",
                                                        boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
                                                    }}
                                                    formatter={(value, name, entry) => {
                                                        const metricKey = String(entry?.dataKey || "").replace(/^(previous_metric_|metric_)/, "");
                                                        const option = PARAMETER_OPTIONS.find((item) => item.value === metricKey);
                                                        const formattedValue = value == null
                                                            ? "No reading"
                                                            : `${Number(value).toLocaleString("en-IN", {
                                                                maximumFractionDigits: 4,
                                                            })} ${option?.unit || ""}`.trim();

                                                        return [formattedValue, name];
                                                    }}
                                                />

                                                <Legend />

                                                {parameters.flatMap((metric) => {
                                                    const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
                                                    const baseColor = option?.color || "#3182bd";
                                                    const hasPrevious =
                                                        comparePrevious &&
                                                        multiParameterData.some((point) => point[`previous_metric_${metric}`] != null);

                                                    const lines = [];

                                                    // Previous month: same colour, light shade, same Y-axis
                                                    if (hasPrevious) {
                                                        lines.push(
                                                            <Line
                                                                key={`previous_${metric}`}
                                                                yAxisId={`axis-${metric}`}
                                                                type="monotone"
                                                                dataKey={`previous_metric_${metric}`}
                                                                name={`${option?.label || metric} (${comparisonLabel})`}
                                                                stroke={lightShade(baseColor)}
                                                                strokeWidth={2}
                                                                dot={false}
                                                                activeDot={{
                                                                    r: 4,
                                                                    strokeWidth: 2,
                                                                    fill: "#ffffff",
                                                                }}
                                                                connectNulls={false}
                                                            />
                                                        );
                                                    }

                                                    // Selected month
                                                    lines.push(
                                                        <Line
                                                            key={metric}
                                                            yAxisId={`axis-${metric}`}
                                                            type="monotone"
                                                            dataKey={`metric_${metric}`}
                                                            name={hasPrevious ? `${option?.label || metric} (${periodLabel})` : (option?.label || metric)}
                                                            stroke={baseColor}
                                                            strokeWidth={2.5}
                                                            dot={false}
                                                            activeDot={{
                                                                r: 5,
                                                                strokeWidth: 2,
                                                                fill: "#ffffff",
                                                            }}
                                                            connectNulls={false}
                                                        />
                                                    );

                                                    return lines;
                                                })}
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </>
                                ) : <p className="analytics-empty">No trend data available for the selected parameters.</p>}
                            </ChartCard>

                            <ChartCard title="Period Comparison" subtitle="Selected period vs previous period by location" icon={BarChart3}>
                                {periodComparison.length ? (
                                    <ResponsiveContainer width="100%" height={310}>
                                        <BarChart data={periodComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
                                            <CartesianGrid 
                                                strokeDasharray="3 3" 
                                                vertical={false} 
                                            />
                                            <XAxis 
                                                dataKey="label" 
                                                angle={-25} 
                                                textAnchor="end" 
                                                interval={0} 
                                                height={45} 
                                            />
                                            <YAxis />
                                            {/* <YAxis
                                                domain={[0, (dataMax) => getYAxisDomain(dataMax, 100)]}
                                                allowDataOverflow={false}
                                            /> */}
                                            <Tooltip
                                                shared={true}
                                                formatter={(value, name) => [
                                                    `${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`,
                                                    name
                                                ]}
                                            />
                                            <Legend />
                                            <Bar
                                                dataKey="current"
                                                name={periodLabel}
                                                fill="#3182BD"
                                                barSize={comparePrevious ? 30 : 48}
                                                radius={[5, 5, 0, 0]}
                                            />

                                            {comparePrevious && (
                                                <Bar
                                                    dataKey="previous"
                                                    name={comparisonLabel}
                                                    fill="#94a3b8"
                                                    barSize={30}
                                                    radius={[5, 5, 0, 0]}
                                                />
                                            )}
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : <p className="analytics-empty">No location comparison data for this selection.</p>}
                            </ChartCard>

                            {/* <ChartCard title="Period Trend" subtitle={granularity === "MONTHLY" ? "Daily values across both months" : "Monthly values across both years"} icon={TrendingUp}>
                                {trend.length ? (
                                    <ResponsiveContainer width="100%" height={310}>
                                        <LineChart data={trend} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
                                            <CartesianGrid 
                                                strokeDasharray="3 3" 
                                                vertical={false} 
                                            />
                                            <XAxis dataKey="label" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line 
                                                type="monotone" 
                                                dataKey="current" 
                                                name={periodLabel} 
                                                stroke="#3182BD" 
                                                strokeWidth={2.5} 
                                                dot={false} 
                                                connectNulls={false} 
                                            />
                                            {comparePrevious && 
                                                <Line 
                                                    type="monotone" 
                                                    dataKey="previous" 
                                                    name={comparisonLabel} 
                                                    stroke="#94a3b8" 
                                                    strokeWidth={2.5} 
                                                    dot={false} 
                                                    connectNulls={false} 
                                                />
                                            }
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : <p className="analytics-empty">No trend data for this selection.</p>}
                            </ChartCard> */}

                            <ChartCard title="Location-wise Comparison" subtitle="Breakdown for the selected period" icon={MapPin}>
                                {locationComparison.length ? (
                                    <ResponsiveContainer width="100%" height={310}>
                                        <BarChart data={locationComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
                                            <CartesianGrid 
                                                strokeDasharray="3 3" 
                                                vertical={false} 
                                            />
                                            <XAxis 
                                                dataKey="label" 
                                                angle={-25} 
                                                textAnchor="end" 
                                                interval={0} 
                                                height={45} 
                                            />
                                            <YAxis />
                                            <Tooltip 
                                                formatter={(value) => [`${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`, 
                                                selectedParameter.label]} 
                                            />
                                            <Bar
                                                dataKey="value"
                                                name={selectedParameter.label}
                                                fill="#0f989f"
                                                barSize={48}
                                                radius={[5, 5, 0, 0]}
                                            />
                                            <Legend />

                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : <p className="analytics-empty">No location breakdown available.</p>}
                            </ChartCard>
                        </div>
                        {analyticsData.meta?.note && <p className="analytics-data-note">{analyticsData.meta.note}</p>}
                        </>
                    )}

                    {!hasGenerated && !loading && (
                        <div className="analytics-empty-state">
                            <BarChart3 size={34} />
                            <h3>Build your comparison</h3>
                            <p>Choose any telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
                        </div>
                    )}
                </>
            )}

            {activeModule === "alerts" && (
                <section className="analytics-placeholder trends-panel">
                    <div className="analytics-placeholder-icon"><AlertCircle size={28} /></div>
                    <h2>Alerts analytics</h2>
                    <p>This module will use the selected dashboard filters to show energy spikes, abnormal readings, and device communication alerts.</p>
                    <span className="analytics-coming-soon">Module coming next</span>
                </section>
            )}
            {activeModule === "utilization" && (
                <section className="analytics-placeholder trends-panel">
                    <div className="analytics-placeholder-icon"><Zap size={28} /></div>
                    <h2>On/Off utilization</h2>
                    <p>This module will use the selected dashboard filters to show AC operating hours, idle hours, and utilization percentages.</p>
                    <span className="analytics-coming-soon">Module coming next</span>
                </section>
            )}
                </>
            )}
        </main>
    );
}

export default Analytics;
