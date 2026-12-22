// // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // import { BarChart3, RefreshCw, ShieldCheck, LockKeyhole, AlertCircle } from "lucide-react";
// // // import "./ACBenchmarking.css";
// // // import PageLoader from "../../Layout/PageLoader";

// // // const API_ROOT = (import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");
// // // const tokenFromStorage = () => {
// // //   for (const storage of [window.localStorage, window.sessionStorage]) {
// // //     for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
// // //       const value = storage.getItem(key);
// // //       if (value) return value;
// // //     }
// // //   }
// // //   return null;
// // // };
// // // const headers = () => {
// // //   const token = tokenFromStorage();
// // //   return { Accept: "application/json", ...(token ? { Authorization: /^(Token|Bearer)\\s/i.test(token) ? token : `Token ${token}` } : {}) };
// // // };

// // // const MODES = [
// // //   { value: "customer", label: "Customer-wise", description: "Anonymous customer fleet aggregates. Platform administrator access only." },
// // //   { value: "brand", label: "Brand-wise", description: "Compare manufacturer-level performance across eligible AC cohorts." },
// // //   { value: "model", label: "Model-wise", description: "Compare models within equivalent capacity and equipment groups." },
// // //   { value: "industry", label: "Industry-wide", description: "Platform-level aggregate benchmarks with privacy thresholds." },
// // // ];
// // // const METRICS = [
// // //   { value: "health_score", label: "Average health score", unit: "/100", higherBetter: true },
// // //   { value: "abnormal_rate", label: "Abnormal device rate", unit: "%", lowerBetter: true },
// // //   { value: "energy_per_ton_hour", label: "Energy per ton-hour", unit: "kWh/ton-hour", lowerBetter: true },
// // //   { value: "avg_power", label: "Average active power", unit: "W", lowerBetter: true },
// // //   { value: "alert_rate", label: "Alert rate", unit: "%", lowerBetter: true },
// // //   { value: "maintenance_rate", label: "Maintenance rate", unit: "%", lowerBetter: true },
// // //   { value: "availability", label: "Telemetry availability", unit: "%", higherBetter: true },
// // // ];
// // // const safeNum = (v) => Number.isFinite(Number(v)) ? Number(v) : null;

// // // export default function ACBenchmarking() {
// // //   const [mode, setMode] = useState("brand");
// // //   const [metric, setMetric] = useState("health_score");
// // //   const [period, setPeriod] = useState("30d");
// // //   const [capacity, setCapacity] = useState("all");
// // //   const [acType, setAcType] = useState("all");
// // //   const [compressor, setCompressor] = useState("all");
// // //   const [rows, setRows] = useState([]);
// // //   const [meta, setMeta] = useState({ min_cohort_size: 10, suppressed_count: 0, generated_at: null });
// // //   const [loading, setLoading] = useState(false);
// // //   const [initialLoading, setInitialLoading] = useState(true);
// // //   const [error, setError] = useState("");
// // //   const [role, setRole] = useState("");

// // //   const load = useCallback(async () => {
// // //     setLoading(true);
// // //     setError("");
// // //     try {
// // //       const params = new URLSearchParams({ mode, metric, period, capacity, ac_type: acType, compressor });
// // //       const response = await fetch(`${API_ROOT}/analytics/benchmarks/?${params.toString()}`, {
// // //         headers: headers(), cache: "no-store",
// // //       });
// // //       const payload = await response.json().catch(() => ({}));
// // //       if (!response.ok) throw new Error(payload.detail || payload.message || `Benchmark request failed (${response.status}).`);
// // //       setRows(Array.isArray(payload.results) ? payload.results : []);
// // //       setMeta(payload.meta || {});
// // //       setRole(payload.viewer_role || "");
// // //     } catch (e) {
// // //       setRows([]);
// // //       setError(e.message || "Unable to load anonymous benchmarks.");
// // //     } finally {
// // //       setLoading(false);
// // //       setInitialLoading(false);
// // //     }
// // //   }, [mode, metric, period, capacity, acType, compressor]);

// // //   useEffect(() => { load(); }, [load]);

// // //   const metricInfo = METRICS.find((m) => m.value === metric) || METRICS[0];
// // //   const validRows = useMemo(() => rows.filter((r) => safeNum(r.value) !== null), [rows]);
// // //   const maxValue = Math.max(1, ...validRows.map((r) => safeNum(r.value) || 0));
// // //   const minValue = Math.min(...validRows.map((r) => safeNum(r.value) || 0));
// // //   const best = validRows.length ? validRows.reduce((a, b) => {
// // //     const av = safeNum(a.value), bv = safeNum(b.value);
// // //     return metricInfo.higherBetter ? (bv > av ? b : a) : (bv < av ? b : a);
// // //   }) : null;

// // //   if (initialLoading) {
// // //     return <PageLoader card text="Loading AC benchmarks…" />;
// // //   }

// // //   return (
// // //     <section className="acb-wrap">
// // //       <header className="acb-heading">
// // //         <div>
// // //           <div className="acb-eyebrow"><ShieldCheck size={14}/> PRIVACY-SAFE BENCHMARKING</div>
// // //           <h3>Anonymous AC benchmarking</h3>
// // //           <p>Compare aggregate performance without exposing customer owners, branch names, addresses or device identities.</p>
// // //         </div>
// // //         <button className="acb-refresh" onClick={load} disabled={loading}><RefreshCw size={14} className={loading ? "acb-spin" : ""}/> Refresh</button>
// // //       </header>

