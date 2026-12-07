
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

// // // // // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// // // // // //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // // // // // const PARAMETER_OPTIONS = [
// // // // // //     { value: "energy", label: "Energy Consumption", unit: "kWh" },
// // // // // //     { value: "energy_cost", label: "Energy Cost", unit: "₹" },
// // // // // //     // { value: "power", label: "Active Power", unit: "kW" },
// // // // // //     // { value: "voltage", label: "Voltage", unit: "V" },
// // // // // //     // { value: "current", label: "Current", unit: "A" },
// // // // // //     // { value: "temperature", label: "Temperature", unit: "°C" },
// // // // // //     // { value: "humidity", label: "Humidity", unit: "%" },
// // // // // //     // { value: "frequency", label: "Frequency", unit: "Hz" },
// // // // // //     { value: "power_factor", label: "Power Factor", unit: "" },
// // // // // // ];

// // // // // // const MONTHS = [
// // // // // //     "January", "February", "March", "April", "May", "June",
// // // // // //     "July", "August", "September", "October", "November", "December",
// // // // // // ];

// // // // // // const MULTI_PARAMETER = false;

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
// // // // // //     const [loading, setLoading] = useState(false);
// // // // // //     const [error, setError] = useState("");
// // // // // //     const [hasGenerated, setHasGenerated] = useState(false);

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
// // // // // //             if (!MULTI_PARAMETER) return [value];
// // // // // //             if (!prev.includes(value)) return [...prev, value];
// // // // // //             return prev.length > 1 ? prev.filter((v) => v !== value) : prev; // keep at least one
// // // // // //         });
// // // // // //     }, []);

// // // // // //     const handleFilterChange = useCallback((nextFilters) => {
// // // // // //         setGlobalFilters((previous) => ({ ...previous, ...nextFilters }));
// // // // // //     }, []);

// // // // // //     const generateComparison = useCallback(async () => {
// // // // // //         if (parameter === "energy_cost" && !(Number(tariff) > 0)) {
// // // // // //         setError("Enter a valid electricity tariff (₹ per kWh) to calculate energy cost.");
// // // // // //         return;
// // // // // //         }

// // // // // //         const controller = new AbortController();
// // // // // //         setLoading(true);
// // // // // //         setError("");
// // // // // //         setHasGenerated(true);

// // // // // //         const params = new URLSearchParams();
// // // // // //         Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
// // // // // //             params.set(key, String(value));
// // // // // //         });
// // // // // //         params.set("parameter", parameter);
// // // // // //         // params.set("parameter", parameter);
// // // // // //         if (MULTI_PARAMETER) params.set("parameters", parameters.join(","));
// // // // // //         if (parameters.includes("energy_cost")) params.set("tariff_per_kwh", String(Number(tariff)));

// // // // // //         params.set("granularity", granularity);
// // // // // //         params.set("year", String(year));
// // // // // //         if (granularity === "MONTHLY") params.set("month", String(month));
// // // // // //         params.set("compare_previous", comparePrevious ? "true" : "false");
// // // // // //         if (parameter === "energy_cost") params.set("tariff_per_kwh", String(Number(tariff)));

// // // // // //         try {
// // // // // //         const token = tokenFromStorage();
// // // // // //         const response = await fetch(`${API_ROOT}/analytics/comparison/?${params.toString()}`, {
// // // // // //             method: "GET",
// // // // // //             headers: {
// // // // // //             Accept: "application/json",
// // // // // //             ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// // // // // //             },
// // // // // //             signal: controller.signal,
// // // // // //         });
// // // // // //         const result = await response.json();
// // // // // //         if (!response.ok) throw new Error(result?.message || "Unable to load analytics.");
// // // // // //         setAnalyticsData(result);
// // // // // //         } catch (requestError) {
// // // // // //         if (requestError.name !== "AbortError") {
// // // // // //             setError(requestError.message || "Unable to load analytics.");
// // // // // //             setAnalyticsData(null);
// // // // // //         }
// // // // // //         } finally {
// // // // // //         setLoading(false);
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

// // // // // //     const periodComparison = analyticsData?.period_comparison || [];
// // // // // //     const trend = analyticsData?.trend || [];
// // // // // //     const locationComparison = analyticsData?.location_comparison || [];
// // // // // //     const summary = analyticsData?.summary || {};

// // // // // //     return (
// // // // // //         <main className="analytics-page">
// // // // // //             <header className="analytics-page-header">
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
// // // // // //             </header>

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
// // // // // //                             <span>Select one metric and a period. The charts below update using this configuration.</span>
// // // // // //                         </div>
// // // // // //                         <div className="analytics-builder-grid">
// // // // // //                             <div className="analytics-field analytics-field-wide">
// // // // // //                                 <span>Parameter{MULTI_PARAMETER ? "s" : ""}</span>
// // // // // //                                 <div className="analytics-chips" role="group" aria-label="Parameters to compare">
// // // // // //                                     {PARAMETER_OPTIONS.map((item) => {
// // // // // //                                         const on = parameters.includes(item.value);
// // // // // //                                         return (
// // // // // //                                             <button
// // // // // //                                                 key={item.value}
// // // // // //                                                 type="button"
// // // // // //                                                 className={`analytics-chip${on ? " active" : ""}`}
// // // // // //                                                 aria-pressed={on}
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
// // // // // //                             {parameter === "energy_cost" && (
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
// // // // // //                     {loading && <div className="analytics-loading">Loading comparison data...</div>}

