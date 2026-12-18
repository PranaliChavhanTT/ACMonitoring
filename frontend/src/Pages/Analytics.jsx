
// // // // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // // // import {
// // // // //     ResponsiveContainer,
// // // // //     BarChart,
// // // // //     Bar,
// // // // //     LineChart,
// // // // //     Line,
// // // // //     CartesianGrid,
// // // // //     XAxis,
// // // // //     YAxis,
// // // // //     Tooltip,
// // // // //     Legend,
// // // // // } from "recharts";
// // // // // import { RefreshCw, BarChart3, TrendingUp, MapPin, ChartNoAxesCombined, AlertCircle, Zap } from "lucide-react";

// // // // // import FilterDashboard from "./Organization/FilterDashboard";
// // // // // import { useAuth } from "./Layout/AuthContext";
// // // // // import "../Second_Person/Frontend/Trends.css";
// // // // // import "./Analytics.css";
// // // // // import PageLoader from "./Layout/PageLoader";

// // // // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// // // // //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // // // // const PARAMETER_OPTIONS = [
// // // // //     { value: "energy", label: "Energy Consumption", unit: "kWh", color: "#1d4ed8" },
// // // // //     { value: "energy_cost", label: "Energy Cost", unit: "₹", color: "#15803d" },
// // // // //     { value: "power", label: "Active Power", unit: "kW", color: "#ea580c" },
// // // // //     { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
// // // // //     { value: "current", label: "Current", unit: "A", color: "#dc2626" },
// // // // //     { value: "temperature", label: "Temperature", unit: "°C", color: "#db2777" },
// // // // //     { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
// // // // //     { value: "frequency", label: "Frequency", unit: "Hz", color: "#a16207" },
// // // // //     { value: "power_factor", label: "Power Factor", unit: "", color: "#334155" },
// // // // // ];

// // // // // // Same colour as the parameter, mixed with white: used for the previous-month line.
// // // // // const lightShade = (hex, amount = 0.55) => {
// // // // //     const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
// // // // //     if (!match) return "#cbd5e1";
// // // // //     const value = parseInt(match[1], 16);
// // // // //     const mix = (channel) => Math.round(channel + (255 - channel) * amount);
// // // // //     return `#${[(value >> 16) & 255, (value >> 8) & 255, value & 255]
// // // // //         .map((c) => mix(c).toString(16).padStart(2, "0"))
// // // // //         .join("")}`;
// // // // // };

// // // // // const MONTHS = [
// // // // //     "January", "February", "March", "April", "May", "June",
// // // // //     "July", "August", "September", "October", "November", "December",
// // // // // ];

// // // // // const MAX_COMPARISON_PARAMETERS = PARAMETER_OPTIONS.length;

// // // // // const PERIOD_OPTIONS = [
// // // // //     { value: "MONTHLY", label: "Monthly" },
// // // // //     { value: "YEARLY", label: "Yearly" },
// // // // // ];

// // // // // const tokenFromStorage = () => {
// // // // //     const keys = ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"];
// // // // //     for (const storage of [window.localStorage, window.sessionStorage]) {
// // // // //         for (const key of keys) {
// // // // //         const value = storage.getItem(key);
// // // // //         if (value) return value;
// // // // //         }
// // // // //     }
// // // // //     return null;
// // // // // };

// // // // // const normalizeFilters = (filters = {}) => {
// // // // //     const normalized = { ...filters };
// // // // //     Object.keys(normalized).forEach((key) => {
// // // // //         if (normalized[key] === "" || normalized[key] == null) delete normalized[key];
// // // // //     });
// // // // //     return normalized;
// // // // // };

// // // // // function getFilterAccess(user) {
// // // // //   const role = String(user?.role || "").toUpperCase();
// // // // //   const hierarchy = String(
// // // // //     user?.customer_hierarchy_type || user?.customer?.hierarchy_type || "GEOGRAPHICAL"
// // // // //   ).toUpperCase();
// // // // //   const isOrgAdmin = ["ORG_SUPER_ADMIN", "SUPER_ADMIN"].includes(role);
// // // // //   const allowedHierarchies = isOrgAdmin
// // // // //     ? ["GEOGRAPHICAL", "ZONAL"]
// // // // //     : (["GEOGRAPHICAL", "ZONAL"].includes(hierarchy) ? [hierarchy] : ["GEOGRAPHICAL"]);
// // // // //   const lockedValues = {};

// // // // //   if (["BR_ADMIN", "ADMIN", "ENGINEER"].includes(role)) {
// // // // //     if (hierarchy === "GEOGRAPHICAL") {
// // // // //       const state = user?.state_name || user?.state?.name;
// // // // //       if (state) lockedValues.state = state;
// // // // //     } else {
// // // // //       const zone = user?.zone_name || user?.zone?.name;
// // // // //       if (zone) lockedValues.zone = zone;
// // // // //     }
// // // // //   }
// // // // //   if (role === "ENGINEER") {
// // // // //     const branch = user?.branch_name || user?.branch?.name;
// // // // //     if (branch) lockedValues.branch = branch;
// // // // //   }
// // // // //   return { allowedHierarchies, lockedValues };
// // // // // }

// // // // // function MetricCard({ label, value, unit, detail, tone }) {
// // // // //   return (
// // // // //     <div className={`analytics-metric-card ${tone || ""}`}>
// // // // //       <span className="analytics-muted">{label}</span>
// // // // //       <strong>{value == null ? "—" : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
// // // // //       <span className="analytics-card-unit">{unit || ""}</span>
// // // // //       {detail && <small>{detail}</small>}
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // function ChartCard({ title, subtitle, icon: Icon, children }) {
// // // // //     return (
// // // // //         <section className="analytics-chart-card">
// // // // //         <div className="analytics-chart-heading">
// // // // //             <div className="analytics-chart-title">
// // // // //             {Icon && <Icon size={18} />}
// // // // //             <div>
// // // // //                 <h3>{title}</h3>
// // // // //                 {subtitle && <p>{subtitle}</p>}
// // // // //             </div>
// // // // //             </div>
// // // // //         </div>
// // // // //         {children}
// // // // //         </section>
// // // // //     );
// // // // // }

// // // // // const getYAxisDomain = (dataMax, baseline = 100) => {
// // // // //     if (!Number.isFinite(dataMax)) return baseline;

// // // // //     return Math.max(
// // // // //         baseline,
// // // // //         Math.ceil((dataMax * 1.1) / baseline) * baseline
// // // // //     );
// // // // // };

// // // // // function Analytics() {
// // // // //     const { user } = useAuth();
// // // // //     const { allowedHierarchies, lockedValues } = useMemo(() => getFilterAccess(user), [user]);
// // // // //     const defaultHierarchy = allowedHierarchies[0] || "GEOGRAPHICAL";

// // // // //     const [globalFilters, setGlobalFilters] = useState({ hierarchy: defaultHierarchy });
// // // // //     const [activeModule, setActiveModule] = useState("comparison");
    
// // // // //     const [granularity, setGranularity] = useState("MONTHLY");
// // // // //     const [year, setYear] = useState(new Date().getFullYear());
// // // // //     const [month, setMonth] = useState(new Date().getMonth() + 1);
// // // // //     const [comparePrevious, setComparePrevious] = useState(true);
// // // // //     const [tariff, setTariff] = useState(" ");
// // // // //     const [analyticsData, setAnalyticsData] = useState(null);
// // // // //     const [multiParameterData, setMultiParameterData] = useState([]);
// // // // //     const [showParameterDetails, setShowParameterDetails] = useState(false);
// // // // //     const [selectedDetailParameter, setSelectedDetailParameter] = useState("energy");
// // // // //     const [expandedMetric, setExpandedMetric] = useState(null);
// // // // //     const [detailZoom, setDetailZoom] = useState({ start: 0, end: 0 });
// // // // //     const [loading, setLoading] = useState(false);
// // // // //     const [error, setError] = useState("");
// // // // //     const [hasGenerated, setHasGenerated] = useState(false);
// // // // //     const [noDataAvailable, setNoDataAvailable] = useState(false);

// // // // //     const [parameters, setParameters] = useState(["energy"]);

// // // // //     const selectedParameter =
// // // // //         PARAMETER_OPTIONS.find((item) => item.value === parameters[0]) || PARAMETER_OPTIONS[0];
// // // // //     const parameter = selectedParameter.value;
    
// // // // //     const yearOptions = useMemo(() => {
// // // // //         const currentYear = new Date().getFullYear();
// // // // //         return Array.from({ length: Math.max(5, currentYear - 2020 + 1) }, (_, index) => currentYear - index);
// // // // //     }, []);

// // // // //     const toggleParameter = useCallback((value) => {
// // // // //         setParameters((prev) => {
// // // // //             if (prev.includes(value)) {
// // // // //                 return prev.length > 1 ? prev.filter((v) => v !== value) : prev;
// // // // //             }
// // // // //             if (prev.length >= MAX_COMPARISON_PARAMETERS) return prev;
// // // // //             return [...prev, value];
// // // // //         });
// // // // //     }, []);

// // // // //     const handleFilterChange = useCallback((nextFilters) => {
// // // // //         setGlobalFilters((previous) => ({ ...previous, ...nextFilters }));
// // // // //     }, []);

// // // // //     const generateComparison = useCallback(async () => {
// // // // //         if (parameters.includes("energy_cost") && !(Number(tariff) > 0)) {
// // // // //             setError("Enter a valid electricity tariff (₹ per kWh) to calculate energy cost.");
// // // // //             return;
// // // // //         }

// // // // //         setLoading(true);
// // // // //         setError("");
// // // // //         setNoDataAvailable(false);
// // // // //         setHasGenerated(true);

// // // // //         const baseParams = new URLSearchParams();
// // // // //         Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
// // // // //             baseParams.set(key, String(value));
// // // // //         });
// // // // //         baseParams.set("granularity", granularity);
// // // // //         baseParams.set("year", String(year));
// // // // //         if (granularity === "MONTHLY") baseParams.set("month", String(month));
// // // // //         baseParams.set("compare_previous", comparePrevious ? "true" : "false");
// // // // //         if (parameters.includes("energy_cost")) {
// // // // //             baseParams.set("tariff_per_kwh", String(Number(tariff)));
// // // // //         }

// // // // //         try {
// // // // //             const token = tokenFromStorage();
// // // // //             const headers = {
// // // // //                 Accept: "application/json",
// // // // //                 ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// // // // //             };

// // // // //             // The existing backend endpoint accepts one parameter per request.
// // // // //             // Fetch each selected metric independently, then align its original
// // // // //             // values by the shared time-bucket label for the multi-axis chart.
// // // // //             const results = await Promise.all(parameters.map(async (metric) => {
// // // // //                 // Request 1: selected month and its previous month.
// // // // //                 const currentQuery = new URLSearchParams(baseParams);
// // // // //                 currentQuery.set("parameter", metric);

// // // // //                 const currentResponse = await fetch(
// // // // //                     `${API_ROOT}/analytics/comparison/?${currentQuery.toString()}`,
// // // // //                     { method: "GET", headers }
// // // // //                 );
// // // // //                 const result = await currentResponse.json();

// // // // //                 if (!currentResponse.ok) {
// // // // //                     throw new Error(result?.message || `Unable to load ${metric} analytics.`);
// // // // //                 }

// // // // //                 // Request 2: previous month and the month before it.
// // // // //                 // Its "previous" series supplies the third line in the chart.
// // // // //                 let previousPreviousResult = null;

// // // // //                 if (granularity === "MONTHLY") {
// // // // //                     const previousMonthDate = new Date(year, month - 2, 1);
// // // // //                     const previousMonthQuery = new URLSearchParams(baseParams);

// // // // //                     previousMonthQuery.set("parameter", metric);
// // // // //                     previousMonthQuery.set("year", String(previousMonthDate.getFullYear()));
// // // // //                     previousMonthQuery.set("month", String(previousMonthDate.getMonth() + 1));
// // // // //                     previousMonthQuery.set("compare_previous", "true");

// // // // //                     const previousMonthResponse = await fetch(
// // // // //                         `${API_ROOT}/analytics/comparison/?${previousMonthQuery.toString()}`,
// // // // //                         { method: "GET", headers }
// // // // //                     );
// // // // //                     previousPreviousResult = await previousMonthResponse.json();

// // // // //                     if (!previousMonthResponse.ok) {
// // // // //                         throw new Error(
// // // // //                             previousPreviousResult?.message ||
// // // // //                             `Unable to load the third-month ${metric} analytics.`
// // // // //                         );
// // // // //                     }
// // // // //                 }

// // // // //                 return { metric, result, previousPreviousResult };
// // // // //             }));

// // // // //             const primaryResult = results[0]?.result || null;
// // // // //             setAnalyticsData(primaryResult);

// // // // //             const merged = new Map();

// // // // //             results.forEach(({ metric, result, previousPreviousResult }) => {
// // // // //                 (result?.trend || []).forEach((point) => {
// // // // //                     if (!merged.has(point.label)) {
// // // // //                         merged.set(point.label, { label: point.label });
// // // // //                     }

// // // // //                     const row = merged.get(point.label);
// // // // //                     row[`metric_${metric}`] = point.current;
// // // // //                     row[`previous_metric_${metric}`] = point.previous;
// // // // //                 });

// // // // //                 (previousPreviousResult?.trend || []).forEach((point) => {
// // // // //                     if (!merged.has(point.label)) {
// // // // //                         merged.set(point.label, { label: point.label });
// // // // //                     }

// // // // //                     merged.get(point.label)[`previous_previous_metric_${metric}`] =
// // // // //                         point.previous;
// // // // //                 });
// // // // //             });

// // // // //             setMultiParameterData(Array.from(merged.values()));

// // // // //             const unavailable = results
// // // // //                 .filter(({ result }) => result?.meta?.has_data === false)
// // // // //                 .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
// // // // //             if (unavailable.length === parameters.length) {
// // // // //                 // This also covers hierarchy filters that contain no assigned AC devices.
// // // // //                 setNoDataAvailable(true);
// // // // //                 setError("");
// // // // //             } else if (unavailable.length) {
// // // // //                 setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
// // // // //             }
// // // // //         } catch (requestError) {
// // // // //             setError(requestError.message || "Unable to load analytics.");
// // // // //             setAnalyticsData(null);
// // // // //             setMultiParameterData([]);
// // // // //             setNoDataAvailable(false);
// // // // //         } finally {
// // // // //             setLoading(false);
// // // // //         }
// // // // //     }, [globalFilters, parameters, parameter, granularity, year, month, comparePrevious, tariff]);

// // // // //     useEffect(() => {
// // // // //         if (!hasGenerated) return;
// // // // //         generateComparison();
// // // // //     }, [parameter]);

// // // // //     const periodLabel = granularity === "MONTHLY"
// // // // //         ? `${MONTHS[month - 1]} ${year}`
// // // // //         : String(year);

// // // // //     const comparisonLabel = granularity === "MONTHLY"
// // // // //         ? `${MONTHS[(month + 10) % 12]} ${month === 1 ? year - 1 : year}`
// // // // //         : String(year - 1);

// // // // //     const previousPreviousDate = new Date(year, month - 3, 1);
// // // // //     const previousPreviousLabel = granularity === "MONTHLY"
// // // // //         ? `${MONTHS[previousPreviousDate.getMonth()]} ${previousPreviousDate.getFullYear()}`
// // // // //         : String(year - 2);

// // // // //     const guideOption =
// // // // //         PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];

// // // // //     const periodComparison = analyticsData?.period_comparison || [];
// // // // //     const trend = analyticsData?.trend || [];
// // // // //     const locationComparison = analyticsData?.location_comparison || [];
// // // // //     const summary = analyticsData?.summary || {};

// // // // //     return (
// // // // //         <main className={`analytics-page${showParameterDetails ? " analytics-details-page-mode" : ""}`}>
// // // // //             {!showParameterDetails && <header className="analytics-page-header">
// // // // //                 <nav className="analytics-module-tabs" aria-label="Analytics modules">
// // // // //                     <button className={activeModule === "comparison" ? "active" : ""} onClick={() => setActiveModule("comparison")}>
// // // // //                         <BarChart3 size={17} /> Comparison
// // // // //                     </button>
// // // // //                     <button className={activeModule === "alerts" ? "active" : ""} onClick={() => setActiveModule("alerts")}>
// // // // //                         <TrendingUp size={17} /> Alerts
// // // // //                     </button>
// // // // //                 </nav>
// // // // //                 <button className="analytics-refresh-button" onClick={generateComparison} disabled={loading || !hasGenerated}>
// // // // //                     <RefreshCw size={16} /> {loading ? "Refreshing…" : "Refresh data"}
// // // // //                 </button>
// // // // //             </header>}

// // // // //             {showParameterDetails ? (
// // // // //                 <section className="analytics-full-detail-view">
// // // // //                     <div className="analytics-full-detail-toolbar">
// // // // //                         <div>
// // // // //                             <h2>Parameter trend details</h2>
// // // // //                             <p>{periodLabel} · {comparisonLabel} · {previousPreviousLabel}</p>
// // // // //                         </div>
// // // // //                         <div className="analytics-full-detail-actions">
// // // // //                             <div
// // // // //                                 className="analytics-line-guide"
// // // // //                                 aria-label="Trend line guide"
// // // // //                                 style={{ "--guide-color": guideOption.color }}
// // // // //                             >
// // // // //                                 <span className="analytics-line-guide-item">
// // // // //                                     <i className="analytics-line-guide-sample" />
// // // // //                                     <span>Current <strong>{periodLabel}</strong></span>
// // // // //                                 </span>
// // // // //                                 {comparePrevious && (
// // // // //                                     <span className="analytics-line-guide-item">
// // // // //                                         <i className="analytics-line-guide-sample is-light" />
// // // // //                                         <span>Previous <strong>{comparisonLabel}</strong></span>
// // // // //                                     </span>
// // // // //                                 )}
// // // // //                                 {granularity === "MONTHLY" && (
// // // // //                                     <span className="analytics-line-guide-item">
// // // // //                                         <i className="analytics-line-guide-sample is-dotted" />
// // // // //                                         <span>Two months back <strong>{previousPreviousLabel}</strong></span>
// // // // //                                     </span>
// // // // //                                 )}
// // // // //                             </div>
// // // // //                             <button type="button" onClick={() => setShowParameterDetails(false)} aria-label="Close detailed view">×</button>
// // // // //                         </div>
// // // // //                     </div>
// // // // //                     <div className="analytics-detail-parameter-tabs" role="tablist" aria-label="Select parameter">
// // // // //                         {parameters.map((metric) => {
// // // // //                             const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // // //                             return (
// // // // //                                 <button type="button" role="tab" aria-selected={selectedDetailParameter === metric}
// // // // //                                     className={selectedDetailParameter === metric ? "active" : ""} key={metric}
// // // // //                                     onClick={() => setSelectedDetailParameter(metric)}>
// // // // //                                     {option?.label || metric}
// // // // //                                 </button>
// // // // //                             );
// // // // //                         })}
// // // // //                     </div>
// // // // //                     {(() => {
// // // // //                         const option = PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];
// // // // //                         const currentKey = `metric_${selectedDetailParameter}`;
// // // // //                         const previousKey = `previous_metric_${selectedDetailParameter}`;
// // // // //                         return (
// // // // //                             <div
// // // // //                                 className="analytics-detail-content"
// // // // //                                 style={{
// // // // //                                     position: "relative",
// // // // //                                     display: "block",
// // // // //                                     width: "100%",
// // // // //                                 }}
// // // // //                             >
// // // // //                                 <div
// // // // //                                     className="analytics-full-detail-chart"
// // // // //                                     style={{ minWidth: 0, width: "100%" }}
// // // // //                                 >
// // // // //                                     <div className="analytics-full-detail-chart-heading">
// // // // //                                         <strong>{option.label}</strong>
// // // // //                                     </div>
// // // // //                                     <ResponsiveContainer width="100%" height="100%">
// // // // //                                     <LineChart data={multiParameterData} margin={{ top: 10, right: 28, left: 0, bottom: 6 }}>
// // // // //                                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
// // // // //                                         <XAxis dataKey="label" 
// // // // //                                         tick={{ fontSize: 12, fill: "#64748b" }} 
// // // // //                                         // minTickGap={24}
// // // // //                                         label={{ value: "Date / Time", position: "insideBottom", offset: -2 }}
// // // // //                                         />
// // // // //                                         <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#64748b" }}
// // // // //                                             label={{ style: { color: option.color }, value: option.unit || option.label, angle: -90, position: "insideLeft" }} 
// // // // //                                             />
// // // // //                                         <Tooltip labelFormatter={(label) => `Time: ${label}`}
// // // // //                                             formatter={(value, name) => [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option.unit || ""}`, name]} />
// // // // //                                         <Legend verticalAlign="bottom" />
// // // // //                                         <Line type="monotone" dataKey={currentKey} name={`${option.label} (${option.unit || "value"})`}
// // // // //                                             stroke={option.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} connectNulls={false} />
// // // // //                                         {comparePrevious && (
// // // // //                                             <Line
// // // // //                                                 type="monotone"
// // // // //                                                 dataKey={previousKey}
// // // // //                                                 name={comparisonLabel}
// // // // //                                                 stroke={option.color}
// // // // //                                                 strokeOpacity={0.48}
// // // // //                                                 strokeWidth={2.2}
// // // // //                                                 dot={false}
// // // // //                                                 connectNulls={false}
// // // // //                                             />
// // // // //                                         )}
// // // // //                                         {granularity === "MONTHLY" && (
// // // // //                                             <Line
// // // // //                                                 type="monotone"
// // // // //                                                 dataKey={`previous_previous_metric_${selectedDetailParameter}`}
// // // // //                                                 name={previousPreviousLabel}
// // // // //                                                 stroke={option.color}
// // // // //                                                 strokeOpacity={0.85}
// // // // //                                                 strokeDasharray="2 5"
// // // // //                                                 strokeWidth={2}
// // // // //                                                 dot={false}
// // // // //                                                 connectNulls={false}
// // // // //                                             />
// // // // //                                         )}
// // // // //                                     </LineChart>
// // // // //                                     </ResponsiveContainer>
// // // // //                                 </div>
// // // // //                             </div>
// // // // //                         );
// // // // //                     })()}
// // // // //                 </section>
// // // // //             ) : (
// // // // //                 <>
// // // // //             <FilterDashboard
// // // // //                 initialValue={globalFilters}
// // // // //                 allowedHierarchies={allowedHierarchies}
// // // // //                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
// // // // //                 lockedValues={lockedValues}
// // // // //                 onFilterChange={handleFilterChange}
// // // // //             />

// // // // //             {activeModule === "comparison" && (
// // // // //                 <>
// // // // //                     <section className="analytics-builder">
// // // // //                         <div className="analytics-section-heading">
// // // // //                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
// // // // //                             <span>Select any number of parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
// // // // //                         </div>
// // // // //                         <div className="analytics-builder-grid">
// // // // //                             <div className="analytics-field analytics-field-wide">
// // // // //                                 <span>Parameters (select any)</span>
// // // // //                                 <div className="analytics-chips" role="group" aria-label="Parameters to compare">
// // // // //                                     {PARAMETER_OPTIONS.map((item) => {
// // // // //                                         const on = parameters.includes(item.value);
// // // // //                                         return (
// // // // //                                             <button
// // // // //                                                 key={item.value}
// // // // //                                                 type="button"
// // // // //                                                 className={`analytics-chip${on ? " active" : ""}`}
// // // // //                                                 aria-pressed={on}
// // // // //                                                 disabled={!on && parameters.length >= MAX_COMPARISON_PARAMETERS}
// // // // //                                                 onClick={() => toggleParameter(item.value)}
// // // // //                                             >
// // // // //                                                 {item.label}
// // // // //                                                 {item.unit && <small>{item.unit}</small>}
// // // // //                                             </button>
// // // // //                                         );
// // // // //                                     })}
// // // // //                                 </div>
// // // // //                             </div>

// // // // //                             <div className="analytics-field analytics-field-wide">
// // // // //                                 <span>Time period</span>

// // // // //                                 <div className="analytics-period-row">
// // // // //                                     {/* Monthly / Yearly */}
// // // // //                                     <div className="analytics-chips" role="group" aria-label="Period type">
// // // // //                                         {PERIOD_OPTIONS.map((item) => (
// // // // //                                             <button
// // // // //                                                 key={item.value}
// // // // //                                                 type="button"
// // // // //                                                 className={`analytics-chip${granularity === item.value ? " active" : ""}`}
// // // // //                                                 aria-pressed={granularity === item.value}
// // // // //                                                 onClick={() => setGranularity(item.value)}
// // // // //                                             >
// // // // //                                                 {item.label}
// // // // //                                             </button>
// // // // //                                         ))}
// // // // //                                     </div>

// // // // //                                     {/* Year */}
// // // // //                                     {/* <select
// // // // //                                         className="analytics-year-select"
// // // // //                                         value={year}
// // // // //                                         onChange={(event) => setYear(Number(event.target.value))}
// // // // //                                         aria-label="Year"
// // // // //                                     >
// // // // //                                         {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// // // // //                                     </select> */}
// // // // //                                 </div>

// // // // //                                 {/* Month chips – only for Monthly */}
// // // // //                                 {/* {granularity === "MONTHLY" && (
// // // // //                                     <div className="analytics-month-grid" role="group" aria-label="Month">
// // // // //                                         {MONTHS.map((name, index) => {
// // // // //                                             const value = index + 1;
// // // // //                                             const now = new Date();
// // // // //                                             const isFuture = year === now.getFullYear() && value > now.getMonth() + 1;
// // // // //                                             return (
// // // // //                                                 <button
// // // // //                                                     key={name}
// // // // //                                                     type="button"
// // // // //                                                     title={name}
// // // // //                                                     disabled={isFuture}
// // // // //                                                     className={`analytics-chip${month === value ? " active" : ""}`}
// // // // //                                                     aria-pressed={month === value}
// // // // //                                                     onClick={() => setMonth(value)}
// // // // //                                                 >
// // // // //                                                     {name.slice(0, 3)}
// // // // //                                                 </button>
// // // // //                                             );
// // // // //                                         })}
// // // // //                                     </div>
// // // // //                                 )} */}
// // // // //                             </div>

// // // // //                             <label className="analytics-field">
// // // // //                                 <span>Year</span>
// // // // //                                 <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
// // // // //                                     {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// // // // //                                 </select>
// // // // //                             </label>
// // // // //                             {granularity === "MONTHLY" && (
// // // // //                                 <label className="analytics-field">
// // // // //                                     <span>Month</span>
// // // // //                                     <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
// // // // //                                         {MONTHS.map((item, index) => <option key={item} value={index + 1}>{item}</option>)}
// // // // //                                     </select>
// // // // //                                 </label>
// // // // //                             )}
// // // // //                             {parameters.includes("energy_cost") && (
// // // // //                                 <label className="analytics-field">
// // // // //                                     <span>Tariff (₹ / kWh)</span>
// // // // //                                     <input type="number" min="0.01" step="0.01" value={tariff.trim()} onChange={(event) => setTariff(event.target.value)} placeholder="e.g. 7.50" />
// // // // //                                 </label>
// // // // //                             )}
// // // // //                             <label className="analytics-compare-toggle">
// // // // //                                 <input type="checkbox" checked={comparePrevious} onChange={(event) => setComparePrevious(event.target.checked)} />
// // // // //                                 <span>Compare with previous {granularity === "MONTHLY" ? "month" : "year"}</span>
// // // // //                             </label>
// // // // //                             <button className="analytics-generate-button" onClick={generateComparison} disabled={loading}>
// // // // //                                 {loading ? "Generating..." : "Generate Comparison"}
// // // // //                             </button>
// // // // //                         </div>
// // // // //                         <div className="analytics-period-caption">
// // // // //                             Selected: <strong>{periodLabel}</strong>
// // // // //                             {comparePrevious && <> <span>vs</span> Previous: <strong>{comparisonLabel}</strong></>}
// // // // //                         </div>
// // // // //                     </section>

// // // // //                     {error && <div className="analytics-error" role="alert">{error}</div>}
// // // // //                     {/* {loading && <div className="analytics-loading">Loading comparison data...</div>} */}
// // // // //                     {loading && <PageLoader card text="Loading comparison data…" />}

// // // // //                     {!loading && noDataAvailable && (
// // // // //                         <div className="dashboard-no-data">
// // // // //                             <div className="no-data-icon">📊</div>
// // // // //                             <h2>No Data Available</h2>
// // // // //                             <p>There is no data for the selected filters.</p>
// // // // //                         </div>
// // // // //                     )}

// // // // //                     {!loading && !noDataAvailable && analyticsData && (
// // // // //                         <>
// // // // //                         <section className="analytics-kpi-grid">
// // // // //                             <MetricCard 
// // // // //                                 label="Selected period (Energy Cons.)" 
// // // // //                                 value={summary.current_value} 
// // // // //                                 unit={selectedParameter.unit} 
// // // // //                                 detail={periodLabel} 
// // // // //                             />
// // // // //                             <MetricCard label="Previous period (Energy Cons.)" 
// // // // //                                 value={comparePrevious ? summary.previous_value : null} 
// // // // //                                 unit={selectedParameter.unit} 
// // // // //                                 detail={comparePrevious ? comparisonLabel : "Comparison disabled"} 
// // // // //                             />
// // // // //                             <MetricCard 
// // // // //                                 label="Difference"
// // // // //                                 value={comparePrevious ? summary.difference : null} 
// // // // //                                 unit={selectedParameter.unit} 
// // // // //                                 detail="Selected minus previous" 
// // // // //                             />
// // // // //                             <MetricCard 
// // // // //                                 label="Percentage change" 
// // // // //                                 value={comparePrevious ? summary.percentage_change : null} 
// // // // //                                 unit="%" detail="Compared with previous period" 
// // // // //                                 tone={Number(summary.percentage_change) > 0 ? "warning" : "positive"} 
// // // // //                             />
// // // // //                         </section>

// // // // //                         <div className="analytics-chart-grid">
// // // // //                             <ChartCard
// // // // //                                 title="Multi-parameter Trend Comparison (Daywise Avg. Of Parameters)"
// // // // //                                 subtitle="Original telemetry readings with independent Y-axes."
// // // // //                                 icon={TrendingUp}
// // // // //                             >
// // // // //                                 {multiParameterData.length ? (
// // // // //                                     <>
// // // // //                                         <div className="analytics-axis-legend">
// // // // //                                             {parameters.map((metric) => {
// // // // //                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // // //                                                 return (
// // // // //                                                     <span key={metric}>
// // // // //                                                         <i style={{ backgroundColor: option?.color || "#475569" }} />
// // // // //                                                         <strong>{option?.label}</strong>
// // // // //                                                         {option?.unit ? ` (${option.unit})` : ""}
// // // // //                                                     </span>
// // // // //                                                 );
// // // // //                                             })}
// // // // //                                         </div>
// // // // //                                         {/* <button
// // // // //                                             type="button"
// // // // //                                             className="analytics-scan-details-link"
// // // // //                                             onClick={() => {
// // // // //                                                 setSelectedDetailParameter(parameters[0] || "energy");
// // // // //                                                 setShowParameterDetails(true);
// // // // //                                             }}
// // // // //                                         >
// // // // //                                             Scan in details
// // // // //                                             <span aria-hidden="true"> ↗</span>
// // // // //                                         </button> */}
// // // // //                                         <ResponsiveContainer width="100%" height={360}>
// // // // //                                             <LineChart
// // // // //                                                 data={multiParameterData}
// // // // //                                                 margin={{
// // // // //                                                     top: 18,
// // // // //                                                     // right: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
// // // // //                                                     // left: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
// // // // //                                                     right: parameters.length === 3 ? 12 : parameters.length === 2 ? 88 : 28,
// // // // //                                                     left: 12,
// // // // //                                                 bottom: 15,
// // // // //                                                 }}
// // // // //                                             >
// // // // //                                                 <CartesianGrid
// // // // //                                                     strokeDasharray="3 3"
// // // // //                                                     vertical={false}
// // // // //                                                     stroke="#e2e8f0"
// // // // //                                                 />

// // // // //                                                 <XAxis
// // // // //                                                     dataKey="label"
// // // // //                                                     tick={{ fontSize: 11, fill: "#64748b" }}
// // // // //                                                     axisLine={{ stroke: "#cbd5e1" }}
// // // // //                                                     tickLine={{ stroke: "#cbd5e1" }}
// // // // //                                                 />

// // // // //                                                 {parameters.map((metric, index) => {
// // // // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // // //                                                     const axisId = `axis-${metric}`;
// // // // //                                                     const isRight = index % 2 === 1;
// // // // //                                                     const sideAxisIndex = Math.floor(index / 2);

// // // // //                                                     return (
// // // // //                                                         <YAxis
// // // // //                                                             key={axisId}
// // // // //                                                             yAxisId={axisId}
// // // // //                                                             orientation={isRight ? "right" : "left"}
// // // // //                                                             width={55}
// // // // //                                                             offset={sideAxisIndex * 58}
// // // // //                                                             domain={["auto", "auto"]}
// // // // //                                                             tick={{
// // // // //                                                                 fontSize: 11,
// // // // //                                                                 fontWeight: 650,
// // // // //                                                                 fill: option?.color || "#64748b",
// // // // //                                                             }}
// // // // //                                                             tickMargin={7}
// // // // //                                                             axisLine={{
// // // // //                                                                 stroke: option?.color || "#94a3b8",
// // // // //                                                                 strokeWidth: 1.5,
// // // // //                                                             }}
// // // // //                                                             tickLine={{
// // // // //                                                                 stroke: option?.color || "#94a3b8",
// // // // //                                                             }}
// // // // //                                                             label={{
// // // // //                                                                 value: option?.unit || option?.label,
// // // // //                                                                 angle: isRight ? 90 : -90,
// // // // //                                                                 position: isRight ? "insideRight" : "insideLeft",
// // // // //                                                                 offset: 18,
// // // // //                                                                 style: {
// // // // //                                                                     fill: option?.color || "#64748b",
// // // // //                                                                     fontSize: 13,
// // // // //                                                                     fontWeight: 800,
// // // // //                                                                     stroke: "#ffffff",
// // // // //                                                                     strokeWidth: 4,
// // // // //                                                                     paintOrder: "stroke",
// // // // //                                                                 },
// // // // //                                                             }}
// // // // //                                                         />
// // // // //                                                     );
// // // // //                                                 })}

// // // // //                                                 <Tooltip
// // // // //                                                     labelFormatter={(label) => `Time: ${label}`}
// // // // //                                                     contentStyle={{
// // // // //                                                         borderRadius: "10px",
// // // // //                                                         border: "1px solid #e2e8f0",
// // // // //                                                         boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
// // // // //                                                     }}
// // // // //                                                     formatter={(value, name, entry) => {
// // // // //                                                         const metricKey = String(entry?.dataKey || "").replace(/^(previous_metric_|metric_)/, "");
// // // // //                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metricKey);
// // // // //                                                         const formattedValue = value == null
// // // // //                                                             ? "No reading"
// // // // //                                                             : `${Number(value).toLocaleString("en-IN", {
// // // // //                                                                 maximumFractionDigits: 4,
// // // // //                                                             })} ${option?.unit || ""}`.trim();

// // // // //                                                         return [formattedValue, name];
// // // // //                                                     }}
// // // // //                                                 />

// // // // //                                                 <Legend />

// // // // //                                                 {parameters.flatMap((metric) => {
// // // // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // // //                                                     const baseColor = option?.color || "#3182bd";
// // // // //                                                     const hasPrevious =
// // // // //                                                         comparePrevious &&
// // // // //                                                         multiParameterData.some((point) => point[`previous_metric_${metric}`] != null);

// // // // //                                                     const lines = [];

// // // // //                                                     // Previous month: same colour, light shade, same Y-axis
// // // // //                                                     if (hasPrevious) {
// // // // //                                                         lines.push(
// // // // //                                                             <Line
// // // // //                                                                 key={`previous_${metric}`}
// // // // //                                                                 yAxisId={`axis-${metric}`}
// // // // //                                                                 type="monotone"
// // // // //                                                                 dataKey={`previous_metric_${metric}`}
// // // // //                                                                 name={`${option?.label || metric} (${comparisonLabel})`}
// // // // //                                                                 stroke={lightShade(baseColor)}
// // // // //                                                                 strokeWidth={2}
// // // // //                                                                 dot={false}
// // // // //                                                                 activeDot={{
// // // // //                                                                     r: 4,
// // // // //                                                                     strokeWidth: 2,
// // // // //                                                                     fill: "#ffffff",
// // // // //                                                                 }}
// // // // //                                                                 connectNulls={false}
// // // // //                                                             />
// // // // //                                                         );
// // // // //                                                     }

// // // // //                                                     // Selected month
// // // // //                                                     lines.push(
// // // // //                                                         <Line
// // // // //                                                             key={metric}
// // // // //                                                             yAxisId={`axis-${metric}`}
// // // // //                                                             type="monotone"
// // // // //                                                             dataKey={`metric_${metric}`}
// // // // //                                                             name={hasPrevious ? `${option?.label || metric} (${periodLabel})` : (option?.label || metric)}
// // // // //                                                             stroke={baseColor}
// // // // //                                                             strokeWidth={2.5}
// // // // //                                                             dot={false}
// // // // //                                                             activeDot={{
// // // // //                                                                 r: 5,
// // // // //                                                                 strokeWidth: 2,
// // // // //                                                                 fill: "#ffffff",
// // // // //                                                             }}
// // // // //                                                             connectNulls={false}
// // // // //                                                         />
// // // // //                                                     );