// // //       <div className="acb-mode-grid">
// // //         {MODES.map((item) => (
// // //           <button key={item.value} className={`acb-mode ${mode === item.value ? "active" : ""}`} onClick={() => setMode(item.value)}>
// // //             <strong>{item.label}</strong><span>{item.description}</span>
// // //           </button>
// // //         ))}
// // //       </div>

// // //       <div className="acb-filters">
// // //         <label>Metric<select value={metric} onChange={(e) => setMetric(e.target.value)}>{METRICS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select></label>
// // //         <label>Period<select value={period} onChange={(e) => setPeriod(e.target.value)}><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="90d">Last 90 days</option><option value="365d">Last 12 months</option></select></label>
// // //         <label>Capacity<select value={capacity} onChange={(e) => setCapacity(e.target.value)}><option value="all">All capacities</option><option value="0.8-1.2">Around 1 ton</option><option value="1.3-1.8">1.5 ton class</option><option value="1.9-2.2">2 ton class</option><option value="2.3+">Above 2 ton</option></select></label>
// // //         <label>AC type<select value={acType} onChange={(e) => setAcType(e.target.value)}><option value="all">All types</option><option value="split">Split</option><option value="window">Window</option><option value="cassette">Cassette</option><option value="ducted">Ducted</option></select></label>
// // //         <label>Compressor<select value={compressor} onChange={(e) => setCompressor(e.target.value)}><option value="all">All technologies</option><option value="inverter">Inverter</option><option value="non_inverter">Non-inverter</option></select></label>
// // //       </div>

// // //       {/* <div className="acb-privacy-note"><LockKeyhole size={16}/><span><strong>Privacy protection:</strong> the server returns aggregate labels only. Small cohorts are suppressed; no owner, customer legal name, branch, address, AC ID or serial number is sent to this page.</span></div> */}

// // //       {error && <div className="acb-error"><AlertCircle size={17}/><span>{error}</span></div>}
// // //       {loading ? <div className="acb-empty">Loading anonymous benchmark data…</div> : validRows.length ? (
// // //         <>
// // //           <div className="acb-summary-row">
// // //             <div><span>Benchmark groups</span><strong>{validRows.length}</strong></div>
// // //             <div><span>Suppressed small groups</span><strong>{meta.suppressed_count ?? 0}</strong></div>
// // //             <div><span>Minimum cohort</span><strong>{meta.min_cohort_size ?? 10} ACs</strong></div>
// // //             <div><span>Best result for selected metric</span><strong>{best?.label || "—"}</strong></div>
// // //           </div>
// // //           <div className="acb-results">
// // //             <div className="acb-chart-card">
// // //               <div className="acb-card-title"><div><h4>{metricInfo.label}</h4><p>{mode} · {period} · {metricInfo.unit}</p></div><BarChart3 size={19}/></div>
// // //               {validRows.map((row, index) => {
// // //                 const value = safeNum(row.value) || 0;
// // //                 const width = metricInfo.lowerBetter ? (maxValue === minValue ? 100 : ((maxValue - value) / (maxValue - minValue)) * 100) : (value / maxValue) * 100;
// // //                 return <div className="acb-bar-row" key={`${row.label}-${index}`}>
// // //                   <div className="acb-bar-label"><strong>{row.label}</strong><span>{value.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {metricInfo.unit}</span></div>
// // //                   <div className="acb-track"><div className="acb-bar" style={{ width: `${Math.max(2, Math.min(100, width))}%` }}/></div>
// // //                   <small>{row.device_count} eligible ACs · {row.period_label || period}</small>
// // //                 </div>;
// // //               })}
// // //             </div>
// // //             <div className="acb-table-card">
// // //               <h4>Benchmark details</h4>
// // //               <div className="acb-table-scroll"><table><thead><tr><th>Anonymous group</th><th>ACs</th><th>Value</th><th>Data coverage</th></tr></thead>
// // //                 <tbody>{validRows.map((row, index) => <tr key={`${row.label}-${index}`}><td>{row.label}</td><td>{row.device_count}</td><td>{safeNum(row.value)?.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {metricInfo.unit}</td><td>{row.coverage_pct == null ? "—" : `${row.coverage_pct}%`}</td></tr>)}</tbody>
// // //               </table></div>
// // //             </div>
// // //           </div>
// // //         </>
// // //       ) : !error ? <div className="acb-empty"><ShieldCheck size={24}/><strong>No eligible benchmark groups</strong><span>There may not be enough comparable ACs, historical readings or model specifications for this selection. Broaden the filters or select another period.</span></div> : null}
// // //       <p className="acb-footnote">Benchmark values are descriptive aggregates, not proof that one brand or model is inherently more efficient. Energy comparisons require valid cumulative-Wh differences, operating hours, rated capacity and comparable conditions. Last updated: {meta.generated_at ? new Date(meta.generated_at).toLocaleString("en-IN") : "not available"}.</p>
// // //     </section>
// // //   );
// // // }

// // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // import { BarChart3, RefreshCw, ShieldCheck, LockKeyhole, AlertCircle } from "lucide-react";
// // import "./ACBenchmarking.css";
// // import PageLoader from "../../Layout/PageLoader";

// // const API_ROOT = (import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");
// // const tokenFromStorage = () => {
// //   for (const storage of [window.localStorage, window.sessionStorage]) {
// //     for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
// //       const value = storage.getItem(key);
// //       if (value) return value;
// //     }
// //   }
// //   return null;
// // };
// // const headers = () => {
// //   const token = tokenFromStorage();
// //   return { Accept: "application/json", ...(token ? { Authorization: /^(Token|Bearer)\\s/i.test(token) ? token : `Token ${token}` } : {}) };
// // };