// // // // // //                     {!loading && analyticsData && (
// // // // // //                         <>
// // // // // //                         <section className="analytics-kpi-grid">
// // // // // //                             <MetricCard label="Selected period" 
// // // // // //                                 value={summary.current_value} 
// // // // // //                                 unit={selectedParameter.unit} 
// // // // // //                                 detail={periodLabel} 
// // // // // //                             />
// // // // // //                             <MetricCard label="Previous period" 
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
// // // // // //                             <p>Choose a parameter and month or year, then generate charts using the filters above.</p>
// // // // // //                         </div>
// // // // // //                     )}
// // // // // //                     {hasGenerated && !loading && !error && analyticsData && analyticsData.meta?.has_data === false && (
// // // // // //                         <div className="analytics-empty-state compact">
// // // // // //                             <h3>No telemetry data found</h3>
// // // // // //                             <p>Try another date range or broaden the selected location filters.</p>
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
// // // // // //         </main>
// // // // // //     );
// // // // // // }

// // // // // // export default Analytics;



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

// // // // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// // // // //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // // // // const PARAMETER_OPTIONS = [
// // // // //     { value: "energy", label: "Energy Consumption", unit: "kWh" },
// // // // //     { value: "energy_cost", label: "Energy Cost", unit: "₹" },
// // // // //     { value: "power", label: "Active Power", unit: "kW" },
// // // // //     { value: "voltage", label: "Voltage", unit: "V" },
// // // // //     { value: "current", label: "Current", unit: "A" },
// // // // //     { value: "temperature", label: "Temperature", unit: "°C" },
// // // // //     { value: "humidity", label: "Humidity", unit: "%" },
// // // // //     { value: "frequency", label: "Frequency", unit: "Hz" },
// // // // //     { value: "power_factor", label: "Power Factor", unit: "" },
// // // // // ];

// // // // // const MONTHS = [
// // // // //     "January", "February", "March", "April", "May", "June",
// // // // //     "July", "August", "September", "October", "November", "December",
// // // // // ];

// // // // // const MULTI_PARAMETER = true;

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
// // // // //     const [multiParameterData, setMultiParameterData] = useState({});
// // // // //     const [loading, setLoading] = useState(false);
// // // // //     const [error, setError] = useState("");
// // // // //     const [hasGenerated, setHasGenerated] = useState(false);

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
// // // // //             if (!prev.includes(value)) {
// // // // //                 if (prev.length >= 3) return prev;
// // // // //                 return [...prev, value];
// // // // //             }
// // // // //             return prev.length > 1 ? prev.filter((v) => v !== value) : prev; // keep at least one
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

// // // // //         const controller = new AbortController();
// // // // //         setLoading(true);
// // // // //         setError("");
// // // // //         setHasGenerated(true);

// // // // //         const params = new URLSearchParams();
// // // // //         Object.entries(normalizeFilters(globalFilters)).forEach(([key, value]) => {
// // // // //             params.set(key, String(value));
// // // // //         });
// // // // //         params.set("parameter", parameter);
// // // // //         if (parameters.includes("energy_cost")) params.set("tariff_per_kwh", String(Number(tariff)));

// // // // //         params.set("granularity", granularity);
// // // // //         params.set("year", String(year));
// // // // //         if (granularity === "MONTHLY") params.set("month", String(month));
// // // // //         params.set("compare_previous", comparePrevious ? "true" : "false");
// // // // //         try {
// // // // //         const token = tokenFromStorage();
// // // // //         const headers = {
// // // // //             Accept: "application/json",
// // // // //             ...(token ? { Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}` } : {}),
// // // // //         };
// // // // //         const results = await Promise.all(parameters.map(async (selectedMetric) => {
// // // // //             const metricParams = new URLSearchParams(params);
// // // // //             metricParams.set("parameter", selectedMetric);
// // // // //             if (selectedMetric === "energy_cost") metricParams.set("tariff_per_kwh", String(Number(tariff)));
// // // // //             else metricParams.delete("tariff_per_kwh");
// // // // //             const response = await fetch(`${API_ROOT}/analytics/comparison/?${metricParams.toString()}`, {
// // // // //                 method: "GET", headers, signal: controller.signal,
// // // // //             });
// // // // //             const result = await response.json();
// // // // //             if (!response.ok) throw new Error(result?.message || `Unable to load ${selectedMetric} analytics.`);
// // // // //             return [selectedMetric, result];
// // // // //         }));
// // // // //         const byParameter = Object.fromEntries(results);
// // // // //         setMultiParameterData(byParameter);
// // // // //         setAnalyticsData(byParameter[parameter] || results[0]?.[1] || null);
// // // // //         } catch (requestError) {
// // // // //         if (requestError.name !== "AbortError") {
// // // // //             setError(requestError.message || "Unable to load analytics.");
// // // // //             setAnalyticsData(null);
// // // // //             setMultiParameterData({});
// // // // //         }
// // // // //         } finally {
// // // // //         setLoading(false);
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

// // // // //     const periodComparison = analyticsData?.period_comparison || [];
// // // // //     const trend = analyticsData?.trend || [];
// // // // //     const locationComparison = analyticsData?.location_comparison || [];
// // // // //     const summary = analyticsData?.summary || {};
// // // // //     const selectedMetrics = parameters
// // // // //         .map((value) => PARAMETER_OPTIONS.find((item) => item.value === value))
// // // // //         .filter(Boolean);
// // // // //     const multiTrend = (() => {
// // // // //         const labels = multiParameterData[parameters[0]]?.trend?.map((point) => point.label) || [];
// // // // //         return labels.map((label, index) => {
// // // // //             const row = { label };
// // // // //             parameters.forEach((metric) => {
// // // // //                 const points = multiParameterData[metric]?.trend || [];
// // // // //                 const values = points.map((point) => Number(point.current)).filter((value) => Number.isFinite(value) && value > 0);
// // // // //                 const baseline = values[0];
// // // // //                 const current = points[index]?.current;
// // // // //                 row[metric] = current == null || !baseline ? null : Number(((Number(current) / baseline) * 100).toFixed(2));
// // // // //             });
// // // // //             return row;
// // // // //         });
// // // // //     })();