// // // // //                                                     return lines;
// // // // //                                                 })}
// // // // //                                             </LineChart>
// // // // //                                         </ResponsiveContainer>
// // // // //                                     </>
// // // // //                                 ) : <p className="analytics-empty">No trend data available for the selected parameters.</p>}
// // // // //                             </ChartCard>

// // // // //                             <ChartCard title="Period Comparison" subtitle="Selected period vs previous period by location" icon={BarChart3}>
// // // // //                                 {periodComparison.length ? (
// // // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // // //                                         <BarChart data={periodComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // // //                                             <CartesianGrid 
// // // // //                                                 strokeDasharray="3 3" 
// // // // //                                                 vertical={false} 
// // // // //                                             />
// // // // //                                             <XAxis 
// // // // //                                                 dataKey="label" 
// // // // //                                                 angle={-25} 
// // // // //                                                 textAnchor="end" 
// // // // //                                                 interval={0} 
// // // // //                                                 height={45} 
// // // // //                                             />
// // // // //                                             <YAxis />
// // // // //                                             {/* <YAxis
// // // // //                                                 domain={[0, (dataMax) => getYAxisDomain(dataMax, 100)]}
// // // // //                                                 allowDataOverflow={false}
// // // // //                                             /> */}
// // // // //                                             <Tooltip
// // // // //                                                 shared={true}
// // // // //                                                 formatter={(value, name) => [
// // // // //                                                     `${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`,
// // // // //                                                     name
// // // // //                                                 ]}
// // // // //                                             />
// // // // //                                             <Legend />
// // // // //                                             <Bar
// // // // //                                                 dataKey="current"
// // // // //                                                 name={periodLabel}
// // // // //                                                 fill="#3182BD"
// // // // //                                                 barSize={comparePrevious ? 30 : 48}
// // // // //                                                 radius={[5, 5, 0, 0]}
// // // // //                                             />

// // // // //                                             {comparePrevious && (
// // // // //                                                 <Bar
// // // // //                                                     dataKey="previous"
// // // // //                                                     name={comparisonLabel}
// // // // //                                                     fill="#94a3b8"
// // // // //                                                     barSize={30}
// // // // //                                                     radius={[5, 5, 0, 0]}
// // // // //                                                 />
// // // // //                                             )}
// // // // //                                         </BarChart>
// // // // //                                     </ResponsiveContainer>
// // // // //                                 ) : <p className="analytics-empty">No location comparison data for this selection.</p>}
// // // // //                             </ChartCard>

// // // // //                             {/* <ChartCard title="Period Trend" subtitle={granularity === "MONTHLY" ? "Daily values across both months" : "Monthly values across both years"} icon={TrendingUp}>
// // // // //                                 {trend.length ? (
// // // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // // //                                         <LineChart data={trend} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // // //                                             <CartesianGrid 
// // // // //                                                 strokeDasharray="3 3" 
// // // // //                                                 vertical={false} 
// // // // //                                             />
// // // // //                                             <XAxis dataKey="label" />
// // // // //                                             <YAxis />
// // // // //                                             <Tooltip />
// // // // //                                             <Legend />
// // // // //                                             <Line 
// // // // //                                                 type="monotone" 
// // // // //                                                 dataKey="current" 
// // // // //                                                 name={periodLabel} 
// // // // //                                                 stroke="#3182BD" 
// // // // //                                                 strokeWidth={2.5} 
// // // // //                                                 dot={false} 
// // // // //                                                 connectNulls={false} 
// // // // //                                             />
// // // // //                                             {comparePrevious && 
// // // // //                                                 <Line 
// // // // //                                                     type="monotone" 
// // // // //                                                     dataKey="previous" 
// // // // //                                                     name={comparisonLabel} 
// // // // //                                                     stroke="#94a3b8" 
// // // // //                                                     strokeWidth={2.5} 
// // // // //                                                     dot={false} 
// // // // //                                                     connectNulls={false} 
// // // // //                                                 />
// // // // //                                             }
// // // // //                                         </LineChart>
// // // // //                                     </ResponsiveContainer>
// // // // //                                 ) : <p className="analytics-empty">No trend data for this selection.</p>}
// // // // //                             </ChartCard> */}

// // // // //                             <ChartCard title="Location-wise Comparison" subtitle="Breakdown for the selected period" icon={MapPin}>
// // // // //                                 {locationComparison.length ? (
// // // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // // //                                         <BarChart data={locationComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // // //                                             <CartesianGrid 
// // // // //                                                 strokeDasharray="3 3" 
// // // // //                                                 vertical={false} 
// // // // //                                             />
// // // // //                                             <XAxis 
// // // // //                                                 dataKey="label" 
// // // // //                                                 angle={-25} 
// // // // //                                                 textAnchor="end" 
// // // // //                                                 interval={0} 
// // // // //                                                 height={45} 
// // // // //                                             />
// // // // //                                             <YAxis />
// // // // //                                             <Tooltip 
// // // // //                                                 formatter={(value) => [`${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`, 
// // // // //                                                 selectedParameter.label]} 
// // // // //                                             />
// // // // //                                             <Bar
// // // // //                                                 dataKey="value"
// // // // //                                                 name={selectedParameter.label}
// // // // //                                                 fill="#0f989f"
// // // // //                                                 barSize={48}
// // // // //                                                 radius={[5, 5, 0, 0]}
// // // // //                                             />
// // // // //                                             <Legend />

// // // // //                                         </BarChart>
// // // // //                                     </ResponsiveContainer>
// // // // //                                 ) : <p className="analytics-empty">No location breakdown available.</p>}
// // // // //                             </ChartCard>
// // // // //                         </div>
// // // // //                         {analyticsData.meta?.note && <p className="analytics-data-note">{analyticsData.meta.note}</p>}
// // // // //                         </>
// // // // //                     )}

// // // // //                     {!hasGenerated && !loading && (
// // // // //                         <div className="analytics-empty-state">
// // // // //                             <BarChart3 size={34} />
// // // // //                             <h3>Build your comparison</h3>
// // // // //                             <p>Choose any telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
// // // // //                         </div>
// // // // //                     )}
// // // // //                 </>
// // // // //             )}

// // // // //             {activeModule === "alerts" && (
// // // // //                 <section className="analytics-placeholder trends-panel">
// // // // //                     <div className="analytics-placeholder-icon"><AlertCircle size={28} /></div>
// // // // //                     <h2>Alerts analytics</h2>
// // // // //                     <p>This module will use the selected dashboard filters to show energy spikes, abnormal readings, and device communication alerts.</p>
// // // // //                     <span className="analytics-coming-soon">Module coming next</span>
// // // // //                 </section>
// // // // //             )}
// // // // //             {activeModule === "utilization" && (
// // // // //                 <section className="analytics-placeholder trends-panel">
// // // // //                     <div className="analytics-placeholder-icon"><Zap size={28} /></div>
// // // // //                     <h2>On/Off utilization</h2>
// // // // //                     <p>This module will use the selected dashboard filters to show AC operating hours, idle hours, and utilization percentages.</p>
// // // // //                     <span className="analytics-coming-soon">Module coming next</span>
// // // // //                 </section>
// // // // //             )}
// // // // //             </>
// // // // //         )}
// // // // //         </main>
// // // // //     );
// // // // // }

// // // // // export default Analytics;



// // // // // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // // // // import {
// // // // // //     ResponsiveContainer,
// // // // // //     BarChart,
// // // // // //     Bar,
// // // // // //     LineChart,
// // // // // //     Line,
// // // // // //     CartesianGrid,
// // // // // //     XAxis,
// // // // // //     YAxis,
// // // // // //     Tooltip,
// // // // // //     Legend,
// // // // // // } from "recharts";
// // // // // // import { RefreshCw, BarChart3, TrendingUp, MapPin, ChartNoAxesCombined, AlertCircle, Zap } from "lucide-react";

// // // // // // import FilterDashboard from "./Organization/FilterDashboard";
// // // // // // import { useAuth } from "./Layout/AuthContext";
// // // // // // import "../Second_Person/Frontend/Trends.css";
// // // // // // import "./Analytics.css";
// // // // // // import PageLoader from "./Layout/PageLoader";

// // // // // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// // // // // //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // // // // // // main parameters: vivid colours, thick lines. minor ones: muted colours, thinner lines.
// // // // // // // The previous-month line is always the same colour mixed with white (lightShade).
// // // // // // const PARAMETER_OPTIONS = [
// // // // // //     { value: "energy",       label: "Energy Consumption", unit: "kWh", color: "#1d4ed8" },
// // // // // //     { value: "energy_cost",  label: "Energy Cost",        unit: "₹",   color: "#16a34a" },
// // // // // //     { value: "power",        label: "Active Power",       unit: "kW",  color: "#ea580c" },
// // // // // //     { value: "frequency",    label: "Frequency",          unit: "Hz",  color: "#9333ea" },
// // // // // //     { value: "power_factor", label: "Power Factor",       unit: "",    color: "#db2777" },
// // // // // //     { value: "voltage",      label: "Voltage",            unit: "V",   color: "#78909c", minor: true },
// // // // // //     { value: "current",      label: "Current",            unit: "A",   color: "#a1887f", minor: true },
// // // // // //     { value: "temperature",  label: "Temperature",        unit: "°C",  color: "#b0a36b", minor: true },
// // // // // //     { value: "humidity",     label: "Humidity",           unit: "%",   color: "#7fb5a8", minor: true },
// // // // // // ];

// // // // // // // Same colour as the parameter, mixed with white: used for the previous-month line.
// // // // // // const lightShade = (hex, amount = 0.55) => {
// // // // // //     const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
// // // // // //     if (!match) return "#cbd5e1";
// // // // // //     const value = parseInt(match[1], 16);
// // // // // //     const mix = (channel) => Math.round(channel + (255 - channel) * amount);
// // // // // //     return `#${[(value >> 16) & 255, (value >> 8) & 255, value & 255]
// // // // // //         .map((c) => mix(c).toString(16).padStart(2, "0"))
// // // // // //         .join("")}`;
// // // // // // };

// // // // // // const MONTHS = [
// // // // // //     "January", "February", "March", "April", "May", "June",
// // // // // //     "July", "August", "September", "October", "November", "December",
// // // // // // ];

// // // // // // const MAX_COMPARISON_PARAMETERS = PARAMETER_OPTIONS.length;

// // // // // // const PERIOD_OPTIONS = [
// // // // // //     { value: "MONTHLY", label: "Monthly" },
// // // // // //     { value: "YEARLY", label: "Yearly" },
// // // // // // ];

// // // // // // const tokenFromStorage = () => {
// // // // // //     const keys = ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"];
// // // // // //     for (const storage of [window.localStorage, window.sessionStorage]) {
// // // // // //         for (const key of keys) {
// // // // // //         const value = storage.getItem(key);
// // // // // //         if (value) return value;
// // // // // //         }
// // // // // //     }
// // // // // //     return null;
// // // // // // };

// // // // // // const normalizeFilters = (filters = {}) => {
// // // // // //     const normalized = { ...filters };
// // // // // //     Object.keys(normalized).forEach((key) => {
// // // // // //         if (normalized[key] === "" || normalized[key] == null) delete normalized[key];
// // // // // //     });
// // // // // //     return normalized;
// // // // // // };

// // // // // // function getFilterAccess(user) {
// // // // // //   const role = String(user?.role || "").toUpperCase();
// // // // // //   const hierarchy = String(
// // // // // //     user?.customer_hierarchy_type || user?.customer?.hierarchy_type || "GEOGRAPHICAL"
// // // // // //   ).toUpperCase();
// // // // // //   const isOrgAdmin = ["ORG_SUPER_ADMIN", "SUPER_ADMIN"].includes(role);
// // // // // //   const allowedHierarchies = isOrgAdmin
// // // // // //     ? ["GEOGRAPHICAL", "ZONAL"]
// // // // // //     : (["GEOGRAPHICAL", "ZONAL"].includes(hierarchy) ? [hierarchy] : ["GEOGRAPHICAL"]);
// // // // // //   const lockedValues = {};

// // // // // //   if (["BR_ADMIN", "ADMIN", "ENGINEER"].includes(role)) {
// // // // // //     if (hierarchy === "GEOGRAPHICAL") {
// // // // // //       const state = user?.state_name || user?.state?.name;
// // // // // //       if (state) lockedValues.state = state;
// // // // // //     } else {
// // // // // //       const zone = user?.zone_name || user?.zone?.name;
// // // // // //       if (zone) lockedValues.zone = zone;
// // // // // //     }
// // // // // //   }
// // // // // //   if (role === "ENGINEER") {
// // // // // //     const branch = user?.branch_name || user?.branch?.name;
// // // // // //     if (branch) lockedValues.branch = branch;
// // // // // //   }
// // // // // //   return { allowedHierarchies, lockedValues };
// // // // // // }

// // // // // // function MetricCard({ label, value, unit, detail, tone }) {
// // // // // //   return (
// // // // // //     <div className={`analytics-metric-card ${tone || ""}`}>
// // // // // //       <span className="analytics-muted">{label}</span>
// // // // // //       <strong>{value == null ? "—" : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
// // // // // //       <span className="analytics-card-unit">{unit || ""}</span>
// // // // // //       {detail && <small>{detail}</small>}
// // // // // //     </div>
// // // // // //   );
// // // // // // }

// // // // // // function ChartCard({ title, subtitle, icon: Icon, children }) {
// // // // // //     return (
// // // // // //         <section className="analytics-chart-card">
// // // // // //         <div className="analytics-chart-heading">
// // // // // //             <div className="analytics-chart-title">
// // // // // //             {Icon && <Icon size={18} />}
// // // // // //             <div>
// // // // // //                 <h3>{title}</h3>
// // // // // //                 {subtitle && <p>{subtitle}</p>}
// // // // // //             </div>
// // // // // //             </div>
// // // // // //         </div>
// // // // // //         {children}
// // // // // //         </section>
// // // // // //     );
// // // // // // }

// // // // // // const getYAxisDomain = (dataMax, baseline = 100) => {
// // // // // //     if (!Number.isFinite(dataMax)) return baseline;

// // // // // //     return Math.max(
// // // // // //         baseline,
// // // // // //         Math.ceil((dataMax * 1.1) / baseline) * baseline
// // // // // //     );
// // // // // // };

// // // // // // function Analytics() {
// // // // // //     const { user } = useAuth();
// // // // // //     const { allowedHierarchies, lockedValues } = useMemo(() => getFilterAccess(user), [user]);
// // // // // //     const defaultHierarchy = allowedHierarchies[0] || "GEOGRAPHICAL";

// // // // // //     const [globalFilters, setGlobalFilters] = useState({ hierarchy: defaultHierarchy });
// // // // // //     const [activeModule, setActiveModule] = useState("comparison");
    
// // // // // //     const [granularity, setGranularity] = useState("MONTHLY");
// // // // // //     const [year, setYear] = useState(new Date().getFullYear());
// // // // // //     const [month, setMonth] = useState(new Date().getMonth() + 1);
// // // // // //     const [comparePrevious, setComparePrevious] = useState(true);
// // // // // //     const [tariff, setTariff] = useState(" ");
// // // // // //     const [analyticsData, setAnalyticsData] = useState(null);
// // // // // //     const [multiParameterData, setMultiParameterData] = useState([]);
// // // // // //     const [showParameterDetails, setShowParameterDetails] = useState(false);
// // // // // //     const [selectedDetailParameter, setSelectedDetailParameter] = useState("energy");
// // // // // //     const [expandedMetric, setExpandedMetric] = useState(null);
// // // // // //     const [detailZoom, setDetailZoom] = useState({ start: 0, end: 0 });
// // // // // //     const [loading, setLoading] = useState(false);
// // // // // //     const [error, setError] = useState("");
// // // // // //     const [hasGenerated, setHasGenerated] = useState(false);
// // // // // //     const [noDataAvailable, setNoDataAvailable] = useState(false);

// // // // // //     const [parameters, setParameters] = useState(["energy"]);

// // // // // //     const selectedParameter =
// // // // // //         PARAMETER_OPTIONS.find((item) => item.value === parameters[0]) || PARAMETER_OPTIONS[0];
// // // // // //     const parameter = selectedParameter.value;
    
// // // // // //     const yearOptions = useMemo(() => {
// // // // // //         const currentYear = new Date().getFullYear();
// // // // // //         return Array.from({ length: Math.max(5, currentYear - 2020 + 1) }, (_, index) => currentYear - index);
// // // // // //     }, []);

// // // // // //     const toggleParameter = useCallback((value) => {
// // // // // //         setParameters((prev) => {
// // // // // //             if (prev.includes(value)) {
// // // // // //                 return prev.length > 1 ? prev.filter((v) => v !== value) : prev;
// // // // // //             }
// // // // // //             if (prev.length >= MAX_COMPARISON_PARAMETERS) return prev;
// // // // // //             return [...prev, value];
// // // // // //         });
// // // // // //     }, []);

// // // // // //     const handleFilterChange = useCallback((nextFilters) => {
// // // // // //         setGlobalFilters((previous) => ({ ...previous, ...nextFilters }));
// // // // // //     }, []);

// // // // // //     const generateComparison = useCallback(async () => {
// // // // // //         if (parameters.includes("energy_cost") && !(Number(tariff) > 0)) {
// // // // // //             setError("Enter a valid electricity tariff (₹ per kWh) to calculate energy cost.");
// // // // // //             return;
// // // // // //         }

// // // // // //         setLoading(true);
// // // // // //         setError("");
// // // // // //         setNoDataAvailable(false);
// // // // // //         setHasGenerated(true);

// // // // // //         const baseParams = new URLSearchParams();
// // // // // //         Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
// // // // // //             baseParams.set(key, String(value));
// // // // // //         });
// // // // // //         baseParams.set("granularity", granularity);
// // // // // //         baseParams.set("year", String(year));
// // // // // //         if (granularity === "MONTHLY") baseParams.set("month", String(month));
// // // // // //         baseParams.set("compare_previous", comparePrevious ? "true" : "false");
// // // // // //         if (parameters.includes("energy_cost")) {
// // // // // //             baseParams.set("tariff_per_kwh", String(Number(tariff)));
// // // // // //         }

// // // // // //         try {
// // // // // //             const token = tokenFromStorage();
// // // // // //             const headers = {
// // // // // //                 Accept: "application/json",
// // // // // //                 ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// // // // // //             };

// // // // // //             // The existing backend endpoint accepts one parameter per request.
// // // // // //             // Fetch each selected metric independently, then align its original
// // // // // //             // values by the shared time-bucket label for the multi-axis chart.
// // // // // //             const results = await Promise.all(parameters.map(async (metric) => {
// // // // // //                 // Request 1: selected month and its previous month.
// // // // // //                 const currentQuery = new URLSearchParams(baseParams);
// // // // // //                 currentQuery.set("parameter", metric);

// // // // // //                 const currentResponse = await fetch(
// // // // // //                     `${API_ROOT}/analytics/comparison/?${currentQuery.toString()}`,
// // // // // //                     { method: "GET", headers }
// // // // // //                 );
// // // // // //                 const result = await currentResponse.json();

// // // // // //                 if (!currentResponse.ok) {
// // // // // //                     throw new Error(result?.message || `Unable to load ${metric} analytics.`);
// // // // // //                 }

// // // // // //                 // Request 2: previous month and the month before it.
// // // // // //                 // Its "previous" series supplies the third line in the chart.
// // // // // //                 let previousPreviousResult = null;

// // // // // //                 if (granularity === "MONTHLY") {
// // // // // //                     const previousMonthDate = new Date(year, month - 2, 1);
// // // // // //                     const previousMonthQuery = new URLSearchParams(baseParams);

// // // // // //                     previousMonthQuery.set("parameter", metric);
// // // // // //                     previousMonthQuery.set("year", String(previousMonthDate.getFullYear()));
// // // // // //                     previousMonthQuery.set("month", String(previousMonthDate.getMonth() + 1));
// // // // // //                     previousMonthQuery.set("compare_previous", "true");

// // // // // //                     const previousMonthResponse = await fetch(
// // // // // //                         `${API_ROOT}/analytics/comparison/?${previousMonthQuery.toString()}`,
// // // // // //                         { method: "GET", headers }
// // // // // //                     );
// // // // // //                     previousPreviousResult = await previousMonthResponse.json();

// // // // // //                     if (!previousMonthResponse.ok) {
// // // // // //                         throw new Error(
// // // // // //                             previousPreviousResult?.message ||
// // // // // //                             `Unable to load the third-month ${metric} analytics.`
// // // // // //                         );
// // // // // //                     }
// // // // // //                 }

// // // // // //                 return { metric, result, previousPreviousResult };
// // // // // //             }));

// // // // // //             const primaryResult = results[0]?.result || null;
// // // // // //             setAnalyticsData(primaryResult);

// // // // // //             const merged = new Map();

// // // // // //             results.forEach(({ metric, result, previousPreviousResult }) => {
// // // // // //                 (result?.trend || []).forEach((point) => {
// // // // // //                     if (!merged.has(point.label)) {
// // // // // //                         merged.set(point.label, { label: point.label });
// // // // // //                     }

// // // // // //                     const row = merged.get(point.label);
// // // // // //                     row[`metric_${metric}`] = point.current;
// // // // // //                     row[`previous_metric_${metric}`] = point.previous;
// // // // // //                 });

// // // // // //                 (previousPreviousResult?.trend || []).forEach((point) => {
// // // // // //                     if (!merged.has(point.label)) {
// // // // // //                         merged.set(point.label, { label: point.label });
// // // // // //                     }

// // // // // //                     merged.get(point.label)[`previous_previous_metric_${metric}`] =
// // // // // //                         point.previous;
// // // // // //                 });
// // // // // //             });

// // // // // //             setMultiParameterData(Array.from(merged.values()));

// // // // // //             const unavailable = results
// // // // // //                 .filter(({ result }) => result?.meta?.has_data === false)
// // // // // //                 .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
// // // // // //             if (unavailable.length === parameters.length) {
// // // // // //                 // This also covers hierarchy filters that contain no assigned AC devices.
// // // // // //                 setNoDataAvailable(true);
// // // // // //                 setError("");
// // // // // //             } else if (unavailable.length) {
// // // // // //                 setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
// // // // // //             }
// // // // // //         } catch (requestError) {
// // // // // //             setError(requestError.message || "Unable to load analytics.");
// // // // // //             setAnalyticsData(null);
// // // // // //             setMultiParameterData([]);
// // // // // //             setNoDataAvailable(false);
// // // // // //         } finally {
// // // // // //             setLoading(false);
// // // // // //         }
// // // // // //     }, [globalFilters, parameters, parameter, granularity, year, month, comparePrevious, tariff]);

// // // // // //     useEffect(() => {
// // // // // //         if (!hasGenerated) return;
// // // // // //         generateComparison();
// // // // // //     }, [parameter]);

// // // // // //     const periodLabel = granularity === "MONTHLY"
// // // // // //         ? `${MONTHS[month - 1]} ${year}`
// // // // // //         : String(year);

// // // // // //     const comparisonLabel = granularity === "MONTHLY"
// // // // // //         ? `${MONTHS[(month + 10) % 12]} ${month === 1 ? year - 1 : year}`
// // // // // //         : String(year - 1);

// // // // // //     const previousPreviousDate = new Date(year, month - 3, 1);
// // // // // //     const previousPreviousLabel = granularity === "MONTHLY"
// // // // // //         ? `${MONTHS[previousPreviousDate.getMonth()]} ${previousPreviousDate.getFullYear()}`
// // // // // //         : String(year - 2);

// // // // // //     const guideOption =
// // // // // //         PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];

// // // // // //     const periodComparison = analyticsData?.period_comparison || [];
// // // // // //     const trend = analyticsData?.trend || [];
// // // // // //     const locationComparison = analyticsData?.location_comparison || [];
// // // // // //     const summary = analyticsData?.summary || {};

// // // // // //     return (
// // // // // //         <main className={`analytics-page${showParameterDetails ? " analytics-details-page-mode" : ""}`}>
// // // // // //             {!showParameterDetails && <header className="analytics-page-header">
// // // // // //                 <nav className="analytics-module-tabs" aria-label="Analytics modules">
// // // // // //                     <button className={activeModule === "comparison" ? "active" : ""} onClick={() => setActiveModule("comparison")}>
// // // // // //                         <BarChart3 size={17} /> Comparison
// // // // // //                     </button>
// // // // // //                     <button className={activeModule === "alerts" ? "active" : ""} onClick={() => setActiveModule("alerts")}>
// // // // // //                         <TrendingUp size={17} /> Alerts
// // // // // //                     </button>
// // // // // //                 </nav>
// // // // // //                 <button className="analytics-refresh-button" onClick={generateComparison} disabled={loading || !hasGenerated}>
// // // // // //                     <RefreshCw size={16} /> {loading ? "Refreshing…" : "Refresh data"}
// // // // // //                 </button>
// // // // // //             </header>}

// // // // // //             {showParameterDetails ? (
// // // // // //                 <section className="analytics-full-detail-view">
// // // // // //                     <div className="analytics-full-detail-toolbar">
// // // // // //                         <div>
// // // // // //                             <h2>Parameter trend details</h2>
// // // // // //                             <p>{periodLabel} · {comparisonLabel} · {previousPreviousLabel}</p>
// // // // // //                         </div>
// // // // // //                         <div className="analytics-full-detail-actions">
// // // // // //                             <div
// // // // // //                                 className="analytics-line-guide"
// // // // // //                                 aria-label="Trend line guide"
// // // // // //                                 style={{ "--guide-color": guideOption.color }}
// // // // // //                             >
// // // // // //                                 <span className="analytics-line-guide-item">
// // // // // //                                     <i className="analytics-line-guide-sample" />
// // // // // //                                     <span>Current <strong>{periodLabel}</strong></span>
// // // // // //                                 </span>
// // // // // //                                 {comparePrevious && (
// // // // // //                                     <span className="analytics-line-guide-item">
// // // // // //                                         <i className="analytics-line-guide-sample is-light" />
// // // // // //                                         <span>Previous <strong>{comparisonLabel}</strong></span>
// // // // // //                                     </span>
// // // // // //                                 )}
// // // // // //                                 {granularity === "MONTHLY" && (
// // // // // //                                     <span className="analytics-line-guide-item">
// // // // // //                                         <i className="analytics-line-guide-sample is-dotted" />
// // // // // //                                         <span>Two months back <strong>{previousPreviousLabel}</strong></span>
// // // // // //                                     </span>
// // // // // //                                 )}
// // // // // //                             </div>
// // // // // //                             <button type="button" onClick={() => setShowParameterDetails(false)} aria-label="Close detailed view">×</button>
// // // // // //                         </div>
// // // // // //                     </div>
// // // // // //                     <div className="analytics-detail-parameter-tabs" role="tablist" aria-label="Select parameter">
// // // // // //                         {parameters.map((metric) => {
// // // // // //                             const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // // // //                             return (
// // // // // //                                 <button type="button" role="tab" aria-selected={selectedDetailParameter === metric}
// // // // // //                                     className={selectedDetailParameter === metric ? "active" : ""} key={metric}
// // // // // //                                     onClick={() => setSelectedDetailParameter(metric)}>
// // // // // //                                     {option?.label || metric}
// // // // // //                                 </button>
// // // // // //                             );
// // // // // //                         })}
// // // // // //                     </div>
// // // // // //                     {(() => {
// // // // // //                         const option = PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];
// // // // // //                         const currentKey = `metric_${selectedDetailParameter}`;
// // // // // //                         const previousKey = `previous_metric_${selectedDetailParameter}`;
// // // // // //                         return (
// // // // // //                             <div
// // // // // //                                 className="analytics-detail-content"
// // // // // //                                 style={{
// // // // // //                                     position: "relative",
// // // // // //                                     display: "block",
// // // // // //                                     width: "100%",
// // // // // //                                 }}
// // // // // //                             >
// // // // // //                                 <div
// // // // // //                                     className="analytics-full-detail-chart"
// // // // // //                                     style={{ minWidth: 0, width: "100%" }}
// // // // // //                                 >
// // // // // //                                     <div className="analytics-full-detail-chart-heading">
// // // // // //                                         <strong>{option.label}</strong>
// // // // // //                                     </div>
// // // // // //                                     <ResponsiveContainer width="100%" height="100%">
// // // // // //                                     <LineChart data={multiParameterData} margin={{ top: 10, right: 28, left: 0, bottom: 6 }}>
// // // // // //                                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
// // // // // //                                         <XAxis dataKey="label" 
// // // // // //                                         tick={{ fontSize: 12, fill: "#64748b" }} 
// // // // // //                                         // minTickGap={24}
// // // // // //                                         label={{ value: "Date / Time", position: "insideBottom", offset: -2 }}
// // // // // //                                         />
// // // // // //                                         <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#64748b" }}
// // // // // //                                             label={{ style: { color: option.color }, value: option.unit || option.label, angle: -90, position: "insideLeft" }} 
// // // // // //                                             />
// // // // // //                                         <Tooltip labelFormatter={(label) => `Time: ${label}`}
// // // // // //                                             formatter={(value, name) => [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option.unit || ""}`, name]} />
// // // // // //                                         <Legend verticalAlign="bottom" />
// // // // // //                                         <Line type="monotone" dataKey={currentKey} name={`${option.label} (${option.unit || "value"})`}
// // // // // //                                             stroke={option.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} connectNulls={false} />
// // // // // //                                         {comparePrevious && (
// // // // // //                                             <Line
// // // // // //                                                 type="monotone"
// // // // // //                                                 dataKey={previousKey}
// // // // // //                                                 name={comparisonLabel}
// // // // // //                                                 stroke={option.color}
// // // // // //                                                 strokeOpacity={0.48}
// // // // // //                                                 strokeWidth={2.2}
// // // // // //                                                 dot={false}
// // // // // //                                                 connectNulls={false}
// // // // // //                                             />
// // // // // //                                         )}
// // // // // //                                         {granularity === "MONTHLY" && (
// // // // // //                                             <Line
// // // // // //                                                 type="monotone"
// // // // // //                                                 dataKey={`previous_previous_metric_${selectedDetailParameter}`}
// // // // // //                                                 name={previousPreviousLabel}
// // // // // //                                                 stroke={option.color}
// // // // // //                                                 strokeOpacity={0.85}
// // // // // //                                                 strokeDasharray="2 5"
// // // // // //                                                 strokeWidth={2}
// // // // // //                                                 dot={false}
// // // // // //                                                 connectNulls={false}
// // // // // //                                             />
// // // // // //                                         )}
// // // // // //                                     </LineChart>
// // // // // //                                     </ResponsiveContainer>
// // // // // //                                 </div>
// // // // // //                             </div>
// // // // // //                         );
// // // // // //                     })()}
// // // // // //                 </section>
// // // // // //             ) : (
// // // // // //                 <>
// // // // // //             <FilterDashboard
// // // // // //                 initialValue={globalFilters}
// // // // // //                 allowedHierarchies={allowedHierarchies}
// // // // // //                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
// // // // // //                 lockedValues={lockedValues}
// // // // // //                 onFilterChange={handleFilterChange}
// // // // // //             />

// // // // // //             {activeModule === "comparison" && (
// // // // // //                 <>
// // // // // //                     <section className="analytics-builder">
// // // // // //                         <div className="analytics-section-heading">
// // // // // //                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
// // // // // //                             <span>Select any number of parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
// // // // // //                         </div>
// // // // // //                         <div className="analytics-builder-grid">
// // // // // //                             <div className="analytics-field analytics-field-wide">
// // // // // //                                 <span>Parameters (select any)</span>
// // // // // //                                 <div className="analytics-chips" role="group" aria-label="Parameters to compare">
// // // // // //                                     {PARAMETER_OPTIONS.map((item) => {
// // // // // //                                         const on = parameters.includes(item.value);
// // // // // //                                         return (
// // // // // //                                             <button
// // // // // //                                                 key={item.value}
// // // // // //                                                 type="button"
// // // // // //                                                 className={`analytics-chip${on ? " active" : ""}`}
// // // // // //                                                 aria-pressed={on}
// // // // // //                                                 disabled={!on && parameters.length >= MAX_COMPARISON_PARAMETERS}
// // // // // //                                                 onClick={() => toggleParameter(item.value)}
// // // // // //                                             >
// // // // // //                                                 {item.label}
// // // // // //                                                 {item.unit && <small>{item.unit}</small>}
// // // // // //                                             </button>
// // // // // //                                         );
// // // // // //                                     })}
// // // // // //                                 </div>
// // // // // //                             </div>

// // // // // //                             <div className="analytics-field analytics-field-wide">
// // // // // //                                 <span>Time period</span>

// // // // // //                                 <div className="analytics-period-row">
// // // // // //                                     {/* Monthly / Yearly */}
// // // // // //                                     <div className="analytics-chips" role="group" aria-label="Period type">
// // // // // //                                         {PERIOD_OPTIONS.map((item) => (
// // // // // //                                             <button
// // // // // //                                                 key={item.value}
// // // // // //                                                 type="button"
// // // // // //                                                 className={`analytics-chip${granularity === item.value ? " active" : ""}`}
// // // // // //                                                 aria-pressed={granularity === item.value}
// // // // // //                                                 onClick={() => setGranularity(item.value)}
// // // // // //                                             >
// // // // // //                                                 {item.label}
// // // // // //                                             </button>
// // // // // //                                         ))}
// // // // // //                                     </div>

// // // // // //                                     {/* Year */}
// // // // // //                                     {/* <select
// // // // // //                                         className="analytics-year-select"
// // // // // //                                         value={year}
// // // // // //                                         onChange={(event) => setYear(Number(event.target.value))}
// // // // // //                                         aria-label="Year"
// // // // // //                                     >
// // // // // //                                         {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// // // // // //                                     </select> */}
// // // // // //                                 </div>

// // // // // //                                 {/* Month chips – only for Monthly */}
// // // // // //                                 {/* {granularity === "MONTHLY" && (
// // // // // //                                     <div className="analytics-month-grid" role="group" aria-label="Month">
// // // // // //                                         {MONTHS.map((name, index) => {
// // // // // //                                             const value = index + 1;
// // // // // //                                             const now = new Date();
// // // // // //                                             const isFuture = year === now.getFullYear() && value > now.getMonth() + 1;
// // // // // //                                             return (
// // // // // //                                                 <button
// // // // // //                                                     key={name}
// // // // // //                                                     type="button"
// // // // // //                                                     title={name}
// // // // // //                                                     disabled={isFuture}
// // // // // //                                                     className={`analytics-chip${month === value ? " active" : ""}`}
// // // // // //                                                     aria-pressed={month === value}
// // // // // //                                                     onClick={() => setMonth(value)}
// // // // // //                                                 >
// // // // // //                                                     {name.slice(0, 3)}
// // // // // //                                                 </button>
// // // // // //                                             );
// // // // // //                                         })}
// // // // // //                                     </div>
// // // // // //                                 )} */}
// // // // // //                             </div>

// // // // // //                             <label className="analytics-field">
// // // // // //                                 <span>Year</span>
// // // // // //                                 <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
// // // // // //                                     {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// // // // // //                                 </select>
// // // // // //                             </label>
// // // // // //                             {granularity === "MONTHLY" && (
// // // // // //                                 <label className="analytics-field">
// // // // // //                                     <span>Month</span>
// // // // // //                                     <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
// // // // // //                                         {MONTHS.map((item, index) => <option key={item} value={index + 1}>{item}</option>)}
// // // // // //                                     </select>
// // // // // //                                 </label>
// // // // // //                             )}
// // // // // //                             {parameters.includes("energy_cost") && (
// // // // // //                                 <label className="analytics-field">
// // // // // //                                     <span>Tariff (₹ / kWh)</span>
// // // // // //                                     <input type="number" min="0.01" step="0.01" value={tariff.trim()} onChange={(event) => setTariff(event.target.value)} placeholder="e.g. 7.50" />
// // // // // //                                 </label>
// // // // // //                             )}
// // // // // //                             <label className="analytics-compare-toggle">
// // // // // //                                 <input type="checkbox" checked={comparePrevious} onChange={(event) => setComparePrevious(event.target.checked)} />
// // // // // //                                 <span>Compare with previous {granularity === "MONTHLY" ? "month" : "year"}</span>
// // // // // //                             </label>
// // // // // //                             <button className="analytics-generate-button" onClick={generateComparison} disabled={loading}>
// // // // // //                                 {loading ? "Generating..." : "Generate Comparison"}
// // // // // //                             </button>
// // // // // //                         </div>
// // // // // //                         <div className="analytics-period-caption">
// // // // // //                             Selected: <strong>{periodLabel}</strong>
// // // // // //                             {comparePrevious && <> <span>vs</span> Previous: <strong>{comparisonLabel}</strong></>}
// // // // // //                         </div>
// // // // // //                     </section>