// // const MODES = [
// //   { value: "customer", label: "Customer-wise", description: "Anonymous customer fleet aggregates. Platform administrator access only." },
// //   { value: "brand", label: "Brand-wise", description: "Compare manufacturer-level performance across eligible AC cohorts." },
// //   { value: "model", label: "Model-wise", description: "Compare models within equivalent capacity and equipment groups." },
// //   { value: "industry", label: "Industry-wide", description: "Platform-level aggregate benchmarks with privacy thresholds." },
// // ];
// // const METRICS = [
// //   { value: "health_score", label: "Average health score", unit: "/100", higherBetter: true },
// //   { value: "abnormal_rate", label: "Abnormal device rate", unit: "%", lowerBetter: true },
// //   { value: "energy_per_ton_hour", label: "Energy per ton-hour", unit: "kWh/ton-hour", lowerBetter: true },
// //   { value: "avg_power", label: "Average active power", unit: "W", lowerBetter: true },
// //   { value: "alert_rate", label: "Alert rate", unit: "%", lowerBetter: true },
// //   { value: "maintenance_rate", label: "Maintenance rate", unit: "%", lowerBetter: true },
// //   { value: "availability", label: "Telemetry availability", unit: "%", higherBetter: true },
// // ];
// // const safeNum = (v) => Number.isFinite(Number(v)) ? Number(v) : null;

// // export default function ACBenchmarking({ globalFilters = {} }) {
// //   const [mode, setMode] = useState("brand");
// //   const [metric, setMetric] = useState("health_score");
// //   const [period, setPeriod] = useState("30d");
// //   const [capacity, setCapacity] = useState("all");
// //   const [acType, setAcType] = useState("all");
// //   const [compressor, setCompressor] = useState("all");
// //   const [rows, setRows] = useState([]);
// //   const [meta, setMeta] = useState({ min_cohort_size: 10, suppressed_count: 0, generated_at: null });
// //   const [loading, setLoading] = useState(false);
// //   const [initialLoading, setInitialLoading] = useState(true);
// //   const [error, setError] = useState("");
// //   const [role, setRole] = useState("");

// //   const load = useCallback(async () => {
// //     setLoading(true);
// //     setError("");
// //     try {
// //       const params = new URLSearchParams({ mode, metric, period, capacity, ac_type: acType, compressor });
// //       // Apply the same hierarchy scope selected in the Analytics dashboard.
// //       Object.entries(globalFilters || {}).forEach(([key, value]) => {
// //         if (value !== undefined && value !== null && String(value).trim() !== "" &&
// //             !["hierarchy"].includes(key)) {
// //           params.set(key, String(value).trim());
// //         }
// //       });
// //       const response = await fetch(`${API_ROOT}/analytics/benchmarks/?${params.toString()}`, {
// //         headers: headers(), cache: "no-store",
// //       });
// //       const payload = await response.json().catch(() => ({}));
// //       if (!response.ok) throw new Error(payload.detail || payload.message || `Benchmark request failed (${response.status}).`);
// //       setRows(Array.isArray(payload.results) ? payload.results : []);
// //       setMeta(payload.meta || {});
// //       setRole(payload.viewer_role || "");
// //     } catch (e) {
// //       setRows([]);
// //       setError(e.message || "Unable to load anonymous benchmarks.");
// //     } finally {
// //       setLoading(false);
// //       setInitialLoading(false);
// //     }
// //   }, [mode, metric, period, capacity, acType, compressor, globalFilters]);

// //   useEffect(() => { load(); }, [load]);

// //   const metricInfo = METRICS.find((m) => m.value === metric) || METRICS[0];
// //   const validRows = useMemo(() => rows.filter((r) => safeNum(r.value) !== null), [rows]);
// //   const maxValue = Math.max(1, ...validRows.map((r) => safeNum(r.value) || 0));
// //   const minValue = Math.min(...validRows.map((r) => safeNum(r.value) || 0));
// //   const best = validRows.length ? validRows.reduce((a, b) => {
// //     const av = safeNum(a.value), bv = safeNum(b.value);
// //     return metricInfo.higherBetter ? (bv > av ? b : a) : (bv < av ? b : a);
// //   }) : null;

// //   if (initialLoading) {
// //     return <PageLoader card text="Loading AC benchmarks…" />;
// //   }

// //   return (
// //     <section className="acb-wrap">
// //       <header className="acb-heading">
// //         <div>
// //           <div className="acb-eyebrow"><ShieldCheck size={14}/> PRIVACY-SAFE BENCHMARKING</div>
// //           <h3>Anonymous AC benchmarking</h3>
// //           <p>Compare aggregated performance for the same customer, location and hierarchy filters selected above. Owner and device identities are not exposed.</p>
// //         </div>
// //         <button className="acb-refresh" onClick={load} disabled={loading}><RefreshCw size={14} className={loading ? "acb-spin" : ""}/> Refresh</button>
// //       </header>

// //       <div className="acb-mode-grid">
// //         {MODES.map((item) => (
// //           <button key={item.value} className={`acb-mode ${mode === item.value ? "active" : ""}`} onClick={() => setMode(item.value)}>
// //             <strong>{item.label}</strong><span>{item.description}</span>
// //           </button>
// //         ))}
// //       </div>