// // // // //     return (
// // // // //         <main className="analytics-page">
// // // // //             <header className="analytics-page-header">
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
// // // // //             </header>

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
// // // // //                             <span>Select 2–3 metrics to compare their trends together over the selected period.</span>
// // // // //                         </div>
// // // // //                         <div className="analytics-builder-grid">
// // // // //                             <div className="analytics-field analytics-field-wide">
// // // // //                                 <span>Parameters (select 2–3)</span>
// // // // //                                 <div className="analytics-chips" role="group" aria-label="Parameters to compare">
// // // // //                                     {PARAMETER_OPTIONS.map((item) => {
// // // // //                                         const on = parameters.includes(item.value);
// // // // //                                         return (
// // // // //                                             <button
// // // // //                                                 key={item.value}
// // // // //                                                 type="button"
// // // // //                                                 className={`analytics-chip${on ? " active" : ""}`}
// // // // //                                                 aria-pressed={on}
// // // // //                                                 disabled={!on && parameters.length >= 3}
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
// // // // //                     {loading && <div className="analytics-loading">Loading comparison data...</div>}

// // // // //                     {!loading && analyticsData && (
// // // // //                         <>
// // // // //                         <section className="analytics-kpi-grid">
// // // // //                             <MetricCard label="Selected period" 
// // // // //                                 value={summary.current_value} 
// // // // //                                 unit={selectedParameter.unit} 
// // // // //                                 detail={periodLabel} 
// // // // //                             />
// // // // //                             <MetricCard label="Previous period" 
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

// // // // //                         {parameters.length > 1 && (
// // // // //                             <div className="analytics-chart-grid">
// // // // //                                 <ChartCard
// // // // //                                     title="Multi-parameter Trend Comparison"
// // // // //                                     subtitle="Indexed trend: each metric starts at 100, allowing different units to be compared on one chart"
// // // // //                                     icon={ChartNoAxesCombined}
// // // // //                                 >
// // // // //                                     {multiTrend.length ? (
// // // // //                                         <ResponsiveContainer width="100%" height={340}>
// // // // //                                             <LineChart data={multiTrend} margin={{ top: 12, right: 18, left: 4, bottom: 10 }}>
// // // // //                                                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
// // // // //                                                 <XAxis dataKey="label" />
// // // // //                                                 <YAxis domain={["auto", "auto"]} tickFormatter={(value) => `${value}`} />
// // // // //                                                 <Tooltip formatter={(value, name) => {
// // // // //                                                     const metric = PARAMETER_OPTIONS.find((item) => item.value === name);
// // // // //                                                     return [`${value} index`, metric?.label || name];
// // // // //                                                 }} />
// // // // //                                                 <Legend formatter={(value) => PARAMETER_OPTIONS.find((item) => item.value === value)?.label || value} />
// // // // //                                                 {selectedMetrics.map((metric) => (
// // // // //                                                     <Line
// // // // //                                                         key={metric.value}
// // // // //                                                         type="monotone"
// // // // //                                                         dataKey={metric.value}
// // // // //                                                         name={metric.value}
// // // // //                                                         stroke={["#3182BD", "#0f989f", "#e58b2b"][parameters.indexOf(metric.value)]}
// // // // //                                                         strokeWidth={2.5}
// // // // //                                                         dot={false}
// // // // //                                                         connectNulls={false}
// // // // //                                                     />
// // // // //                                                 ))}
// // // // //                                             </LineChart>
// // // // //                                         </ResponsiveContainer>
// // // // //                                     ) : <p className="analytics-empty">No trend data is available for the selected metrics.</p>}
// // // // //                                     <div className="analytics-metric-legend">
// // // // //                                         {selectedMetrics.map((metric) => (
// // // // //                                             <span key={metric.value}>
// // // // //                                                 <strong>{metric.label}</strong>
// // // // //                                                 <small>{metric.unit || "unitless"} · {multiParameterData[metric.value]?.meta?.has_data ? "Data available" : "No data"}</small>
// // // // //                                             </span>
// // // // //                                         ))}
// // // // //                                     </div>
// // // // //                                 </ChartCard>
// // // // //                             </div>
// // // // //                         )}

// // // // //                         <div className="analytics-chart-grid">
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
// // // // //                             <p>Choose a parameter and month or year, then generate charts using the filters above.</p>
// // // // //                         </div>
// // // // //                     )}
// // // // //                     {hasGenerated && !loading && !error && analyticsData && analyticsData.meta?.has_data === false && (
// // // // //                         <div className="analytics-empty-state compact">
// // // // //                             <h3>No telemetry data found</h3>
// // // // //                             <p>Try another date range or broaden the selected location filters.</p>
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
// // // // //         </main>
// // // // //     );
// // // // // }

// // // // // export default Analytics;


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

// // // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// // // //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // // // const PARAMETER_OPTIONS = [
// // // //     { value: "energy", label: "Energy Consumption", unit: "kWh" },
// // // //     { value: "energy_cost", label: "Energy Cost", unit: "₹" },
// // // //     { value: "power", label: "Active Power", unit: "kW" },
// // // //     { value: "voltage", label: "Voltage", unit: "V" },
// // // //     { value: "current", label: "Current", unit: "A" },
// // // //     { value: "temperature", label: "Temperature", unit: "°C" },
// // // //     { value: "humidity", label: "Humidity", unit: "%" },
// // // //     { value: "frequency", label: "Frequency", unit: "Hz" },
// // // //     { value: "power_factor", label: "Power Factor", unit: "" },
// // // // ];

// // // // const MONTHS = [
// // // //     "January", "February", "March", "April", "May", "June",
// // // //     "July", "August", "September", "October", "November", "December",
// // // // ];

// // // // const MAX_COMPARISON_PARAMETERS = 3;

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
// // // //     const [loading, setLoading] = useState(false);
// // // //     const [error, setError] = useState("");
// // // //     const [hasGenerated, setHasGenerated] = useState(false);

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
// // // //                 const query = new URLSearchParams(baseParams);
// // // //                 query.set("parameter", metric);
// // // //                 const response = await fetch(`${API_ROOT}/analytics/comparison/?${query.toString()}`, {
// // // //                     method: "GET",
// // // //                     headers,
// // // //                 });
// // // //                 const result = await response.json();
// // // //                 if (!response.ok) throw new Error(result?.message || `Unable to load ${metric} analytics.`);
// // // //                 return { metric, result };
// // // //             }));