// // // // // //                     {error && <div className="analytics-error" role="alert">{error}</div>}
// // // // // //                     {/* {loading && <div className="analytics-loading">Loading comparison data...</div>} */}
// // // // // //                     {loading && <PageLoader card text="Loading comparison data…" />}

// // // // // //                     {!loading && noDataAvailable && (
// // // // // //                         <div className="dashboard-no-data">
// // // // // //                             <div className="no-data-icon">📊</div>
// // // // // //                             <h2>No Data Available</h2>
// // // // // //                             <p>There is no data for the selected filters.</p>
// // // // // //                         </div>
// // // // // //                     )}

// // // // // //                     {!loading && !noDataAvailable && analyticsData && (
// // // // // //                         <>
// // // // // //                         <section className="analytics-kpi-grid">
// // // // // //                             <MetricCard 
// // // // // //                                 label="Selected period (Energy Cons.)" 
// // // // // //                                 value={summary.current_value} 
// // // // // //                                 unit={selectedParameter.unit} 
// // // // // //                                 detail={periodLabel} 
// // // // // //                             />
// // // // // //                             <MetricCard label="Previous period (Energy Cons.)" 
// // // // // //                                 value={comparePrevious ? summary.previous_value : null} 
// // // // // //                                 unit={selectedParameter.unit} 
// // // // // //                                 detail={comparePrevious ? comparisonLabel : "Comparison disabled"} 
// // // // // //                             />
// // // // // //                             <MetricCard 
// // // // // //                                 label="Difference"
// // // // // //                                 value={comparePrevious ? summary.difference : null} 
// // // // // //                                 unit={selectedParameter.unit} 
// // // // // //                                 detail="Selected minus previous" 
// // // // // //                             />
// // // // // //                             <MetricCard 
// // // // // //                                 label="Percentage change" 
// // // // // //                                 value={comparePrevious ? summary.percentage_change : null} 
// // // // // //                                 unit="%" detail="Compared with previous period" 
// // // // // //                                 tone={Number(summary.percentage_change) > 0 ? "warning" : "positive"} 
// // // // // //                             />
// // // // // //                         </section>

// // // // // //                         <div className="analytics-chart-grid">
// // // // // //                             <ChartCard
// // // // // //                                 title="Multi-parameter Trend Comparison (Daywise Avg. Of Parameters)"
// // // // // //                                 subtitle="One panel per parameter on a shared date axis. Original readings, no normalisation."
// // // // // //                                 icon={TrendingUp}
// // // // // //                             >
// // // // // //                                 {multiParameterData.length ? (
// // // // // //                                     <>
// // // // // //                                         <div className="analytics-stack-note">
// // // // // //                                             <span><i className="analytics-stack-sample" /> {periodLabel}</span>
// // // // // //                                             {comparePrevious && (
// // // // // //                                                 <span><i className="analytics-stack-sample is-light" /> {comparisonLabel}</span>
// // // // // //                                             )}
// // // // // //                                             <span className="analytics-stack-hint">Hover any panel: the same day is highlighted on all of them. Gaps = days with no reading.</span>
// // // // // //                                         </div>

// // // // // //                                         <div className="analytics-stack">
// // // // // //                                             {PARAMETER_OPTIONS.filter((item) => parameters.includes(item.value)).map((option, idx, list) => {
// // // // // //                                                 const metric = option.value;
// // // // // //                                                 const isLast = idx === list.length - 1;
// // // // // //                                                 const hasPrevious =
// // // // // //                                                     comparePrevious &&
// // // // // //                                                     multiParameterData.some((point) => point[`previous_metric_${metric}`] != null);
// // // // // //                                                 const panelHeight = (option.minor ? 92 : 116) + (isLast ? 26 : 0);

// // // // // //                                                 return (
// // // // // //                                                     <div className="analytics-stack-row" key={metric}>
// // // // // //                                                         <div className="analytics-stack-label" style={{ color: option.color }}>
// // // // // //                                                             <strong>{option.label}</strong>
// // // // // //                                                             {option.unit && <span>{option.unit}</span>}
// // // // // //                                                         </div>
// // // // // //                                                         <div className="analytics-stack-chart">
// // // // // //                                                             <ResponsiveContainer width="100%" height={panelHeight}>
// // // // // //                                                                 <LineChart
// // // // // //                                                                     data={multiParameterData}
// // // // // //                                                                     syncId="analytics-multi-parameter"
// // // // // //                                                                     margin={{ top: 6, right: 14, left: 0, bottom: isLast ? 4 : 0 }}
// // // // // //                                                                 >
// // // // // //                                                                     <CartesianGrid strokeDasharray="3 3" vertical={true} stroke="#e2e8f0" />
// // // // // //                                                                     <XAxis
// // // // // //                                                                         dataKey="label"
// // // // // //                                                                         hide={!isLast}
// // // // // //                                                                         tick={{ fontSize: 11, fill: "#64748b" }}
// // // // // //                                                                         axisLine={{ stroke: "#cbd5e1" }}
// // // // // //                                                                         tickLine={{ stroke: "#cbd5e1" }}
// // // // // //                                                                     />
// // // // // //                                                                     <YAxis
// // // // // //                                                                         width={52}
// // // // // //                                                                         domain={["auto", "auto"]}
// // // // // //                                                                         tickCount={3}
// // // // // //                                                                         tick={{ fontSize: 10, fill: option.color }}
// // // // // //                                                                         axisLine={false}
// // // // // //                                                                         tickLine={false}
// // // // // //                                                                     />
// // // // // //                                                                     <Tooltip
// // // // // //                                                                         labelFormatter={(label) => `Date: ${label}`}
// // // // // //                                                                         contentStyle={{
// // // // // //                                                                             borderRadius: "10px",
// // // // // //                                                                             border: "1px solid #e2e8f0",
// // // // // //                                                                             boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
// // // // // //                                                                         }}
// // // // // //                                                                         formatter={(value, name) => [
// // // // // //                                                                             value == null
// // // // // //                                                                                 ? "No reading"
// // // // // //                                                                                 : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option.unit || ""}`.trim(),
// // // // // //                                                                             name,
// // // // // //                                                                         ]}
// // // // // //                                                                     />
// // // // // //                                                                     {hasPrevious && (
// // // // // //                                                                         <Line
// // // // // //                                                                             type="monotone"
// // // // // //                                                                             dataKey={`previous_metric_${metric}`}
// // // // // //                                                                             name={`${option.label} (${comparisonLabel})`}
// // // // // //                                                                             stroke={lightShade(option.color)}
// // // // // //                                                                             strokeWidth={option.minor ? 1.3 : 2}
// // // // // //                                                                             dot={false}
// // // // // //                                                                             activeDot={{ r: 3 }}
// // // // // //                                                                             connectNulls={false}
// // // // // //                                                                             isAnimationActive={false}
// // // // // //                                                                         />
// // // // // //                                                                     )}
// // // // // //                                                                     <Line
// // // // // //                                                                         type="monotone"
// // // // // //                                                                         dataKey={`metric_${metric}`}
// // // // // //                                                                         name={`${option.label} (${periodLabel})`}
// // // // // //                                                                         stroke={option.color}
// // // // // //                                                                         strokeWidth={option.minor ? 1.6 : 2.5}
// // // // // //                                                                         dot={false}
// // // // // //                                                                         activeDot={{ r: 4, strokeWidth: 2, fill: "#ffffff" }}
// // // // // //                                                                         connectNulls={false}
// // // // // //                                                                         isAnimationActive={false}
// // // // // //                                                                     />
// // // // // //                                                                 </LineChart>
// // // // // //                                                             </ResponsiveContainer>
// // // // // //                                                         </div>
// // // // // //                                                     </div>
// // // // // //                                                 );
// // // // // //                                             })}
// // // // // //                                         </div>
// // // // // //                                     </>
// // // // // //                                 ) : <p className="analytics-empty">No trend data available for the selected parameters.</p>}
// // // // // //                             </ChartCard>

// // // // // //                             <ChartCard title="Period Comparison" subtitle="Selected period vs previous period by location" icon={BarChart3}>
// // // // // //                                 {periodComparison.length ? (
// // // // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // // // //                                         <BarChart data={periodComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // // // //                                             <CartesianGrid 
// // // // // //                                                 strokeDasharray="3 3" 
// // // // // //                                                 vertical={false} 
// // // // // //                                             />
// // // // // //                                             <XAxis 
// // // // // //                                                 dataKey="label" 
// // // // // //                                                 angle={-25} 
// // // // // //                                                 textAnchor="end" 
// // // // // //                                                 interval={0} 
// // // // // //                                                 height={45} 
// // // // // //                                             />
// // // // // //                                             <YAxis />
// // // // // //                                             {/* <YAxis
// // // // // //                                                 domain={[0, (dataMax) => getYAxisDomain(dataMax, 100)]}
// // // // // //                                                 allowDataOverflow={false}
// // // // // //                                             /> */}
// // // // // //                                             <Tooltip
// // // // // //                                                 shared={true}
// // // // // //                                                 formatter={(value, name) => [
// // // // // //                                                     `${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`,
// // // // // //                                                     name
// // // // // //                                                 ]}
// // // // // //                                             />
// // // // // //                                             <Legend />
// // // // // //                                             <Bar
// // // // // //                                                 dataKey="current"
// // // // // //                                                 name={periodLabel}
// // // // // //                                                 fill="#3182BD"
// // // // // //                                                 barSize={comparePrevious ? 30 : 48}
// // // // // //                                                 radius={[5, 5, 0, 0]}
// // // // // //                                             />

// // // // // //                                             {comparePrevious && (
// // // // // //                                                 <Bar
// // // // // //                                                     dataKey="previous"
// // // // // //                                                     name={comparisonLabel}
// // // // // //                                                     fill="#94a3b8"
// // // // // //                                                     barSize={30}
// // // // // //                                                     radius={[5, 5, 0, 0]}
// // // // // //                                                 />
// // // // // //                                             )}
// // // // // //                                         </BarChart>
// // // // // //                                     </ResponsiveContainer>
// // // // // //                                 ) : <p className="analytics-empty">No location comparison data for this selection.</p>}
// // // // // //                             </ChartCard>

// // // // // //                             {/* <ChartCard title="Period Trend" subtitle={granularity === "MONTHLY" ? "Daily values across both months" : "Monthly values across both years"} icon={TrendingUp}>
// // // // // //                                 {trend.length ? (
// // // // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // // // //                                         <LineChart data={trend} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // // // //                                             <CartesianGrid 
// // // // // //                                                 strokeDasharray="3 3" 
// // // // // //                                                 vertical={false} 
// // // // // //                                             />
// // // // // //                                             <XAxis dataKey="label" />
// // // // // //                                             <YAxis />
// // // // // //                                             <Tooltip />
// // // // // //                                             <Legend />
// // // // // //                                             <Line 
// // // // // //                                                 type="monotone" 
// // // // // //                                                 dataKey="current" 
// // // // // //                                                 name={periodLabel} 
// // // // // //                                                 stroke="#3182BD" 
// // // // // //                                                 strokeWidth={2.5} 
// // // // // //                                                 dot={false} 
// // // // // //                                                 connectNulls={false} 
// // // // // //                                             />
// // // // // //                                             {comparePrevious && 
// // // // // //                                                 <Line 
// // // // // //                                                     type="monotone" 
// // // // // //                                                     dataKey="previous" 
// // // // // //                                                     name={comparisonLabel} 
// // // // // //                                                     stroke="#94a3b8" 
// // // // // //                                                     strokeWidth={2.5} 
// // // // // //                                                     dot={false} 
// // // // // //                                                     connectNulls={false} 
// // // // // //                                                 />
// // // // // //                                             }
// // // // // //                                         </LineChart>
// // // // // //                                     </ResponsiveContainer>
// // // // // //                                 ) : <p className="analytics-empty">No trend data for this selection.</p>}
// // // // // //                             </ChartCard> */}

// // // // // //                             <ChartCard title="Location-wise Comparison" subtitle="Breakdown for the selected period" icon={MapPin}>
// // // // // //                                 {locationComparison.length ? (
// // // // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // // // //                                         <BarChart data={locationComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // // // //                                             <CartesianGrid 
// // // // // //                                                 strokeDasharray="3 3" 
// // // // // //                                                 vertical={false} 
// // // // // //                                             />
// // // // // //                                             <XAxis 
// // // // // //                                                 dataKey="label" 
// // // // // //                                                 angle={-25} 
// // // // // //                                                 textAnchor="end" 
// // // // // //                                                 interval={0} 
// // // // // //                                                 height={45} 
// // // // // //                                             />
// // // // // //                                             <YAxis />
// // // // // //                                             <Tooltip 
// // // // // //                                                 formatter={(value) => [`${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`, 
// // // // // //                                                 selectedParameter.label]} 
// // // // // //                                             />
// // // // // //                                             <Bar
// // // // // //                                                 dataKey="value"
// // // // // //                                                 name={selectedParameter.label}
// // // // // //                                                 fill="#0f989f"
// // // // // //                                                 barSize={48}
// // // // // //                                                 radius={[5, 5, 0, 0]}
// // // // // //                                             />
// // // // // //                                             <Legend />

// // // // // //                                         </BarChart>
// // // // // //                                     </ResponsiveContainer>
// // // // // //                                 ) : <p className="analytics-empty">No location breakdown available.</p>}
// // // // // //                             </ChartCard>
// // // // // //                         </div>
// // // // // //                         {analyticsData.meta?.note && <p className="analytics-data-note">{analyticsData.meta.note}</p>}
// // // // // //                         </>
// // // // // //                     )}

// // // // // //                     {!hasGenerated && !loading && (
// // // // // //                         <div className="analytics-empty-state">
// // // // // //                             <BarChart3 size={34} />
// // // // // //                             <h3>Build your comparison</h3>
// // // // // //                             <p>Choose any telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
// // // // // //                         </div>
// // // // // //                     )}
// // // // // //                 </>
// // // // // //             )}

// // // // // //             {activeModule === "alerts" && (
// // // // // //                 <section className="analytics-placeholder trends-panel">
// // // // // //                     <div className="analytics-placeholder-icon"><AlertCircle size={28} /></div>
// // // // // //                     <h2>Alerts analytics</h2>
// // // // // //                     <p>This module will use the selected dashboard filters to show energy spikes, abnormal readings, and device communication alerts.</p>
// // // // // //                     <span className="analytics-coming-soon">Module coming next</span>
// // // // // //                 </section>
// // // // // //             )}
// // // // // //             {activeModule === "utilization" && (
// // // // // //                 <section className="analytics-placeholder trends-panel">
// // // // // //                     <div className="analytics-placeholder-icon"><Zap size={28} /></div>
// // // // // //                     <h2>On/Off utilization</h2>
// // // // // //                     <p>This module will use the selected dashboard filters to show AC operating hours, idle hours, and utilization percentages.</p>
// // // // // //                     <span className="analytics-coming-soon">Module coming next</span>
// // // // // //                 </section>
// // // // // //             )}
// // // // // //             </>
// // // // // //         )}
// // // // // //         </main>
// // // // // //     );
// // // // // // }

// // // // // // export default Analytics;



// // // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // // import {
// // // //     ResponsiveContainer,
// // // //     BarChart,
// // // //     Bar,
// // // //     LineChart,
// // // //     Line,
// // // //     CartesianGrid,
// // // //     XAxis,
// // // //     YAxis,
// // // //     Tooltip,
// // // //     Legend,
// // // // } from "recharts";
// // // // import { RefreshCw, BarChart3, TrendingUp, MapPin, ChartNoAxesCombined, AlertCircle, Zap } from "lucide-react";

// // // // import FilterDashboard from "./Organization/FilterDashboard";
// // // // import { useAuth } from "./Layout/AuthContext";
// // // // import "../Second_Person/Frontend/Trends.css";
// // // // import "./Analytics.css";
// // // // import PageLoader from "./Layout/PageLoader";

// // // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// // // //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // // // const PARAMETER_OPTIONS = [
// // // //     { value: "energy", label: "Energy Consumption", unit: "kWh", color: "#1d4ed8" },
// // // //     { value: "energy_cost", label: "Energy Cost", unit: "₹", color: "#15803d" },
// // // //     { value: "power", label: "Active Power", unit: "kW", color: "#ea580c" },
// // // //     { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
// // // //     { value: "current", label: "Current", unit: "A", color: "#dc2626" },
// // // //     { value: "temperature", label: "Temperature", unit: "°C", color: "#db2777" },
// // // //     { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
// // // //     { value: "frequency", label: "Frequency", unit: "Hz", color: "#a16207" },
// // // //     { value: "power_factor", label: "Power Factor", unit: "", color: "#334155" },
// // // // ];

// // // // // Same colour as the parameter, mixed with white: used for the previous-month line.
// // // // const lightShade = (hex, amount = 0.55) => {
// // // //     const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
// // // //     if (!match) return "#cbd5e1";
// // // //     const value = parseInt(match[1], 16);
// // // //     const mix = (channel) => Math.round(channel + (255 - channel) * amount);
// // // //     return `#${[(value >> 16) & 255, (value >> 8) & 255, value & 255]
// // // //         .map((c) => mix(c).toString(16).padStart(2, "0"))
// // // //         .join("")}`;
// // // // };

// // // // const MONTHS = [
// // // //     "January", "February", "March", "April", "May", "June",
// // // //     "July", "August", "September", "October", "November", "December",
// // // // ];

// // // // const MAX_COMPARISON_PARAMETERS = PARAMETER_OPTIONS.length;

// // // // const PERIOD_OPTIONS = [
// // // //     { value: "MONTHLY", label: "Monthly" },
// // // //     { value: "YEARLY", label: "Yearly" },
// // // // ];

// // // // const tokenFromStorage = () => {
// // // //     const keys = ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"];
// // // //     for (const storage of [window.localStorage, window.sessionStorage]) {
// // // //         for (const key of keys) {
// // // //         const value = storage.getItem(key);
// // // //         if (value) return value;
// // // //         }
// // // //     }
// // // //     return null;
// // // // };

// // // // const normalizeFilters = (filters = {}) => {
// // // //     const normalized = { ...filters };
// // // //     Object.keys(normalized).forEach((key) => {
// // // //         if (normalized[key] === "" || normalized[key] == null) delete normalized[key];
// // // //     });
// // // //     return normalized;
// // // // };

// // // // function getFilterAccess(user) {
// // // //   const role = String(user?.role || "").toUpperCase();
// // // //   const hierarchy = String(
// // // //     user?.customer_hierarchy_type || user?.customer?.hierarchy_type || "GEOGRAPHICAL"
// // // //   ).toUpperCase();
// // // //   const isOrgAdmin = ["ORG_SUPER_ADMIN", "SUPER_ADMIN"].includes(role);
// // // //   const allowedHierarchies = isOrgAdmin
// // // //     ? ["GEOGRAPHICAL", "ZONAL"]
// // // //     : (["GEOGRAPHICAL", "ZONAL"].includes(hierarchy) ? [hierarchy] : ["GEOGRAPHICAL"]);
// // // //   const lockedValues = {};

// // // //   if (["BR_ADMIN", "ADMIN", "ENGINEER"].includes(role)) {
// // // //     if (hierarchy === "GEOGRAPHICAL") {
// // // //       const state = user?.state_name || user?.state?.name;
// // // //       if (state) lockedValues.state = state;
// // // //     } else {
// // // //       const zone = user?.zone_name || user?.zone?.name;
// // // //       if (zone) lockedValues.zone = zone;
// // // //     }
// // // //   }
// // // //   if (role === "ENGINEER") {
// // // //     const branch = user?.branch_name || user?.branch?.name;
// // // //     if (branch) lockedValues.branch = branch;
// // // //   }
// // // //   return { allowedHierarchies, lockedValues };
// // // // }

// // // // function MetricCard({ label, value, unit, detail, tone }) {
// // // //   return (
// // // //     <div className={`analytics-metric-card ${tone || ""}`}>
// // // //       <span className="analytics-muted">{label}</span>
// // // //       <strong>{value == null ? "—" : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
// // // //       <span className="analytics-card-unit">{unit || ""}</span>
// // // //       {detail && <small>{detail}</small>}
// // // //     </div>
// // // //   );
// // // // }

// // // // function ChartCard({ title, subtitle, icon: Icon, children }) {
// // // //     return (
// // // //         <section className="analytics-chart-card">
// // // //         <div className="analytics-chart-heading">
// // // //             <div className="analytics-chart-title">
// // // //             {Icon && <Icon size={18} />}
// // // //             <div>
// // // //                 <h3>{title}</h3>
// // // //                 {subtitle && <p>{subtitle}</p>}
// // // //             </div>
// // // //             </div>
// // // //         </div>
// // // //         {children}
// // // //         </section>
// // // //     );
// // // // }

// // // // const getYAxisDomain = (dataMax, baseline = 100) => {
// // // //     if (!Number.isFinite(dataMax)) return baseline;

// // // //     return Math.max(
// // // //         baseline,
// // // //         Math.ceil((dataMax * 1.1) / baseline) * baseline
// // // //     );
// // // // };


// // // // const AC_SPEC_FIELDS = [
// // // //     { key: "manufacturer", label: "Manufacturer / Brand", group: "General", type: "text" },
// // // //     { key: "model_number", label: "Model Number", group: "General", type: "text" },
// // // //     { key: "ac_type", label: "AC Type", group: "General", type: "text" },
// // // //     { key: "compressor_technology", label: "Compressor Technology", group: "Compressor", type: "text" },
// // // //     { key: "rated_cooling_capacity_w", label: "Rated Cooling Capacity", unit: "W", group: "Cooling & Electrical", type: "number", better: "higher" },
// // // //     { key: "rated_input_power_w", label: "Rated Input Power", unit: "W", group: "Cooling & Electrical", type: "number", better: "lower" },
// // // //     { key: "iseer_rating", label: "ISEER Rating", group: "Energy Efficiency", type: "number", better: "higher" },
// // // //     { key: "bee_star_rating", label: "BEE Star Rating", unit: "Stars", group: "Energy Efficiency", type: "number", better: "higher" },
// // // //     { key: "bee_label_year", label: "BEE Label Validity Year", group: "BEE Certification", type: "number", better: "higher" },
// // // //     { key: "annual_energy_consumption_kwh", label: "Annual Energy Consumption", unit: "kWh", group: "Energy Consumption", type: "number", better: "lower" },
// // // // ];

// // // // const acDeviceLabel = (device) =>
// // // //     device?.ac_id || device?.device_name || device?.name || `AC #${device?.id ?? "—"}`;

// // // // const acSpecValue = (device, field) => {
// // // //     const value = device?.[field.key];
// // // //     if (value === null || value === undefined || String(value).trim() === "") return null;
// // // //     if (field.type === "number") {
// // // //         const parsed = typeof value === "number" ? value : Number.parseFloat(String(value).replace(/,/g, ""));
// // // //         return Number.isFinite(parsed) ? parsed : null;
// // // //     }
// // // //     return String(value);
// // // // };


// // // // const acFilterValue = (device, keys) => {
// // // //     for (const key of keys) {
// // // //         const value = key.split(".").reduce((current, part) => current?.[part], device);
// // // //         if (value !== undefined && value !== null && String(value).trim() !== "") return String(value);
// // // //     }
// // // //     return "";
// // // // };
// // // // const acFilterLabel = (device) => acDeviceLabel(device);
// // // // const uniqueOptions = (items) => [...new Set(items.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

// // // // function ACSpecificationComparison() {
// // // //     const [devices, setDevices] = useState([]);
// // // //     const [baseId, setBaseId] = useState("");
// // // //     const [loadingDevices, setLoadingDevices] = useState(true);
// // // //     const [deviceError, setDeviceError] = useState("");
// // // //     const [filters, setFilters] = useState({
// // // //         customer: "", branch: "", manufacturer: "", model: "", tonnage: "", compressor: "",
// // // //     });
// // // //     const [search, setSearch] = useState("");
// // // //     const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);

// // // //     useEffect(() => {
// // // //         let cancelled = false;
// // // //         const loadDevices = async () => {
// // // //             setLoadingDevices(true);
// // // //             setDeviceError("");
// // // //             try {
// // // //                 const token = tokenFromStorage();
// // // //                 const headers = {
// // // //                     Accept: "application/json",
// // // //                     ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// // // //                 };
// // // //                 const response = await fetch(`${API_ROOT}/devices/`, {
// // // //                     method: "GET", headers, cache: "no-store",
// // // //                 });
// // // //                 const payload = await response.json().catch(() => ({}));
// // // //                 if (!response.ok) throw new Error(payload?.message || payload?.detail || `Unable to load AC devices (${response.status}).`);
// // // //                 const rows = Array.isArray(payload) ? payload
// // // //                     : Array.isArray(payload?.data) ? payload.data
// // // //                     : Array.isArray(payload?.results) ? payload.results : [];
// // // //                 if (!cancelled) setDevices(rows);
// // // //             } catch (error) {
// // // //                 if (!cancelled) setDeviceError(error.message || "Unable to load AC devices.");
// // // //             } finally {
// // // //                 if (!cancelled) setLoadingDevices(false);
// // // //             }
// // // //         };
// // // //         loadDevices();
// // // //         return () => { cancelled = true; };
// // // //     }, []);

// // // //     const fields = {
// // // //         customer: ["customer_name", "customer.name", "customer.company", "customer.title", "customer_id"],
// // // //         branch: ["branch_name", "branch.name", "branch.title", "branch_id"],
// // // //         manufacturer: ["manufacturer"],
// // // //         model: ["model_number"],
// // // //         tonnage: ["capacity_ton", "tonnage", "ac_tonnage"],
// // // //         compressor: ["compressor_technology"],
// // // //     };
// // // //     const labelFor = (device, key) => acFilterValue(device, fields[key]);
// // // //     const matchingBy = (keys) => devices.filter((device) =>
// // // //         keys.every((key) => !filters[key] || labelFor(device, key) === filters[key])
// // // //     );

// // // //     const customerOptions = uniqueOptions(devices.map((device) => labelFor(device, "customer")));
// // // //     const branchOptions = uniqueOptions(matchingBy(["customer"]).map((device) => labelFor(device, "branch")));
// // // //     const manufacturerOptions = uniqueOptions(matchingBy(["customer", "branch"]).map((device) => labelFor(device, "manufacturer")));
// // // //     const modelOptions = uniqueOptions(matchingBy(["customer", "branch", "manufacturer"]).map((device) => labelFor(device, "model")));
// // // //     const tonnageOptions = uniqueOptions(matchingBy(["customer", "branch", "manufacturer", "model"]).map((device) => labelFor(device, "tonnage")));
// // // //     const compressorOptions = uniqueOptions(matchingBy(["customer", "branch", "manufacturer", "model", "tonnage"]).map((device) => labelFor(device, "compressor")));

// // // //     const filteredDevices = devices.filter((device) =>
// // // //         Object.keys(filters).every((key) => !filters[key] || labelFor(device, key) === filters[key]) &&
// // // //         `${acFilterLabel(device)} ${device?.manufacturer || ""} ${device?.model_number || ""}`.toLowerCase().includes(search.trim().toLowerCase())
// // // //     );
// // // //     const selectedDevices = filteredDevices;
// // // //     const baseDevice = selectedDevices.find((device) => String(device.id ?? device.ac_id) === String(baseId)) || selectedDevices[0] || null;

// // // //     const updateFilter = (key, value) => {
// // // //         const order = ["customer", "branch", "manufacturer", "model", "tonnage", "compressor"];
// // // //         const index = order.indexOf(key);
// // // //         setFilters((previous) => {
// // // //             const next = { ...previous, [key]: value };
// // // //             order.slice(index + 1).forEach((dependent) => { next[dependent] = ""; });
// // // //             return next;
// // // //         });
// // // //     };

// // // //     const rows = AC_SPEC_FIELDS.map((field) => {
// // // //         const values = selectedDevices.map((device) => ({ device, value: acSpecValue(device, field) }));
// // // //         const comparable = values.filter(({ value }) => typeof value === "number");
// // // //         const bestValue = comparable.length && field.better
// // // //             ? (field.better === "higher" ? Math.max(...comparable.map((item) => item.value)) : Math.min(...comparable.map((item) => item.value)))
// // // //             : null;
// // // //         const distinctValues = new Set(values.filter((item) => item.value !== null).map((item) => String(item.value)));
// // // //         return { field, values, bestValue, differs: distinctValues.size > 1 };
// // // //     }).filter((row) => !showOnlyDifferences || row.differs);

// // // //     const formatValue = (value, field) => {
// // // //         if (value === null) return "Not specified";
// // // //         const formatted = typeof value === "number" ? value.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : value;
// // // //         return field.unit ? `${formatted} ${field.unit}` : formatted;
// // // //     };
// // // //     const deltaFromBase = (value, field) => {
// // // //         const baseValue = baseDevice ? acSpecValue(baseDevice, field) : null;
// // // //         if (typeof value !== "number" || typeof baseValue !== "number" || baseValue === 0 || value === baseValue) return null;
// // // //         const difference = value - baseValue;
// // // //         const percentage = (difference / Math.abs(baseValue)) * 100;
// // // //         const sign = difference > 0 ? "+" : "";
// // // //         return `${sign}${difference.toLocaleString("en-IN", { maximumFractionDigits: 2 })}${field.unit ? ` ${field.unit}` : ""} (${sign}${percentage.toFixed(1)}%)`;
// // // //     };

// // // //     const filterSelect = (key, label, options, disabled = false) => (
// // // //         <label className="ac-spec-filter">
// // // //             <span>{label}</span>
// // // //             <select value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)} disabled={disabled}>
// // // //                 <option value="">All {label}</option>
// // // //                 {options.map((option) => <option key={option} value={option}>{option}</option>)}
// // // //             </select>
// // // //         </label>
// // // //     );

// // // //     return (
// // // //         <section className="ac-spec-compare">
// // // //             <div className="ac-spec-heading">
// // // //                 <div>
// // // //                     <h2>AC-to-AC Performance Comparison</h2>
// // // //                     <p>Filter comparable ACs and automatically compare every matching device.</p>
// // // //                 </div>
// // // //                 <span className="ac-spec-count">{selectedDevices.length} matching ACs</span>
// // // //             </div>

// // // //             <div className="ac-spec-select-panel">
// // // //                 <div className="ac-spec-filter-grid">
// // // //                     {filterSelect("customer", "Customer", customerOptions)}
// // // //                     {filterSelect("branch", "Branch", branchOptions, !filters.customer && !branchOptions.length)}
// // // //                     {filterSelect("manufacturer", "Manufacturer", manufacturerOptions)}
// // // //                     {filterSelect("model", "Model", modelOptions)}
// // // //                     {filterSelect("tonnage", "Tonnage", tonnageOptions)}
// // // //                     {filterSelect("compressor", "Compressor Technology", compressorOptions)}
// // // //                 </div>
// // // //                 <div className="ac-spec-select-toolbar">
// // // //                     <label className="ac-spec-search">
// // // //                         <span>Search matching ACs</span>
// // // //                         <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search AC ID..." />
// // // //                     </label>
// // // //                     <label className="ac-spec-base">
// // // //                         <span>Compare values against (base AC)</span>
// // // //                         <select value={baseDevice ? String(baseDevice.id ?? baseDevice.ac_id) : ""} onChange={(event) => setBaseId(event.target.value)} disabled={!selectedDevices.length}>
// // // //                             {selectedDevices.map((device) => <option key={String(device.id ?? device.ac_id)} value={String(device.id ?? device.ac_id)}>{acDeviceLabel(device)}</option>)}
// // // //                         </select>
// // // //                     </label>
// // // //                 </div>
// // // //                 <div className="ac-spec-filter-actions">
// // // //                     <span>All matching ACs are included automatically. Choose filters to narrow the peer group.</span>
// // // //                     <button type="button" onClick={() => { setFilters({ customer:"", branch:"", manufacturer:"", model:"", tonnage:"", compressor:"" }); setSearch(""); setBaseId(""); }}>Clear filters</button>
// // // //                 </div>
// // // //                 {loadingDevices ? <p className="ac-spec-message">Loading registered AC devices...</p> :
// // // //                     deviceError ? <p className="ac-spec-error">{deviceError}</p> : null}
// // // //             </div>

// // // //             {selectedDevices.length < 2 ? (
// // // //                 <div className="ac-spec-empty">
// // // //                     <strong>{selectedDevices.length === 0 ? "No matching ACs found" : "Only one matching AC found"}</strong>
// // // //                     <span>Select a customer/branch or relax model, tonnage and compressor filters to include at least two comparable ACs.</span>
// // // //                 </div>
// // // //             ) : (
// // // //                 <>
// // // //                     <div className="ac-spec-table-toolbar">
// // // //                         <div><strong>Specification comparison matrix</strong><span>Green indicates the favourable numeric value; differences are calculated against the base AC.</span></div>
// // // //                         <label><input type="checkbox" checked={showOnlyDifferences} onChange={(event) => setShowOnlyDifferences(event.target.checked)} /> Show only different parameters</label>
// // // //                     </div>
// // // //                     <div className="ac-spec-table-wrap">
// // // //                         <table className="ac-spec-table">
// // // //                             <thead><tr>
// // // //                                 <th className="ac-spec-sticky-col">Characteristics</th>
// // // //                                 {selectedDevices.map((device) => <th key={String(device.id ?? device.ac_id)}><strong>{acDeviceLabel(device)}</strong><small>{[device.manufacturer, device.model_number, labelFor(device, "tonnage") ? `${labelFor(device, "tonnage")} Ton` : ""].filter(Boolean).join(" · ")}</small></th>)}
// // // //                             </tr></thead>
// // // //                             <tbody>
// // // //                                 {rows.map(({ field, values, bestValue }) => (
// // // //                                     <tr key={field.key}>
// // // //                                         <th className="ac-spec-sticky-col"><span>{field.label}</span><small className="ac-spec-group-label">{field.group}</small>{field.better && <small>{field.better === "higher" ? "Higher is better" : "Lower is better"}</small>}</th>
// // // //                                         {values.map(({ device, value }) => {
// // // //                                             const isBest = field.better && typeof value === "number" && value === bestValue;
// // // //                                             const isBase = baseDevice && String(device.id ?? device.ac_id) === String(baseDevice.id ?? baseDevice.ac_id);
// // // //                                             return <td key={String(device.id ?? device.ac_id)} className={isBest ? "best-value" : ""}>
// // // //                                                 <strong>{formatValue(value, field)}</strong>
// // // //                                                 {isBest && <small className="ac-spec-best-label">Best value</small>}
// // // //                                                 {!isBase && deltaFromBase(value, field) && <small className="ac-spec-delta">{deltaFromBase(value, field)} vs base</small>}
// // // //                                             </td>;
// // // //                                         })}
// // // //                                     </tr>
// // // //                                 ))}
// // // //                                 {!rows.length && <tr><td colSpan={selectedDevices.length + 1} className="ac-spec-no-difference">No differing values found for the selected parameters.</td></tr>}
// // // //                             </tbody>
// // // //                         </table>
// // // //                     </div>
// // // //                 </>
// // // //             )}
// // // //         </section>
// // // //     );
// // // // }

// // // // function Analytics() {
// // // //     const { user } = useAuth();
// // // //     const { allowedHierarchies, lockedValues } = useMemo(() => getFilterAccess(user), [user]);
// // // //     const defaultHierarchy = allowedHierarchies[0] || "GEOGRAPHICAL";

// // // //     const [globalFilters, setGlobalFilters] = useState({ hierarchy: defaultHierarchy });
// // // //     const [activeModule, setActiveModule] = useState("comparison");
    
// // // //     const [granularity, setGranularity] = useState("MONTHLY");
// // // //     const [year, setYear] = useState(new Date().getFullYear());
// // // //     const [month, setMonth] = useState(new Date().getMonth() + 1);
// // // //     const [comparePrevious, setComparePrevious] = useState(true);
// // // //     const [tariff, setTariff] = useState(" ");
// // // //     const [analyticsData, setAnalyticsData] = useState(null);
// // // //     const [multiParameterData, setMultiParameterData] = useState([]);
// // // //     const [showParameterDetails, setShowParameterDetails] = useState(false);
// // // //     const [selectedDetailParameter, setSelectedDetailParameter] = useState("energy");
// // // //     const [expandedMetric, setExpandedMetric] = useState(null);
// // // //     const [detailZoom, setDetailZoom] = useState({ start: 0, end: 0 });
// // // //     const [loading, setLoading] = useState(false);
// // // //     const [error, setError] = useState("");
// // // //     const [hasGenerated, setHasGenerated] = useState(false);
// // // //     const [noDataAvailable, setNoDataAvailable] = useState(false);

// // // //     const [parameters, setParameters] = useState(["energy"]);

// // // //     const selectedParameter =
// // // //         PARAMETER_OPTIONS.find((item) => item.value === parameters[0]) || PARAMETER_OPTIONS[0];
// // // //     const parameter = selectedParameter.value;
    
// // // //     const yearOptions = useMemo(() => {
// // // //         const currentYear = new Date().getFullYear();
// // // //         return Array.from({ length: Math.max(5, currentYear - 2020 + 1) }, (_, index) => currentYear - index);
// // // //     }, []);