// //       <div className="acb-filters">
// //         <label>Metric<select value={metric} onChange={(e) => setMetric(e.target.value)}>{METRICS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select></label>
// //         <label>Period<select value={period} onChange={(e) => setPeriod(e.target.value)}><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="90d">Last 90 days</option><option value="365d">Last 12 months</option></select></label>
// //         <label>Capacity<select value={capacity} onChange={(e) => setCapacity(e.target.value)}><option value="all">All capacities</option><option value="0.8-1.2">Around 1 ton</option><option value="1.3-1.8">1.5 ton class</option><option value="1.9-2.2">2 ton class</option><option value="2.3+">Above 2 ton</option></select></label>
// //         <label>AC type<select value={acType} onChange={(e) => setAcType(e.target.value)}><option value="all">All types</option><option value="split">Split</option><option value="window">Window</option><option value="cassette">Cassette</option><option value="ducted">Ducted</option></select></label>
// //         <label>Compressor<select value={compressor} onChange={(e) => setCompressor(e.target.value)}><option value="all">All technologies</option><option value="inverter">Inverter</option><option value="non_inverter">Non-inverter</option></select></label>
// //       </div>

// //       {/* <div className="acb-privacy-note"><LockKeyhole size={16}/><span><strong>Privacy protection:</strong> the server returns aggregate labels only. Small cohorts are suppressed; no owner, customer legal name, branch, address, AC ID or serial number is sent to this page.</span></div> */}

// //       {error && <div className="acb-error"><AlertCircle size={17}/><span>{error}</span></div>}
// //       {loading ? <div className="acb-empty">Loading anonymous benchmark data…</div> : validRows.length ? (
// //         <>
// //           <div className="acb-summary-row">
// //             <div><span>Benchmark groups</span><strong>{validRows.length}</strong></div>
// //             <div><span>Suppressed small groups</span><strong>{meta.suppressed_count ?? 0}</strong></div>
// //             <div><span>Minimum cohort</span><strong>{meta.min_cohort_size ?? 10} ACs</strong></div>
// //             <div><span>Best result for selected metric</span><strong>{best?.label || "—"}</strong></div>
// //           </div>
// //           <div className="acb-results">
// //             <div className="acb-chart-card">
// //               <div className="acb-card-title"><div><h4>{metricInfo.label}</h4><p>{mode} · {period} · {metricInfo.unit}</p></div><BarChart3 size={19}/></div>
// //               {validRows.map((row, index) => {
// //                 const value = safeNum(row.value) || 0;
// //                 const width = metricInfo.lowerBetter ? (maxValue === minValue ? 100 : ((maxValue - value) / (maxValue - minValue)) * 100) : (value / maxValue) * 100;
// //                 return <div className="acb-bar-row" key={`${row.label}-${index}`}>
// //                   <div className="acb-bar-label"><strong>{row.label}</strong><span>{value.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {metricInfo.unit}</span></div>
// //                   <div className="acb-track"><div className="acb-bar" style={{ width: `${Math.max(2, Math.min(100, width))}%` }}/></div>
// //                   <small>{row.device_count} eligible ACs · {row.period_label || period}</small>
// //                 </div>;
// //               })}
// //             </div>
// //             <div className="acb-table-card">
// //               <h4>Benchmark details</h4>
// //               <div className="acb-table-scroll"><table><thead><tr><th>Anonymous group</th><th>ACs</th><th>Value</th><th>Data coverage</th></tr></thead>
// //                 <tbody>{validRows.map((row, index) => <tr key={`${row.label}-${index}`}><td>{row.label}</td><td>{row.device_count}</td><td>{safeNum(row.value)?.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {metricInfo.unit}</td><td>{row.coverage_pct == null ? "—" : `${row.coverage_pct}%`}</td></tr>)}</tbody>
// //               </table></div>
// //             </div>
// //           </div>
// //         </>
// //       ) : !error ? <div className="acb-empty"><ShieldCheck size={24}/><strong>No eligible benchmark groups</strong><span>There may not be enough comparable ACs, historical readings or model specifications for this selection. Broaden the filters or select another period.</span></div> : null}
// //       <p className="acb-footnote">Benchmark values are descriptive aggregates, not proof that one brand or model is inherently more efficient. Energy comparisons require valid cumulative-Wh differences, operating hours, rated capacity and comparable conditions. Last updated: {meta.generated_at ? new Date(meta.generated_at).toLocaleString("en-IN") : "not available"}.</p>
// //     </section>
// //   );
// // }


// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { BarChart3, RefreshCw, ShieldCheck, LockKeyhole, AlertCircle } from "lucide-react";
// import "./ACBenchmarking.css";
// import PageLoader from "../../Layout/PageLoader";

// const API_ROOT = (import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");
// const tokenFromStorage = () => {
//   for (const storage of [window.localStorage, window.sessionStorage]) {
//     for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
//       const value = storage.getItem(key);
//       if (value) return value;
//     }
//   }
//   return null;
// };
// const headers = () => {
//   const token = tokenFromStorage();
//   return { Accept: "application/json", ...(token ? { Authorization: /^(Token|Bearer)\\s/i.test(token) ? token : `Token ${token}` } : {}) };
// };