// // // //             const primaryResult = results[0]?.result || null;
// // // //             setAnalyticsData(primaryResult);

// // // //             const merged = new Map();
// // // //             results.forEach(({ metric, result }) => {
// // // //                 (result?.trend || []).forEach((point) => {
// // // //                     if (!merged.has(point.label)) merged.set(point.label, { label: point.label });
// // // //                     merged.get(point.label)[`metric_${metric}`] = point.current;
// // // //                 });
// // // //             });
// // // //             setMultiParameterData(Array.from(merged.values()));

// // // //             const unavailable = results
// // // //                 .filter(({ result }) => result?.meta?.has_data === false)
// // // //                 .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
// // // //             if (unavailable.length === parameters.length) {
// // // //                 setError("No telemetry data found for the selected parameters and period.");
// // // //             } else if (unavailable.length) {
// // // //                 setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
// // // //             }
// // // //         } catch (requestError) {
// // // //             setError(requestError.message || "Unable to load analytics.");
// // // //             setAnalyticsData(null);
// // // //             setMultiParameterData([]);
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

// // // //     const periodComparison = analyticsData?.period_comparison || [];
// // // //     const trend = analyticsData?.trend || [];
// // // //     const locationComparison = analyticsData?.location_comparison || [];
// // // //     const summary = analyticsData?.summary || {};

// // // //     return (
// // // //         <main className="analytics-page">
// // // //             <header className="analytics-page-header">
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
// // // //             </header>

// // // //             <FilterDashboard
// // // //                 initialValue={globalFilters}
// // // //                 allowedHierarchies={allowedHierarchies}
// // // //                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
// // // //                 lockedValues={lockedValues}
// // // //                 onFilterChange={handleFilterChange}
// // // //             />

// // // //             {activeModule === "comparison" && (
// // // //                 <>
// // // //                     <section className="analytics-builder">
// // // //                         <div className="analytics-section-heading">
// // // //                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
// // // //                             <span>Select 1–3 parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
// // // //                         </div>
// // // //                         <div className="analytics-builder-grid">
// // // //                             <div className="analytics-field analytics-field-wide">
// // // //                                 <span>Parameters (select up to 3)</span>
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
// // // //                     {loading && <div className="analytics-loading">Loading comparison data...</div>}

// // // //                     {!loading && analyticsData && (
// // // //                         <>
// // // //                         <section className="analytics-kpi-grid">
// // // //                             <MetricCard label="Selected period" 
// // // //                                 value={summary.current_value} 
// // // //                                 unit={selectedParameter.unit} 
// // // //                                 detail={periodLabel} 
// // // //                             />
// // // //                             <MetricCard label="Previous period" 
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
// // // //                                 title="Multi-parameter Trend Comparison"
// // // //                                 subtitle="Original telemetry readings with independent Y-axes. No normalization or index calculation."
// // // //                                 icon={TrendingUp}
// // // //                             >
// // // //                                 {multiParameterData.length ? (
// // // //                                     <>
// // // //                                         <div className="analytics-axis-legend">
// // // //                                             {parameters.map((metric, index) => {
// // // //                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // //                                                 const colors = ["#3182bd", "#0f989f", "#d97706"];
// // // //                                                 return (
// // // //                                                     <span key={metric}>
// // // //                                                         <i style={{ backgroundColor: colors[index] }} />
// // // //                                                         {option?.label} {option?.unit ? `(${option.unit})` : ""}
// // // //                                                     </span>
// // // //                                                 );
// // // //                                             })}
// // // //                                         </div>
// // // //                                         <ResponsiveContainer width="100%" height={360}>
// // // //                                             <LineChart
// // // //                                                 data={multiParameterData}
// // // //                                                 margin={{ top: 12, right: parameters.length > 2 ? 130 : parameters.length > 1 ? 72 : 18, left: 18, bottom: 12 }}
// // // //                                             >
// // // //                                                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
// // // //                                                 <XAxis dataKey="label" />
// // // //                                                 {parameters.map((metric, index) => {
// // // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // //                                                     const axisId = `axis-${metric}`;
// // // //                                                     const isRight = index > 0;
// // // //                                                     const isThird = index === 2;
// // // //                                                     return (
// // // //                                                         <YAxis
// // // //                                                             key={axisId}
// // // //                                                             yAxisId={axisId}
// // // //                                                             orientation={isRight ? "right" : "left"}
// // // //                                                             width={58}
// // // //                                                             hide={false}
// // // //                                                             tick={{ fontSize: 10 }}
// // // //                                                             label={{ value: option?.unit || option?.label, angle: isRight ? 90 : -90, position: isRight ? "insideRight" : "insideLeft", style: { fontSize: 10, fill: "#64748b" } }}
// // // //                                                             {...(isThird ? { offset: 60 } : {})}
// // // //                                                         />
// // // //                                                     );
// // // //                                                 })}
// // // //                                                 <Tooltip
// // // //                                                     labelFormatter={(label) => `Time bucket: ${label}`}
// // // //                                                     formatter={(value, name) => {
// // // //                                                         const metric = parameters.find((item) => PARAMETER_OPTIONS.find((option) => option.value === item)?.label === name);
// // // //                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // //                                                         return [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option?.unit || ""}`.trim(), option?.label || name];
// // // //                                                     }}
// // // //                                                 />
// // // //                                                 <Legend />
// // // //                                                 {parameters.map((metric, index) => {
// // // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // // //                                                     const colors = ["#3182bd", "#0f989f", "#d97706"];
// // // //                                                     return (
// // // //                                                         <Line
// // // //                                                             key={metric}
// // // //                                                             yAxisId={`axis-${metric}`}
// // // //                                                             type="monotone"
// // // //                                                             dataKey={`metric_${metric}`}
// // // //                                                             name={option?.label || metric}
// // // //                                                             stroke={colors[index]}
// // // //                                                             strokeWidth={2.5}
// // // //                                                             dot={false}
// // // //                                                             connectNulls={false}
// // // //                                                         />
// // // //                                                     );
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
// // // //                             <p>Choose up to three telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
// // // //                         </div>
// // // //                     )}
// // // //                     {hasGenerated && !loading && !error && analyticsData && analyticsData.meta?.has_data === false && (
// // // //                         <div className="analytics-empty-state compact">
// // // //                             <h3>No telemetry data found</h3>
// // // //                             <p>Try another date range or broaden the selected location filters.</p>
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

// // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// // //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // // const PARAMETER_OPTIONS = [
// // //     { value: "energy", label: "Energy Consumption", unit: "kWh" },
// // //     { value: "energy_cost", label: "Energy Cost", unit: "₹" },
// // //     { value: "power", label: "Active Power", unit: "kW" },
// // //     { value: "voltage", label: "Voltage", unit: "V" },
// // //     { value: "current", label: "Current", unit: "A" },
// // //     { value: "temperature", label: "Temperature", unit: "°C" },
// // //     { value: "humidity", label: "Humidity", unit: "%" },
// // //     { value: "frequency", label: "Frequency", unit: "Hz" },
// // //     { value: "power_factor", label: "Power Factor", unit: "" },
// // // ];

// // // const MONTHS = [
// // //     "January", "February", "March", "April", "May", "June",
// // //     "July", "August", "September", "October", "November", "December",
// // // ];

// // // const MAX_COMPARISON_PARAMETERS = 3;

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
// // //     const [loading, setLoading] = useState(false);
// // //     const [error, setError] = useState("");
// // //     const [hasGenerated, setHasGenerated] = useState(false);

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
// // //                 const query = new URLSearchParams(baseParams);
// // //                 query.set("parameter", metric);
// // //                 const response = await fetch(`${API_ROOT}/analytics/comparison/?${query.toString()}`, {
// // //                     method: "GET",
// // //                     headers,
// // //                 });
// // //                 const result = await response.json();
// // //                 if (!response.ok) throw new Error(result?.message || `Unable to load ${metric} analytics.`);
// // //                 return { metric, result };
// // //             }));

// // //             const primaryResult = results[0]?.result || null;
// // //             setAnalyticsData(primaryResult);

// // //             const merged = new Map();
// // //             results.forEach(({ metric, result }) => {
// // //                 (result?.trend || []).forEach((point) => {
// // //                     if (!merged.has(point.label)) merged.set(point.label, { label: point.label });
// // //                     merged.get(point.label)[`metric_${metric}`] = point.current;
// // //                 });
// // //             });
// // //             setMultiParameterData(Array.from(merged.values()));

// // //             const unavailable = results
// // //                 .filter(({ result }) => result?.meta?.has_data === false)
// // //                 .map(({ metric }) => PARAMETER_OPTIONS.find((item) => item.value === metric)?.label || metric);
// // //             if (unavailable.length === parameters.length) {
// // //                 setError("No telemetry data found for the selected parameters and period.");
// // //             } else if (unavailable.length) {
// // //                 setError(`No data available for: ${unavailable.join(", ")}. Other selected parameters are shown.`);
// // //             }
// // //         } catch (requestError) {
// // //             setError(requestError.message || "Unable to load analytics.");
// // //             setAnalyticsData(null);
// // //             setMultiParameterData([]);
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

// // //     const periodComparison = analyticsData?.period_comparison || [];
// // //     const trend = analyticsData?.trend || [];
// // //     const locationComparison = analyticsData?.location_comparison || [];
// // //     const summary = analyticsData?.summary || {};

// // //     return (
// // //         <main className="analytics-page">
// // //             <header className="analytics-page-header">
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
// // //             </header>

// // //             <FilterDashboard
// // //                 initialValue={globalFilters}
// // //                 allowedHierarchies={allowedHierarchies}
// // //                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
// // //                 lockedValues={lockedValues}
// // //                 onFilterChange={handleFilterChange}
// // //             />

// // //             {activeModule === "comparison" && (
// // //                 <>
// // //                     <section className="analytics-builder">
// // //                         <div className="analytics-section-heading">
// // //                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
// // //                             <span>Select 1–3 parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
// // //                         </div>
// // //                         <div className="analytics-builder-grid">
// // //                             <div className="analytics-field analytics-field-wide">
// // //                                 <span>Parameters (select up to 3)</span>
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
// // //                     {loading && <div className="analytics-loading">Loading comparison data...</div>}