// // // //     const toggleParameter = useCallback((value) => {
// // // //         setParameters((prev) => {
// // // //             if (prev.includes(value)) {
// // // //                 return prev.length > 1 ? prev.filter((v) => v !== value) : prev;
// // // //             }
// // // //             if (prev.length >= MAX_COMPARISON_PARAMETERS) return prev;
// // // //             return [...prev, value];
// // // //         });
// // // //     }, []);

// // // //     const handleFilterChange = useCallback((nextFilters) => {
// // // //         setGlobalFilters((previous) => ({ ...previous, ...nextFilters }));
// // // //     }, []);

// // // //     const generateComparison = useCallback(async () => {
// // // //         if (parameters.includes("energy_cost") && !(Number(tariff) > 0)) {
// // // //             setError("Enter a valid electricity tariff (₹ per kWh) to calculate energy cost.");
// // // //             return;
// // // //         }

// // // //         setLoading(true);
// // // //         setError("");
// // // //         setNoDataAvailable(false);
// // // //         setHasGenerated(true);

// // // //         const baseParams = new URLSearchParams();
// // // //         Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
// // // //             baseParams.set(key, String(value));
// // // //         });
// // // //         baseParams.set("granularity", granularity);
// // // //         baseParams.set("year", String(year));
// // // //         if (granularity === "MONTHLY") baseParams.set("month", String(month));
// // // //         baseParams.set("compare_previous", comparePrevious ? "true" : "false");
// // // //         if (parameters.includes("energy_cost")) {
// // // //             baseParams.set("tariff_per_kwh", String(Number(tariff)));
// // // //         }

// // // //         try {
// // // //             const token = tokenFromStorage();
// // // //             const headers = {
// // // //                 Accept: "application/json",
// // // //                 ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// // // //             };

// // // //             // The existing backend endpoint accepts one parameter per request.
// // // //             // Fetch each selected metric independently, then align its original
// // // //             // values by the shared time-bucket label for the multi-axis chart.
// // // //             const results = await Promise.all(parameters.map(async (metric) => {
// // // //                 // Request 1: selected month and its previous month.
// // // //                 const currentQuery = new URLSearchParams(baseParams);
// // // //                 currentQuery.set("parameter", metric);

// // // //                 const currentResponse = await fetch(
// // // //                     `${API_ROOT}/analytics/comparison/?${currentQuery.toString()}`,
// // // //                     { method: "GET", headers }
// // // //                 );
// // // //                 const result = await currentResponse.json();

// // // //                 if (!currentResponse.ok) {
// // // //                     throw new Error(result?.message || `Unable to load ${metric} analytics.`);
// // // //                 }

// // // //                 // Request 2: previous month and the month before it.
// // // //                 // Its "previous" series supplies the third line in the chart.
// // // //                 let previousPreviousResult = null;

// // // //                 if (granularity === "MONTHLY") {
// // // //                     const previousMonthDate = new Date(year, month - 2, 1);
// // // //                     const previousMonthQuery = new URLSearchParams(baseParams);

// // // //                     previousMonthQuery.set("parameter", metric);
// // // //                     previousMonthQuery.set("year", String(previousMonthDate.getFullYear()));
// // // //                     previousMonthQuery.set("month", String(previousMonthDate.getMonth() + 1));
// // // //                     previousMonthQuery.set("compare_previous", "true");

// // // //                     const previousMonthResponse = await fetch(
// // // //                         `${API_ROOT}/analytics/comparison/?${previousMonthQuery.toString()}`,
// // // //                         { method: "GET", headers }
// // // //                     );
// // // //                     previousPreviousResult = await previousMonthResponse.json();

// // // //                     if (!previousMonthResponse.ok) {
// // // //                         throw new Error(
// // // //                             previousPreviousResult?.message ||
// // // //                             `Unable to load the third-month ${metric} analytics.`
// // // //                         );
// // // //                     }
// // // //                 }

// // // //                 return { metric, result, previousPreviousResult };
// // // //             }));

// // // //             const primaryResult = results[0]?.result || null;
// // // //             setAnalyticsData(primaryResult);

// // // //             const merged = new Map();

// // // //             results.forEach(({ metric, result, previousPreviousResult }) => {
// // // //                 (result?.trend || []).forEach((point) => {
// // // //                     if (!merged.has(point.label)) {
// // // //                         merged.set(point.label, { label: point.label });
// // // //                     }

// // // //                     const row = merged.get(point.label);
// // // //                     row[`metric_${metric}`] = point.current;
// // // //                     row[`previous_metric_${metric}`] = point.previous;
// // // //                 });

// // // //                 (previousPreviousResult?.trend || []).forEach((point) => {
// // // //                     if (!merged.has(point.label)) {
// // // //                         merged.set(point.label, { label: point.label });
// // // //                     }

// // // //                     merged.get(point.label)[`previous_previous_metric_${metric}`] =
// // // //                         point.previous;
// // // //                 });
// // // //             });

// // // //             setMultiParameterData(Array.from(merged.values()));

// // // //             const unavailable = results
// // // //                 .filter(({ result }) => result?.meta?.has_data === false)
// // // //                 .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
// // // //             if (unavailable.length === parameters.length) {
// // // //                 // This also covers hierarchy filters that contain no assigned AC devices.
// // // //                 setNoDataAvailable(true);
// // // //                 setError("");
// // // //             } else if (unavailable.length) {
// // // //                 setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
// // // //             }
// // // //         } catch (requestError) {
// // // //             setError(requestError.message || "Unable to load analytics.");
// // // //             setAnalyticsData(null);
// // // //             setMultiParameterData([]);
// // // //             setNoDataAvailable(false);
// // // //         } finally {
// // // //             setLoading(false);
// // // //         }
// // // //     }, [globalFilters, parameters, parameter, granularity, year, month, comparePrevious, tariff]);

// // // //     useEffect(() => {
// // // //         if (!hasGenerated) return;
// // // //         generateComparison();
// // // //     }, [parameter]);

// // // //     const periodLabel = granularity === "MONTHLY"
// // // //         ? `${MONTHS[month - 1]} ${year}`
// // // //         : String(year);

// // // //     const comparisonLabel = granularity === "MONTHLY"
// // // //         ? `${MONTHS[(month + 10) % 12]} ${month === 1 ? year - 1 : year}`
// // // //         : String(year - 1);

// // // //     const previousPreviousDate = new Date(year, month - 3, 1);
// // // //     const previousPreviousLabel = granularity === "MONTHLY"
// // // //         ? `${MONTHS[previousPreviousDate.getMonth()]} ${previousPreviousDate.getFullYear()}`
// // // //         : String(year - 2);

// // // //     const guideOption =
// // // //         PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];

// // // //     const periodComparison = analyticsData?.period_comparison || [];
// // // //     const trend = analyticsData?.trend || [];
// // // //     const locationComparison = analyticsData?.location_comparison || [];
// // // //     const summary = analyticsData?.summary || {};

// // // //     return (
// // // //         <main className={`analytics-page${showParameterDetails ? " analytics-details-page-mode" : ""}`}>
// // // //             {!showParameterDetails && <header className="analytics-page-header">
// // // //                 <nav className="analytics-module-tabs" aria-label="Analytics modules">
// // // //                     <button className={activeModule === "comparison" ? "active" : ""} onClick={() => setActiveModule("comparison")}>
// // // //                         <BarChart3 size={17} /> Comparison
// // // //                     </button>
// // // //                     <button className={activeModule === "alerts" ? "active" : ""} onClick={() => setActiveModule("alerts")}>
// // // //                         <TrendingUp size={17} /> Alerts
// // // //                     </button>
// // // //                 </nav>
// // // //                 <button className="analytics-refresh-button" onClick={generateComparison} disabled={loading || !hasGenerated}>
// // // //                     <RefreshCw size={16} /> {loading ? "Refreshing…" : "Refresh data"}
// // // //                 </button>
// // // //             </header>}

// // // //             {showParameterDetails ? (
// // // //                 <section className="analytics-full-detail-view">
// // // //                     <div className="analytics-full-detail-toolbar">
// // // //                         <div>
// // // //                             <h2>Parameter trend details</h2>
// // // //                             <p>{periodLabel} · {comparisonLabel} · {previousPreviousLabel}</p>
// // // //                         </div>
// // // //                         <div className="analytics-full-detail-actions">
// // // //                             <div
// // // //                                 className="analytics-line-guide"
// // // //                                 aria-label="Trend line guide"
// // // //                                 style={{ "--guide-color": guideOption.color }}
// // // //                             >
// // // //                                 <span className="analytics-line-guide-item">
// // // //                                     <i className="analytics-line-guide-sample" />
// // // //                                     <span>Current <strong>{periodLabel}</strong></span>
// // // //                                 </span>
// // // //                                 {comparePrevious && (
// // // //                                     <span className="analytics-line-guide-item">
// // // //                                         <i className="analytics-line-guide-sample is-light" />
// // // //                                         <span>Previous <strong>{comparisonLabel}</strong></span>
// // // //                                     </span>
// // // //                                 )}
// // // //                                 {granularity === "MONTHLY" && (
// // // //                                     <span className="analytics-line-guide-item">
// // // //                                         <i className="analytics-line-guide-sample is-dotted" />
// // // //                                         <span>Two months back <strong>{previousPreviousLabel}</strong></span>
// // // //                                     </span>
// // // //                                 )}
// // // //                             </div>
// // // //                             <button type="button" onClick={() => setShowParameterDetails(false)} aria-label="Close detailed view">×</button>
// // // //                         </div>
// // // //                     </div>
// // // //                     <div className="analytics-detail-parameter-tabs" role="tablist" aria-label="Select parameter">
// // // //                         {parameters.map((metric) => {
// // // //                             const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // //                             return (
// // // //                                 <button type="button" role="tab" aria-selected={selectedDetailParameter === metric}
// // // //                                     className={selectedDetailParameter === metric ? "active" : ""} key={metric}
// // // //                                     onClick={() => setSelectedDetailParameter(metric)}>
// // // //                                     {option?.label || metric}
// // // //                                 </button>
// // // //                             );
// // // //                         })}
// // // //                     </div>
// // // //                     {(() => {
// // // //                         const option = PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];
// // // //                         const currentKey = `metric_${selectedDetailParameter}`;
// // // //                         const previousKey = `previous_metric_${selectedDetailParameter}`;
// // // //                         return (
// // // //                             <div
// // // //                                 className="analytics-detail-content"
// // // //                                 style={{
// // // //                                     position: "relative",
// // // //                                     display: "block",
// // // //                                     width: "100%",
// // // //                                 }}
// // // //                             >
// // // //                                 <div
// // // //                                     className="analytics-full-detail-chart"
// // // //                                     style={{ minWidth: 0, width: "100%" }}
// // // //                                 >
// // // //                                     <div className="analytics-full-detail-chart-heading">
// // // //                                         <strong>{option.label}</strong>
// // // //                                     </div>
// // // //                                     <ResponsiveContainer width="100%" height="100%">
// // // //                                     <LineChart data={multiParameterData} margin={{ top: 10, right: 28, left: 0, bottom: 6 }}>
// // // //                                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
// // // //                                         <XAxis dataKey="label" 
// // // //                                         tick={{ fontSize: 12, fill: "#64748b" }} 
// // // //                                         // minTickGap={24}
// // // //                                         label={{ value: "Date / Time", position: "insideBottom", offset: -2 }}
// // // //                                         />
// // // //                                         <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#64748b" }}
// // // //                                             label={{ style: { color: option.color }, value: option.unit || option.label, angle: -90, position: "insideLeft" }} 
// // // //                                             />
// // // //                                         <Tooltip labelFormatter={(label) => `Time: ${label}`}
// // // //                                             formatter={(value, name) => [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option.unit || ""}`, name]} />
// // // //                                         <Legend verticalAlign="bottom" />
// // // //                                         <Line type="monotone" dataKey={currentKey} name={`${option.label} (${option.unit || "value"})`}
// // // //                                             stroke={option.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} connectNulls={false} />
// // // //                                         {comparePrevious && (
// // // //                                             <Line
// // // //                                                 type="monotone"
// // // //                                                 dataKey={previousKey}
// // // //                                                 name={comparisonLabel}
// // // //                                                 stroke={option.color}
// // // //                                                 strokeOpacity={0.48}
// // // //                                                 strokeWidth={2.2}
// // // //                                                 dot={false}
// // // //                                                 connectNulls={false}
// // // //                                             />
// // // //                                         )}
// // // //                                         {granularity === "MONTHLY" && (
// // // //                                             <Line
// // // //                                                 type="monotone"
// // // //                                                 dataKey={`previous_previous_metric_${selectedDetailParameter}`}
// // // //                                                 name={previousPreviousLabel}
// // // //                                                 stroke={option.color}
// // // //                                                 strokeOpacity={0.85}
// // // //                                                 strokeDasharray="2 5"
// // // //                                                 strokeWidth={2}
// // // //                                                 dot={false}
// // // //                                                 connectNulls={false}
// // // //                                             />
// // // //                                         )}
// // // //                                     </LineChart>
// // // //                                     </ResponsiveContainer>
// // // //                                 </div>
// // // //                             </div>
// // // //                         );
// // // //                     })()}
// // // //                 </section>
// // // //             ) : (
// // // //                 <>
// // // //             <FilterDashboard
// // // //                 initialValue={globalFilters}
// // // //                 allowedHierarchies={allowedHierarchies}
// // // //                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
// // // //                 lockedValues={lockedValues}
// // // //                 onFilterChange={handleFilterChange}
// // // //             />

// // // //             {activeModule === "comparison" && (
// // // //                 <>
// // // //                     <ACSpecificationComparison />
// // // //                     <section className="analytics-builder">
// // // //                         <div className="analytics-section-heading">
// // // //                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
// // // //                             <span>Select any number of parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
// // // //                         </div>
// // // //                         <div className="analytics-builder-grid">
// // // //                             <div className="analytics-field analytics-field-wide">
// // // //                                 <span>Parameters (select any)</span>
// // // //                                 <div className="analytics-chips" role="group" aria-label="Parameters to compare">
// // // //                                     {PARAMETER_OPTIONS.map((item) => {
// // // //                                         const on = parameters.includes(item.value);
// // // //                                         return (
// // // //                                             <button
// // // //                                                 key={item.value}
// // // //                                                 type="button"
// // // //                                                 className={`analytics-chip${on ? " active" : ""}`}
// // // //                                                 aria-pressed={on}
// // // //                                                 disabled={!on && parameters.length >= MAX_COMPARISON_PARAMETERS}
// // // //                                                 onClick={() => toggleParameter(item.value)}
// // // //                                             >
// // // //                                                 {item.label}
// // // //                                                 {item.unit && <small>{item.unit}</small>}
// // // //                                             </button>
// // // //                                         );
// // // //                                     })}
// // // //                                 </div>
// // // //                             </div>

// // // //                             <div className="analytics-field analytics-field-wide">
// // // //                                 <span>Time period</span>

// // // //                                 <div className="analytics-period-row">
// // // //                                     {/* Monthly / Yearly */}
// // // //                                     <div className="analytics-chips" role="group" aria-label="Period type">
// // // //                                         {PERIOD_OPTIONS.map((item) => (
// // // //                                             <button
// // // //                                                 key={item.value}
// // // //                                                 type="button"
// // // //                                                 className={`analytics-chip${granularity === item.value ? " active" : ""}`}
// // // //                                                 aria-pressed={granularity === item.value}
// // // //                                                 onClick={() => setGranularity(item.value)}
// // // //                                             >
// // // //                                                 {item.label}
// // // //                                             </button>
// // // //                                         ))}
// // // //                                     </div>

// // // //                                     {/* Year */}
// // // //                                     {/* <select
// // // //                                         className="analytics-year-select"
// // // //                                         value={year}
// // // //                                         onChange={(event) => setYear(Number(event.target.value))}
// // // //                                         aria-label="Year"
// // // //                                     >
// // // //                                         {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// // // //                                     </select> */}
// // // //                                 </div>

// // // //                                 {/* Month chips – only for Monthly */}
// // // //                                 {/* {granularity === "MONTHLY" && (
// // // //                                     <div className="analytics-month-grid" role="group" aria-label="Month">
// // // //                                         {MONTHS.map((name, index) => {
// // // //                                             const value = index + 1;
// // // //                                             const now = new Date();
// // // //                                             const isFuture = year === now.getFullYear() && value > now.getMonth() + 1;
// // // //                                             return (
// // // //                                                 <button
// // // //                                                     key={name}
// // // //                                                     type="button"
// // // //                                                     title={name}
// // // //                                                     disabled={isFuture}
// // // //                                                     className={`analytics-chip${month === value ? " active" : ""}`}
// // // //                                                     aria-pressed={month === value}
// // // //                                                     onClick={() => setMonth(value)}
// // // //                                                 >
// // // //                                                     {name.slice(0, 3)}
// // // //                                                 </button>
// // // //                                             );
// // // //                                         })}
// // // //                                     </div>
// // // //                                 )} */}
// // // //                             </div>

// // // //                             <label className="analytics-field">
// // // //                                 <span>Year</span>
// // // //                                 <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
// // // //                                     {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// // // //                                 </select>
// // // //                             </label>
// // // //                             {granularity === "MONTHLY" && (
// // // //                                 <label className="analytics-field">
// // // //                                     <span>Month</span>
// // // //                                     <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
// // // //                                         {MONTHS.map((item, index) => <option key={item} value={index + 1}>{item}</option>)}
// // // //                                     </select>
// // // //                                 </label>
// // // //                             )}
// // // //                             {parameters.includes("energy_cost") && (
// // // //                                 <label className="analytics-field">
// // // //                                     <span>Tariff (₹ / kWh)</span>
// // // //                                     <input type="number" min="0.01" step="0.01" value={tariff.trim()} onChange={(event) => setTariff(event.target.value)} placeholder="e.g. 7.50" />
// // // //                                 </label>
// // // //                             )}
// // // //                             <label className="analytics-compare-toggle">
// // // //                                 <input type="checkbox" checked={comparePrevious} onChange={(event) => setComparePrevious(event.target.checked)} />
// // // //                                 <span>Compare with previous {granularity === "MONTHLY" ? "month" : "year"}</span>
// // // //                             </label>
// // // //                             <button className="analytics-generate-button" onClick={generateComparison} disabled={loading}>
// // // //                                 {loading ? "Generating..." : "Generate Comparison"}
// // // //                             </button>
// // // //                         </div>
// // // //                         <div className="analytics-period-caption">
// // // //                             Selected: <strong>{periodLabel}</strong>
// // // //                             {comparePrevious && <> <span>vs</span> Previous: <strong>{comparisonLabel}</strong></>}
// // // //                         </div>
// // // //                     </section>

// // // //                     {error && <div className="analytics-error" role="alert">{error}</div>}
// // // //                     {/* {loading && <div className="analytics-loading">Loading comparison data...</div>} */}
// // // //                     {loading && <PageLoader card text="Loading comparison data…" />}

// // // //                     {!loading && noDataAvailable && (
// // // //                         <div className="dashboard-no-data">
// // // //                             <div className="no-data-icon">📊</div>
// // // //                             <h2>No Data Available</h2>
// // // //                             <p>There is no data for the selected filters.</p>
// // // //                         </div>
// // // //                     )}

// // // //                     {!loading && !noDataAvailable && analyticsData && (
// // // //                         <>
// // // //                         <section className="analytics-kpi-grid">
// // // //                             <MetricCard 
// // // //                                 label="Selected period (Energy Cons.)" 
// // // //                                 value={summary.current_value} 
// // // //                                 unit={selectedParameter.unit} 
// // // //                                 detail={periodLabel} 
// // // //                             />
// // // //                             <MetricCard label="Previous period (Energy Cons.)" 
// // // //                                 value={comparePrevious ? summary.previous_value : null} 
// // // //                                 unit={selectedParameter.unit} 
// // // //                                 detail={comparePrevious ? comparisonLabel : "Comparison disabled"} 
// // // //                             />
// // // //                             <MetricCard 
// // // //                                 label="Difference"
// // // //                                 value={comparePrevious ? summary.difference : null} 
// // // //                                 unit={selectedParameter.unit} 
// // // //                                 detail="Selected minus previous" 
// // // //                             />
// // // //                             <MetricCard 
// // // //                                 label="Percentage change" 
// // // //                                 value={comparePrevious ? summary.percentage_change : null} 
// // // //                                 unit="%" detail="Compared with previous period" 
// // // //                                 tone={Number(summary.percentage_change) > 0 ? "warning" : "positive"} 
// // // //                             />
// // // //                         </section>

// // // //                         <div className="analytics-chart-grid">
// // // //                             <ChartCard
// // // //                                 title="Multi-parameter Trend Comparison (Daywise Avg. Of Parameters)"
// // // //                                 subtitle="Original telemetry readings with independent Y-axes."
// // // //                                 icon={TrendingUp}
// // // //                             >
// // // //                                 {multiParameterData.length ? (
// // // //                                     <>
// // // //                                         <div className="analytics-axis-legend">
// // // //                                             {parameters.map((metric) => {
// // // //                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // //                                                 return (
// // // //                                                     <span key={metric}>
// // // //                                                         <i style={{ backgroundColor: option?.color || "#475569" }} />
// // // //                                                         <strong>{option?.label}</strong>
// // // //                                                         {option?.unit ? ` (${option.unit})` : ""}
// // // //                                                     </span>
// // // //                                                 );
// // // //                                             })}
// // // //                                         </div>
// // // //                                         {/* <button
// // // //                                             type="button"
// // // //                                             className="analytics-scan-details-link"
// // // //                                             onClick={() => {
// // // //                                                 setSelectedDetailParameter(parameters[0] || "energy");
// // // //                                                 setShowParameterDetails(true);
// // // //                                             }}
// // // //                                         >
// // // //                                             Scan in details
// // // //                                             <span aria-hidden="true"> ↗</span>
// // // //                                         </button> */}
// // // //                                         <ResponsiveContainer width="100%" height={360}>
// // // //                                             <LineChart
// // // //                                                 data={multiParameterData}
// // // //                                                 margin={{
// // // //                                                     top: 18,
// // // //                                                     // right: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
// // // //                                                     // left: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
// // // //                                                     right: parameters.length === 3 ? 12 : parameters.length === 2 ? 88 : 28,
// // // //                                                     left: 12,
// // // //                                                 bottom: 15,
// // // //                                                 }}
// // // //                                             >
// // // //                                                 <CartesianGrid
// // // //                                                     strokeDasharray="3 3"
// // // //                                                     vertical={false}
// // // //                                                     stroke="#e2e8f0"
// // // //                                                 />

// // // //                                                 <XAxis
// // // //                                                     dataKey="label"
// // // //                                                     tick={{ fontSize: 11, fill: "#64748b" }}
// // // //                                                     axisLine={{ stroke: "#cbd5e1" }}
// // // //                                                     tickLine={{ stroke: "#cbd5e1" }}
// // // //                                                 />

// // // //                                                 {parameters.map((metric, index) => {
// // // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // //                                                     const axisId = `axis-${metric}`;
// // // //                                                     const isRight = index % 2 === 1;
// // // //                                                     const sideAxisIndex = Math.floor(index / 2);

// // // //                                                     return (
// // // //                                                         <YAxis
// // // //                                                             key={axisId}
// // // //                                                             yAxisId={axisId}
// // // //                                                             orientation={isRight ? "right" : "left"}
// // // //                                                             width={55}
// // // //                                                             offset={sideAxisIndex * 58}
// // // //                                                             domain={["auto", "auto"]}
// // // //                                                             tick={{
// // // //                                                                 fontSize: 11,
// // // //                                                                 fontWeight: 650,
// // // //                                                                 fill: option?.color || "#64748b",
// // // //                                                             }}
// // // //                                                             tickMargin={7}
// // // //                                                             axisLine={{
// // // //                                                                 stroke: option?.color || "#94a3b8",
// // // //                                                                 strokeWidth: 1.5,
// // // //                                                             }}
// // // //                                                             tickLine={{
// // // //                                                                 stroke: option?.color || "#94a3b8",
// // // //                                                             }}
// // // //                                                             label={{
// // // //                                                                 value: option?.unit || option?.label,
// // // //                                                                 angle: isRight ? 90 : -90,
// // // //                                                                 position: isRight ? "insideRight" : "insideLeft",
// // // //                                                                 offset: 18,
// // // //                                                                 style: {
// // // //                                                                     fill: option?.color || "#64748b",
// // // //                                                                     fontSize: 13,
// // // //                                                                     fontWeight: 800,
// // // //                                                                     stroke: "#ffffff",
// // // //                                                                     strokeWidth: 4,
// // // //                                                                     paintOrder: "stroke",
// // // //                                                                 },
// // // //                                                             }}
// // // //                                                         />
// // // //                                                     );
// // // //                                                 })}

// // // //                                                 <Tooltip
// // // //                                                     labelFormatter={(label) => `Time: ${label}`}
// // // //                                                     contentStyle={{
// // // //                                                         borderRadius: "10px",
// // // //                                                         border: "1px solid #e2e8f0",
// // // //                                                         boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
// // // //                                                     }}
// // // //                                                     formatter={(value, name, entry) => {
// // // //                                                         const metricKey = String(entry?.dataKey || "").replace(/^(previous_metric_|metric_)/, "");
// // // //                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metricKey);
// // // //                                                         const formattedValue = value == null
// // // //                                                             ? "No reading"
// // // //                                                             : `${Number(value).toLocaleString("en-IN", {
// // // //                                                                 maximumFractionDigits: 4,
// // // //                                                             })} ${option?.unit || ""}`.trim();

// // // //                                                         return [formattedValue, name];
// // // //                                                     }}
// // // //                                                 />

// // // //                                                 <Legend />

// // // //                                                 {parameters.flatMap((metric) => {
// // // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // //                                                     const baseColor = option?.color || "#3182bd";
// // // //                                                     const hasPrevious =
// // // //                                                         comparePrevious &&
// // // //                                                         multiParameterData.some((point) => point[`previous_metric_${metric}`] != null);

// // // //                                                     const lines = [];

// // // //                                                     // Previous month: same colour, light shade, same Y-axis
// // // //                                                     if (hasPrevious) {
// // // //                                                         lines.push(
// // // //                                                             <Line
// // // //                                                                 key={`previous_${metric}`}
// // // //                                                                 yAxisId={`axis-${metric}`}
// // // //                                                                 type="monotone"
// // // //                                                                 dataKey={`previous_metric_${metric}`}
// // // //                                                                 name={`${option?.label || metric} (${comparisonLabel})`}
// // // //                                                                 stroke={lightShade(baseColor)}
// // // //                                                                 strokeWidth={2}
// // // //                                                                 dot={false}
// // // //                                                                 activeDot={{
// // // //                                                                     r: 4,
// // // //                                                                     strokeWidth: 2,
// // // //                                                                     fill: "#ffffff",
// // // //                                                                 }}
// // // //                                                                 connectNulls={false}
// // // //                                                             />
// // // //                                                         );
// // // //                                                     }

// // // //                                                     // Selected month
// // // //                                                     lines.push(
// // // //                                                         <Line
// // // //                                                             key={metric}
// // // //                                                             yAxisId={`axis-${metric}`}
// // // //                                                             type="monotone"
// // // //                                                             dataKey={`metric_${metric}`}
// // // //                                                             name={hasPrevious ? `${option?.label || metric} (${periodLabel})` : (option?.label || metric)}
// // // //                                                             stroke={baseColor}
// // // //                                                             strokeWidth={2.5}
// // // //                                                             dot={false}
// // // //                                                             activeDot={{
// // // //                                                                 r: 5,
// // // //                                                                 strokeWidth: 2,
// // // //                                                                 fill: "#ffffff",
// // // //                                                             }}
// // // //                                                             connectNulls={false}
// // // //                                                         />
// // // //                                                     );

// // // //                                                     return lines;
// // // //                                                 })}
// // // //                                             </LineChart>
// // // //                                         </ResponsiveContainer>
// // // //                                     </>
// // // //                                 ) : <p className="analytics-empty">No trend data available for the selected parameters.</p>}
// // // //                             </ChartCard>

// // // //                             <ChartCard title="Period Comparison" subtitle="Selected period vs previous period by location" icon={BarChart3}>
// // // //                                 {periodComparison.length ? (
// // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // //                                         <BarChart data={periodComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // //                                             <CartesianGrid 
// // // //                                                 strokeDasharray="3 3" 
// // // //                                                 vertical={false} 
// // // //                                             />
// // // //                                             <XAxis 
// // // //                                                 dataKey="label" 
// // // //                                                 angle={-25} 
// // // //                                                 textAnchor="end" 
// // // //                                                 interval={0} 
// // // //                                                 height={45} 
// // // //                                             />
// // // //                                             <YAxis />
// // // //                                             {/* <YAxis
// // // //                                                 domain={[0, (dataMax) => getYAxisDomain(dataMax, 100)]}
// // // //                                                 allowDataOverflow={false}
// // // //                                             /> */}
// // // //                                             <Tooltip
// // // //                                                 shared={true}
// // // //                                                 formatter={(value, name) => [
// // // //                                                     `${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`,
// // // //                                                     name
// // // //                                                 ]}
// // // //                                             />
// // // //                                             <Legend />
// // // //                                             <Bar
// // // //                                                 dataKey="current"
// // // //                                                 name={periodLabel}
// // // //                                                 fill="#3182BD"
// // // //                                                 barSize={comparePrevious ? 30 : 48}
// // // //                                                 radius={[5, 5, 0, 0]}
// // // //                                             />

// // // //                                             {comparePrevious && (
// // // //                                                 <Bar
// // // //                                                     dataKey="previous"
// // // //                                                     name={comparisonLabel}
// // // //                                                     fill="#94a3b8"
// // // //                                                     barSize={30}
// // // //                                                     radius={[5, 5, 0, 0]}
// // // //                                                 />
// // // //                                             )}
// // // //                                         </BarChart>
// // // //                                     </ResponsiveContainer>
// // // //                                 ) : <p className="analytics-empty">No location comparison data for this selection.</p>}
// // // //                             </ChartCard>

// // // //                             {/* <ChartCard title="Period Trend" subtitle={granularity === "MONTHLY" ? "Daily values across both months" : "Monthly values across both years"} icon={TrendingUp}>
// // // //                                 {trend.length ? (
// // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // //                                         <LineChart data={trend} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // //                                             <CartesianGrid 
// // // //                                                 strokeDasharray="3 3" 
// // // //                                                 vertical={false} 
// // // //                                             />
// // // //                                             <XAxis dataKey="label" />
// // // //                                             <YAxis />
// // // //                                             <Tooltip />
// // // //                                             <Legend />
// // // //                                             <Line 
// // // //                                                 type="monotone" 
// // // //                                                 dataKey="current" 
// // // //                                                 name={periodLabel} 
// // // //                                                 stroke="#3182BD" 
// // // //                                                 strokeWidth={2.5} 
// // // //                                                 dot={false} 
// // // //                                                 connectNulls={false} 
// // // //                                             />
// // // //                                             {comparePrevious && 
// // // //                                                 <Line 
// // // //                                                     type="monotone" 
// // // //                                                     dataKey="previous" 
// // // //                                                     name={comparisonLabel} 
// // // //                                                     stroke="#94a3b8" 
// // // //                                                     strokeWidth={2.5} 
// // // //                                                     dot={false} 
// // // //                                                     connectNulls={false} 
// // // //                                                 />
// // // //                                             }
// // // //                                         </LineChart>
// // // //                                     </ResponsiveContainer>
// // // //                                 ) : <p className="analytics-empty">No trend data for this selection.</p>}
// // // //                             </ChartCard> */}

// // // //                             <ChartCard title="Location-wise Comparison" subtitle="Breakdown for the selected period" icon={MapPin}>
// // // //                                 {locationComparison.length ? (
// // // //                                     <ResponsiveContainer width="100%" height={310}>
// // // //                                         <BarChart data={locationComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // // //                                             <CartesianGrid 
// // // //                                                 strokeDasharray="3 3" 
// // // //                                                 vertical={false} 
// // // //                                             />
// // // //                                             <XAxis 
// // // //                                                 dataKey="label" 
// // // //                                                 angle={-25} 
// // // //                                                 textAnchor="end" 
// // // //                                                 interval={0} 
// // // //                                                 height={45} 
// // // //                                             />
// // // //                                             <YAxis />
// // // //                                             <Tooltip 
// // // //                                                 formatter={(value) => [`${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`, 
// // // //                                                 selectedParameter.label]} 
// // // //                                             />
// // // //                                             <Bar
// // // //                                                 dataKey="value"
// // // //                                                 name={selectedParameter.label}
// // // //                                                 fill="#0f989f"
// // // //                                                 barSize={48}
// // // //                                                 radius={[5, 5, 0, 0]}
// // // //                                             />
// // // //                                             <Legend />

// // // //                                         </BarChart>
// // // //                                     </ResponsiveContainer>
// // // //                                 ) : <p className="analytics-empty">No location breakdown available.</p>}
// // // //                             </ChartCard>
// // // //                         </div>
// // // //                         {analyticsData.meta?.note && <p className="analytics-data-note">{analyticsData.meta.note}</p>}
// // // //                         </>
// // // //                     )}

// // // //                     {!hasGenerated && !loading && (
// // // //                         <div className="analytics-empty-state">
// // // //                             <BarChart3 size={34} />
// // // //                             <h3>Build your comparison</h3>
// // // //                             <p>Choose any telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
// // // //                         </div>
// // // //                     )}
// // // //                 </>
// // // //             )}

// // // //             {activeModule === "alerts" && (
// // // //                 <section className="analytics-placeholder trends-panel">
// // // //                     <div className="analytics-placeholder-icon"><AlertCircle size={28} /></div>
// // // //                     <h2>Alerts analytics</h2>
// // // //                     <p>This module will use the selected dashboard filters to show energy spikes, abnormal readings, and device communication alerts.</p>
// // // //                     <span className="analytics-coming-soon">Module coming next</span>
// // // //                 </section>
// // // //             )}
// // // //             {activeModule === "utilization" && (
// // // //                 <section className="analytics-placeholder trends-panel">
// // // //                     <div className="analytics-placeholder-icon"><Zap size={28} /></div>
// // // //                     <h2>On/Off utilization</h2>
// // // //                     <p>This module will use the selected dashboard filters to show AC operating hours, idle hours, and utilization percentages.</p>
// // // //                     <span className="analytics-coming-soon">Module coming next</span>
// // // //                 </section>
// // // //             )}
// // // //             </>
// // // //         )}
// // // //         </main>
// // // //     );
// // // // }

// // // // export default Analytics;



// // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // import {
// // //     ResponsiveContainer,
// // //     BarChart,
// // //     Bar,
// // //     LineChart,
// // //     Line,
// // //     CartesianGrid,
// // //     XAxis,
// // //     YAxis,
// // //     Tooltip,
// // //     Legend,
// // // } from "recharts";
// // // import { RefreshCw, BarChart3, TrendingUp, MapPin, ChartNoAxesCombined, AlertCircle, Zap } from "lucide-react";

// // // import FilterDashboard from "./Organization/FilterDashboard";
// // // import { useAuth } from "./Layout/AuthContext";
// // // import "../Second_Person/Frontend/Trends.css";
// // // import "./Analytics.css";
// // // import PageLoader from "./Layout/PageLoader";

// // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// // //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // // const PARAMETER_OPTIONS = [
// // //     { value: "energy", label: "Energy Consumption", unit: "kWh", color: "#1d4ed8" },
// // //     { value: "energy_cost", label: "Energy Cost", unit: "₹", color: "#15803d" },
// // //     { value: "power", label: "Active Power", unit: "kW", color: "#ea580c" },
// // //     { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
// // //     { value: "current", label: "Current", unit: "A", color: "#dc2626" },
// // //     { value: "temperature", label: "Temperature", unit: "°C", color: "#db2777" },
// // //     { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
// // //     { value: "frequency", label: "Frequency", unit: "Hz", color: "#a16207" },
// // //     { value: "power_factor", label: "Power Factor", unit: "", color: "#334155" },
// // // ];

// // // // Same colour as the parameter, mixed with white: used for the previous-month line.
// // // const lightShade = (hex, amount = 0.55) => {
// // //     const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
// // //     if (!match) return "#cbd5e1";
// // //     const value = parseInt(match[1], 16);
// // //     const mix = (channel) => Math.round(channel + (255 - channel) * amount);
// // //     return `#${[(value >> 16) & 255, (value >> 8) & 255, value & 255]
// // //         .map((c) => mix(c).toString(16).padStart(2, "0"))
// // //         .join("")}`;
// // // };

// // // const MONTHS = [
// // //     "January", "February", "March", "April", "May", "June",
// // //     "July", "August", "September", "October", "November", "December",
// // // ];

// // // const MAX_COMPARISON_PARAMETERS = PARAMETER_OPTIONS.length;

// // // const PERIOD_OPTIONS = [
// // //     { value: "MONTHLY", label: "Monthly" },
// // //     { value: "YEARLY", label: "Yearly" },
// // // ];