// const MODES = [
//   { value: "customer", label: "Customer-wise", description: "Anonymous customer fleet aggregates. Platform administrator access only." },
//   { value: "brand", label: "Brand-wise", description: "Compare manufacturer-level performance across eligible AC cohorts." },
//   { value: "model", label: "Model-wise", description: "Compare operational performance by model." },
//   { value: "branch", label: "Branch-wise", description: "Compare AC performance by branch." },
//   { value: "capacity", label: "Capacity-wise", description: "Compare ACs by tonnage." },
//   { value: "compressor", label: "Compressor-wise", description: "Compare compressor technologies." },
//   { value: "industry", label: "Industry-wide", description: "Platform-level aggregate benchmarks with privacy thresholds." },
// ];
// const METRICS = [
//   { value: "health_score", label: "Average health score", unit: "/100", higherBetter: true },
//   { value: "abnormal_rate", label: "Abnormal device rate", unit: "%", lowerBetter: true },
//   { value: "energy_per_ton_hour", label: "Energy per ton-hour", unit: "kWh/ton-hour", lowerBetter: true },
//   { value: "avg_power", label: "Average active power", unit: "W", lowerBetter: true },
//   { value: "alert_rate", label: "Alert rate", unit: "%", lowerBetter: true },
//   { value: "maintenance_rate", label: "Maintenance rate", unit: "%", lowerBetter: true },
//   { value: "availability", label: "Telemetry availability", unit: "%", higherBetter: true },
// ];
// const safeNum = (v) => Number.isFinite(Number(v)) ? Number(v) : null;

// export default function ACBenchmarking({ globalFilters = {} }) {
//   const [mode, setMode] = useState("brand");
//   const [metric, setMetric] = useState("health_score");
//   const [period, setPeriod] = useState("30d");
//   const [capacity, setCapacity] = useState("all");
//   const [acType, setAcType] = useState("all");
//   const [compressor, setCompressor] = useState("all");
//   const [rows, setRows] = useState([]);
//   const [meta, setMeta] = useState({ min_cohort_size: 10, suppressed_count: 0, generated_at: null });
//   const [loading, setLoading] = useState(false);
//   const [initialLoading, setInitialLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [role, setRole] = useState("");

//   const load = useCallback(async () => {
//     setLoading(true);
//     setError("");
//     try {
//       const params = new URLSearchParams({ mode, metric, period, capacity, ac_type: acType, compressor });
//       // Apply the same hierarchy scope selected in the Analytics dashboard.
//       Object.entries(globalFilters || {}).forEach(([key, value]) => {
//         if (value !== undefined && value !== null && String(value).trim() !== "" &&
//             !["hierarchy"].includes(key)) {
//           params.set(key, String(value).trim());
//         }
//       });
//       const response = await fetch(`${API_ROOT}/analytics/benchmarks/?${params.toString()}`, {
//         headers: headers(), cache: "no-store",
//       });
//       const payload = await response.json().catch(() => ({}));
//       if (!response.ok) throw new Error(payload.detail || payload.message || `Benchmark request failed (${response.status}).`);
//       setRows(Array.isArray(payload.results) ? payload.results : []);
//       setMeta(payload.meta || {});
//       setRole(payload.viewer_role || "");
//     } catch (e) {
//       setRows([]);
//       setError(e.message || "Unable to load anonymous benchmarks.");
//     } finally {
//       setLoading(false);
//       setInitialLoading(false);
//     }
//   }, [mode, metric, period, capacity, acType, compressor, globalFilters]);

//   useEffect(() => { load(); }, [load]);

//   const metricInfo = METRICS.find((m) => m.value === metric) || METRICS[0];
//   const validRows = useMemo(() => rows.filter((r) => safeNum(r.value) !== null), [rows]);
//   const maxValue = Math.max(1, ...validRows.map((r) => safeNum(r.value) || 0));
//   const minValue = Math.min(...validRows.map((r) => safeNum(r.value) || 0));
//   const best = validRows.length ? validRows.reduce((a, b) => {
//     const av = safeNum(a.value), bv = safeNum(b.value);
//     return metricInfo.higherBetter ? (bv > av ? b : a) : (bv < av ? b : a);
//   }) : null;

//   if (initialLoading) {
//     return <PageLoader card text="Loading AC benchmarks…" />;
//   }

//   return (
//     <section className="acb-wrap">
//       <header className="acb-heading">
//         <div>
//           <div className="acb-eyebrow"><ShieldCheck size={14}/> PRIVACY-SAFE BENCHMARKING</div>
//           <h3>Anonymous AC benchmarking</h3>
//           <p>Compare aggregated performance for the same customer, location and hierarchy filters selected above. Owner and device identities are not exposed.</p>
//         </div>
//         <button className="acb-refresh" onClick={load} disabled={loading}><RefreshCw size={14} className={loading ? "acb-spin" : ""}/> Refresh</button>
//       </header>

//       <div className="acb-mode-grid">
//         {MODES.map((item) => (
//           <button key={item.value} className={`acb-mode ${mode === item.value ? "active" : ""}`} onClick={() => setMode(item.value)}>
//             <strong>{item.label}</strong><span>{item.description}</span>
//           </button>
//         ))}
//       </div>

//       <div className="acb-filters">
//         <label>Metric<select value={metric} onChange={(e) => setMetric(e.target.value)}>{METRICS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select></label>
//         <label>Period<select value={period} onChange={(e) => setPeriod(e.target.value)}><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="90d">Last 90 days</option><option value="365d">Last 12 months</option></select></label>
//         <label>Capacity<select value={capacity} onChange={(e) => setCapacity(e.target.value)}><option value="all">All capacities</option><option value="0.8-1.2">Around 1 ton</option><option value="1.3-1.8">1.5 ton class</option><option value="1.9-2.2">2 ton class</option><option value="2.3+">Above 2 ton</option></select></label>
//         <label>AC type<select value={acType} onChange={(e) => setAcType(e.target.value)}><option value="all">All types</option><option value="split">Split</option><option value="window">Window</option><option value="cassette">Cassette</option><option value="ducted">Ducted</option></select></label>
//         <label>Compressor<select value={compressor} onChange={(e) => setCompressor(e.target.value)}><option value="all">All technologies</option><option value="inverter">Inverter</option><option value="non_inverter">Non-inverter</option></select></label>
//       </div>