// // //                     {!loading && analyticsData && (
// // //                         <>
// // //                         <section className="analytics-kpi-grid">
// // //                             <MetricCard label="Selected period" 
// // //                                 value={summary.current_value} 
// // //                                 unit={selectedParameter.unit} 
// // //                                 detail={periodLabel} 
// // //                             />
// // //                             <MetricCard label="Previous period" 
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
// // //                                 title="Multi-parameter Trend Comparison"
// // //                                 subtitle="Original telemetry readings with independent Y-axes. No normalization or index calculation."
// // //                                 icon={TrendingUp}
// // //                             >
// // //                                 {multiParameterData.length ? (
// // //                                     <>
// // //                                         <div className="analytics-axis-legend">
// // //                                             {parameters.map((metric, index) => {
// // //                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // //                                                 const colors = ["#3182bd", "#0f989f", "#d97706"];
// // //                                                 return (
// // //                                                     <span key={metric}>
// // //                                                         <i style={{ backgroundColor: colors[index] }} />
// // //                                                         {option?.label} {option?.unit ? `(${option.unit})` : ""}
// // //                                                     </span>
// // //                                                 );
// // //                                             })}
// // //                                         </div>
// // //                                         <ResponsiveContainer width="100%" height={360}>
// // //                                             <LineChart
// // //                                                 data={multiParameterData}
// // //                                                 margin={{ top: 12, right: parameters.length > 2 ? 130 : parameters.length > 1 ? 72 : 18, left: 18, bottom: 12 }}
// // //                                             >
// // //                                                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
// // //                                                 <XAxis dataKey="label" />
// // //                                                 {parameters.map((metric, index) => {
// // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // //                                                     const axisId = `axis-${metric}`;
// // //                                                     const isRight = index > 0;
// // //                                                     const isThird = index === 2;
// // //                                                     return (
// // //                                                         <YAxis
// // //                                                             key={axisId}
// // //                                                             yAxisId={axisId}
// // //                                                             orientation={isRight ? "right" : "left"}
// // //                                                             width={58}
// // //                                                             hide={false}
// // //                                                             tick={{ fontSize: 10 }}
// // //                                                             label={{ value: option?.unit || option?.label, angle: isRight ? 90 : -90, position: isRight ? "insideRight" : "insideLeft", style: { fontSize: 10, fill: "#64748b" } }}
// // //                                                             {...(isThird ? { offset: 60 } : {})}
// // //                                                         />
// // //                                                     );
// // //                                                 })}
// // //                                                 <Tooltip
// // //                                                     labelFormatter={(label) => `Time bucket: ${label}`}
// // //                                                     formatter={(value, name) => {
// // //                                                         const metric = parameters.find((item) => PARAMETER_OPTIONS.find((option) => option.value === item)?.label === name);
// // //                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // //                                                         return [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option?.unit || ""}`.trim(), option?.label || name];
// // //                                                     }}
// // //                                                 />
// // //                                                 <Legend />
// // //                                                 {parameters.map((metric, index) => {
// // //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// // //                                                     const colors = ["#3182bd", "#0f989f", "#d97706"];
// // //                                                     return (
// // //                                                         <Line
// // //                                                             key={metric}
// // //                                                             yAxisId={`axis-${metric}`}
// // //                                                             type="monotone"
// // //                                                             dataKey={`metric_${metric}`}
// // //                                                             name={option?.label || metric}
// // //                                                             stroke={colors[index]}
// // //                                                             strokeWidth={2.5}
// // //                                                             dot={false}
// // //                                                             connectNulls={false}
// // //                                                         />
// // //                                                     );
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
// // //                             <p>Choose up to three telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
// // //                         </div>
// // //                     )}
// // //                     {hasGenerated && !loading && !error && analyticsData && analyticsData.meta?.has_data === false && (
// // //                         <div className="analytics-empty-state compact">
// // //                             <div className="analytics-no-data-icon" aria-hidden="true">📊</div>
// // //                             <h3>No Data Available</h3>
// // //                             <p>There is no data for the selected filters.</p>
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

// // const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
// //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// // const PARAMETER_OPTIONS = [
// //     { value: "energy", label: "Energy Consumption", unit: "kWh" },
// //     { value: "energy_cost", label: "Energy Cost", unit: "₹" },
// //     { value: "power", label: "Active Power", unit: "kW" },
// //     { value: "voltage", label: "Voltage", unit: "V" },
// //     { value: "current", label: "Current", unit: "A" },
// //     { value: "temperature", label: "Temperature", unit: "°C" },
// //     { value: "humidity", label: "Humidity", unit: "%" },
// //     { value: "frequency", label: "Frequency", unit: "Hz" },
// //     { value: "power_factor", label: "Power Factor", unit: "" },
// // ];

// // const MONTHS = [
// //     "January", "February", "March", "April", "May", "June",
// //     "July", "August", "September", "October", "November", "December",
// // ];

// // const MAX_COMPARISON_PARAMETERS = 3;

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
// //                 const query = new URLSearchParams(baseParams);
// //                 query.set("parameter", metric);
// //                 const response = await fetch(`${API_ROOT}/analytics/comparison/?${query.toString()}`, {
// //                     method: "GET",
// //                     headers,
// //                 });
// //                 const result = await response.json();
// //                 if (!response.ok) throw new Error(result?.message || `Unable to load ${metric} analytics.`);
// //                 return { metric, result };
// //             }));

// //             const primaryResult = results[0]?.result || null;
// //             setAnalyticsData(primaryResult);

// //             const merged = new Map();
// //             results.forEach(({ metric, result }) => {
// //                 (result?.trend || []).forEach((point) => {
// //                     if (!merged.has(point.label)) merged.set(point.label, { label: point.label });
// //                     merged.get(point.label)[`metric_${metric}`] = point.current;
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

// //     const periodComparison = analyticsData?.period_comparison || [];
// //     const trend = analyticsData?.trend || [];
// //     const locationComparison = analyticsData?.location_comparison || [];
// //     const summary = analyticsData?.summary || {};

// //     return (
// //         <main className="analytics-page">
// //             <header className="analytics-page-header">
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
// //             </header>

// //             <FilterDashboard
// //                 initialValue={globalFilters}
// //                 allowedHierarchies={allowedHierarchies}
// //                 zonalHierarchyConfig={user?.customer_hierarchy_config || user?.zonal_hierarchy_config || user?.customer?.zonal_hierarchy_config || null}
// //                 lockedValues={lockedValues}
// //                 onFilterChange={handleFilterChange}
// //             />