// // // const tokenFromStorage = () => {
// // //     const keys = ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"];
// // //     for (const storage of [window.localStorage, window.sessionStorage]) {
// // //         for (const key of keys) {
// // //         const value = storage.getItem(key);
// // //         if (value) return value;
// // //         }
// // //     }
// // //     return null;
// // // };

// // // const normalizeFilters = (filters = {}) => {
// // //     const normalized = { ...filters };
// // //     Object.keys(normalized).forEach((key) => {
// // //         if (normalized[key] === "" || normalized[key] == null) delete normalized[key];
// // //     });
// // //     return normalized;
// // // };

// // // function getFilterAccess(user) {
// // //   const role = String(user?.role || "").toUpperCase();
// // //   const hierarchy = String(
// // //     user?.customer_hierarchy_type || user?.customer?.hierarchy_type || "GEOGRAPHICAL"
// // //   ).toUpperCase();
// // //   const isOrgAdmin = ["ORG_SUPER_ADMIN", "SUPER_ADMIN"].includes(role);
// // //   const allowedHierarchies = isOrgAdmin
// // //     ? ["GEOGRAPHICAL", "ZONAL"]
// // //     : (["GEOGRAPHICAL", "ZONAL"].includes(hierarchy) ? [hierarchy] : ["GEOGRAPHICAL"]);
// // //   const lockedValues = {};

// // //   if (["BR_ADMIN", "ADMIN", "ENGINEER"].includes(role)) {
// // //     if (hierarchy === "GEOGRAPHICAL") {
// // //       const state = user?.state_name || user?.state?.name;
// // //       if (state) lockedValues.state = state;
// // //     } else {
// // //       const zone = user?.zone_name || user?.zone?.name;
// // //       if (zone) lockedValues.zone = zone;
// // //     }
// // //   }
// // //   if (role === "ENGINEER") {
// // //     const branch = user?.branch_name || user?.branch?.name;
// // //     if (branch) lockedValues.branch = branch;
// // //   }
// // //   return { allowedHierarchies, lockedValues };
// // // }

// // // function MetricCard({ label, value, unit, detail, tone }) {
// // //   return (
// // //     <div className={`analytics-metric-card ${tone || ""}`}>
// // //       <span className="analytics-muted">{label}</span>
// // //       <strong>{value == null ? "—" : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
// // //       <span className="analytics-card-unit">{unit || ""}</span>
// // //       {detail && <small>{detail}</small>}
// // //     </div>
// // //   );
// // // }

// // // function ChartCard({ title, subtitle, icon: Icon, children }) {
// // //     return (
// // //         <section className="analytics-chart-card">
// // //         <div className="analytics-chart-heading">
// // //             <div className="analytics-chart-title">
// // //             {Icon && <Icon size={18} />}
// // //             <div>
// // //                 <h3>{title}</h3>
// // //                 {subtitle && <p>{subtitle}</p>}
// // //             </div>
// // //             </div>
// // //         </div>
// // //         {children}
// // //         </section>
// // //     );
// // // }

// // // const getYAxisDomain = (dataMax, baseline = 100) => {
// // //     if (!Number.isFinite(dataMax)) return baseline;

// // //     return Math.max(
// // //         baseline,
// // //         Math.ceil((dataMax * 1.1) / baseline) * baseline
// // //     );
// // // };


// // // const AC_SPEC_FIELDS = [
// // //     { key: "manufacturer", label: "Manufacturer / Brand", group: "General", type: "text" },
// // //     { key: "model_number", label: "Model Number", group: "General", type: "text" },
// // //     { key: "ac_type", label: "AC Type", group: "General", type: "text" },
// // //     { key: "compressor_technology", label: "Compressor Technology", group: "Compressor", type: "text" },
// // //     { key: "rated_cooling_capacity_w", label: "Rated Cooling Capacity", unit: "W", group: "Cooling & Electrical", type: "number", better: "higher" },
// // //     { key: "rated_input_power_w", label: "Rated Input Power", unit: "W", group: "Cooling & Electrical", type: "number", better: "lower" },
// // //     { key: "iseer_rating", label: "ISEER Rating", group: "Energy Efficiency", type: "number", better: "higher" },
// // //     { key: "bee_star_rating", label: "BEE Star Rating", unit: "Stars", group: "Energy Efficiency", type: "number", better: "higher" },
// // //     { key: "bee_label_year", label: "BEE Label Validity Year", group: "BEE Certification", type: "number", better: "higher" },
// // //     { key: "annual_energy_consumption_kwh", label: "Annual Energy Consumption", unit: "kWh", group: "Energy Consumption", type: "number", better: "lower" },
// // // ];

// // // const acDeviceLabel = (device) =>
// // //     device?.ac_id || device?.device_name || device?.name || `AC #${device?.id ?? "—"}`;

// // // const acSpecValue = (device, field) => {
// // //     const value = device?.[field.key];
// // //     if (value === null || value === undefined || String(value).trim() === "") return null;
// // //     if (field.type === "number") {
// // //         const parsed = typeof value === "number" ? value : Number.parseFloat(String(value).replace(/,/g, ""));
// // //         return Number.isFinite(parsed) ? parsed : null;
// // //     }
// // //     return String(value);
// // // };


// // // const acFilterValue = (device, keys) => {
// // //     for (const key of keys) {
// // //         const value = key.split(".").reduce((current, part) => current?.[part], device);
// // //         if (value !== undefined && value !== null && String(value).trim() !== "") return String(value);
// // //     }
// // //     return "";
// // // };
// // // const acFilterLabel = (device) => acDeviceLabel(device);
// // // const uniqueOptions = (items) => [...new Set(items.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

// // // function ACSpecificationComparison() {
// // //     const [devices, setDevices] = useState([]);
// // //     const [baseId, setBaseId] = useState("");
// // //     const [loadingDevices, setLoadingDevices] = useState(true);
// // //     const [deviceError, setDeviceError] = useState("");
// // //     const [filters, setFilters] = useState({
// // //         manufacturer: "", model: "", tonnage: "", compressor: "",
// // //     });
// // //     const [search, setSearch] = useState("");
// // //     const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);

// // //     useEffect(() => {
// // //         let cancelled = false;
// // //         const loadDevices = async () => {
// // //             setLoadingDevices(true);
// // //             setDeviceError("");
// // //             try {
// // //                 const token = tokenFromStorage();
// // //                 const headers = {
// // //                     Accept: "application/json",
// // //                     ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// // //                 };
// // //                 const response = await fetch(`${API_ROOT}/devices/`, {
// // //                     method: "GET", headers, cache: "no-store",
// // //                 });
// // //                 const payload = await response.json().catch(() => ({}));
// // //                 if (!response.ok) throw new Error(payload?.message || payload?.detail || `Unable to load AC devices (${response.status}).`);
// // //                 const rows = Array.isArray(payload) ? payload
// // //                     : Array.isArray(payload?.data) ? payload.data
// // //                     : Array.isArray(payload?.results) ? payload.results : [];
// // //                 if (!cancelled) setDevices(rows);
// // //             } catch (error) {
// // //                 if (!cancelled) setDeviceError(error.message || "Unable to load AC devices.");
// // //             } finally {
// // //                 if (!cancelled) setLoadingDevices(false);
// // //             }
// // //         };
// // //         loadDevices();
// // //         return () => { cancelled = true; };
// // //     }, []);

// // //     const fields = {
// // //         manufacturer: ["manufacturer"],
// // //         model: ["model_number"],
// // //         tonnage: ["capacity_ton", "tonnage", "ac_tonnage"],
// // //         compressor: ["compressor_technology"],
// // //     };
// // //     const labelFor = (device, key) => acFilterValue(device, fields[key]);
// // //     const matchingBy = (keys) => devices.filter((device) =>
// // //         keys.every((key) => !filters[key] || labelFor(device, key) === filters[key])
// // //     );

// // //     const manufacturerOptions = uniqueOptions(devices.map((device) => labelFor(device, "manufacturer")));
// // //     const modelOptions = uniqueOptions(matchingBy(["manufacturer"]).map((device) => labelFor(device, "model")));
// // //     const tonnageOptions = uniqueOptions(matchingBy(["manufacturer", "model"]).map((device) => labelFor(device, "tonnage")));
// // //     const compressorOptions = uniqueOptions(matchingBy(["manufacturer", "model", "tonnage"]).map((device) => labelFor(device, "compressor")));

// // //     const filteredDevices = devices.filter((device) =>
// // //         Object.keys(filters).every((key) => !filters[key] || labelFor(device, key) === filters[key]) &&
// // //         `${acFilterLabel(device)} ${device?.manufacturer || ""} ${device?.model_number || ""}`.toLowerCase().includes(search.trim().toLowerCase())
// // //     );
// // //     const selectedDevices = filteredDevices;
// // //     const baseDevice = selectedDevices.find((device) => String(device.id ?? device.ac_id) === String(baseId)) || selectedDevices[0] || null;

// // //     const updateFilter = (key, value) => {
// // //         const order = ["manufacturer", "model", "tonnage", "compressor"];
// // //         const index = order.indexOf(key);
// // //         setFilters((previous) => {
// // //             const next = { ...previous, [key]: value };
// // //             order.slice(index + 1).forEach((dependent) => { next[dependent] = ""; });
// // //             return next;
// // //         });
// // //     };

// // //     const rows = AC_SPEC_FIELDS.map((field) => {
// // //         const values = selectedDevices.map((device) => ({ device, value: acSpecValue(device, field) }));
// // //         const comparable = values.filter(({ value }) => typeof value === "number");
// // //         const bestValue = comparable.length && field.better
// // //             ? (field.better === "higher" ? Math.max(...comparable.map((item) => item.value)) : Math.min(...comparable.map((item) => item.value)))
// // //             : null;
// // //         const distinctValues = new Set(values.filter((item) => item.value !== null).map((item) => String(item.value)));
// // //         return { field, values, bestValue, differs: distinctValues.size > 1 };
// // //     }).filter((row) => !showOnlyDifferences || row.differs);

// // //     const formatValue = (value, field) => {
// // //         if (value === null) return "Not specified";
// // //         const formatted = typeof value === "number" ? value.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : value;
// // //         return field.unit ? `${formatted} ${field.unit}` : formatted;
// // //     };
// // //     const deltaFromBase = (value, field) => {
// // //         const baseValue = baseDevice ? acSpecValue(baseDevice, field) : null;
// // //         if (typeof value !== "number" || typeof baseValue !== "number" || baseValue === 0 || value === baseValue) return null;
// // //         const difference = value - baseValue;
// // //         const percentage = (difference / Math.abs(baseValue)) * 100;
// // //         const sign = difference > 0 ? "+" : "";
// // //         return `${sign}${difference.toLocaleString("en-IN", { maximumFractionDigits: 2 })}${field.unit ? ` ${field.unit}` : ""} (${sign}${percentage.toFixed(1)}%)`;
// // //     };

// // //     const filterSelect = (key, label, options, disabled = false) => (
// // //         <label className="ac-spec-filter">
// // //             <span>{label}</span>
// // //             <select value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)} disabled={disabled}>
// // //                 <option value="">All {label}</option>
// // //                 {options.map((option) => <option key={option} value={option}>{option}</option>)}
// // //             </select>
// // //         </label>
// // //     );

// // //     return (
// // //         <section className="ac-spec-compare">
// // //             <div className="ac-spec-heading">
// // //                 <div>
// // //                     <h2>AC-to-AC Performance Comparison</h2>
// // //                     <p>Compare all accessible ACs across customers and branches without exposing customer or branch details.</p>
// // //                 </div>
// // //                 <span className="ac-spec-count">{selectedDevices.length} matching ACs</span>
// // //             </div>

// // //             <div className="ac-spec-select-panel">
// // //                 <div className="ac-spec-filter-grid">
// // //                     {filterSelect("manufacturer", "Manufacturer", manufacturerOptions)}
// // //                     {filterSelect("model", "Model", modelOptions)}
// // //                     {filterSelect("tonnage", "Tonnage", tonnageOptions)}
// // //                     {filterSelect("compressor", "Compressor Technology", compressorOptions)}
// // //                 </div>
// // //                 <div className="ac-spec-select-toolbar">
// // //                     <label className="ac-spec-search">
// // //                         <span>Search matching ACs</span>
// // //                         <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search AC ID..." />
// // //                     </label>
// // //                     <label className="ac-spec-base">
// // //                         <span>Compare values against (base AC)</span>
// // //                         <select value={baseDevice ? String(baseDevice.id ?? baseDevice.ac_id) : ""} onChange={(event) => setBaseId(event.target.value)} disabled={!selectedDevices.length}>
// // //                             {selectedDevices.map((device) => <option key={String(device.id ?? device.ac_id)} value={String(device.id ?? device.ac_id)}>{acDeviceLabel(device)}</option>)}
// // //                         </select>
// // //                     </label>
// // //                 </div>
// // //                 <div className="ac-spec-filter-actions">
// // //                     <span>All matching ACs across your accessible customer and branch records are included automatically.</span>
// // //                     <button type="button" onClick={() => { setFilters({ manufacturer:"", model:"", tonnage:"", compressor:"" }); setSearch(""); setBaseId(""); }}>Clear filters</button>
// // //                 </div>
// // //                 {loadingDevices ? <p className="ac-spec-message">Loading registered AC devices...</p> :
// // //                     deviceError ? <p className="ac-spec-error">{deviceError}</p> : null}
// // //             </div>

// // //             {selectedDevices.length < 2 ? (
// // //                 <div className="ac-spec-empty">
// // //                     <strong>{selectedDevices.length === 0 ? "No matching ACs found" : "Only one matching AC found"}</strong>
// // //                     <span>Select a customer/branch or relax model, tonnage and compressor filters to include at least two comparable ACs.</span>
// // //                 </div>
// // //             ) : (
// // //                 <>
// // //                     <div className="ac-spec-table-toolbar">
// // //                         <div><strong>Specification comparison matrix</strong><span>Green indicates the favourable numeric value; differences are calculated against the base AC.</span></div>
// // //                         <label><input type="checkbox" checked={showOnlyDifferences} onChange={(event) => setShowOnlyDifferences(event.target.checked)} /> Show only different parameters</label>
// // //                     </div>
// // //                     <div className="ac-spec-table-wrap">
// // //                         <table className="ac-spec-table">
// // //                             <thead><tr>
// // //                                 <th className="ac-spec-sticky-col">Characteristics</th>
// // //                                 {selectedDevices.map((device) => <th key={String(device.id ?? device.ac_id)}><strong>{acDeviceLabel(device)}</strong><small>{[device.manufacturer, device.model_number, labelFor(device, "tonnage") ? `${labelFor(device, "tonnage")} Ton` : ""].filter(Boolean).join(" · ")}</small></th>)}
// // //                             </tr></thead>
// // //                             <tbody>
// // //                                 {rows.map(({ field, values, bestValue }) => (
// // //                                     <tr key={field.key}>
// // //                                         <th className="ac-spec-sticky-col"><span>{field.label}</span><small className="ac-spec-group-label">{field.group}</small>{field.better && <small>{field.better === "higher" ? "Higher is better" : "Lower is better"}</small>}</th>
// // //                                         {values.map(({ device, value }) => {
// // //                                             const isBest = field.better && typeof value === "number" && value === bestValue;
// // //                                             const isBase = baseDevice && String(device.id ?? device.ac_id) === String(baseDevice.id ?? baseDevice.ac_id);
// // //                                             return <td key={String(device.id ?? device.ac_id)} className={isBest ? "best-value" : ""}>
// // //                                                 <strong>{formatValue(value, field)}</strong>
// // //                                                 {isBest && <small className="ac-spec-best-label">Best value</small>}
// // //                                                 {!isBase && deltaFromBase(value, field) && <small className="ac-spec-delta">{deltaFromBase(value, field)} vs base</small>}
// // //                                             </td>;
// // //                                         })}
// // //                                     </tr>
// // //                                 ))}
// // //                                 {!rows.length && <tr><td colSpan={selectedDevices.length + 1} className="ac-spec-no-difference">No differing values found for the selected parameters.</td></tr>}
// // //                             </tbody>
// // //                         </table>
// // //                     </div>
// // //                 </>
// // //             )}
// // //         </section>
// // //     );
// // // }

// // // function Analytics() {
// // //     const { user } = useAuth();
// // //     const { allowedHierarchies, lockedValues } = useMemo(() => getFilterAccess(user), [user]);
// // //     const defaultHierarchy = allowedHierarchies[0] || "GEOGRAPHICAL";

// // //     const [globalFilters, setGlobalFilters] = useState({ hierarchy: defaultHierarchy });
// // //     const [activeModule, setActiveModule] = useState("comparison");
    
// // //     const [granularity, setGranularity] = useState("MONTHLY");
// // //     const [year, setYear] = useState(new Date().getFullYear());
// // //     const [month, setMonth] = useState(new Date().getMonth() + 1);
// // //     const [comparePrevious, setComparePrevious] = useState(true);
// // //     const [tariff, setTariff] = useState(" ");
// // //     const [analyticsData, setAnalyticsData] = useState(null);
// // //     const [multiParameterData, setMultiParameterData] = useState([]);
// // //     const [showParameterDetails, setShowParameterDetails] = useState(false);
// // //     const [selectedDetailParameter, setSelectedDetailParameter] = useState("energy");
// // //     const [expandedMetric, setExpandedMetric] = useState(null);
// // //     const [detailZoom, setDetailZoom] = useState({ start: 0, end: 0 });
// // //     const [loading, setLoading] = useState(false);
// // //     const [error, setError] = useState("");
// // //     const [hasGenerated, setHasGenerated] = useState(false);
// // //     const [noDataAvailable, setNoDataAvailable] = useState(false);

// // //     const [parameters, setParameters] = useState(["energy"]);

// // //     const selectedParameter =
// // //         PARAMETER_OPTIONS.find((item) => item.value === parameters[0]) || PARAMETER_OPTIONS[0];
// // //     const parameter = selectedParameter.value;
    
// // //     const yearOptions = useMemo(() => {
// // //         const currentYear = new Date().getFullYear();
// // //         return Array.from({ length: Math.max(5, currentYear - 2020 + 1) }, (_, index) => currentYear - index);
// // //     }, []);

// // //     const toggleParameter = useCallback((value) => {
// // //         setParameters((prev) => {
// // //             if (prev.includes(value)) {
// // //                 return prev.length > 1 ? prev.filter((v) => v !== value) : prev;
// // //             }
// // //             if (prev.length >= MAX_COMPARISON_PARAMETERS) return prev;
// // //             return [...prev, value];
// // //         });
// // //     }, []);

// // //     const handleFilterChange = useCallback((nextFilters) => {
// // //         setGlobalFilters((previous) => ({ ...previous, ...nextFilters }));
// // //     }, []);

// // //     const generateComparison = useCallback(async () => {
// // //         if (parameters.includes("energy_cost") && !(Number(tariff) > 0)) {
// // //             setError("Enter a valid electricity tariff (₹ per kWh) to calculate energy cost.");
// // //             return;
// // //         }

// // //         setLoading(true);
// // //         setError("");
// // //         setNoDataAvailable(false);
// // //         setHasGenerated(true);

// // //         const baseParams = new URLSearchParams();
// // //         Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
// // //             baseParams.set(key, String(value));
// // //         });
// // //         baseParams.set("granularity", granularity);
// // //         baseParams.set("year", String(year));
// // //         if (granularity === "MONTHLY") baseParams.set("month", String(month));
// // //         baseParams.set("compare_previous", comparePrevious ? "true" : "false");
// // //         if (parameters.includes("energy_cost")) {
// // //             baseParams.set("tariff_per_kwh", String(Number(tariff)));
// // //         }

// // //         try {
// // //             const token = tokenFromStorage();
// // //             const headers = {
// // //                 Accept: "application/json",
// // //                 ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// // //             };

// // //             // The existing backend endpoint accepts one parameter per request.
// // //             // Fetch each selected metric independently, then align its original
// // //             // values by the shared time-bucket label for the multi-axis chart.
// // //             const results = await Promise.all(parameters.map(async (metric) => {
// // //                 // Request 1: selected month and its previous month.
// // //                 const currentQuery = new URLSearchParams(baseParams);
// // //                 currentQuery.set("parameter", metric);

// // //                 const currentResponse = await fetch(
// // //                     `${API_ROOT}/analytics/comparison/?${currentQuery.toString()}`,
// // //                     { method: "GET", headers }
// // //                 );
// // //                 const result = await currentResponse.json();

// // //                 if (!currentResponse.ok) {
// // //                     throw new Error(result?.message || `Unable to load ${metric} analytics.`);
// // //                 }

// // //                 // Request 2: previous month and the month before it.
// // //                 // Its "previous" series supplies the third line in the chart.
// // //                 let previousPreviousResult = null;

// // //                 if (granularity === "MONTHLY") {
// // //                     const previousMonthDate = new Date(year, month - 2, 1);
// // //                     const previousMonthQuery = new URLSearchParams(baseParams);

// // //                     previousMonthQuery.set("parameter", metric);
// // //                     previousMonthQuery.set("year", String(previousMonthDate.getFullYear()));
// // //                     previousMonthQuery.set("month", String(previousMonthDate.getMonth() + 1));
// // //                     previousMonthQuery.set("compare_previous", "true");

// // //                     const previousMonthResponse = await fetch(
// // //                         `${API_ROOT}/analytics/comparison/?${previousMonthQuery.toString()}`,
// // //                         { method: "GET", headers }
// // //                     );
// // //                     previousPreviousResult = await previousMonthResponse.json();

// // //                     if (!previousMonthResponse.ok) {
// // //                         throw new Error(
// // //                             previousPreviousResult?.message ||
// // //                             `Unable to load the third-month ${metric} analytics.`
// // //                         );
// // //                     }
// // //                 }

// // //                 return { metric, result, previousPreviousResult };
// // //             }));

// // //             const primaryResult = results[0]?.result || null;
// // //             setAnalyticsData(primaryResult);

// // //             const merged = new Map();

// // //             results.forEach(({ metric, result, previousPreviousResult }) => {
// // //                 (result?.trend || []).forEach((point) => {
// // //                     if (!merged.has(point.label)) {
// // //                         merged.set(point.label, { label: point.label });
// // //                     }

// // //                     const row = merged.get(point.label);
// // //                     row[`metric_${metric}`] = point.current;
// // //                     row[`previous_metric_${metric}`] = point.previous;
// // //                 });

// // //                 (previousPreviousResult?.trend || []).forEach((point) => {
// // //                     if (!merged.has(point.label)) {
// // //                         merged.set(point.label, { label: point.label });
// // //                     }

// // //                     merged.get(point.label)[`previous_previous_metric_${metric}`] =
// // //                         point.previous;
// // //                 });
// // //             });

// // //             setMultiParameterData(Array.from(merged.values()));

// // //             const unavailable = results
// // //                 .filter(({ result }) => result?.meta?.has_data === false)
// // //                 .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
// // //             if (unavailable.length === parameters.length) {
// // //                 // This also covers hierarchy filters that contain no assigned AC devices.
// // //                 setNoDataAvailable(true);
// // //                 setError("");
// // //             } else if (unavailable.length) {
// // //                 setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
// // //             }
// // //         } catch (requestError) {
// // //             setError(requestError.message || "Unable to load analytics.");
// // //             setAnalyticsData(null);
// // //             setMultiParameterData([]);
// // //             setNoDataAvailable(false);
// // //         } finally {
// // //             setLoading(false);
// // //         }
// // //     }, [globalFilters, parameters, parameter, granularity, year, month, comparePrevious, tariff]);

// // //     useEffect(() => {
// // //         if (!hasGenerated) return;
// // //         generateComparison();
// // //     }, [parameter]);

// // //     const periodLabel = granularity === "MONTHLY"
// // //         ? `${MONTHS[month - 1]} ${year}`
// // //         : String(year);

// // //     const comparisonLabel = granularity === "MONTHLY"
// // //         ? `${MONTHS[(month + 10) % 12]} ${month === 1 ? year - 1 : year}`
// // //         : String(year - 1);

// // //     const previousPreviousDate = new Date(year, month - 3, 1);
// // //     const previousPreviousLabel = granularity === "MONTHLY"
// // //         ? `${MONTHS[previousPreviousDate.getMonth()]} ${previousPreviousDate.getFullYear()}`
// // //         : String(year - 2);

// // //     const guideOption =
// // //         PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];

// // //     const periodComparison = analyticsData?.period_comparison || [];
// // //     const trend = analyticsData?.trend || [];
// // //     const locationComparison = analyticsData?.location_comparison || [];
// // //     const summary = analyticsData?.summary || {};

// // //     return (
// // //         <main className={`analytics-page${showParameterDetails ? " analytics-details-page-mode" : ""}`}>
// // //             {!showParameterDetails && <header className="analytics-page-header">
// // //                 <nav className="analytics-module-tabs" aria-label="Analytics modules">
// // //                     <button className={activeModule === "comparison" ? "active" : ""} onClick={() => setActiveModule("comparison")}>
// // //                         <BarChart3 size={17} /> Comparison
// // //                     </button>
// // //                     <button className={activeModule === "alerts" ? "active" : ""} onClick={() => setActiveModule("alerts")}>
// // //                         <TrendingUp size={17} /> Alerts
// // //                     </button>
// // //                 </nav>
// // //                 <button className="analytics-refresh-button" onClick={generateComparison} disabled={loading || !hasGenerated}>
// // //                     <RefreshCw size={16} /> {loading ? "Refreshing…" : "Refresh data"}
// // //                 </button>
// // //             </header>}

// // //             {showParameterDetails ? (
// // //                 <section className="analytics-full-detail-view">
// // //                     <div className="analytics-full-detail-toolbar">
// // //                         <div>
// // //                             <h2>Parameter trend details</h2>
// // //                             <p>{periodLabel} · {comparisonLabel} · {previousPreviousLabel}</p>
// // //                         </div>
// // //                         <div className="analytics-full-detail-actions">
// // //                             <div
// // //                                 className="analytics-line-guide"
// // //                                 aria-label="Trend line guide"
// // //                                 style={{ "--guide-color": guideOption.color }}
// // //                             >
// // //                                 <span className="analytics-line-guide-item">
// // //                                     <i className="analytics-line-guide-sample" />
// // //                                     <span>Current <strong>{periodLabel}</strong></span>
// // //                                 </span>
// // //                                 {comparePrevious && (
// // //                                     <span className="analytics-line-guide-item">
// // //                                         <i className="analytics-line-guide-sample is-light" />
// // //                                         <span>Previous <strong>{comparisonLabel}</strong></span>
// // //                                     </span>
// // //                                 )}
// // //                                 {granularity === "MONTHLY" && (
// // //                                     <span className="analytics-line-guide-item">
// // //                                         <i className="analytics-line-guide-sample is-dotted" />
// // //                                         <span>Two months back <strong>{previousPreviousLabel}</strong></span>
// // //                                     </span>
// // //                                 )}
// // //                             </div>
// // //                             <button type="button" onClick={() => setShowParameterDetails(false)} aria-label="Close detailed view">×</button>
// // //                         </div>
// // //                     </div>
// // //                     <div className="analytics-detail-parameter-tabs" role="tablist" aria-label="Select parameter">
// // //                         {parameters.map((metric) => {
// // //                             const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // //                             return (
// // //                                 <button type="button" role="tab" aria-selected={selectedDetailParameter === metric}
// // //                                     className={selectedDetailParameter === metric ? "active" : ""} key={metric}
// // //                                     onClick={() => setSelectedDetailParameter(metric)}>
// // //                                     {option?.label || metric}
// // //                                 </button>
// // //                             );
// // //                         })}
// // //                     </div>
// // //                     {(() => {
// // //                         const option = PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];
// // //                         const currentKey = `metric_${selectedDetailParameter}`;
// // //                         const previousKey = `previous_metric_${selectedDetailParameter}`;
// // //                         return (
// // //                             <div
// // //                                 className="analytics-detail-content"
// // //                                 style={{
// // //                                     position: "relative",
// // //                                     display: "block",
// // //                                     width: "100%",
// // //                                 }}
// // //                             >
// // //                                 <div
// // //                                     className="analytics-full-detail-chart"
// // //                                     style={{ minWidth: 0, width: "100%" }}
// // //                                 >
// // //                                     <div className="analytics-full-detail-chart-heading">
// // //                                         <strong>{option.label}</strong>
// // //                                     </div>
// // //                                     <ResponsiveContainer width="100%" height="100%">
// // //                                     <LineChart data={multiParameterData} margin={{ top: 10, right: 28, left: 0, bottom: 6 }}>
// // //                                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
// // //                                         <XAxis dataKey="label" 
// // //                                         tick={{ fontSize: 12, fill: "#64748b" }} 
// // //                                         // minTickGap={24}
// // //                                         label={{ value: "Date / Time", position: "insideBottom", offset: -2 }}
// // //                                         />
// // //                                         <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#64748b" }}
// // //                                             label={{ style: { color: option.color }, value: option.unit || option.label, angle: -90, position: "insideLeft" }} 
// // //                                             />
// // //                                         <Tooltip labelFormatter={(label) => `Time: ${label}`}
// // //                                             formatter={(value, name) => [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option.unit || ""}`, name]} />
// // //                                         <Legend verticalAlign="bottom" />
// // //                                         <Line type="monotone" dataKey={currentKey} name={`${option.label} (${option.unit || "value"})`}
// // //                                             stroke={option.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} connectNulls={false} />
// // //                                         {comparePrevious && (
// // //                                             <Line
// // //                                                 type="monotone"
// // //                                                 dataKey={previousKey}
// // //                                                 name={comparisonLabel}
// // //                                                 stroke={option.color}
// // //                                                 strokeOpacity={0.48}
// // //                                                 strokeWidth={2.2}
// // //                                                 dot={false}
// // //                                                 connectNulls={false}
// // //                                             />
// // //                                         )}
// // //                                         {granularity === "MONTHLY" && (
// // //                                             <Line
// // //                                                 type="monotone"
// // //                                                 dataKey={`previous_previous_metric_${selectedDetailParameter}`}
// // //                                                 name={previousPreviousLabel}
// // //                                                 stroke={option.color}
// // //                                                 strokeOpacity={0.85}
// // //                                                 strokeDasharray="2 5"
// // //                                                 strokeWidth={2}
// // //                                                 dot={false}
// // //                                                 connectNulls={false}
// // //                                             />
// // //                                         )}
// // //                                     </LineChart>
// // //                                     </ResponsiveContainer>
// // //                                 </div>
// // //                             </div>
// // //                         );
// // //                     })()}
// // //                 </section>
// // //             ) : (
// // //                 <>
// // //             <FilterDashboard
// // //                 initialValue={globalFilters}
// // //                 allowedHierarchies={allowedHierarchies}
// // //                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
// // //                 lockedValues={lockedValues}
// // //                 onFilterChange={handleFilterChange}
// // //             />

// // //             {activeModule === "comparison" && (
// // //                 <>
// // //                     <ACSpecificationComparison />
// // //                     <section className="analytics-builder">
// // //                         <div className="analytics-section-heading">
// // //                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
// // //                             <span>Select any number of parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
// // //                         </div>
// // //                         <div className="analytics-builder-grid">
// // //                             <div className="analytics-field analytics-field-wide">
// // //                                 <span>Parameters (select any)</span>
// // //                                 <div className="analytics-chips" role="group" aria-label="Parameters to compare">
// // //                                     {PARAMETER_OPTIONS.map((item) => {
// // //                                         const on = parameters.includes(item.value);
// // //                                         return (
// // //                                             <button
// // //                                                 key={item.value}
// // //                                                 type="button"
// // //                                                 className={`analytics-chip${on ? " active" : ""}`}
// // //                                                 aria-pressed={on}
// // //                                                 disabled={!on && parameters.length >= MAX_COMPARISON_PARAMETERS}
// // //                                                 onClick={() => toggleParameter(item.value)}
// // //                                             >
// // //                                                 {item.label}
// // //                                                 {item.unit && <small>{item.unit}</small>}
// // //                                             </button>
// // //                                         );
// // //                                     })}
// // //                                 </div>
// // //                             </div>

// // //                             <div className="analytics-field analytics-field-wide">
// // //                                 <span>Time period</span>

// // //                                 <div className="analytics-period-row">
// // //                                     {/* Monthly / Yearly */}
// // //                                     <div className="analytics-chips" role="group" aria-label="Period type">
// // //                                         {PERIOD_OPTIONS.map((item) => (
// // //                                             <button
// // //                                                 key={item.value}
// // //                                                 type="button"
// // //                                                 className={`analytics-chip${granularity === item.value ? " active" : ""}`}
// // //                                                 aria-pressed={granularity === item.value}
// // //                                                 onClick={() => setGranularity(item.value)}
// // //                                             >
// // //                                                 {item.label}
// // //                                             </button>
// // //                                         ))}
// // //                                     </div>

// // //                                     {/* Year */}
// // //                                     {/* <select
// // //                                         className="analytics-year-select"
// // //                                         value={year}
// // //                                         onChange={(event) => setYear(Number(event.target.value))}
// // //                                         aria-label="Year"
// // //                                     >
// // //                                         {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// // //                                     </select> */}
// // //                                 </div>

// // //                                 {/* Month chips – only for Monthly */}
// // //                                 {/* {granularity === "MONTHLY" && (
// // //                                     <div className="analytics-month-grid" role="group" aria-label="Month">
// // //                                         {MONTHS.map((name, index) => {
// // //                                             const value = index + 1;
// // //                                             const now = new Date();
// // //                                             const isFuture = year === now.getFullYear() && value > now.getMonth() + 1;
// // //                                             return (
// // //                                                 <button
// // //                                                     key={name}
// // //                                                     type="button"
// // //                                                     title={name}
// // //                                                     disabled={isFuture}
// // //                                                     className={`analytics-chip${month === value ? " active" : ""}`}
// // //                                                     aria-pressed={month === value}
// // //                                                     onClick={() => setMonth(value)}
// // //                                                 >
// // //                                                     {name.slice(0, 3)}
// // //                                                 </button>
// // //                                             );
// // //                                         })}
// // //                                     </div>
// // //                                 )} */}
// // //                             </div>

// // //                             <label className="analytics-field">
// // //                                 <span>Year</span>
// // //                                 <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
// // //                                     {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// // //                                 </select>
// // //                             </label>
// // //                             {granularity === "MONTHLY" && (
// // //                                 <label className="analytics-field">
// // //                                     <span>Month</span>
// // //                                     <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
// // //                                         {MONTHS.map((item, index) => <option key={item} value={index + 1}>{item}</option>)}
// // //                                     </select>
// // //                                 </label>
// // //                             )}
// // //                             {parameters.includes("energy_cost") && (
// // //                                 <label className="analytics-field">
// // //                                     <span>Tariff (₹ / kWh)</span>
// // //                                     <input type="number" min="0.01" step="0.01" value={tariff.trim()} onChange={(event) => setTariff(event.target.value)} placeholder="e.g. 7.50" />
// // //                                 </label>
// // //                             )}
// // //                             <label className="analytics-compare-toggle">
// // //                                 <input type="checkbox" checked={comparePrevious} onChange={(event) => setComparePrevious(event.target.checked)} />
// // //                                 <span>Compare with previous {granularity === "MONTHLY" ? "month" : "year"}</span>
// // //                             </label>
// // //                             <button className="analytics-generate-button" onClick={generateComparison} disabled={loading}>
// // //                                 {loading ? "Generating..." : "Generate Comparison"}
// // //                             </button>
// // //                         </div>
// // //                         <div className="analytics-period-caption">
// // //                             Selected: <strong>{periodLabel}</strong>
// // //                             {comparePrevious && <> <span>vs</span> Previous: <strong>{comparisonLabel}</strong></>}
// // //                         </div>
// // //                     </section>

// // //                     {error && <div className="analytics-error" role="alert">{error}</div>}
// // //                     {/* {loading && <div className="analytics-loading">Loading comparison data...</div>} */}
// // //                     {loading && <PageLoader card text="Loading comparison data…" />}

// // //                     {!loading && noDataAvailable && (
// // //                         <div className="dashboard-no-data">
// // //                             <div className="no-data-icon">📊</div>
// // //                             <h2>No Data Available</h2>
// // //                             <p>There is no data for the selected filters.</p>
// // //                         </div>
// // //                     )}

// // //                     {!loading && !noDataAvailable && analyticsData && (
// // //                         <>
// // //                         <section className="analytics-kpi-grid">
// // //                             <MetricCard 
// // //                                 label="Selected period (Energy Cons.)" 
// // //                                 value={summary.current_value} 
// // //                                 unit={selectedParameter.unit} 
// // //                                 detail={periodLabel} 
// // //                             />
// // //                             <MetricCard label="Previous period (Energy Cons.)" 
// // //                                 value={comparePrevious ? summary.previous_value : null} 
// // //                                 unit={selectedParameter.unit} 
// // //                                 detail={comparePrevious ? comparisonLabel : "Comparison disabled"} 
// // //                             />
// // //                             <MetricCard 
// // //                                 label="Difference"
// // //                                 value={comparePrevious ? summary.difference : null} 
// // //                                 unit={selectedParameter.unit} 
// // //                                 detail="Selected minus previous" 
// // //                             />
// // //                             <MetricCard 
// // //                                 label="Percentage change" 
// // //                                 value={comparePrevious ? summary.percentage_change : null} 
// // //                                 unit="%" detail="Compared with previous period" 
// // //                                 tone={Number(summary.percentage_change) > 0 ? "warning" : "positive"} 
// // //                             />
// // //                         </section>