//       {/* <div className="acb-privacy-note"><LockKeyhole size={16}/><span><strong>Privacy protection:</strong> the server returns aggregate labels only. Small cohorts are suppressed; no owner, customer legal name, branch, address, AC ID or serial number is sent to this page.</span></div> */}

//       {error && <div className="acb-error"><AlertCircle size={17}/><span>{error}</span></div>}
//       {loading ? <div className="acb-empty">Loading anonymous benchmark data…</div> : validRows.length ? (
//         <>
//           <div className="acb-summary-row">
//             <div><span>Benchmark groups</span><strong>{validRows.length}</strong></div>
//             <div><span>Suppressed small groups</span><strong>{meta.suppressed_count ?? 0}</strong></div>
//             <div><span>Minimum cohort</span><strong>{meta.min_cohort_size ?? 10} ACs</strong></div>
//             <div><span>Best result for selected metric</span><strong>{best?.label || "—"}</strong></div>
//           </div>
//           <div className="acb-results">
//             <div className="acb-table-card acb-operational-card">
//               <h4>Operational comparison</h4>
//               {/* <p>Aggregated telemetry insights for each selected group. ON/OFF timing is intentionally excluded.</p> */}
//               <div className="acb-table-scroll"><table><thead><tr>
//                 <th>Group</th><th>ACs</th><th>Highest voltage</th><th>High voltage ACs</th><th>Low voltage ACs</th>
//                 <th>Highest current</th><th>Average peak current</th><th>Highest power</th><th>Low PF ACs</th><th>Energy (kWh)</th><th>Alert ACs</th>
//               </tr></thead><tbody>{validRows.map((row, index) => { const op = row.operational || {}; return <tr key={`op-${index}`}>
//                 <td>{row.label}</td><td>{row.device_count}</td><td>{op.highest_voltage_v ?? "—"} V</td><td>{op.high_voltage_ac_count ?? 0}</td><td>{op.low_voltage_ac_count ?? 0}</td>
//                 <td>{op.highest_current_a ?? "—"} A</td><td>{op.average_current_peak_a ?? "—"} A</td><td>{op.highest_power_w ?? "—"} W</td><td>{op.low_power_factor_ac_count ?? 0}</td><td>{op.energy_kwh ?? "—"}</td><td>{op.alert_ac_count ?? 0}</td>
//               </tr>; })}</tbody></table></div>
//             </div>
//             <div className="acb-chart-card">
//               <div className="acb-card-title"><div><h4>{metricInfo.label}</h4><p>{mode} · {period} · {metricInfo.unit}</p></div><BarChart3 size={19}/></div>
//               {validRows.map((row, index) => {
//                 const value = safeNum(row.value) || 0;
//                 const width = metricInfo.lowerBetter ? (maxValue === minValue ? 100 : ((maxValue - value) / (maxValue - minValue)) * 100) : (value / maxValue) * 100;
//                 return <div className="acb-bar-row" key={`${row.label}-${index}`}>
//                   <div className="acb-bar-label"><strong>{row.label}</strong><span>{value.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {metricInfo.unit}</span></div>
//                   <div className="acb-track"><div className="acb-bar" style={{ width: `${Math.max(2, Math.min(100, width))}%` }}/></div>
//                   <small>{row.device_count} eligible ACs · {row.period_label || period}</small>
//                 </div>;
//               })}
//             </div>
//             <div className="acb-table-card">
//               <h4>Benchmark details</h4>
//               <div className="acb-table-scroll"><table><thead><tr><th>Group</th><th>ACs</th><th>Selected metric</th><th>Data coverage</th></tr></thead>
//                 <tbody>{validRows.map((row, index) => <tr key={`${row.label}-${index}`}><td>{row.label}</td><td>{row.device_count}</td><td>{safeNum(row.value)?.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {metricInfo.unit}</td><td>{row.coverage_pct == null ? "—" : `${row.coverage_pct}%`}</td></tr>)}</tbody>
//               </table></div>
//             </div>
//           </div>
//         </>
//       ) : !error ? <div className="acb-empty"><ShieldCheck size={24}/><strong>No eligible benchmark groups</strong><span>No group met the current cohort and telemetry requirements. Check that the selected ACs have telemetry in this period and that each group meets the minimum cohort size.</span></div> : null}
//       {/* <p className="acb-footnote">Benchmark values are descriptive aggregates, not proof that one brand or model is inherently more efficient. Energy comparisons require valid cumulative-Wh differences, operating hours, rated capacity and comparable conditions. Last updated: {meta.generated_at ? new Date(meta.generated_at).toLocaleString("en-IN") : "not available"}.</p> */}
//     </section>
//   );
// }


import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, AlertCircle, Trophy, AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";
import "./ACBenchmarking.css";
import PageLoader from "../../Layout/PageLoader";

const API_ROOT = (import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");
const tokenFromStorage = () => {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
      const value = storage.getItem(key);
      if (value) return value;
    }
  }
  return null;
};
const headers = () => {
  const token = tokenFromStorage();
  return { Accept: "application/json", ...(token ? { Authorization: /^(Token|Bearer)\s/i.test(token) ? token : `Token ${token}` } : {}) };
};