// //             {activeModule === "comparison" && (
// //                 <>
// //                     <section className="analytics-builder">
// //                         <div className="analytics-section-heading">
// //                             <h2><BarChart3 size={18} /> Comparison configuration</h2>
// //                             <span>Select 1–3 parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
// //                         </div>
// //                         <div className="analytics-builder-grid">
// //                             <div className="analytics-field analytics-field-wide">
// //                                 <span>Parameters (select up to 3)</span>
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
// //                     {loading && <div className="analytics-loading">Loading comparison data...</div>}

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
// //                             <MetricCard label="Selected period" 
// //                                 value={summary.current_value} 
// //                                 unit={selectedParameter.unit} 
// //                                 detail={periodLabel} 
// //                             />
// //                             <MetricCard label="Previous period" 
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
// //                                 title="Multi-parameter Trend Comparison"
// //                                 subtitle="Original telemetry readings with independent Y-axes. No normalization or index calculation."
// //                                 icon={TrendingUp}
// //                             >
// //                                 {multiParameterData.length ? (
// //                                     <>
// //                                         <div className="analytics-axis-legend">
// //                                             {parameters.map((metric, index) => {
// //                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// //                                                 const colors = ["#3182bd", "#0f989f", "#d97706"];
// //                                                 return (
// //                                                     <span key={metric}>
// //                                                         <i style={{ backgroundColor: colors[index] }} />
// //                                                         {option?.label} {option?.unit ? `(${option.unit})` : ""}
// //                                                     </span>
// //                                                 );
// //                                             })}
// //                                         </div>
// //                                         <ResponsiveContainer width="100%" height={360}>
// //                                             <LineChart
// //                                                 data={multiParameterData}
// //                                                 margin={{ top: 12, right: parameters.length > 2 ? 10 : parameters.length > 1 ? 72 : 18, left: 18, bottom: 12 }}
// //                                             >
// //                                                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
// //                                                 <XAxis dataKey="label" />
// //                                                 {parameters.map((metric, index) => {
// //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// //                                                     const axisId = `axis-${metric}`;
// //                                                     const isRight = index > 0;
// //                                                     const isThird = index === 2;
// //                                                     return (
// //                                                         <YAxis
// //                                                             key={axisId}
// //                                                             yAxisId={axisId}
// //                                                             orientation={isRight ? "right" : "left"}
// //                                                             width={48}
// //                                                             hide={false}
// //                                                             tick={{ fontSize: 10 }}
// //                                                             label={{ value: option?.unit || option?.label, angle: isRight ? 90 : -90, position: isRight ? "insideRight" : "insideLeft", style: { fontSize: 10, fill: "#64748b" } }}
// //                                                             {...(isThird ? { offset: 60 } : {})}
// //                                                         />
// //                                                     );
// //                                                 })}
// //                                                 <Tooltip
// //                                                     labelFormatter={(label) => `Time bucket: ${label}`}
// //                                                     formatter={(value, name) => {
// //                                                         const metric = parameters.find((item) => PARAMETER_OPTIONS.find((option) => option.value === item)?.label === name);
// //                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// //                                                         return [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option?.unit || ""}`.trim(), option?.label || name];
// //                                                     }}
// //                                                 />
// //                                                 <Legend />
// //                                                 {parameters.map((metric, index) => {
// //                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
// //                                                     const colors = ["#3182bd", "#0f989f", "#d97706"];
// //                                                     return (
// //                                                         <Line
// //                                                             key={metric}
// //                                                             yAxisId={`axis-${metric}`}
// //                                                             type="monotone"
// //                                                             dataKey={`metric_${metric}`}
// //                                                             name={option?.label || metric}
// //                                                             stroke={colors[index]}
// //                                                             strokeWidth={2.5}
// //                                                             dot={false}
// //                                                             connectNulls={false}
// //                                                         />
// //                                                     );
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
// //                             <p>Choose up to three telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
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

// const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
//     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

// const PARAMETER_OPTIONS = [
//     { value: "energy", label: "Energy Consumption", unit: "kWh" },
//     { value: "energy_cost", label: "Energy Cost", unit: "₹" },
//     { value: "power", label: "Active Power", unit: "kW" },
//     { value: "voltage", label: "Voltage", unit: "V" },
//     { value: "current", label: "Current", unit: "A" },
//     { value: "temperature", label: "Temperature", unit: "°C" },
//     { value: "humidity", label: "Humidity", unit: "%" },
//     { value: "frequency", label: "Frequency", unit: "Hz" },
//     { value: "power_factor", label: "Power Factor", unit: "" },
// ];

// const MONTHS = [
//     "January", "February", "March", "April", "May", "June",
//     "July", "August", "September", "October", "November", "December",
// ];

// const MAX_COMPARISON_PARAMETERS = 3;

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
//                 const query = new URLSearchParams(baseParams);
//                 query.set("parameter", metric);
//                 const response = await fetch(`${API_ROOT}/analytics/comparison/?${query.toString()}`, {
//                     method: "GET",
//                     headers,
//                 });
//                 const result = await response.json();
//                 if (!response.ok) throw new Error(result?.message || `Unable to load ${metric} analytics.`);
//                 return { metric, result };
//             }));

//             const primaryResult = results[0]?.result || null;
//             setAnalyticsData(primaryResult);

//             const merged = new Map();
//             results.forEach(({ metric, result }) => {
//                 (result?.trend || []).forEach((point) => {
//                     if (!merged.has(point.label)) merged.set(point.label, { label: point.label });
//                     merged.get(point.label)[`metric_${metric}`] = point.current;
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

//     const periodComparison = analyticsData?.period_comparison || [];
//     const trend = analyticsData?.trend || [];
//     const locationComparison = analyticsData?.location_comparison || [];
//     const summary = analyticsData?.summary || {};