// // //                         <div className="analytics-chart-grid">
// // //                             <ChartCard
// // //                                 title="Multi-parameter Trend Comparison (Daywise Avg. Of Parameters)"
// // //                                 subtitle="Original telemetry readings with independent Y-axes."
// // //                                 icon={TrendingUp}
// // //                             >
// // //                                 {multiParameterData.length ? (
// // //                                     <>
// // //                                         <div className="analytics-axis-legend">
// // //                                             {parameters.map((metric) => {
// // //                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // //                                                 return (
// // //                                                     <span key={metric}>
// // //                                                         <i style={{ backgroundColor: option?.color || "#475569" }} />
// // //                                                         <strong>{option?.label}</strong>
// // //                                                         {option?.unit ? ` (${option.unit})` : ""}
// // //                                                     </span>
// // //                                                 );
// // //                                             })}
// // //                                         </div>
// // //                                         {/* <button
// // //                                             type="button"
// // //                                             className="analytics-scan-details-link"
// // //                                             onClick={() => {
// // //                                                 setSelectedDetailParameter(parameters[0] || "energy");
// // //                                                 setShowParameterDetails(true);
// // //                                             }}
// // //                                         >
// // //                                             Scan in details
// // //                                             <span aria-hidden="true"> ↗</span>
// // //                                         </button> */}
// // //                                         <ResponsiveContainer width="100%" height={360}>
// // //                                             <LineChart
// // //                                                 data={multiParameterData}
// // //                                                 margin={{
// // //                                                     top: 18,
// // //                                                     // right: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
// // //                                                     // left: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
// // //                                                     right: parameters.length === 3 ? 12 : parameters.length === 2 ? 88 : 28,
// // //                                                     left: 12,
// // //                                                 bottom: 15,
// // //                                                 }}
// // //                                             >
// // //                                                 <CartesianGrid
// // //                                                     strokeDasharray="3 3"
// // //                                                     vertical={false}
// // //                                                     stroke="#e2e8f0"
// // //                                                 />

// // //                                                 <XAxis
// // //                                                     dataKey="label"
// // //                                                     tick={{ fontSize: 11, fill: "#64748b" }}
// // //                                                     axisLine={{ stroke: "#cbd5e1" }}
// // //                                                     tickLine={{ stroke: "#cbd5e1" }}
// // //                                                 />

// // //                                                 {parameters.map((metric, index) => {
// // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // //                                                     const axisId = `axis-${metric}`;
// // //                                                     const isRight = index % 2 === 1;
// // //                                                     const sideAxisIndex = Math.floor(index / 2);

// // //                                                     return (
// // //                                                         <YAxis
// // //                                                             key={axisId}
// // //                                                             yAxisId={axisId}
// // //                                                             orientation={isRight ? "right" : "left"}
// // //                                                             width={55}
// // //                                                             offset={sideAxisIndex * 58}
// // //                                                             domain={["auto", "auto"]}
// // //                                                             tick={{
// // //                                                                 fontSize: 11,
// // //                                                                 fontWeight: 650,
// // //                                                                 fill: option?.color || "#64748b",
// // //                                                             }}
// // //                                                             tickMargin={7}
// // //                                                             axisLine={{
// // //                                                                 stroke: option?.color || "#94a3b8",
// // //                                                                 strokeWidth: 1.5,
// // //                                                             }}
// // //                                                             tickLine={{
// // //                                                                 stroke: option?.color || "#94a3b8",
// // //                                                             }}
// // //                                                             label={{
// // //                                                                 value: option?.unit || option?.label,
// // //                                                                 angle: isRight ? 90 : -90,
// // //                                                                 position: isRight ? "insideRight" : "insideLeft",
// // //                                                                 offset: 18,
// // //                                                                 style: {
// // //                                                                     fill: option?.color || "#64748b",
// // //                                                                     fontSize: 13,
// // //                                                                     fontWeight: 800,
// // //                                                                     stroke: "#ffffff",
// // //                                                                     strokeWidth: 4,
// // //                                                                     paintOrder: "stroke",
// // //                                                                 },
// // //                                                             }}
// // //                                                         />
// // //                                                     );
// // //                                                 })}

// // //                                                 <Tooltip
// // //                                                     labelFormatter={(label) => `Time: ${label}`}
// // //                                                     contentStyle={{
// // //                                                         borderRadius: "10px",
// // //                                                         border: "1px solid #e2e8f0",
// // //                                                         boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
// // //                                                     }}
// // //                                                     formatter={(value, name, entry) => {
// // //                                                         const metricKey = String(entry?.dataKey || "").replace(/^(previous_metric_|metric_)/, "");
// // //                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metricKey);
// // //                                                         const formattedValue = value == null
// // //                                                             ? "No reading"
// // //                                                             : `${Number(value).toLocaleString("en-IN", {
// // //                                                                 maximumFractionDigits: 4,
// // //                                                             })} ${option?.unit || ""}`.trim();

// // //                                                         return [formattedValue, name];
// // //                                                     }}
// // //                                                 />

// // //                                                 <Legend />

// // //                                                 {parameters.flatMap((metric) => {
// // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // //                                                     const baseColor = option?.color || "#3182bd";
// // //                                                     const hasPrevious =
// // //                                                         comparePrevious &&
// // //                                                         multiParameterData.some((point) => point[`previous_metric_${metric}`] != null);

// // //                                                     const lines = [];

// // //                                                     // Previous month: same colour, light shade, same Y-axis
// // //                                                     if (hasPrevious) {
// // //                                                         lines.push(
// // //                                                             <Line
// // //                                                                 key={`previous_${metric}`}
// // //                                                                 yAxisId={`axis-${metric}`}
// // //                                                                 type="monotone"
// // //                                                                 dataKey={`previous_metric_${metric}`}
// // //                                                                 name={`${option?.label || metric} (${comparisonLabel})`}
// // //                                                                 stroke={lightShade(baseColor)}
// // //                                                                 strokeWidth={2}
// // //                                                                 dot={false}
// // //                                                                 activeDot={{
// // //                                                                     r: 4,
// // //                                                                     strokeWidth: 2,
// // //                                                                     fill: "#ffffff",
// // //                                                                 }}
// // //                                                                 connectNulls={false}
// // //                                                             />
// // //                                                         );
// // //                                                     }

// // //                                                     // Selected month
// // //                                                     lines.push(
// // //                                                         <Line
// // //                                                             key={metric}
// // //                                                             yAxisId={`axis-${metric}`}
// // //                                                             type="monotone"
// // //                                                             dataKey={`metric_${metric}`}
// // //                                                             name={hasPrevious ? `${option?.label || metric} (${periodLabel})` : (option?.label || metric)}
// // //                                                             stroke={baseColor}
// // //                                                             strokeWidth={2.5}
// // //                                                             dot={false}
// // //                                                             activeDot={{
// // //                                                                 r: 5,
// // //                                                                 strokeWidth: 2,
// // //                                                                 fill: "#ffffff",
// // //                                                             }}
// // //                                                             connectNulls={false}
// // //                                                         />
// // //                                                     );

// // //                                                     return lines;
// // //                                                 })}
// // //                                             </LineChart>
// // //                                         </ResponsiveContainer>
// // //                                     </>
// // //                                 ) : <p className="analytics-empty">No trend data available for the selected parameters.</p>}
// // //                             </ChartCard>

// // //                             <ChartCard title="Period Comparison" subtitle="Selected period vs previous period by location" icon={BarChart3}>
// // //                                 {periodComparison.length ? (
// // //                                     <ResponsiveContainer width="100%" height={310}>
// // //                                         <BarChart data={periodComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // //                                             <CartesianGrid 
// // //                                                 strokeDasharray="3 3" 
// // //                                                 vertical={false} 
// // //                                             />
// // //                                             <XAxis 
// // //                                                 dataKey="label" 
// // //                                                 angle={-25} 
// // //                                                 textAnchor="end" 
// // //                                                 interval={0} 
// // //                                                 height={45} 
// // //                                             />
// // //                                             <YAxis />
// // //                                             {/* <YAxis
// // //                                                 domain={[0, (dataMax) => getYAxisDomain(dataMax, 100)]}
// // //                                                 allowDataOverflow={false}
// // //                                             /> */}
// // //                                             <Tooltip
// // //                                                 shared={true}
// // //                                                 formatter={(value, name) => [
// // //                                                     `${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`,
// // //                                                     name
// // //                                                 ]}
// // //                                             />
// // //                                             <Legend />
// // //                                             <Bar
// // //                                                 dataKey="current"
// // //                                                 name={periodLabel}
// // //                                                 fill="#3182BD"
// // //                                                 barSize={comparePrevious ? 30 : 48}
// // //                                                 radius={[5, 5, 0, 0]}
// // //                                             />

// // //                                             {comparePrevious && (
// // //                                                 <Bar
// // //                                                     dataKey="previous"
// // //                                                     name={comparisonLabel}
// // //                                                     fill="#94a3b8"
// // //                                                     barSize={30}
// // //                                                     radius={[5, 5, 0, 0]}
// // //                                                 />
// // //                                             )}
// // //                                         </BarChart>
// // //                                     </ResponsiveContainer>
// // //                                 ) : <p className="analytics-empty">No location comparison data for this selection.</p>}
// // //                             </ChartCard>

// // //                             {/* <ChartCard title="Period Trend" subtitle={granularity === "MONTHLY" ? "Daily values across both months" : "Monthly values across both years"} icon={TrendingUp}>
// // //                                 {trend.length ? (
// // //                                     <ResponsiveContainer width="100%" height={310}>
// // //                                         <LineChart data={trend} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // //                                             <CartesianGrid 
// // //                                                 strokeDasharray="3 3" 
// // //                                                 vertical={false} 
// // //                                             />
// // //                                             <XAxis dataKey="label" />
// // //                                             <YAxis />
// // //                                             <Tooltip />
// // //                                             <Legend />
// // //                                             <Line 
// // //                                                 type="monotone" 
// // //                                                 dataKey="current" 
// // //                                                 name={periodLabel} 
// // //                                                 stroke="#3182BD" 
// // //                                                 strokeWidth={2.5} 
// // //                                                 dot={false} 
// // //                                                 connectNulls={false} 
// // //                                             />
// // //                                             {comparePrevious && 
// // //                                                 <Line 
// // //                                                     type="monotone" 
// // //                                                     dataKey="previous" 
// // //                                                     name={comparisonLabel} 
// // //                                                     stroke="#94a3b8" 
// // //                                                     strokeWidth={2.5} 
// // //                                                     dot={false} 
// // //                                                     connectNulls={false} 
// // //                                                 />
// // //                                             }
// // //                                         </LineChart>
// // //                                     </ResponsiveContainer>
// // //                                 ) : <p className="analytics-empty">No trend data for this selection.</p>}
// // //                             </ChartCard> */}

// // //                             <ChartCard title="Location-wise Comparison" subtitle="Breakdown for the selected period" icon={MapPin}>
// // //                                 {locationComparison.length ? (
// // //                                     <ResponsiveContainer width="100%" height={310}>
// // //                                         <BarChart data={locationComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// // //                                             <CartesianGrid 
// // //                                                 strokeDasharray="3 3" 
// // //                                                 vertical={false} 
// // //                                             />
// // //                                             <XAxis 
// // //                                                 dataKey="label" 
// // //                                                 angle={-25} 
// // //                                                 textAnchor="end" 
// // //                                                 interval={0} 
// // //                                                 height={45} 
// // //                                             />
// // //                                             <YAxis />
// // //                                             <Tooltip 
// // //                                                 formatter={(value) => [`${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`, 
// // //                                                 selectedParameter.label]} 
// // //                                             />
// // //                                             <Bar
// // //                                                 dataKey="value"
// // //                                                 name={selectedParameter.label}
// // //                                                 fill="#0f989f"
// // //                                                 barSize={48}
// // //                                                 radius={[5, 5, 0, 0]}
// // //                                             />
// // //                                             <Legend />

// // //                                         </BarChart>
// // //                                     </ResponsiveContainer>
// // //                                 ) : <p className="analytics-empty">No location breakdown available.</p>}
// // //                             </ChartCard>
// // //                         </div>
// // //                         {analyticsData.meta?.note && <p className="analytics-data-note">{analyticsData.meta.note}</p>}
// // //                         </>
// // //                     )}

// // //                     {!hasGenerated && !loading && (
// // //                         <div className="analytics-empty-state">
// // //                             <BarChart3 size={34} />
// // //                             <h3>Build your comparison</h3>
// // //                             <p>Choose any telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
// // //                         </div>
// // //                     )}
// // //                 </>
// // //             )}

// // //             {activeModule === "alerts" && (
// // //                 <section className="analytics-placeholder trends-panel">
// // //                     <div className="analytics-placeholder-icon"><AlertCircle size={28} /></div>
// // //                     <h2>Alerts analytics</h2>
// // //                     <p>This module will use the selected dashboard filters to show energy spikes, abnormal readings, and device communication alerts.</p>
// // //                     <span className="analytics-coming-soon">Module coming next</span>
// // //                 </section>
// // //             )}
// // //             {activeModule === "utilization" && (
// // //                 <section className="analytics-placeholder trends-panel">
// // //                     <div className="analytics-placeholder-icon"><Zap size={28} /></div>
// // //                     <h2>On/Off utilization</h2>
// // //                     <p>This module will use the selected dashboard filters to show AC operating hours, idle hours, and utilization percentages.</p>
// // //                     <span className="analytics-coming-soon">Module coming next</span>
// // //                 </section>
// // //             )}
// // //             </>
// // //         )}
// // //         </main>
// // //     );
// // // }

// // // export default Analytics;



// // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // import {
// //     ResponsiveContainer,
// //     BarChart,
// //     Bar,
// //     LineChart,
// //     Line,
// //     CartesianGrid,
// //     XAxis,
// //     YAxis,
// //     Tooltip,
// //     Legend,
// // } from "recharts";
// // import { RefreshCw, BarChart3, TrendingUp, MapPin, ChartNoAxesCombined, AlertCircle, Zap } from "lucide-react";

// // import FilterDashboard from "./Organization/FilterDashboard";
// // import { useAuth } from "./Layout/AuthContext";
// // import "../Second_Person/Frontend/Trends.css";
// // import "./Analytics.css";
// // import PageLoader from "./Layout/PageLoader";

// // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // const PARAMETER_OPTIONS = [
// //     { value: "energy", label: "Energy Consumption", unit: "kWh", color: "#1d4ed8" },
// //     { value: "energy_cost", label: "Energy Cost", unit: "₹", color: "#15803d" },
// //     { value: "power", label: "Active Power", unit: "kW", color: "#ea580c" },
// //     { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
// //     { value: "current", label: "Current", unit: "A", color: "#dc2626" },
// //     { value: "temperature", label: "Temperature", unit: "°C", color: "#db2777" },
// //     { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
// //     { value: "frequency", label: "Frequency", unit: "Hz", color: "#a16207" },
// //     { value: "power_factor", label: "Power Factor", unit: "", color: "#334155" },
// // ];

// // // Same colour as the parameter, mixed with white: used for the previous-month line.
// // const lightShade = (hex, amount = 0.55) => {
// //     const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
// //     if (!match) return "#cbd5e1";
// //     const value = parseInt(match[1], 16);
// //     const mix = (channel) => Math.round(channel + (255 - channel) * amount);
// //     return `#${[(value >> 16) & 255, (value >> 8) & 255, value & 255]
// //         .map((c) => mix(c).toString(16).padStart(2, "0"))
// //         .join("")}`;
// // };

// // const MONTHS = [
// //     "January", "February", "March", "April", "May", "June",
// //     "July", "August", "September", "October", "November", "December",
// // ];

// // const MAX_COMPARISON_PARAMETERS = PARAMETER_OPTIONS.length;

// // const PERIOD_OPTIONS = [
// //     { value: "MONTHLY", label: "Monthly" },
// //     { value: "YEARLY", label: "Yearly" },
// // ];

// // const tokenFromStorage = () => {
// //     const keys = ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"];
// //     for (const storage of [window.localStorage, window.sessionStorage]) {
// //         for (const key of keys) {
// //         const value = storage.getItem(key);
// //         if (value) return value;
// //         }
// //     }
// //     return null;
// // };

// // const normalizeFilters = (filters = {}) => {
// //     const normalized = { ...filters };
// //     Object.keys(normalized).forEach((key) => {
// //         if (normalized[key] === "" || normalized[key] == null) delete normalized[key];
// //     });
// //     return normalized;
// // };

// // function getFilterAccess(user) {
// //   const role = String(user?.role || "").toUpperCase();
// //   const hierarchy = String(
// //     user?.customer_hierarchy_type || user?.customer?.hierarchy_type || "GEOGRAPHICAL"
// //   ).toUpperCase();
// //   const isOrgAdmin = ["ORG_SUPER_ADMIN", "SUPER_ADMIN"].includes(role);
// //   const allowedHierarchies = isOrgAdmin
// //     ? ["GEOGRAPHICAL", "ZONAL"]
// //     : (["GEOGRAPHICAL", "ZONAL"].includes(hierarchy) ? [hierarchy] : ["GEOGRAPHICAL"]);
// //   const lockedValues = {};

// //   if (["BR_ADMIN", "ADMIN", "ENGINEER"].includes(role)) {
// //     if (hierarchy === "GEOGRAPHICAL") {
// //       const state = user?.state_name || user?.state?.name;
// //       if (state) lockedValues.state = state;
// //     } else {
// //       const zone = user?.zone_name || user?.zone?.name;
// //       if (zone) lockedValues.zone = zone;
// //     }
// //   }
// //   if (role === "ENGINEER") {
// //     const branch = user?.branch_name || user?.branch?.name;
// //     if (branch) lockedValues.branch = branch;
// //   }
// //   return { allowedHierarchies, lockedValues };
// // }

// // function MetricCard({ label, value, unit, detail, tone }) {
// //   return (
// //     <div className={`analytics-metric-card ${tone || ""}`}>
// //       <span className="analytics-muted">{label}</span>
// //       <strong>{value == null ? "—" : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
// //       <span className="analytics-card-unit">{unit || ""}</span>
// //       {detail && <small>{detail}</small>}
// //     </div>
// //   );
// // }

// // function ChartCard({ title, subtitle, icon: Icon, children }) {
// //     return (
// //         <section className="analytics-chart-card">
// //         <div className="analytics-chart-heading">
// //             <div className="analytics-chart-title">
// //             {Icon && <Icon size={18} />}
// //             <div>
// //                 <h3>{title}</h3>
// //                 {subtitle && <p>{subtitle}</p>}
// //             </div>
// //             </div>
// //         </div>
// //         {children}
// //         </section>
// //     );
// // }

// // const getYAxisDomain = (dataMax, baseline = 100) => {
// //     if (!Number.isFinite(dataMax)) return baseline;

// //     return Math.max(
// //         baseline,
// //         Math.ceil((dataMax * 1.1) / baseline) * baseline
// //     );
// // };


// // const AC_SPEC_FIELDS = [
// //     { key: "manufacturer", label: "Manufacturer / Brand", group: "General", type: "text" },
// //     { key: "model_number", label: "Model Number", group: "General", type: "text" },
// //     { key: "ac_type", label: "AC Type", group: "General", type: "text" },
// //     { key: "compressor_technology", label: "Compressor Technology", group: "Compressor", type: "text" },
// //     { key: "rated_cooling_capacity_w", label: "Rated Cooling Capacity", unit: "W", group: "Cooling & Electrical", type: "number", better: "higher" },
// //     { key: "rated_input_power_w", label: "Rated Input Power", unit: "W", group: "Cooling & Electrical", type: "number", better: "lower" },
// //     { key: "iseer_rating", label: "ISEER Rating", group: "Energy Efficiency", type: "number", better: "higher" },
// //     { key: "bee_star_rating", label: "BEE Star Rating", unit: "Stars", group: "Energy Efficiency", type: "number", better: "higher" },
// //     { key: "bee_label_year", label: "BEE Label Validity Year", group: "BEE Certification", type: "number", better: "higher" },
// //     { key: "annual_energy_consumption_kwh", label: "Annual Energy Consumption", unit: "kWh", group: "Energy Consumption", type: "number", better: "lower" },
// // ];

// // const acDeviceLabel = (device) =>
// //     device?.ac_id || device?.device_name || device?.name || `AC #${device?.id ?? "—"}`;

// // const acSpecValue = (device, field) => {
// //     const value = device?.[field.key];
// //     if (value === null || value === undefined || String(value).trim() === "") return null;
// //     if (field.type === "number") {
// //         const parsed = typeof value === "number" ? value : Number.parseFloat(String(value).replace(/,/g, ""));
// //         return Number.isFinite(parsed) ? parsed : null;
// //     }
// //     return String(value);
// // };


// // const acFilterValue = (device, keys) => {
// //     for (const key of keys) {
// //         const value = key.split(".").reduce((current, part) => current?.[part], device);
// //         if (value !== undefined && value !== null && String(value).trim() !== "") return String(value);
// //     }
// //     return "";
// // };
// // const uniqueOptions = (items) => [...new Set(items.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

// // function ACSpecificationComparison() {
// //     const [devices, setDevices] = useState([]);
// //     const [loadingDevices, setLoadingDevices] = useState(true);
// //     const [deviceError, setDeviceError] = useState("");
// //     const [filters, setFilters] = useState({
// //         manufacturer: "", model: "", tonnage: "", compressor: "",
// //     });
// //     const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);

// //     useEffect(() => {
// //         let cancelled = false;
// //         const loadDevices = async () => {
// //             setLoadingDevices(true);
// //             setDeviceError("");
// //             try {
// //                 const token = tokenFromStorage();
// //                 const headers = {
// //                     Accept: "application/json",
// //                     ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// //                 };
// //                 const response = await fetch(`${API_ROOT}/devices/`, {
// //                     method: "GET", headers, cache: "no-store",
// //                 });
// //                 const payload = await response.json().catch(() => ({}));
// //                 if (!response.ok) throw new Error(payload?.message || payload?.detail || `Unable to load AC devices (${response.status}).`);
// //                 const rows = Array.isArray(payload) ? payload
// //                     : Array.isArray(payload?.data) ? payload.data
// //                     : Array.isArray(payload?.results) ? payload.results : [];
// //                 if (!cancelled) setDevices(rows);
// //             } catch (error) {
// //                 if (!cancelled) setDeviceError(error.message || "Unable to load AC devices.");
// //             } finally {
// //                 if (!cancelled) setLoadingDevices(false);
// //             }
// //         };
// //         loadDevices();
// //         return () => { cancelled = true; };
// //     }, []);

// //     const fields = {
// //         manufacturer: ["manufacturer"],
// //         model: ["model_number"],
// //         tonnage: ["capacity_ton", "tonnage", "ac_tonnage"],
// //         compressor: ["compressor_technology"],
// //     };
// //     const labelFor = (device, key) => acFilterValue(device, fields[key]);
// //     const matchingBy = (keys) => devices.filter((device) =>
// //         keys.every((key) => !filters[key] || labelFor(device, key) === filters[key])
// //     );

// //     const manufacturerOptions = uniqueOptions(devices.map((device) => labelFor(device, "manufacturer")));
// //     const modelOptions = uniqueOptions(matchingBy(["manufacturer"]).map((device) => labelFor(device, "model")));
// //     const tonnageOptions = uniqueOptions(matchingBy(["manufacturer", "model"]).map((device) => labelFor(device, "tonnage")));
// //     const compressorOptions = uniqueOptions(matchingBy(["manufacturer", "model", "tonnage"]).map((device) => labelFor(device, "compressor")));

// //     const filteredDevices = devices.filter((device) =>
// //         Object.keys(filters).every((key) => !filters[key] || labelFor(device, key) === filters[key])
// //     );
// //     const selectedDevices = filteredDevices;

// //     const updateFilter = (key, value) => {
// //         const order = ["manufacturer", "model", "tonnage", "compressor"];
// //         const index = order.indexOf(key);
// //         setFilters((previous) => {
// //             const next = { ...previous, [key]: value };
// //             order.slice(index + 1).forEach((dependent) => { next[dependent] = ""; });
// //             return next;
// //         });
// //     };

// //     const rows = AC_SPEC_FIELDS.map((field) => {
// //         const values = selectedDevices.map((device) => ({ device, value: acSpecValue(device, field) }));
// //         const comparable = values.filter(({ value }) => typeof value === "number");
// //         const bestValue = comparable.length && field.better
// //             ? (field.better === "higher" ? Math.max(...comparable.map((item) => item.value)) : Math.min(...comparable.map((item) => item.value)))
// //             : null;
// //         const distinctValues = new Set(values.filter((item) => item.value !== null).map((item) => String(item.value)));
// //         return { field, values, bestValue, differs: distinctValues.size > 1 };
// //     }).filter((row) => !showOnlyDifferences || row.differs);

// //     const formatValue = (value, field) => {
// //         if (value === null) return "Not specified";
// //         const formatted = typeof value === "number" ? value.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : value;
// //         return field.unit ? `${formatted} ${field.unit}` : formatted;
// //     };
// //     const filterSelect = (key, label, options, disabled = false) => (
// //         <label className="ac-spec-filter">
// //             <span>{label}</span>
// //             <select value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)} disabled={disabled}>
// //                 <option value="">All {label}</option>
// //                 {options.map((option) => <option key={option} value={option}>{option}</option>)}
// //             </select>
// //         </label>
// //     );

// //     return (
// //         <section className="ac-spec-compare">
// //             <div className="ac-spec-heading">
// //                 <div>
// //                     <h2>AC-to-AC Performance Comparison</h2>
// //                     <p>Compare all accessible ACs across customers and branches without exposing customer or branch details.</p>
// //                 </div>
// //                 <span className="ac-spec-count">{selectedDevices.length} matching ACs</span>
// //             </div>

// //             <div className="ac-spec-select-panel">
// //                 <div className="ac-spec-filter-grid">
// //                     {filterSelect("manufacturer", "Manufacturer", manufacturerOptions)}
// //                     {filterSelect("model", "Model", modelOptions)}
// //                     {filterSelect("tonnage", "Tonnage", tonnageOptions)}
// //                     {filterSelect("compressor", "Compressor Technology", compressorOptions)}
// //                 </div>
// //                 <div className="ac-spec-filter-actions">
// //                     <span>Every AC matching these filters is included automatically. No individual AC selection is required.</span>
// //                     <button type="button" onClick={() => { setFilters({ manufacturer:"", model:"", tonnage:"", compressor:"" }); }}>Clear filters</button>
// //                 </div>
// //                 {loadingDevices ? <p className="ac-spec-message">Loading registered AC devices...</p> :
// //                     deviceError ? <p className="ac-spec-error">{deviceError}</p> : null}
// //             </div>

// //             {selectedDevices.length < 2 ? (
// //                 <div className="ac-spec-empty">
// //                     <strong>{selectedDevices.length === 0 ? "No matching ACs found" : "Only one matching AC found"}</strong>
// //                     <span>Adjust the manufacturer, model, tonnage or compressor filters to include at least two ACs.</span>
// //                 </div>
// //             ) : (
// //                 <>
// //                     <div className="ac-spec-table-toolbar">
// //                         <div><strong>Specification comparison matrix</strong><span>All ACs matching the selected filters are compared together. Green highlights the best numeric value among the matching ACs.</span></div>
// //                         <label><input type="checkbox" checked={showOnlyDifferences} onChange={(event) => setShowOnlyDifferences(event.target.checked)} /> Show only different parameters</label>
// //                     </div>
// //                     <div className="ac-spec-table-wrap">
// //                         <table className="ac-spec-table">
// //                             <thead><tr>
// //                                 <th className="ac-spec-sticky-col">Characteristics</th>
// //                                 {selectedDevices.map((device) => <th key={String(device.id ?? device.ac_id)}><strong>{acDeviceLabel(device)}</strong><small>{[device.manufacturer, device.model_number, labelFor(device, "tonnage") ? `${labelFor(device, "tonnage")} Ton` : ""].filter(Boolean).join(" · ")}</small></th>)}
// //                             </tr></thead>
// //                             <tbody>
// //                                 {rows.map(({ field, values, bestValue }) => (
// //                                     <tr key={field.key}>
// //                                         <th className="ac-spec-sticky-col"><span>{field.label}</span><small className="ac-spec-group-label">{field.group}</small>{field.better && <small>{field.better === "higher" ? "Higher is better" : "Lower is better"}</small>}</th>
// //                                         {values.map(({ device, value }) => {
// //                                             const isBest = field.better && typeof value === "number" && value === bestValue;
// //                                             return <td key={String(device.id ?? device.ac_id)} className={isBest ? "best-value" : ""}>
// //                                                 <strong>{formatValue(value, field)}</strong>
// //                                                 {isBest && <small className="ac-spec-best-label">Best value</small>}
// //                                             </td>;
// //                                         })}
// //                                     </tr>
// //                                 ))}
// //                                 {!rows.length && <tr><td colSpan={selectedDevices.length + 1} className="ac-spec-no-difference">No differing values found for the selected parameters.</td></tr>}
// //                             </tbody>
// //                         </table>
// //                     </div>
// //                 </>
// //             )}
// //         </section>
// //     );
// // }

// // function Analytics() {
// //     const { user } = useAuth();
// //     const { allowedHierarchies, lockedValues } = useMemo(() => getFilterAccess(user), [user]);
// //     const defaultHierarchy = allowedHierarchies[0] || "GEOGRAPHICAL";

// //     const [globalFilters, setGlobalFilters] = useState({ hierarchy: defaultHierarchy });
// //     const [activeModule, setActiveModule] = useState("comparison");
    
// //     const [granularity, setGranularity] = useState("MONTHLY");
// //     const [year, setYear] = useState(new Date().getFullYear());
// //     const [month, setMonth] = useState(new Date().getMonth() + 1);
// //     const [comparePrevious, setComparePrevious] = useState(true);
// //     const [tariff, setTariff] = useState(" ");
// //     const [analyticsData, setAnalyticsData] = useState(null);
// //     const [multiParameterData, setMultiParameterData] = useState([]);
// //     const [showParameterDetails, setShowParameterDetails] = useState(false);
// //     const [selectedDetailParameter, setSelectedDetailParameter] = useState("energy");
// //     const [expandedMetric, setExpandedMetric] = useState(null);
// //     const [detailZoom, setDetailZoom] = useState({ start: 0, end: 0 });
// //     const [loading, setLoading] = useState(false);
// //     const [error, setError] = useState("");
// //     const [hasGenerated, setHasGenerated] = useState(false);
// //     const [noDataAvailable, setNoDataAvailable] = useState(false);

// //     const [parameters, setParameters] = useState(["energy"]);

// //     const selectedParameter =
// //         PARAMETER_OPTIONS.find((item) => item.value === parameters[0]) || PARAMETER_OPTIONS[0];
// //     const parameter = selectedParameter.value;
    
// //     const yearOptions = useMemo(() => {
// //         const currentYear = new Date().getFullYear();
// //         return Array.from({ length: Math.max(5, currentYear - 2020 + 1) }, (_, index) => currentYear - index);
// //     }, []);

// //     const toggleParameter = useCallback((value) => {
// //         setParameters((prev) => {
// //             if (prev.includes(value)) {
// //                 return prev.length > 1 ? prev.filter((v) => v !== value) : prev;
// //             }
// //             if (prev.length >= MAX_COMPARISON_PARAMETERS) return prev;
// //             return [...prev, value];
// //         });
// //     }, []);

// //     const handleFilterChange = useCallback((nextFilters) => {
// //         setGlobalFilters((previous) => ({ ...previous, ...nextFilters }));
// //     }, []);

// //     const generateComparison = useCallback(async () => {
// //         if (parameters.includes("energy_cost") && !(Number(tariff) > 0)) {
// //             setError("Enter a valid electricity tariff (₹ per kWh) to calculate energy cost.");
// //             return;
// //         }

// //         setLoading(true);
// //         setError("");
// //         setNoDataAvailable(false);
// //         setHasGenerated(true);

// //         const baseParams = new URLSearchParams();
// //         Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
// //             baseParams.set(key, String(value));
// //         });
// //         baseParams.set("granularity", granularity);
// //         baseParams.set("year", String(year));
// //         if (granularity === "MONTHLY") baseParams.set("month", String(month));
// //         baseParams.set("compare_previous", comparePrevious ? "true" : "false");
// //         if (parameters.includes("energy_cost")) {
// //             baseParams.set("tariff_per_kwh", String(Number(tariff)));
// //         }

// //         try {
// //             const token = tokenFromStorage();
// //             const headers = {
// //                 Accept: "application/json",
// //                 ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// //             };

// //             // The existing backend endpoint accepts one parameter per request.
// //             // Fetch each selected metric independently, then align its original
// //             // values by the shared time-bucket label for the multi-axis chart.
// //             const results = await Promise.all(parameters.map(async (metric) => {
// //                 // Request 1: selected month and its previous month.
// //                 const currentQuery = new URLSearchParams(baseParams);
// //                 currentQuery.set("parameter", metric);

// //                 const currentResponse = await fetch(
// //                     `${API_ROOT}/analytics/comparison/?${currentQuery.toString()}`,
// //                     { method: "GET", headers }
// //                 );
// //                 const result = await currentResponse.json();

// //                 if (!currentResponse.ok) {
// //                     throw new Error(result?.message || `Unable to load ${metric} analytics.`);
// //                 }

// //                 // Request 2: previous month and the month before it.
// //                 // Its "previous" series supplies the third line in the chart.
// //                 let previousPreviousResult = null;

// //                 if (granularity === "MONTHLY") {
// //                     const previousMonthDate = new Date(year, month - 2, 1);
// //                     const previousMonthQuery = new URLSearchParams(baseParams);

// //                     previousMonthQuery.set("parameter", metric);
// //                     previousMonthQuery.set("year", String(previousMonthDate.getFullYear()));
// //                     previousMonthQuery.set("month", String(previousMonthDate.getMonth() + 1));
// //                     previousMonthQuery.set("compare_previous", "true");

// //                     const previousMonthResponse = await fetch(
// //                         `${API_ROOT}/analytics/comparison/?${previousMonthQuery.toString()}`,
// //                         { method: "GET", headers }
// //                     );
// //                     previousPreviousResult = await previousMonthResponse.json();

// //                     if (!previousMonthResponse.ok) {
// //                         throw new Error(
// //                             previousPreviousResult?.message ||
// //                             `Unable to load the third-month ${metric} analytics.`
// //                         );
// //                     }
// //                 }

// //                 return { metric, result, previousPreviousResult };
// //             }));

// //             const primaryResult = results[0]?.result || null;
// //             setAnalyticsData(primaryResult);

// //             const merged = new Map();

// //             results.forEach(({ metric, result, previousPreviousResult }) => {
// //                 (result?.trend || []).forEach((point) => {
// //                     if (!merged.has(point.label)) {
// //                         merged.set(point.label, { label: point.label });
// //                     }

// //                     const row = merged.get(point.label);
// //                     row[`metric_${metric}`] = point.current;
// //                     row[`previous_metric_${metric}`] = point.previous;
// //                 });

// //                 (previousPreviousResult?.trend || []).forEach((point) => {
// //                     if (!merged.has(point.label)) {
// //                         merged.set(point.label, { label: point.label });
// //                     }

// //                     merged.get(point.label)[`previous_previous_metric_${metric}`] =
// //                         point.previous;
// //                 });
// //             });

// //             setMultiParameterData(Array.from(merged.values()));

// //             const unavailable = results
// //                 .filter(({ result }) => result?.meta?.has_data === false)
// //                 .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
// //             if (unavailable.length === parameters.length) {
// //                 // This also covers hierarchy filters that contain no assigned AC devices.
// //                 setNoDataAvailable(true);
// //                 setError("");
// //             } else if (unavailable.length) {
// //                 setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
// //             }
// //         } catch (requestError) {
// //             setError(requestError.message || "Unable to load analytics.");
// //             setAnalyticsData(null);
// //             setMultiParameterData([]);
// //             setNoDataAvailable(false);
// //         } finally {
// //             setLoading(false);
// //         }
// //     }, [globalFilters, parameters, parameter, granularity, year, month, comparePrevious, tariff]);

// //     useEffect(() => {
// //         if (!hasGenerated) return;
// //         generateComparison();
// //     }, [parameter]);

// //     const periodLabel = granularity === "MONTHLY"
// //         ? `${MONTHS[month - 1]} ${year}`
// //         : String(year);

// //     const comparisonLabel = granularity === "MONTHLY"
// //         ? `${MONTHS[(month + 10) % 12]} ${month === 1 ? year - 1 : year}`
// //         : String(year - 1);

// //     const previousPreviousDate = new Date(year, month - 3, 1);
// //     const previousPreviousLabel = granularity === "MONTHLY"
// //         ? `${MONTHS[previousPreviousDate.getMonth()]} ${previousPreviousDate.getFullYear()}`
// //         : String(year - 2);

// //     const guideOption =
// //         PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];