const GROUPS = [
  { value: "customer", label: "Customer vs Customer", noun: "customer", adminOnly: true },
  { value: "brand", label: "Brand vs Brand", noun: "brand" },
  { value: "model", label: "Model vs Model", noun: "model" },
  { value: "branch", label: "Branch vs Branch", noun: "branch" },
];
const RANKS = [
  { key: "load_pct", label: "Actual load vs company rating", unit: "%", lower: true },
  { key: "current_per_ton", label: "Running current per ton", unit: "A/ton", lower: true },
  { key: "current_a", label: "Running current", unit: "A", lower: true },
  { key: "kwh_per_ton_hour", label: "Energy per ton per running hour", unit: "kWh", lower: true },
  { key: "iseer", label: "Company ISEER rating", unit: "", lower: false },
];
const DEFAULT_FILTERS = { period: "30d", customer: "all", brand: "all", capacity: "all", ac_type: "all", compressor: "all" };

const fmt = (v, unit = "", digits = 2) =>
  v === null || v === undefined ? "—" : `${Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits })}${unit ? ` ${unit}` : ""}`;

const verdict = (pct) => {
  if (pct === null || pct === undefined) return { text: "No company rating", tone: "grey" };
  if (pct <= 100) return { text: "Within rating", tone: "good" };
  if (pct <= 110) return { text: "Slightly above", tone: "warn" };
  return { text: "Above rating", tone: "bad" };
};

/* Best first; groups without the value go to the bottom. */
const rankBy = (list, rank) =>
  [...list].sort((a, b) => {
    const x = a[rank.key], y = b[rank.key];
    if (x === null || y === null) return (x === null) - (y === null);
    return rank.lower ? x - y : y - x;
  });