//     return (
//         <main className="analytics-page">
//             <header className="analytics-page-header">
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
//             </header>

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
//                             <span>Select 1–3 parameters. Original readings are plotted with an independent Y-axis for each parameter.</span>
//                         </div>
//                         <div className="analytics-builder-grid">
//                             <div className="analytics-field analytics-field-wide">
//                                 <span>Parameters (select up to 3)</span>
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
//                                             {parameters.map((metric, index) => {
//                                                 const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
//                                                 const colors = ["#3182bd", "#0f989f", "#d97706"];
//                                                 return (
//                                                     <span key={metric}>
//                                                         <i style={{ backgroundColor: colors[index] }} />
//                                                         {option?.label} {option?.unit ? `(${option.unit})` : ""}
//                                                     </span>
//                                                 );
//                                             })}
//                                         </div>
//                                         <ResponsiveContainer width="100%" height={360}>
//                                             <LineChart
//                                                 data={multiParameterData}
//                                                 margin={{
//                                                     top: 16,
//                                                     // Reserve room on the right for each independent axis,
//                                                     // its tick labels, and its highlighted unit label.
//                                                     right: parameters.length === 3 ? 12 : parameters.length === 2 ? 88 : 28,
//                                                     left: 12,
//                                                     bottom: 12,
//                                                 }}
//                                             >
//                                                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
//                                                 <XAxis dataKey="label" tick={{ fontSize: 11 }} />
//                                                 {parameters.map((metric, index) => {
//                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
//                                                     const axisId = `axis-${metric}`;
//                                                     const axisColors = ["#3182bd", "#0f989f", "#d97706"];
//                                                     const axisColor = axisColors[index % axisColors.length];
//                                                     const isRight = index > 0;
//                                                     const rightAxisIndex = index - 1;

//                                                     return (
//                                                         <YAxis
//                                                             key={axisId}
//                                                             yAxisId={axisId}
//                                                             orientation={isRight ? "right" : "left"}
//                                                             // Keep tick values clear of the axis title.
//                                                             width={54}
//                                                             // Push each additional right axis farther into the reserved gutter.
//                                                             offset={isRight ? rightAxisIndex * 58 : 0}
//                                                             domain={["auto", "auto"]}
//                                                             tick={{
//                                                                 fontSize: 11,
//                                                                 fontWeight: 600,
//                                                                 fill: axisColor,
//                                                             }}
//                                                             tickMargin={7}
//                                                             axisLine={{ stroke: axisColor, strokeWidth: 1.5 }}
//                                                             tickLine={{ stroke: axisColor, strokeWidth: 1 }}
//                                                             label={{
//                                                                 value: option?.unit || option?.label,
//                                                                 angle: isRight ? 90 : -90,
//                                                                 position: isRight ? "insideRight" : "insideLeft",
//                                                                 offset: 18,
//                                                                 style: {
//                                                                     fill: axisColor,
//                                                                     fontSize: 12,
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
//                                                     labelFormatter={(label) => `Time bucket: ${label}`}
//                                                     formatter={(value, name) => {
//                                                         const metric = parameters.find((item) => PARAMETER_OPTIONS.find((option) => option.value === item)?.label === name);
//                                                         const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
//                                                         return [value == null ? "No reading" : `${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${option?.unit || ""}`.trim(), option?.label || name];
//                                                     }}
//                                                 />
//                                                 <Legend />
//                                                 {parameters.map((metric, index) => {
//                                                     const option = PARAMETER_OPTIONS.find((item) => item.value === metric);
//                                                     const colors = ["#3182bd", "#0f989f", "#d97706"];
//                                                     return (
//                                                         <Line
//                                                             key={metric}
//                                                             yAxisId={`axis-${metric}`}
//                                                             type="monotone"
//                                                             dataKey={`metric_${metric}`}
//                                                             name={option?.label || metric}
//                                                             stroke={colors[index]}
//                                                             strokeWidth={2.5}
//                                                             dot={false}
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
//                             <p>Choose up to three telemetry parameters and a month or year, then generate a comparison using original readings and separate Y-axes.</p>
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
    { value: "voltage", label: "Voltage", unit: "V", color: "#7c3aed" },
    { value: "current", label: "Current", unit: "A", color: "#d97706" },
    { value: "temperature", label: "Temperature", unit: "°C", color: "#dc2626" },
    { value: "humidity", label: "Humidity", unit: "%", color: "#0891b2" },
    { value: "frequency", label: "Frequency", unit: "Hz", color: "#ca8a04" },
    { value: "power_factor", label: "Power Factor", unit: "", color: "#6366f1" },
];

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
                const query = new URLSearchParams(baseParams);
                query.set("parameter", metric);
                const response = await fetch(`${API_ROOT}/analytics/comparison/?${query.toString()}`, {
                    method: "GET",
                    headers,
                });
                const result = await response.json();
                if (!response.ok) throw new Error(result?.message || `Unable to load ${metric} analytics.`);
                return { metric, result };
            }));

            const primaryResult = results[0]?.result || null;
            setAnalyticsData(primaryResult);

            const merged = new Map();
            results.forEach(({ metric, result }) => {
                (result?.trend || []).forEach((point) => {
                    if (!merged.has(point.label)) merged.set(point.label, { label: point.label });
                    merged.get(point.label)[`metric_${metric}`] = point.current;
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

    const periodComparison = analyticsData?.period_comparison || [];
    const trend = analyticsData?.trend || [];
    const locationComparison = analyticsData?.location_comparison || [];
    const summary = analyticsData?.summary || {};

    return (
        <main className="analytics-page">
            <header className="analytics-page-header">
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
            </header>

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
                                title="Multi-parameter Trend Comparison"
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
                                                    formatter={(value, name) => {
                                                        const option = PARAMETER_OPTIONS.find((item) => item.label === name);
                                                        const formattedValue = value == null
                                                            ? "No reading"
                                                            : `${Number(value).toLocaleString("en-IN", {
                                                                maximumFractionDigits: 4,
                                                            })} ${option?.unit || ""}`.trim();

                                                        return [formattedValue, option?.label || name];
                                                    }}
                                                />

                                                <Legend />

                                                {parameters.map((metric) => {
                                                    const option = PARAMETER_OPTIONS.find((item) => item.value === metric);

                                                    return (
                                                        <Line
                                                            key={metric}
                                                            yAxisId={`axis-${metric}`}
                                                            type="monotone"
                                                            dataKey={`metric_${metric}`}
                                                            name={option?.label || metric}
                                                            stroke={option?.color || "#3182bd"}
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
        </main>
    );
}

export default Analytics;