// //     const periodComparison = analyticsData?.period_comparison || [];
// //     const trend = analyticsData?.trend || [];
// //     const locationComparison = analyticsData?.location_comparison || [];
// //     const summary = analyticsData?.summary || {};

// //     return (
// //         <main className={`analytics-page${showParameterDetails ? " analytics-details-page-mode" : ""}`}>
// //             {!showParameterDetails && <header className="analytics-page-header">
// //                 <nav className="analytics-module-tabs" aria-label="Analytics modules">
// //                     <button className={activeModule === "comparison" ? "active" : ""} onClick={() => setActiveModule("comparison")}>
// //                         <BarChart3 size={17} /> Comparison
// //                     </button>
// //                     <button className={activeModule === "alerts" ? "active" : ""} onClick={() => setActiveModule("alerts")}>
// //                         <TrendingUp size={17} /> Alerts
// //                     </button>
// //                 </nav>
// //                 <button className="analytics-refresh-button" onClick={generateComparison} disabled={loading || !hasGenerated}>
// //                     <RefreshCw size={16} /> {loading ? "Refreshing…" : "Refresh data"}
// //                 </button>
// //             </header>}

// //             {showParameterDetails ? (
// //                 <section className="analytics-full-detail-view">
// //                     <div className="analytics-full-detail-toolbar">
// //                         <div>
// //                             <h2>Parameter trend details</h2>
// //                             <p>{periodLabel} · {comparisonLabel} · {previousPreviousLabel}</p>
// //                         </div>
// //                         <div className="analytics-full-detail-actions">
// //                             <div
// //                                 className="analytics-line-guide"
// //                                 aria-label="Trend line guide"
// //                                 style={{ "--guide-color": guideOption.color }}
// //                             >
// //                                 <span className="analytics-line-guide-item">
// //                                     <i className="analytics-line-guide-sample" />
// //                                     <span>Current <strong>{periodLabel}</strong></span>
// //                                 </span>
// //                                 {comparePrevious && (
// //                                     <span className="analytics-line-guide-item">
// //                                         <i className="analytics-line-guide-sample is-light" />
// //                                         <span>Previous <strong>{comparisonLabel}</strong></span>
// //                                     </span>
// //                                 )}
// //                                 {granularity === "MONTHLY" && (
// //                                     <span className="analytics-line-guide-item">
// //                                         <i className="analytics-line-guide-sample is-dotted" />
// //                                         <span>Two months back <strong>{previousPreviousLabel}</strong></span>
// //                                     </span>
// //                                 )}
// //                             </div>
// //                             <button type="button" onClick={() => setShowParameterDetails(false)} aria-label="Close detailed view">×</button>
// //                         </div>
// //                     </div>
// //                     <div className="analytics-detail-parameter-tabs" role="tablist" aria-label="Select parameter">
// //                         {parameters.map((metric) => {
// //                             const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// //                             return (
// //                                 <button type="button" role="tab" aria-selected={selectedDetailParameter === metric}
// //                                     className={selectedDetailParameter === metric ? "active" : ""} key={metric}
// //                                     onClick={() => setSelectedDetailParameter(metric)}>
// //                                     {option?.label || metric}
// //                                 </button>
// //                             );
// //                         })}
// //                     </div>
// //                     {(() => {
// //                         const option = PARAMETER_OPTIONS.find((item) => item.value === selectedDetailParameter) || PARAMETER_OPTIONS[0];
// //                         const currentKey = `metric_${selectedDetailParameter}`;
// //                         const previousKey = `previous_metric_${selectedDetailParameter}`;
// //                         return (
// //                             <div
// //                                 className="analytics-detail-content"
// //                                 style={{
// //                                     position: "relative",
// //                                     display: "block",
// //                                     width: "100%",
// //                                 }}
// //                             >
// //                                 <div
// //                                     className="analytics-full-detail-chart"
// //                                     style={{ minWidth: 0, width: "100%" }}
// //                                 >
// //                                     <div className="analytics-full-detail-chart-heading">
// //                                         <strong>{option.label}</strong>
// //                                     </div>
// //                                     <ResponsiveContainer width="100%" height="100%">
// //                                     <LineChart data={multiParameterData} margin={{ top: 10, right: 28, left: 0, bottom: 6 }}>
// //                                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
// //                                         <XAxis dataKey="label" 
// //                                         tick={{ fontSize: 12, fill: "#64748b" }} 
// //                                         // minTickGap={24}
// //                                         label={{ value: "Date / Time", position: "insideBottom", offset: -2 }}
// //                                         />
// //                                         <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#64748b" }}
// //                                             label={{ style: { color: option.color }, value: option.unit || option.label, angle: -90, position: "insideLeft" }} 
// //                                             />
// //                                         <Tooltip labelFormatter={(label) => `Time: ${label}`}
// //                                             formatter={(value, name) => [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option.unit || ""}`, name]} />
// //                                         <Legend verticalAlign="bottom" />
// //                                         <Line type="monotone" dataKey={currentKey} name={`${option.label} (${option.unit || "value"})`}
// //                                             stroke={option.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} connectNulls={false} />
// //                                         {comparePrevious && (
// //                                             <Line
// //                                                 type="monotone"
// //                                                 dataKey={previousKey}
// //                                                 name={comparisonLabel}
// //                                                 stroke={option.color}
// //                                                 strokeOpacity={0.48}
// //                                                 strokeWidth={2.2}
// //                                                 dot={false}
// //                                                 connectNulls={false}
// //                                             />
// //                                         )}
// //                                         {granularity === "MONTHLY" && (
// //                                             <Line
// //                                                 type="monotone"
// //                                                 dataKey={`previous_previous_metric_${selectedDetailParameter}`}
// //                                                 name={previousPreviousLabel}
// //                                                 stroke={option.color}
// //                                                 strokeOpacity={0.85}
// //                                                 strokeDasharray="2 5"
// //                                                 strokeWidth={2}
// //                                                 dot={false}
// //                                                 connectNulls={false}
// //                                             />
// //                                         )}
// //                                     </LineChart>
// //                                     </ResponsiveContainer>
// //                                 </div>
// //                             </div>
// //                         );
// //                     })()}
// //                 </section>
// //             ) : (
// //                 <>
// //             <FilterDashboard
// //                 initialValue={globalFilters}
// //                 allowedHierarchies={allowedHierarchies}
// //                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
// //                 lockedValues={lockedValues}
// //                 onFilterChange={handleFilterChange}
// //             />

// //             {activeModule === "comparison" && (
// //                 <>
// //                     <ACSpecificationComparison />
// //                     <section className="analytics-builder">
// //                         <div className="analytics-section-heading">
// //                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
// //                             <span>Select any number of parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
// //                         </div>
// //                         <div className="analytics-builder-grid">
// //                             <div className="analytics-field analytics-field-wide">
// //                                 <span>Parameters (select any)</span>
// //                                 <div className="analytics-chips" role="group" aria-label="Parameters to compare">
// //                                     {PARAMETER_OPTIONS.map((item) => {
// //                                         const on = parameters.includes(item.value);
// //                                         return (
// //                                             <button
// //                                                 key={item.value}
// //                                                 type="button"
// //                                                 className={`analytics-chip${on ? " active" : ""}`}
// //                                                 aria-pressed={on}
// //                                                 disabled={!on && parameters.length >= MAX_COMPARISON_PARAMETERS}
// //                                                 onClick={() => toggleParameter(item.value)}
// //                                             >
// //                                                 {item.label}
// //                                                 {item.unit && <small>{item.unit}</small>}
// //                                             </button>
// //                                         );
// //                                     })}
// //                                 </div>
// //                             </div>

// //                             <div className="analytics-field analytics-field-wide">
// //                                 <span>Time period</span>

// //                                 <div className="analytics-period-row">
// //                                     {/* Monthly / Yearly */}
// //                                     <div className="analytics-chips" role="group" aria-label="Period type">
// //                                         {PERIOD_OPTIONS.map((item) => (
// //                                             <button
// //                                                 key={item.value}
// //                                                 type="button"
// //                                                 className={`analytics-chip${granularity === item.value ? " active" : ""}`}
// //                                                 aria-pressed={granularity === item.value}
// //                                                 onClick={() => setGranularity(item.value)}
// //                                             >
// //                                                 {item.label}
// //                                             </button>
// //                                         ))}
// //                                     </div>

// //                                     {/* Year */}
// //                                     {/* <select
// //                                         className="analytics-year-select"
// //                                         value={year}
// //                                         onChange={(event) => setYear(Number(event.target.value))}
// //                                         aria-label="Year"
// //                                     >
// //                                         {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// //                                     </select> */}
// //                                 </div>

// //                                 {/* Month chips – only for Monthly */}
// //                                 {/* {granularity === "MONTHLY" && (
// //                                     <div className="analytics-month-grid" role="group" aria-label="Month">
// //                                         {MONTHS.map((name, index) => {
// //                                             const value = index + 1;
// //                                             const now = new Date();
// //                                             const isFuture = year === now.getFullYear() && value > now.getMonth() + 1;
// //                                             return (
// //                                                 <button
// //                                                     key={name}
// //                                                     type="button"
// //                                                     title={name}
// //                                                     disabled={isFuture}
// //                                                     className={`analytics-chip${month === value ? " active" : ""}`}
// //                                                     aria-pressed={month === value}
// //                                                     onClick={() => setMonth(value)}
// //                                                 >
// //                                                     {name.slice(0, 3)}
// //                                                 </button>
// //                                             );
// //                                         })}
// //                                     </div>
// //                                 )} */}
// //                             </div>

// //                             <label className="analytics-field">
// //                                 <span>Year</span>
// //                                 <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
// //                                     {yearOptions.map((item) => <option key={item} value={item}>{item}</option>)}
// //                                 </select>
// //                             </label>
// //                             {granularity === "MONTHLY" && (
// //                                 <label className="analytics-field">
// //                                     <span>Month</span>
// //                                     <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
// //                                         {MONTHS.map((item, index) => <option key={item} value={index + 1}>{item}</option>)}
// //                                     </select>
// //                                 </label>
// //                             )}
// //                             {parameters.includes("energy_cost") && (
// //                                 <label className="analytics-field">
// //                                     <span>Tariff (₹ / kWh)</span>
// //                                     <input type="number" min="0.01" step="0.01" value={tariff.trim()} onChange={(event) => setTariff(event.target.value)} placeholder="e.g. 7.50" />
// //                                 </label>
// //                             )}
// //                             <label className="analytics-compare-toggle">
// //                                 <input type="checkbox" checked={comparePrevious} onChange={(event) => setComparePrevious(event.target.checked)} />
// //                                 <span>Compare with previous {granularity === "MONTHLY" ? "month" : "year"}</span>
// //                             </label>
// //                             <button className="analytics-generate-button" onClick={generateComparison} disabled={loading}>
// //                                 {loading ? "Generating..." : "Generate Comparison"}
// //                             </button>
// //                         </div>
// //                         <div className="analytics-period-caption">
// //                             Selected: <strong>{periodLabel}</strong>
// //                             {comparePrevious && <> <span>vs</span> Previous: <strong>{comparisonLabel}</strong></>}
// //                         </div>
// //                     </section>

// //                     {error && <div className="analytics-error" role="alert">{error}</div>}
// //                     {/* {loading && <div className="analytics-loading">Loading comparison data...</div>} */}
// //                     {loading && <PageLoader card text="Loading comparison data…" />}

// //                     {!loading && noDataAvailable && (
// //                         <div className="dashboard-no-data">
// //                             <div className="no-data-icon">📊</div>
// //                             <h2>No Data Available</h2>
// //                             <p>There is no data for the selected filters.</p>
// //                         </div>
// //                     )}

// //                     {!loading && !noDataAvailable && analyticsData && (
// //                         <>
// //                         <section className="analytics-kpi-grid">
// //                             <MetricCard 
// //                                 label="Selected period (Energy Cons.)" 
// //                                 value={summary.current_value} 
// //                                 unit={selectedParameter.unit} 
// //                                 detail={periodLabel} 
// //                             />
// //                             <MetricCard label="Previous period (Energy Cons.)" 
// //                                 value={comparePrevious ? summary.previous_value : null} 
// //                                 unit={selectedParameter.unit} 
// //                                 detail={comparePrevious ? comparisonLabel : "Comparison disabled"} 
// //                             />
// //                             <MetricCard 
// //                                 label="Difference"
// //                                 value={comparePrevious ? summary.difference : null} 
// //                                 unit={selectedParameter.unit} 
// //                                 detail="Selected minus previous" 
// //                             />
// //                             <MetricCard 
// //                                 label="Percentage change" 
// //                                 value={comparePrevious ? summary.percentage_change : null} 
// //                                 unit="%" detail="Compared with previous period" 
// //                                 tone={Number(summary.percentage_change) > 0 ? "warning" : "positive"} 
// //                             />
// //                         </section>

// //                         <div className="analytics-chart-grid">
// //                             <ChartCard
// //                                 title="Multi-parameter Trend Comparison (Daywise Avg. Of Parameters)"
// //                                 subtitle="Original telemetry readings with independent Y-axes."
// //                                 icon={TrendingUp}
// //                             >
// //                                 {multiParameterData.length ? (
// //                                     <>
// //                                         <div className="analytics-axis-legend">
// //                                             {parameters.map((metric) => {
// //                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// //                                                 return (
// //                                                     <span key={metric}>
// //                                                         <i style={{ backgroundColor: option?.color || "#475569" }} />
// //                                                         <strong>{option?.label}</strong>
// //                                                         {option?.unit ? ` (${option.unit})` : ""}
// //                                                     </span>
// //                                                 );
// //                                             })}
// //                                         </div>
// //                                         {/* <button
// //                                             type="button"
// //                                             className="analytics-scan-details-link"
// //                                             onClick={() => {
// //                                                 setSelectedDetailParameter(parameters[0] || "energy");
// //                                                 setShowParameterDetails(true);
// //                                             }}
// //                                         >
// //                                             Scan in details
// //                                             <span aria-hidden="true"> ↗</span>
// //                                         </button> */}
// //                                         <ResponsiveContainer width="100%" height={360}>
// //                                             <LineChart
// //                                                 data={multiParameterData}
// //                                                 margin={{
// //                                                     top: 18,
// //                                                     // right: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
// //                                                     // left: Math.max(55, Math.ceil(parameters.length / 2) * 28 + 18),
// //                                                     right: parameters.length === 3 ? 12 : parameters.length === 2 ? 88 : 28,
// //                                                     left: 12,
// //                                                 bottom: 15,
// //                                                 }}
// //                                             >
// //                                                 <CartesianGrid
// //                                                     strokeDasharray="3 3"
// //                                                     vertical={false}
// //                                                     stroke="#e2e8f0"
// //                                                 />

// //                                                 <XAxis
// //                                                     dataKey="label"
// //                                                     tick={{ fontSize: 11, fill: "#64748b" }}
// //                                                     axisLine={{ stroke: "#cbd5e1" }}
// //                                                     tickLine={{ stroke: "#cbd5e1" }}
// //                                                 />

// //                                                 {parameters.map((metric, index) => {
// //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// //                                                     const axisId = `axis-${metric}`;
// //                                                     const isRight = index % 2 === 1;
// //                                                     const sideAxisIndex = Math.floor(index / 2);

// //                                                     return (
// //                                                         <YAxis
// //                                                             key={axisId}
// //                                                             yAxisId={axisId}
// //                                                             orientation={isRight ? "right" : "left"}
// //                                                             width={55}
// //                                                             offset={sideAxisIndex * 58}
// //                                                             domain={["auto", "auto"]}
// //                                                             tick={{
// //                                                                 fontSize: 11,
// //                                                                 fontWeight: 650,
// //                                                                 fill: option?.color || "#64748b",
// //                                                             }}
// //                                                             tickMargin={7}
// //                                                             axisLine={{
// //                                                                 stroke: option?.color || "#94a3b8",
// //                                                                 strokeWidth: 1.5,
// //                                                             }}
// //                                                             tickLine={{
// //                                                                 stroke: option?.color || "#94a3b8",
// //                                                             }}
// //                                                             label={{
// //                                                                 value: option?.unit || option?.label,
// //                                                                 angle: isRight ? 90 : -90,
// //                                                                 position: isRight ? "insideRight" : "insideLeft",
// //                                                                 offset: 18,
// //                                                                 style: {
// //                                                                     fill: option?.color || "#64748b",
// //                                                                     fontSize: 13,
// //                                                                     fontWeight: 800,
// //                                                                     stroke: "#ffffff",
// //                                                                     strokeWidth: 4,
// //                                                                     paintOrder: "stroke",
// //                                                                 },
// //                                                             }}
// //                                                         />
// //                                                     );
// //                                                 })}

// //                                                 <Tooltip
// //                                                     labelFormatter={(label) => `Time: ${label}`}
// //                                                     contentStyle={{
// //                                                         borderRadius: "10px",
// //                                                         border: "1px solid #e2e8f0",
// //                                                         boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
// //                                                     }}
// //                                                     formatter={(value, name, entry) => {
// //                                                         const metricKey = String(entry?.dataKey || "").replace(/^(previous_metric_|metric_)/, "");
// //                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metricKey);
// //                                                         const formattedValue = value == null
// //                                                             ? "No reading"
// //                                                             : `${Number(value).toLocaleString("en-IN", {
// //                                                                 maximumFractionDigits: 4,
// //                                                             })} ${option?.unit || ""}`.trim();

// //                                                         return [formattedValue, name];
// //                                                     }}
// //                                                 />

// //                                                 <Legend />

// //                                                 {parameters.flatMap((metric) => {
// //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// //                                                     const baseColor = option?.color || "#3182bd";
// //                                                     const hasPrevious =
// //                                                         comparePrevious &&
// //                                                         multiParameterData.some((point) => point[`previous_metric_${metric}`] != null);

// //                                                     const lines = [];

// //                                                     // Previous month: same colour, light shade, same Y-axis
// //                                                     if (hasPrevious) {
// //                                                         lines.push(
// //                                                             <Line
// //                                                                 key={`previous_${metric}`}
// //                                                                 yAxisId={`axis-${metric}`}
// //                                                                 type="monotone"
// //                                                                 dataKey={`previous_metric_${metric}`}
// //                                                                 name={`${option?.label || metric} (${comparisonLabel})`}
// //                                                                 stroke={lightShade(baseColor)}
// //                                                                 strokeWidth={2}
// //                                                                 dot={false}
// //                                                                 activeDot={{
// //                                                                     r: 4,
// //                                                                     strokeWidth: 2,
// //                                                                     fill: "#ffffff",
// //                                                                 }}
// //                                                                 connectNulls={false}
// //                                                             />
// //                                                         );
// //                                                     }

// //                                                     // Selected month
// //                                                     lines.push(
// //                                                         <Line
// //                                                             key={metric}
// //                                                             yAxisId={`axis-${metric}`}
// //                                                             type="monotone"
// //                                                             dataKey={`metric_${metric}`}
// //                                                             name={hasPrevious ? `${option?.label || metric} (${periodLabel})` : (option?.label || metric)}
// //                                                             stroke={baseColor}
// //                                                             strokeWidth={2.5}
// //                                                             dot={false}
// //                                                             activeDot={{
// //                                                                 r: 5,
// //                                                                 strokeWidth: 2,
// //                                                                 fill: "#ffffff",
// //                                                             }}
// //                                                             connectNulls={false}
// //                                                         />
// //                                                     );

// //                                                     return lines;
// //                                                 })}
// //                                             </LineChart>
// //                                         </ResponsiveContainer>
// //                                     </>
// //                                 ) : <p className="analytics-empty">No trend data available for the selected parameters.</p>}
// //                             </ChartCard>

// //                             <ChartCard title="Period Comparison" subtitle="Selected period vs previous period by location" icon={BarChart3}>
// //                                 {periodComparison.length ? (
// //                                     <ResponsiveContainer width="100%" height={310}>
// //                                         <BarChart data={periodComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// //                                             <CartesianGrid 
// //                                                 strokeDasharray="3 3" 
// //                                                 vertical={false} 
// //                                             />
// //                                             <XAxis 
// //                                                 dataKey="label" 
// //                                                 angle={-25} 
// //                                                 textAnchor="end" 
// //                                                 interval={0} 
// //                                                 height={45} 
// //                                             />
// //                                             <YAxis />
// //                                             {/* <YAxis
// //                                                 domain={[0, (dataMax) => getYAxisDomain(dataMax, 100)]}
// //                                                 allowDataOverflow={false}
// //                                             /> */}
// //                                             <Tooltip
// //                                                 shared={true}
// //                                                 formatter={(value, name) => [
// //                                                     `${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`,
// //                                                     name
// //                                                 ]}
// //                                             />
// //                                             <Legend />
// //                                             <Bar
// //                                                 dataKey="current"
// //                                                 name={periodLabel}
// //                                                 fill="#3182BD"
// //                                                 barSize={comparePrevious ? 30 : 48}
// //                                                 radius={[5, 5, 0, 0]}
// //                                             />

// //                                             {comparePrevious && (
// //                                                 <Bar
// //                                                     dataKey="previous"
// //                                                     name={comparisonLabel}
// //                                                     fill="#94a3b8"
// //                                                     barSize={30}
// //                                                     radius={[5, 5, 0, 0]}
// //                                                 />
// //                                             )}
// //                                         </BarChart>
// //                                     </ResponsiveContainer>
// //                                 ) : <p className="analytics-empty">No location comparison data for this selection.</p>}
// //                             </ChartCard>

// //                             {/* <ChartCard title="Period Trend" subtitle={granularity === "MONTHLY" ? "Daily values across both months" : "Monthly values across both years"} icon={TrendingUp}>
// //                                 {trend.length ? (
// //                                     <ResponsiveContainer width="100%" height={310}>
// //                                         <LineChart data={trend} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// //                                             <CartesianGrid 
// //                                                 strokeDasharray="3 3" 
// //                                                 vertical={false} 
// //                                             />
// //                                             <XAxis dataKey="label" />
// //                                             <YAxis />
// //                                             <Tooltip />
// //                                             <Legend />
// //                                             <Line 
// //                                                 type="monotone" 
// //                                                 dataKey="current" 
// //                                                 name={periodLabel} 
// //                                                 stroke="#3182BD" 
// //                                                 strokeWidth={2.5} 
// //                                                 dot={false} 
// //                                                 connectNulls={false} 
// //                                             />
// //                                             {comparePrevious && 
// //                                                 <Line 
// //                                                     type="monotone" 
// //                                                     dataKey="previous" 
// //                                                     name={comparisonLabel} 
// //                                                     stroke="#94a3b8" 
// //                                                     strokeWidth={2.5} 
// //                                                     dot={false} 
// //                                                     connectNulls={false} 
// //                                                 />
// //                                             }
// //                                         </LineChart>
// //                                     </ResponsiveContainer>
// //                                 ) : <p className="analytics-empty">No trend data for this selection.</p>}
// //                             </ChartCard> */}

// //                             <ChartCard title="Location-wise Comparison" subtitle="Breakdown for the selected period" icon={MapPin}>
// //                                 {locationComparison.length ? (
// //                                     <ResponsiveContainer width="100%" height={310}>
// //                                         <BarChart data={locationComparison} margin={{ top: 12, right: 12, left: 4, bottom: 10 }}>
// //                                             <CartesianGrid 
// //                                                 strokeDasharray="3 3" 
// //                                                 vertical={false} 
// //                                             />
// //                                             <XAxis 
// //                                                 dataKey="label" 
// //                                                 angle={-25} 
// //                                                 textAnchor="end" 
// //                                                 interval={0} 
// //                                                 height={45} 
// //                                             />
// //                                             <YAxis />
// //                                             <Tooltip 
// //                                                 formatter={(value) => [`${Number(value).toLocaleString("en-IN")} ${selectedParameter.unit}`, 
// //                                                 selectedParameter.label]} 
// //                                             />
// //                                             <Bar
// //                                                 dataKey="value"
// //                                                 name={selectedParameter.label}
// //                                                 fill="#0f989f"
// //                                                 barSize={48}
// //                                                 radius={[5, 5, 0, 0]}
// //                                             />
// //                                             <Legend />

// //                                         </BarChart>
// //                                     </ResponsiveContainer>
// //                                 ) : <p className="analytics-empty">No location breakdown available.</p>}
// //                             </ChartCard>
// //                         </div>
// //                         {analyticsData.meta?.note && <p className="analytics-data-note">{analyticsData.meta.note}</p>}
// //                         </>
// //                     )}

// //                     {!hasGenerated && !loading && (
// //                         <div className="analytics-empty-state">
// //                             <BarChart3 size={34} />
// //                             <h3>Build your comparison</h3>
// //                             <p>Choose any telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
// //                         </div>
// //                     )}
// //                 </>
// //             )}

// //             {activeModule === "alerts" && (
// //                 <section className="analytics-placeholder trends-panel">
// //                     <div className="analytics-placeholder-icon"><AlertCircle size={28} /></div>
// //                     <h2>Alerts analytics</h2>
// //                     <p>This module will use the selected dashboard filters to show energy spikes, abnormal readings, and device communication alerts.</p>
// //                     <span className="analytics-coming-soon">Module coming next</span>
// //                 </section>
// //             )}
// //             {activeModule === "utilization" && (
// //                 <section className="analytics-placeholder trends-panel">
// //                     <div className="analytics-placeholder-icon"><Zap size={28} /></div>
// //                     <h2>On/Off utilization</h2>
// //                     <p>This module will use the selected dashboard filters to show AC operating hours, idle hours, and utilization percentages.</p>
// //                     <span className="analytics-coming-soon">Module coming next</span>
// //                 </section>
// //             )}
// //             </>
// //         )}
// //         </main>
// //     );
// // }

// // export default Analytics;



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
// import PageLoader from "./Layout/PageLoader";

// const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
//     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// const PARAMETER_OPTIONS = [
//     { value: "energy", label: "Energy Consumption", unit: "kWh", color: "#1d4ed8" },
//     { value: "energy_cost", label: "Energy Cost", unit: "₹", color: "#15803d" },
//     { value: "power", label: "Active Power", unit: "kW", color: "#ea580c" },
//     { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
//     { value: "current", label: "Current", unit: "A", color: "#dc2626" },
//     { value: "temperature", label: "Temperature", unit: "°C", color: "#db2777" },
//     { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
//     { value: "frequency", label: "Frequency", unit: "Hz", color: "#a16207" },
//     { value: "power_factor", label: "Power Factor", unit: "", color: "#334155" },
// ];

// // Same colour as the parameter, mixed with white: used for the previous-month line.
// const lightShade = (hex, amount = 0.55) => {
//     const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
//     if (!match) return "#cbd5e1";
//     const value = parseInt(match[1], 16);
//     const mix = (channel) => Math.round(channel + (255 - channel) * amount);
//     return `#${[(value >> 16) & 255, (value >> 8) & 255, value & 255]
//         .map((c) => mix(c).toString(16).padStart(2, "0"))
//         .join("")}`;
// };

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


// const AC_SPEC_FIELDS = [
//     { key: "manufacturer", label: "Manufacturer / Brand", group: "General", type: "text" },
//     { key: "model_number", label: "Model Number", group: "General", type: "text" },
//     { key: "ac_type", label: "AC Type", group: "General", type: "text" },
//     { key: "compressor_technology", label: "Compressor Technology", group: "Compressor", type: "text" },
//     { key: "rated_cooling_capacity_w", label: "Rated Cooling Capacity", unit: "W", group: "Cooling & Electrical", type: "number", better: "higher" },
//     { key: "rated_input_power_w", label: "Rated Input Power", unit: "W", group: "Cooling & Electrical", type: "number", better: "lower" },
//     { key: "iseer_rating", label: "ISEER Rating", group: "Energy Efficiency", type: "number", better: "higher" },
//     { key: "bee_star_rating", label: "BEE Star Rating", unit: "Stars", group: "Energy Efficiency", type: "number", better: "higher" },
//     { key: "bee_label_year", label: "BEE Label Validity Year", group: "BEE Certification", type: "number", better: "higher" },
//     { key: "annual_energy_consumption_kwh", label: "Annual Energy Consumption", unit: "kWh", group: "Energy Consumption", type: "number", better: "lower" },
// ];

// const acDeviceLabel = (device) =>
//     device?.ac_id || device?.device_name || device?.name || `AC #${device?.id ?? "—"}`;

// const acSpecValue = (device, field) => {
//     const value = device?.[field.key];
//     if (value === null || value === undefined || String(value).trim() === "") return null;
//     if (field.type === "number") {
//         const parsed = typeof value === "number" ? value : Number.parseFloat(String(value).replace(/,/g, ""));
//         return Number.isFinite(parsed) ? parsed : null;
//     }
//     return String(value);
// };


// const acFilterValue = (device, keys) => {
//     for (const key of keys) {
//         const value = key.split(".").reduce((current, part) => current?.[part], device);
//         if (value !== undefined && value !== null && String(value).trim() !== "") return String(value);
//     }
//     return "";
// };
// const uniqueOptions = (items) => [...new Set(items.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));


// const AC_HEALTH_METRICS = [
//     { key: "voltage", label: "Voltage", unit: "V", aliases: ["voltage"] },
//     { key: "current", label: "Current", unit: "A", aliases: ["current"] },
//     { key: "power", label: "Active power", unit: "W / kW", aliases: ["power", "active_power"] },
//     { key: "energy", label: "Energy counter", unit: "device unit", aliases: ["energy"] },
//     { key: "power_factor", label: "Power factor", unit: "", aliases: ["power_factor"] },
//     { key: "indoor_temperature", label: "Indoor temperature", unit: "°C", aliases: ["indoor_temperature", "temperature"] },
//     { key: "outdoor_temperature", label: "Outdoor temperature", unit: "°C", aliases: ["outdoor_temperature"] },
//     { key: "indoor_humidity", label: "Indoor humidity", unit: "%", aliases: ["indoor_humidity", "humidity"] },
//     { key: "outdoor_humidity", label: "Outdoor humidity", unit: "%", aliases: ["outdoor_humidity"] },
// ];

// const metricDeviceId = (device) =>
//     device?.device_id ?? device?.tpt_device_id ?? device?.device_uuid ??
//     device?.ac_id ?? device?.id;

// const numericReading = (row) => {
//     const value = row?.avg ?? row?.value ?? row?.max ?? row?.latest_value;
//     const n = Number(value);
//     return Number.isFinite(n) ? n : null;
// };

// function classifyACBehaviour(device, readings, peerReadings) {
//     const flags = [];
//     const pf = readings.power_factor;
//     const voltage = readings.voltage;
//     const power = readings.power;
//     const current = readings.current;

//     if (pf !== null && pf < 0.8) {
//         flags.push({ metric: "Power factor", actual: pf, reason: "Below 0.80; check electrical loading, measurement quality and power-factor correction." });
//     }
//     if (voltage !== null && (voltage < 210 || voltage > 250)) {
//         flags.push({ metric: "Voltage", actual: voltage, reason: "Outside the provisional 210–250 V screening band. Confirm the AC manufacturer's specified operating range." });
//     }

//     // Peer-relative checks are used only when enough comparable devices have data.
//     for (const key of ["power", "current"]) {
//         const peerValues = peerReadings[key] || [];
//         const median = medianValue(peerValues);
//         const actual = readings[key];
//         if (actual !== null && median !== null && median > 0 && peerValues.length >= 3 && actual > median * 1.3) {
//             flags.push({
//                 metric: key === "power" ? "Active power" : "Current",
//                 actual,
//                 reason: `More than 30% above the comparable-AC median (${median.toFixed(2)}). Verify matching cooling demand, set temperature, compressor speed and sensor units.`,
//             });
//         }
//     }
//     if (readings.indoor_temperature !== null && readings.outdoor_temperature !== null &&
//         readings.indoor_temperature > readings.outdoor_temperature - 3) {
//         flags.push({
//             metric: "Cooling response",
//             actual: readings.indoor_temperature,
//             reason: "Indoor temperature is close to outdoor temperature. Check set temperature, runtime, room load and sensor placement before diagnosing cooling failure.",
//         });
//     }

//     return {
//         status: flags.length ? "Needs investigation" : "No rule-based abnormality detected",
//         flags,
//     };
// }

// function medianValue(values) {
//     const sorted = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
//     if (!sorted.length) return null;
//     const middle = Math.floor(sorted.length / 2);
//     return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
// }

// function ACBehaviourAnalysis({ devices }) {
//     const [rows, setRows] = useState([]);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");
//     const [updatedAt, setUpdatedAt] = useState(null);

//     const loadTelemetry = useCallback(async () => {
//         if (!devices.length) { setRows([]); return; }
//         setLoading(true);
//         setError("");
//         const now = Date.now();
//         const from = now - 24 * 60 * 60 * 1000;
//         const token = tokenFromStorage();
//         const headers = {
//             Accept: "application/json",
//             ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
//         };
//         const work = devices.map((device) => async () => {
//             const deviceId = metricDeviceId(device);
//             if (deviceId === null || deviceId === undefined || deviceId === "") {
//                 return { device, readings: {}, error: "No telemetry device identifier is available." };
//             }
//             const readings = {};
//             const errors = [];
//             await Promise.all(AC_HEALTH_METRICS.map(async (metric) => {
//                 const params = new URLSearchParams({
//                     key: metric.key,
//                     agg: metric.key === "energy" ? "last" : "avg",
//                     period: "today",
//                     interval_seconds: "3600",
//                     from: String(from),
//                     to: String(now),
//                     device_id: String(deviceId),
//                 });
//                 try {
//                     const response = await fetch(`${API_ROOT}/current-history/?${params}`, { headers, cache: "no-store" });
//                     const payload = await response.json().catch(() => ({}));
//                     if (!response.ok) throw new Error(payload?.message || payload?.detail || `HTTP ${response.status}`);
//                     const data = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
//                     const values = data.map(numericReading).filter((v) => v !== null);
//                     readings[metric.key] = values.length
//                         ? (metric.key === "energy"
//                             ? Math.max(...values) - Math.min(...values)
//                             : values.reduce((a, b) => a + b, 0) / values.length)
//                         : null;
//                 } catch (e) {
//                     readings[metric.key] = null;
//                     errors.push(`${metric.key}: ${e.message}`);
//                 }
//             }));
//             return { device, readings, error: errors.length === AC_HEALTH_METRICS.length ? errors.join("; ") : "" };
//         });

//         // Limit simultaneous devices to avoid flooding the telemetry API.
//         const results = [];
//         for (let i = 0; i < work.length; i += 4) {
//             results.push(...await Promise.all(work.slice(i, i + 4).map((run) => run())));
//         }
//         setRows(results);
//         setUpdatedAt(new Date());
//         const failed = results.filter((r) => r.error).length;
//         if (failed === results.length) setError("Telemetry could not be loaded. Check the device ID mapping and /current-history/ API response.");
//         setLoading(false);
//     }, [devices]);

//     useEffect(() => {
//         loadTelemetry();
//     }, [loadTelemetry]);

//     const peerRows = rows.filter((r) => !r.error);
//     const analysed = rows.map((row) => {
//         const tonnage = acFilterValue(row.device, ["capacity_ton", "tonnage", "ac_tonnage"]);
//         const compressor = acFilterValue(row.device, ["compressor_technology"]);
//         const capacity = Number(row.device?.rated_cooling_capacity_w);
//         const comparablePeers = peerRows.filter((peer) => {
//             if (peer === row) return false;
//             const peerTonnage = acFilterValue(peer.device, ["capacity_ton", "tonnage", "ac_tonnage"]);
//             const peerCompressor = acFilterValue(peer.device, ["compressor_technology"]);
//             if (!tonnage || peerTonnage !== tonnage) return false;
//             if (compressor && peerCompressor !== compressor) return false;
//             const peerCapacity = Number(peer.device?.rated_cooling_capacity_w);
//             if (Number.isFinite(capacity) && capacity > 0 && Number.isFinite(peerCapacity) && peerCapacity > 0) {
//                 return Math.abs(peerCapacity - capacity) / capacity <= 0.15;
//             }
//             return true;
//         });
//         const peerReadings = {
//             power: comparablePeers.map((r) => r.readings.power).filter((v) => v !== null),
//             current: comparablePeers.map((r) => r.readings.current).filter((v) => v !== null),
//         };
//         return { ...row, health: classifyACBehaviour(row.device, row.readings, peerReadings) };
//     });
//     const flaggedCount = analysed.filter((r) => r.health.flags.length).length;
//     const label = (device) => acDeviceLabel(device);