export default function ACBenchmarking() {
  const [groupBy, setGroupBy] = useState("");
  const [rankKey, setRankKey] = useState("load_pct");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState("");
  const [reload, setReload] = useState(0);

  const load = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ ...filters, ...(groupBy ? { group_by: groupBy } : {}) });
      const response = await fetch(`${API_ROOT}/analytics/benchmarks/?${params}`, { headers: headers(), cache: "no-store", signal });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || payload.message || `Comparison request failed (${response.status}).`);
      setData(payload);
      setLoading(false);
    } catch (e) {
      if (e.name === "AbortError") return;
      setData((old) => (old ? { ...old, results: [] } : null));
      setError(e.message || "Unable to load the comparison.");
      setLoading(false);
    }
  }, [filters, groupBy]);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load, reload]);

  if (loading && !data) return <PageLoader card text="Loading comparison…" />;

  const isAdmin = data?.viewer_role === "ORG_SUPER_ADMIN";
  const activeGroup = groupBy || data?.group_by || "brand";
  const noun = GROUPS.find((g) => g.value === activeGroup)?.noun || "group";
  const rank = RANKS.find((r) => r.key === rankKey);
  const rows = rankBy(data?.results || [], rank);
  const ranked = rows.filter((r) => r[rank.key] !== null);
  const best = ranked[0];
  const worst = ranked.length > 1 ? ranked[ranked.length - 1] : null;
  const maxValue = Math.max(0, ...ranked.map((r) => r[rank.key]));
  const options = data?.options || { customers: [], brands: [] };

  const setFilter = (name) => (e) => {
    setFilters((old) => ({ ...old, [name]: e.target.value }));
    setOpen("");
  };
  const select = (label, value, onChange, items) => (
    <label>{label}<select value={value} onChange={onChange}>{items.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  );

  return (
    <section className="acb-wrap">
      <header className="acb-heading">
        <div>
          <h3>Compare AC performance</h3>
          <p>Actual telemetry of each {noun}, next to the AC company's own ratings. Averages use only the time the AC was running.</p>
        </div>
        <button className="acb-refresh" onClick={() => setReload((n) => n + 1)} disabled={loading}>
          <RefreshCw size={14} className={loading ? "acb-spin" : ""} /> Refresh
        </button>
      </header>

      <div className="acb-mode-grid">
        {GROUPS.filter((g) => !g.adminOnly || isAdmin).map((g) => (
          <button key={g.value} className={`acb-mode acb-mode-short ${activeGroup === g.value ? "active" : ""}`}
            onClick={() => { setGroupBy(g.value); setOpen(""); }}>
            <strong>{g.label}</strong>
          </button>
        ))}
      </div>

      <div className="acb-filters">
        {select("Rank by", rankKey, (e) => setRankKey(e.target.value), RANKS.map((r) => [r.key, r.label]))}
        {select("Period", filters.period, setFilter("period"), [["7d", "Last 7 days"], ["30d", "Last 30 days"], ["90d", "Last 90 days"], ["365d", "Last 12 months"]])}
        {isAdmin && select("Customer", filters.customer, setFilter("customer"), [["all", "All customers"], ...options.customers.map((c) => [c.id, c.name])])}
        {select("Brand", filters.brand, setFilter("brand"), [["all", "All brands"], ...options.brands.map((b) => [b, b])])}
        {select("Capacity", filters.capacity, setFilter("capacity"), [["all", "All capacities"], ["0.8-1.25", "Around 1 ton"], ["1.26-1.79", "1.5 ton class"], ["1.8-2.29", "2 ton class"], ["2.3+", "Above 2 ton"]])}
        {select("AC type", filters.ac_type, setFilter("ac_type"), [["all", "All types"], ["split", "Split"], ["window", "Window"], ["cassette", "Cassette"], ["duct", "Ducted"]])}
        {select("Compressor", filters.compressor, setFilter("compressor"), [["all", "All"], ["inverter", "Inverter"], ["non_inverter", "Non-inverter"]])}
      </div>

      {error && <div className="acb-error"><AlertCircle size={17} /><span>{error}</span></div>}

      {loading ? (
        <div className="acb-empty">Loading comparison…</div>
      ) : !rows.length ? (
        !error && <div className="acb-empty"><strong>No ACs match this selection</strong><span>Change the filters to see a comparison.</span></div>
      ) : (
        <>
          {best && (
            <div className="acb-verdict-row">
              <div className="good"><Trophy size={18} /><span>Best {noun}<strong>{best.label}</strong><small>{fmt(best[rank.key], rank.unit)} · {best.data_count} AC(s) with data</small></span></div>
              {worst && <div className="bad"><AlertTriangle size={18} /><span>{rank.lower ? "Highest consumption" : "Lowest rating"}<strong>{worst.label}</strong><small>{fmt(worst[rank.key], rank.unit)} · {worst.data_count} AC(s) with data</small></span></div>}
            </div>
          )}
          {ranked.length === 0 && <div className="acb-error"><AlertCircle size={17} /><span>No {noun} has a value for “{rank.label}”. Check that telemetry exists for this period and that the ACs are linked to the AC master, or choose another “Rank by”.</span></div>}

          {ranked.length > 0 && (
            <div className="acb-chart-card">
              <div className="acb-card-title"><h4>{rank.label} · {rank.lower ? "lower is better" : "higher is better"}</h4></div>
              {ranked.map((row) => (
                <div className="acb-bar-row" key={row.label}>
                  <div className="acb-bar-label"><strong>{row.label}</strong><span>{fmt(row[rank.key], rank.unit)}</span></div>
                  <div className="acb-track"><div className="acb-bar" style={{ width: `${maxValue ? Math.max(2, (row[rank.key] / maxValue) * 100) : 2}%` }} /></div>
                </div>
              ))}
            </div>
          )}

          <div className="acb-table-card">
            <h4>Company rating vs actual · click a row to see its ACs</h4>
            <div className="acb-table-scroll">
              <table>
                <thead><tr>
                  <th>Rank</th><th>{noun}</th><th>ACs (with data)</th><th>Company current</th><th>Actual current</th>
                  <th>Company power</th><th>Actual power</th><th>Actual vs company</th><th>Current / ton</th>
                  <th>ISEER</th><th>Running hrs</th><th>Energy</th><th>Result</th>
                </tr></thead>
                <tbody>
                  {rows.map((row) => {
                    const result = row.data_count ? verdict(row.load_pct) : { text: "No telemetry", tone: "grey" };
                    const isOpen = open === row.label;
                    return (
                      <React.Fragment key={row.label}>
                        <tr className="acb-click" onClick={() => setOpen(isOpen ? "" : row.label)}>
                          <td>{row[rank.key] === null ? "—" : ranked.indexOf(row) + 1}</td>
                          <td>{isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />} <strong>{row.label}</strong></td>
                          <td>{row.device_count} ({row.data_count})</td>
                          <td>{fmt(row.rated_current_a, "A")}</td>
                          <td>{fmt(row.current_a, "A")}</td>
                          <td>{fmt(row.rated_power_w, "W", 0)}</td>
                          <td>{fmt(row.power_w, "W", 0)}</td>
                          <td>{fmt(row.load_pct, "%", 1)}</td>
                          <td>{fmt(row.current_per_ton, "A")}</td>
                          <td>{fmt(row.iseer)}</td>
                          <td>{fmt(row.running_hours, "", 1)}</td>
                          <td>{row.data_count ? fmt(row.energy_kwh, "kWh") : "—"}</td>
                          <td><span className={`acb-tag ${result.tone}`}>{result.text}</span></td>
                        </tr>
                        {isOpen && rankBy(row.devices, rank).map((d) => {
                          const own = d.has_data ? verdict(d.load_pct) : { text: "No telemetry", tone: "grey" };
                          return (
                            <tr className="acb-child" key={d.ac_id}>
                              <td /><td>{d.name}<small>{[d.brand, d.model, d.ton && `${d.ton} ton`].filter(Boolean).join(" · ")}</small></td>
                              <td>{d.ac_id}</td>
                              <td>{fmt(d.rated_current_a, "A")}</td><td>{fmt(d.current_a, "A")}</td>
                              <td>{fmt(d.rated_power_w, "W", 0)}</td><td>{fmt(d.power_w, "W", 0)}</td>
                              <td>{fmt(d.load_pct, "%", 1)}</td><td>{fmt(d.current_per_ton, "A")}</td>
                              <td>{fmt(d.iseer)}</td><td>{fmt(d.running_hours, "", 1)}</td>
                              <td>{d.has_data ? fmt(d.energy_kwh, "kWh") : "—"}</td>
                              <td><span className={`acb-tag ${own.tone}`}>{own.text}</span></td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* <p className="acb-footnote">
        “Actual vs company” compares running current with the company's rated current, or running power with rated input power when no rated current is stored.
        Inverter ACs, room load and weather change consumption, so compare similar capacity and type, and treat a group with only a few ACs as an early indication.
        {data?.meta?.simulated_count ? ` This result includes ${data.meta.simulated_count} simulated AC(s).` : ""}
        {data?.meta?.generated_at ? ` Updated ${new Date(data.meta.generated_at).toLocaleString("en-IN")}.` : ""}
      </p> */}
    </section>
  );
}