//     return (
//         <section className="ac-health-analysis">
//             <div className="ac-health-heading">
//                 <div>
//                     <h3>Telemetry-based abnormal behaviour detection</h3>
//                     <p>Uses the last 24 hours of stored telemetry. ACs are checked against electrical screening rules and comparable-device behaviour.</p>
//                 </div>
//                 <button type="button" onClick={loadTelemetry} disabled={loading}>
//                     <RefreshCw size={15} className={loading ? "ac-health-spin" : ""} /> Refresh telemetry
//                 </button>
//             </div>
//             <div className="ac-health-summary">
//                 <div><strong>{rows.length}</strong><span>ACs analysed</span></div>
//                 <div><strong>{flaggedCount}</strong><span>Need investigation</span></div>
//                 <div><strong>{rows.filter((r) => !Object.values(r.readings || {}).some((v) => v !== null)).length}</strong><span>No usable telemetry</span></div>
//                 <small>{updatedAt ? `Updated ${updatedAt.toLocaleTimeString()}` : "Waiting for telemetry"}</small>
//             </div>
//             {loading && <p className="ac-health-message">Loading telemetry for matching ACs…</p>}
//             {error && <p className="ac-health-error">{error}</p>}
//             <div className="ac-health-table-wrap">
//                 <table className="ac-health-table">
//                     <thead><tr>
//                         <th>AC</th><th>Voltage</th><th>Current</th><th>Power</th><th>Energy delta*</th><th>Power factor</th>
//                         <th>Indoor temp.</th><th>Outdoor temp.</th><th>Indoor humidity</th><th>Outdoor humidity</th><th>Health assessment</th>
//                     </tr></thead>
//                     <tbody>
//                         {analysed.map((row) => (
//                             <tr key={String(metricDeviceId(row.device))}>
//                                 <th>{label(row.device)}</th>
//                                 <td>{formatTelemetry(row.readings.voltage, "V")}</td>
//                                 <td>{formatTelemetry(row.readings.current, "A")}</td>
//                                 <td>{formatTelemetry(row.readings.power, "")}</td>
//                                 <td>{formatTelemetry(row.readings.energy, "")}</td>
//                                 <td>{formatTelemetry(row.readings.power_factor, "")}</td>
//                                 <td>{formatTelemetry(row.readings.indoor_temperature, "°C")}</td>
//                                 <td>{formatTelemetry(row.readings.outdoor_temperature, "°C")}</td>
//                                 <td>{formatTelemetry(row.readings.indoor_humidity, "%")}</td>
//                                 <td>{formatTelemetry(row.readings.outdoor_humidity, "%")}</td>
//                                 <td><span className={row.error ? "ac-health-status unknown" : row.health.flags.length ? "ac-health-status warning" : "ac-health-status ok"}>
//                                     {row.error ? "Telemetry unavailable" : row.health.status}
//                                 </span></td>
//                             </tr>
//                         ))}
//                         {!analysed.length && !loading && <tr><td colSpan="11">No matching ACs.</td></tr>}
//                     </tbody>
//                 </table>
//             </div>
//             <div className="ac-health-findings">
//                 <h4>Why an AC was flagged and what to check</h4>
//                 {analysed.filter((r) => r.health.flags.length || r.error).map((row) => (
//                     <article key={`finding-${metricDeviceId(row.device)}`}>
//                         <strong>{label(row.device)}</strong>
//                         {row.error ? <p>{row.error}</p> : row.health.flags.map((flag, index) => (
//                             <p key={index}><b>{flag.metric}:</b> {flag.reason} <span>Actual: {formatTelemetry(flag.actual, "")}</span></p>
//                         ))}
//                     </article>
//                 ))}
//                 {!analysed.some((r) => r.health.flags.length || r.error) && !loading &&
//                     <p>No rule-based abnormality detected in the available readings. This does not certify that every AC is healthy.</p>}
//             </div>
//             <p className="ac-health-disclaimer">
//                 *Energy delta is calculated as the change between the first and last returned energy-counter values; confirm the counter unit and reset behaviour.
//                 Important: current and power peer comparisons are preliminary screening only. They require comparable cooling demand and verified units.
//                 Cooling effectiveness cannot be confirmed without set temperature and preferably room-temperature history. Energy-counter units must be confirmed before calculating consumption.
//             </p>
//         </section>
//     );
// }

// function formatTelemetry(value, unit) {
//     if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
//     return `${Number(value).toFixed(2)}${unit ? ` ${unit}` : ""}`;
// }

// function ACSpecificationComparison() {
//     const [devices, setDevices] = useState([]);
//     const [loadingDevices, setLoadingDevices] = useState(true);
//     const [deviceError, setDeviceError] = useState("");
//     const [filters, setFilters] = useState({
//         manufacturer: "", model: "", tonnage: "", compressor: "",
//     });
//     const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);

//     useEffect(() => {
//         let cancelled = false;
//         const loadDevices = async () => {
//             setLoadingDevices(true);
//             setDeviceError("");
//             try {
//                 const token = tokenFromStorage();
//                 const headers = {
//                     Accept: "application/json",
//                     ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
//                 };
//                 const response = await fetch(`${API_ROOT}/devices/`, {
//                     method: "GET", headers, cache: "no-store",
//                 });
//                 const payload = await response.json().catch(() => ({}));
//                 if (!response.ok) throw new Error(payload?.message || payload?.detail || `Unable to load AC devices (${response.status}).`);
//                 const rows = Array.isArray(payload) ? payload
//                     : Array.isArray(payload?.data) ? payload.data
//                     : Array.isArray(payload?.results) ? payload.results : [];
//                 if (!cancelled) setDevices(rows);
//             } catch (error) {
//                 if (!cancelled) setDeviceError(error.message || "Unable to load AC devices.");
//             } finally {
//                 if (!cancelled) setLoadingDevices(false);
//             }
//         };
//         loadDevices();
//         return () => { cancelled = true; };
//     }, []);

//     const fields = {
//         manufacturer: ["manufacturer"],
//         model: ["model_number"],
//         tonnage: ["capacity_ton", "tonnage", "ac_tonnage"],
//         compressor: ["compressor_technology"],
//     };
//     const labelFor = (device, key) => acFilterValue(device, fields[key]);
//     const matchingBy = (keys) => devices.filter((device) =>
//         keys.every((key) => !filters[key] || labelFor(device, key) === filters[key])
//     );

//     const manufacturerOptions = uniqueOptions(devices.map((device) => labelFor(device, "manufacturer")));
//     const modelOptions = uniqueOptions(matchingBy(["manufacturer"]).map((device) => labelFor(device, "model")));
//     const tonnageOptions = uniqueOptions(matchingBy(["manufacturer", "model"]).map((device) => labelFor(device, "tonnage")));
//     const compressorOptions = uniqueOptions(matchingBy(["manufacturer", "model", "tonnage"]).map((device) => labelFor(device, "compressor")));

//     const filteredDevices = devices.filter((device) =>
//         Object.keys(filters).every((key) => !filters[key] || labelFor(device, key) === filters[key])
//     );
//     const selectedDevices = filteredDevices;

//     const updateFilter = (key, value) => {
//         const order = ["manufacturer", "model", "tonnage", "compressor"];
//         const index = order.indexOf(key);
//         setFilters((previous) => {
//             const next = { ...previous, [key]: value };
//             order.slice(index + 1).forEach((dependent) => { next[dependent] = ""; });
//             return next;
//         });
//     };

//     const rows = AC_SPEC_FIELDS.map((field) => {
//         const values = selectedDevices.map((device) => ({ device, value: acSpecValue(device, field) }));
//         const comparable = values.filter(({ value }) => typeof value === "number");
//         const bestValue = comparable.length && field.better
//             ? (field.better === "higher" ? Math.max(...comparable.map((item) => item.value)) : Math.min(...comparable.map((item) => item.value)))
//             : null;
//         const distinctValues = new Set(values.filter((item) => item.value !== null).map((item) => String(item.value)));
//         return { field, values, bestValue, differs: distinctValues.size > 1 };
//     }).filter((row) => !showOnlyDifferences || row.differs);

//     const formatValue = (value, field) => {
//         if (value === null) return "Not specified";
//         const formatted = typeof value === "number" ? value.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : value;
//         return field.unit ? `${formatted} ${field.unit}` : formatted;
//     };
//     const filterSelect = (key, label, options, disabled = false) => (
//         <label className="ac-spec-filter">
//             <span>{label}</span>
//             <select value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)} disabled={disabled}>
//                 <option value="">All {label}</option>
//                 {options.map((option) => <option key={option} value={option}>{option}</option>)}
//             </select>
//         </label>
//     );

//     return (
//         <section className="ac-spec-compare">
//             <div className="ac-spec-heading">
//                 <div>
//                     <h2>AC-to-AC Performance Comparison</h2>
//                     <p>Compare all accessible ACs across customers and branches without exposing customer or branch details.</p>
//                 </div>
//                 <span className="ac-spec-count">{selectedDevices.length} matching ACs</span>
//             </div>

//             <div className="ac-spec-select-panel">
//                 <div className="ac-spec-filter-grid">
//                     {filterSelect("manufacturer", "Manufacturer", manufacturerOptions)}
//                     {filterSelect("model", "Model", modelOptions)}
//                     {filterSelect("tonnage", "Tonnage", tonnageOptions)}
//                     {filterSelect("compressor", "Compressor Technology", compressorOptions)}
//                 </div>
//                 <div className="ac-spec-filter-actions">
//                     <span>Every AC matching these filters is included automatically. No individual AC selection is required.</span>
//                     <button type="button" onClick={() => { setFilters({ manufacturer:"", model:"", tonnage:"", compressor:"" }); }}>Clear filters</button>
//                 </div>
//                 {loadingDevices ? <p className="ac-spec-message">Loading registered AC devices...</p> :
//                     deviceError ? <p className="ac-spec-error">{deviceError}</p> : null}
//             </div>

//             {/* {selectedDevices.length < 2 ? (
//                 <div className="ac-spec-empty">
//                     <strong>{selectedDevices.length === 0 ? "No matching ACs found" : "Only one matching AC found"}</strong>
//                     <span>Adjust the manufacturer, model, tonnage or compressor filters to include at least two ACs.</span>
//                 </div>
//             ) : (
//                 <>
//                     <div className="ac-spec-table-toolbar">
//                         <div><strong>Specification comparison matrix</strong><span>All ACs matching the selected filters are compared together. Green highlights the best numeric value among the matching ACs.</span></div>
//                         <label><input type="checkbox" checked={showOnlyDifferences} onChange={(event) => setShowOnlyDifferences(event.target.checked)} /> Show only different parameters</label>
//                     </div>
//                     <div className="ac-spec-table-wrap">
//                         <table className="ac-spec-table">
//                             <thead><tr>
//                                 <th className="ac-spec-sticky-col">Characteristics</th>
//                                 {selectedDevices.map((device) => <th key={String(device.id ?? device.ac_id)}><strong>{acDeviceLabel(device)}</strong><small>{[device.manufacturer, device.model_number, labelFor(device, "tonnage") ? `${labelFor(device, "tonnage")} Ton` : ""].filter(Boolean).join(" · ")}</small></th>)}
//                             </tr></thead>
//                             <tbody>
//                                 {rows.map(({ field, values, bestValue }) => (
//                                     <tr key={field.key}>
//                                         <th className="ac-spec-sticky-col"><span>{field.label}</span><small className="ac-spec-group-label">{field.group}</small>{field.better && <small>{field.better === "higher" ? "Higher is better" : "Lower is better"}</small>}</th>
//                                         {values.map(({ device, value }) => {
//                                             const isBest = field.better && typeof value === "number" && value === bestValue;
//                                             return <td key={String(device.id ?? device.ac_id)} className={isBest ? "best-value" : ""}>
//                                                 <strong>{formatValue(value, field)}</strong>
//                                                 {isBest && <small className="ac-spec-best-label">Best value</small>}
//                                             </td>;
//                                         })}
//                                     </tr>
//                                 ))}
//                                 {!rows.length && <tr><td colSpan={selectedDevices.length + 1} className="ac-spec-no-difference">No differing values found for the selected parameters.</td></tr>}
//                             </tbody>
//                         </table>
//                     </div>
//                 </>
//             )} */}
//             {selectedDevices.length > 0 && <ACBehaviourAnalysis devices={selectedDevices} />}
//         </section>
//     );
// }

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
//                     </button><button className={activeModule === "alerts" ? "active" : ""} onClick={() => setActiveModule("alerts")}>
//                         <TrendingUp size={17} /> Comparison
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
//                     <ACSpecificationComparison />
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
//                     {/* {loading && <div className="analytics-loading">Loading comparison data...</div>} */}
//                     {loading && <PageLoader card text="Loading comparison data…" />}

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
//                             <MetricCard 
//                                 label="Selected period (Energy Cons.)" 
//                                 value={summary.current_value} 
//                                 unit={selectedParameter.unit} 
//                                 detail={periodLabel} 
//                             />
//                             <MetricCard label="Previous period (Energy Cons.)" 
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
//                                 title="Multi-parameter Trend Comparison (Daywise Avg. Of Parameters)"
//                                 subtitle="Original telemetry readings with independent Y-axes."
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
//                                         {/* <button
//                                             type="button"
//                                             className="analytics-scan-details-link"
//                                             onClick={() => {
//                                                 setSelectedDetailParameter(parameters[0] || "energy");
//                                                 setShowParameterDetails(true);
//                                             }}
//                                         >
//                                             Scan in details
//                                             <span aria-hidden="true"> ↗</span>
//                                         </button> */}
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
//                                                     formatter={(value, name, entry) => {
//                                                         const metricKey = String(entry?.dataKey || "").replace(/^(previous_metric_|metric_)/, "");
//                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metricKey);
//                                                         const formattedValue = value == null
//                                                             ? "No reading"
//                                                             : `${Number(value).toLocaleString("en-IN", {
//                                                                 maximumFractionDigits: 4,
//                                                             })} ${option?.unit || ""}`.trim();

//                                                         return [formattedValue, name];
//                                                     }}
//                                                 />

//                                                 <Legend />

//                                                 {parameters.flatMap((metric) => {
//                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
//                                                     const baseColor = option?.color || "#3182bd";
//                                                     const hasPrevious =
//                                                         comparePrevious &&
//                                                         multiParameterData.some((point) => point[`previous_metric_${metric}`] != null);

//                                                     const lines = [];

//                                                     // Previous month: same colour, light shade, same Y-axis
//                                                     if (hasPrevious) {
//                                                         lines.push(
//                                                             <Line
//                                                                 key={`previous_${metric}`}
//                                                                 yAxisId={`axis-${metric}`}
//                                                                 type="monotone"
//                                                                 dataKey={`previous_metric_${metric}`}
//                                                                 name={`${option?.label || metric} (${comparisonLabel})`}
//                                                                 stroke={lightShade(baseColor)}
//                                                                 strokeWidth={2}
//                                                                 dot={false}
//                                                                 activeDot={{
//                                                                     r: 4,
//                                                                     strokeWidth: 2,
//                                                                     fill: "#ffffff",
//                                                                 }}
//                                                                 connectNulls={false}
//                                                             />
//                                                         );
//                                                     }

//                                                     // Selected month
//                                                     lines.push(
//                                                         <Line
//                                                             key={metric}
//                                                             yAxisId={`axis-${metric}`}
//                                                             type="monotone"
//                                                             dataKey={`metric_${metric}`}
//                                                             name={hasPrevious ? `${option?.label || metric} (${periodLabel})` : (option?.label || metric)}
//                                                             stroke={baseColor}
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

//                                                     return lines;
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
//             </>
//         )}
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
import { RefreshCw, BarChart3, TrendingUp, MapPin, ChartNoAxesCombined, AlertCircle, Zap, BrainCircuit } from "lucide-react";

import FilterDashboard from "./Organization/FilterDashboard";
import { useAuth } from "./Layout/AuthContext";
import "../Second_Person/Frontend/Trends.css";
import "./Analytics.css";
import PageLoader from "./Layout/PageLoader";
import ACIntelligence from "./ACIntelligence";

const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
    `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

const PARAMETER_OPTIONS = [
    { value: "energy", label: "Energy Consumption", unit: "kWh", color: "#1d4ed8" },
    { value: "energy_cost", label: "Energy Cost", unit: "₹", color: "#15803d" },
    { value: "power", label: "Active Power", unit: "kW", color: "#ea580c" },
    { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
    { value: "current", label: "Current", unit: "A", color: "#dc2626" },
    { value: "temperature", label: "Temperature", unit: "°C", color: "#db2777" },
    { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
    { value: "frequency", label: "Frequency", unit: "Hz", color: "#a16207" },
    { value: "power_factor", label: "Power Factor", unit: "", color: "#334155" },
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


const AC_SPEC_FIELDS = [
    { key: "manufacturer", label: "Manufacturer / Brand", group: "General", type: "text" },
    { key: "model_number", label: "Model Number", group: "General", type: "text" },
    { key: "ac_type", label: "AC Type", group: "General", type: "text" },
    { key: "compressor_technology", label: "Compressor Technology", group: "Compressor", type: "text" },
    { key: "rated_cooling_capacity_w", label: "Rated Cooling Capacity", unit: "W", group: "Cooling & Electrical", type: "number", better: "higher" },
    { key: "rated_input_power_w", label: "Rated Input Power", unit: "W", group: "Cooling & Electrical", type: "number", better: "lower" },
    { key: "iseer_rating", label: "ISEER Rating", group: "Energy Efficiency", type: "number", better: "higher" },
    { key: "bee_star_rating", label: "BEE Star Rating", unit: "Stars", group: "Energy Efficiency", type: "number", better: "higher" },
    { key: "bee_label_year", label: "BEE Label Validity Year", group: "BEE Certification", type: "number", better: "higher" },
    { key: "annual_energy_consumption_kwh", label: "Annual Energy Consumption", unit: "kWh", group: "Energy Consumption", type: "number", better: "lower" },
];

const acDeviceLabel = (device) =>
    device?.ac_id || device?.device_name || device?.name || `AC #${device?.id ?? "—"}`;

const acSpecValue = (device, field) => {
    const value = device?.[field.key];
    if (value === null || value === undefined || String(value).trim() === "") return null;
    if (field.type === "number") {
        const parsed = typeof value === "number" ? value : Number.parseFloat(String(value).replace(/,/g, ""));
        return Number.isFinite(parsed) ? parsed : null;
    }
    return String(value);
};


const acFilterValue = (device, keys) => {
    for (const key of keys) {
        const value = key.split(".").reduce((current, part) => current?.[part], device);
        if (value !== undefined && value !== null && String(value).trim() !== "") return String(value);
    }
    return "";
};
const uniqueOptions = (items) => [...new Set(items.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));


const AC_HEALTH_METRICS = [
    { key: "voltage", label: "Voltage", unit: "V", aliases: ["voltage"] },
    { key: "current", label: "Current", unit: "A", aliases: ["current"] },
    { key: "power", label: "Active power", unit: "W / kW", aliases: ["power", "active_power"] },
    { key: "energy", label: "Energy counter", unit: "device unit", aliases: ["energy"] },
    { key: "power_factor", label: "Power factor", unit: "", aliases: ["power_factor"] },
    { key: "indoor_temperature", label: "Indoor temperature", unit: "°C", aliases: ["indoor_temperature", "temperature"] },
    { key: "outdoor_temperature", label: "Outdoor temperature", unit: "°C", aliases: ["outdoor_temperature"] },
    { key: "indoor_humidity", label: "Indoor humidity", unit: "%", aliases: ["indoor_humidity", "humidity"] },
    { key: "outdoor_humidity", label: "Outdoor humidity", unit: "%", aliases: ["outdoor_humidity"] },
];

const metricDeviceId = (device) =>
    device?.device_id ?? device?.tpt_device_id ?? device?.device_uuid ??
    device?.ac_id ?? device?.id;

const numericReading = (row) => {
    const value = row?.avg ?? row?.value ?? row?.max ?? row?.latest_value;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
};

function classifyACBehaviour(device, readings, peerReadings) {
    const flags = [];
    const pf = readings.power_factor;
    const voltage = readings.voltage;
    const power = readings.power;
    const current = readings.current;

    if (pf !== null && pf < 0.8) {
        flags.push({ metric: "Power factor", actual: pf, reason: "Below 0.80; check electrical loading, measurement quality and power-factor correction." });
    }
    if (voltage !== null && (voltage < 210 || voltage > 250)) {
        flags.push({ metric: "Voltage", actual: voltage, reason: "Outside the provisional 210–250 V screening band. Confirm the AC manufacturer's specified operating range." });
    }

    // Peer-relative checks are used only when enough comparable devices have data.
    for (const key of ["power", "current"]) {
        const peerValues = peerReadings[key] || [];
        const median = medianValue(peerValues);
        const actual = readings[key];
        if (actual !== null && median !== null && median > 0 && peerValues.length >= 3 && actual > median * 1.3) {
            flags.push({
                metric: key === "power" ? "Active power" : "Current",
                actual,
                reason: `More than 30% above the comparable-AC median (${median.toFixed(2)}). Verify matching cooling demand, set temperature, compressor speed and sensor units.`,
            });
        }
    }
    if (readings.indoor_temperature !== null && readings.outdoor_temperature !== null &&
        readings.indoor_temperature > readings.outdoor_temperature - 3) {
        flags.push({
            metric: "Cooling response",
            actual: readings.indoor_temperature,
            reason: "Indoor temperature is close to outdoor temperature. Check set temperature, runtime, room load and sensor placement before diagnosing cooling failure.",
        });
    }

    return {
        status: flags.length ? "Needs investigation" : "No rule-based abnormality detected",
        flags,
    };
}

function medianValue(values) {
    const sorted = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
    if (!sorted.length) return null;
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function ACBehaviourAnalysis({ devices }) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [updatedAt, setUpdatedAt] = useState(null);

    const loadTelemetry = useCallback(async () => {
        if (!devices.length) { setRows([]); return; }
        setLoading(true);
        setError("");
        const now = Date.now();
        const from = now - 24 * 60 * 60 * 1000;
        const token = tokenFromStorage();
        const headers = {
            Accept: "application/json",
            ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
        };
        const work = devices.map((device) => async () => {
            const deviceId = metricDeviceId(device);
            if (deviceId === null || deviceId === undefined || deviceId === "") {
                return { device, readings: {}, error: "No telemetry device identifier is available." };
            }
            const readings = {};
            const errors = [];
            await Promise.all(AC_HEALTH_METRICS.map(async (metric) => {
                const params = new URLSearchParams({
                    key: metric.key,
                    agg: metric.key === "energy" ? "last" : "avg",
                    period: "today",
                    interval_seconds: "3600",
                    from: String(from),
                    to: String(now),
                    device_id: String(deviceId),
                });
                try {
                    const response = await fetch(`${API_ROOT}/current-history/?${params}`, { headers, cache: "no-store" });
                    const payload = await response.json().catch(() => ({}));
                    if (!response.ok) throw new Error(payload?.message || payload?.detail || `HTTP ${response.status}`);
                    const data = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
                    const values = data.map(numericReading).filter((v) => v !== null);
                    readings[metric.key] = values.length
                        ? (metric.key === "energy"
                            ? Math.max(...values) - Math.min(...values)
                            : values.reduce((a, b) => a + b, 0) / values.length)
                        : null;
                } catch (e) {
                    readings[metric.key] = null;
                    errors.push(`${metric.key}: ${e.message}`);
                }
            }));
            return { device, readings, error: errors.length === AC_HEALTH_METRICS.length ? errors.join("; ") : "" };
        });

        // Limit simultaneous devices to avoid flooding the telemetry API.
        const results = [];
        for (let i = 0; i < work.length; i += 4) {
            results.push(...await Promise.all(work.slice(i, i + 4).map((run) => run())));
        }
        setRows(results);
        setUpdatedAt(new Date());
        const failed = results.filter((r) => r.error).length;
        if (failed === results.length) setError("Telemetry could not be loaded. Check the device ID mapping and /current-history/ API response.");
        setLoading(false);
    }, [devices]);

    useEffect(() => {
        loadTelemetry();
    }, [loadTelemetry]);

    const peerRows = rows.filter((r) => !r.error);
    const analysed = rows.map((row) => {
        const tonnage = acFilterValue(row.device, ["capacity_ton", "tonnage", "ac_tonnage"]);
        const compressor = acFilterValue(row.device, ["compressor_technology"]);
        const capacity = Number(row.device?.rated_cooling_capacity_w);
        const comparablePeers = peerRows.filter((peer) => {
            if (peer === row) return false;
            const peerTonnage = acFilterValue(peer.device, ["capacity_ton", "tonnage", "ac_tonnage"]);
            const peerCompressor = acFilterValue(peer.device, ["compressor_technology"]);
            if (!tonnage || peerTonnage !== tonnage) return false;
            if (compressor && peerCompressor !== compressor) return false;
            const peerCapacity = Number(peer.device?.rated_cooling_capacity_w);
            if (Number.isFinite(capacity) && capacity > 0 && Number.isFinite(peerCapacity) && peerCapacity > 0) {
                return Math.abs(peerCapacity - capacity) / capacity <= 0.15;
            }
            return true;
        });
        const peerReadings = {
            power: comparablePeers.map((r) => r.readings.power).filter((v) => v !== null),
            current: comparablePeers.map((r) => r.readings.current).filter((v) => v !== null),
        };
        return { ...row, health: classifyACBehaviour(row.device, row.readings, peerReadings) };
    });
    const flaggedCount = analysed.filter((r) => r.health.flags.length).length;
    const label = (device) => acDeviceLabel(device);

    return (
        <section className="ac-health-analysis">
            <div className="ac-health-heading">
                <div>
                    <h3>Telemetry-based abnormal behaviour detection</h3>
                    <p>Uses the last 24 hours of stored telemetry. ACs are checked against electrical screening rules and comparable-device behaviour.</p>
                </div>
                <button type="button" onClick={loadTelemetry} disabled={loading}>
                    <RefreshCw size={15} className={loading ? "ac-health-spin" : ""} /> Refresh telemetry
                </button>
            </div>
            <div className="ac-health-summary">
                <div><strong>{rows.length}</strong><span>ACs analysed</span></div>
                <div><strong>{flaggedCount}</strong><span>Need investigation</span></div>
                <div><strong>{rows.filter((r) => !Object.values(r.readings || {}).some((v) => v !== null)).length}</strong><span>No usable telemetry</span></div>
                <small>{updatedAt ? `Updated ${updatedAt.toLocaleTimeString()}` : "Waiting for telemetry"}</small>
            </div>
            {loading && <p className="ac-health-message">Loading telemetry for matching ACs…</p>}
            {error && <p className="ac-health-error">{error}</p>}
            <div className="ac-health-table-wrap">
                <table className="ac-health-table">
                    <thead><tr>
                        <th>AC</th><th>Voltage</th><th>Current</th><th>Power</th><th>Energy delta*</th><th>Power factor</th>
                        <th>Indoor temp.</th><th>Outdoor temp.</th><th>Indoor humidity</th><th>Outdoor humidity</th><th>Health assessment</th>
                    </tr></thead>
                    <tbody>
                        {analysed.map((row) => (
                            <tr key={String(metricDeviceId(row.device))}>
                                <th>{label(row.device)}</th>
                                <td>{formatTelemetry(row.readings.voltage, "V")}</td>
                                <td>{formatTelemetry(row.readings.current, "A")}</td>
                                <td>{formatTelemetry(row.readings.power, "")}</td>
                                <td>{formatTelemetry(row.readings.energy, "")}</td>
                                <td>{formatTelemetry(row.readings.power_factor, "")}</td>
                                <td>{formatTelemetry(row.readings.indoor_temperature, "°C")}</td>
                                <td>{formatTelemetry(row.readings.outdoor_temperature, "°C")}</td>
                                <td>{formatTelemetry(row.readings.indoor_humidity, "%")}</td>
                                <td>{formatTelemetry(row.readings.outdoor_humidity, "%")}</td>
                                <td><span className={row.error ? "ac-health-status unknown" : row.health.flags.length ? "ac-health-status warning" : "ac-health-status ok"}>
                                    {row.error ? "Telemetry unavailable" : row.health.status}
                                </span></td>
                            </tr>
                        ))}
                        {!analysed.length && !loading && <tr><td colSpan="11">No matching ACs.</td></tr>}
                    </tbody>
                </table>
            </div>
            <div className="ac-health-findings">
                <h4>Why an AC was flagged and what to check</h4>
                {analysed.filter((r) => r.health.flags.length || r.error).map((row) => (
                    <article key={`finding-${metricDeviceId(row.device)}`}>
                        <strong>{label(row.device)}</strong>
                        {row.error ? <p>{row.error}</p> : row.health.flags.map((flag, index) => (
                            <p key={index}><b>{flag.metric}:</b> {flag.reason} <span>Actual: {formatTelemetry(flag.actual, "")}</span></p>
                        ))}
                    </article>
                ))}
                {!analysed.some((r) => r.health.flags.length || r.error) && !loading &&
                    <p>No rule-based abnormality detected in the available readings. This does not certify that every AC is healthy.</p>}
            </div>
            <p className="ac-health-disclaimer">
                *Energy delta is calculated as the change between the first and last returned energy-counter values; confirm the counter unit and reset behaviour.
                Important: current and power peer comparisons are preliminary screening only. They require comparable cooling demand and verified units.
                Cooling effectiveness cannot be confirmed without set temperature and preferably room-temperature history. Energy-counter units must be confirmed before calculating consumption.
            </p>
        </section>
    );
}

function formatTelemetry(value, unit) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
    return `${Number(value).toFixed(2)}${unit ? ` ${unit}` : ""}`;
}

function ACSpecificationComparison() {
    const [devices, setDevices] = useState([]);
    const [loadingDevices, setLoadingDevices] = useState(true);
    const [deviceError, setDeviceError] = useState("");
    const [filters, setFilters] = useState({
        manufacturer: "", model: "", tonnage: "", compressor: "",
    });
    const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const loadDevices = async () => {
            setLoadingDevices(true);
            setDeviceError("");
            try {
                const token = tokenFromStorage();
                const headers = {
                    Accept: "application/json",
                    ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
                };
                const response = await fetch(`${API_ROOT}/devices/`, {
                    method: "GET", headers, cache: "no-store",
                });
                const payload = await response.json().catch(() => ({}));
                if (!response.ok) throw new Error(payload?.message || payload?.detail || `Unable to load AC devices (${response.status}).`);
                const rows = Array.isArray(payload) ? payload
                    : Array.isArray(payload?.data) ? payload.data
                    : Array.isArray(payload?.results) ? payload.results : [];
                if (!cancelled) setDevices(rows);
            } catch (error) {
                if (!cancelled) setDeviceError(error.message || "Unable to load AC devices.");
            } finally {
                if (!cancelled) setLoadingDevices(false);
            }
        };
        loadDevices();
        return () => { cancelled = true; };
    }, []);

    const fields = {
        manufacturer: ["manufacturer"],
        model: ["model_number"],
        tonnage: ["capacity_ton", "tonnage", "ac_tonnage"],
        compressor: ["compressor_technology"],
    };
    const labelFor = (device, key) => acFilterValue(device, fields[key]);
    const matchingBy = (keys) => devices.filter((device) =>
        keys.every((key) => !filters[key] || labelFor(device, key) === filters[key])
    );

    const manufacturerOptions = uniqueOptions(devices.map((device) => labelFor(device, "manufacturer")));
    const modelOptions = uniqueOptions(matchingBy(["manufacturer"]).map((device) => labelFor(device, "model")));
    const tonnageOptions = uniqueOptions(matchingBy(["manufacturer", "model"]).map((device) => labelFor(device, "tonnage")));
    const compressorOptions = uniqueOptions(matchingBy(["manufacturer", "model", "tonnage"]).map((device) => labelFor(device, "compressor")));

    const filteredDevices = devices.filter((device) =>
        Object.keys(filters).every((key) => !filters[key] || labelFor(device, key) === filters[key])
    );
    const selectedDevices = filteredDevices;

    const updateFilter = (key, value) => {
        const order = ["manufacturer", "model", "tonnage", "compressor"];
        const index = order.indexOf(key);
        setFilters((previous) => {
            const next = { ...previous, [key]: value };
            order.slice(index + 1).forEach((dependent) => { next[dependent] = ""; });
            return next;
        });
    };

    const rows = AC_SPEC_FIELDS.map((field) => {
        const values = selectedDevices.map((device) => ({ device, value: acSpecValue(device, field) }));
        const comparable = values.filter(({ value }) => typeof value === "number");
        const bestValue = comparable.length && field.better
            ? (field.better === "higher" ? Math.max(...comparable.map((item) => item.value)) : Math.min(...comparable.map((item) => item.value)))
            : null;
        const distinctValues = new Set(values.filter((item) => item.value !== null).map((item) => String(item.value)));
        return { field, values, bestValue, differs: distinctValues.size > 1 };
    }).filter((row) => !showOnlyDifferences || row.differs);

    const formatValue = (value, field) => {
        if (value === null) return "Not specified";
        const formatted = typeof value === "number" ? value.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : value;
        return field.unit ? `${formatted} ${field.unit}` : formatted;
    };
    const filterSelect = (key, label, options, disabled = false) => (
        <label className="ac-spec-filter">
            <span>{label}</span>
            <select value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)} disabled={disabled}>
                <option value="">All {label}</option>
                {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
        </label>
    );

    return (
        <section className="ac-spec-compare">
            <div className="ac-spec-heading">
                <div>
                    <h2>AC-to-AC Performance Comparison</h2>
                    <p>Compare all accessible ACs across customers and branches without exposing customer or branch details.</p>
                </div>
                <span className="ac-spec-count">{selectedDevices.length} matching ACs</span>
            </div>

            <div className="ac-spec-select-panel">
                <div className="ac-spec-filter-grid">
                    {filterSelect("manufacturer", "Manufacturer", manufacturerOptions)}
                    {filterSelect("model", "Model", modelOptions)}
                    {filterSelect("tonnage", "Tonnage", tonnageOptions)}
                    {filterSelect("compressor", "Compressor Technology", compressorOptions)}
                </div>
                <div className="ac-spec-filter-actions">
                    <span>Every AC matching these filters is included automatically. No individual AC selection is required.</span>
                    <button type="button" onClick={() => { setFilters({ manufacturer:"", model:"", tonnage:"", compressor:"" }); }}>Clear filters</button>
                </div>
                {loadingDevices ? <p className="ac-spec-message">Loading registered AC devices...</p> :
                    deviceError ? <p className="ac-spec-error">{deviceError}</p> : null}
            </div>

            {/* {selectedDevices.length < 2 ? (
                <div className="ac-spec-empty">
                    <strong>{selectedDevices.length === 0 ? "No matching ACs found" : "Only one matching AC found"}</strong>
                    <span>Adjust the manufacturer, model, tonnage or compressor filters to include at least two ACs.</span>
                </div>
            ) : (
                <>
                    <div className="ac-spec-table-toolbar">
                        <div><strong>Specification comparison matrix</strong><span>All ACs matching the selected filters are compared together. Green highlights the best numeric value among the matching ACs.</span></div>
                        <label><input type="checkbox" checked={showOnlyDifferences} onChange={(event) => setShowOnlyDifferences(event.target.checked)} /> Show only different parameters</label>
                    </div>
                    <div className="ac-spec-table-wrap">
                        <table className="ac-spec-table">
                            <thead><tr>
                                <th className="ac-spec-sticky-col">Characteristics</th>
                                {selectedDevices.map((device) => <th key={String(device.id ?? device.ac_id)}><strong>{acDeviceLabel(device)}</strong><small>{[device.manufacturer, device.model_number, labelFor(device, "tonnage") ? `${labelFor(device, "tonnage")} Ton` : ""].filter(Boolean).join(" · ")}</small></th>)}
                            </tr></thead>
                            <tbody>
                                {rows.map(({ field, values, bestValue }) => (
                                    <tr key={field.key}>
                                        <th className="ac-spec-sticky-col"><span>{field.label}</span><small className="ac-spec-group-label">{field.group}</small>{field.better && <small>{field.better === "higher" ? "Higher is better" : "Lower is better"}</small>}</th>
                                        {values.map(({ device, value }) => {
                                            const isBest = field.better && typeof value === "number" && value === bestValue;
                                            return <td key={String(device.id ?? device.ac_id)} className={isBest ? "best-value" : ""}>
                                                <strong>{formatValue(value, field)}</strong>
                                                {isBest && <small className="ac-spec-best-label">Best value</small>}
                                            </td>;
                                        })}
                                    </tr>
                                ))}
                                {!rows.length && <tr><td colSpan={selectedDevices.length + 1} className="ac-spec-no-difference">No differing values found for the selected parameters.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </>
            )} */}
            {selectedDevices.length > 0 && <ACBehaviourAnalysis devices={selectedDevices} />}
        </section>
    );
}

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
                    <button className={activeModule === "intelligence" ? "active" : ""} onClick={() => setActiveModule("intelligence")}>
                        <BrainCircuit size={17} /> Intelligence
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
                    <ACSpecificationComparison />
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
                    {/* {loading && <div className="analytics-loading">Loading comparison data...</div>} */}
                    {loading && <PageLoader card text="Loading comparison data…" />}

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
                            <MetricCard 
                                label="Selected period (Energy Cons.)" 
                                value={summary.current_value} 
                                unit={selectedParameter.unit} 
                                detail={periodLabel} 
                            />
                            <MetricCard label="Previous period (Energy Cons.)" 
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
                                subtitle="Original telemetry readings with independent Y-axes."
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
                                        {/* <button
                                            type="button"
                                            className="analytics-scan-details-link"
                                            onClick={() => {
                                                setSelectedDetailParameter(parameters[0] || "energy");
                                                setShowParameterDetails(true);
                                            }}
                                        >
                                            Scan in details
                                            <span aria-hidden="true"> ↗</span>
                                        </button> */}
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

            {activeModule === "intelligence" && <ACIntelligence />}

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
