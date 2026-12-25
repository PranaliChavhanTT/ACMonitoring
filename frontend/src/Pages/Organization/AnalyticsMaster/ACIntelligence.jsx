
// // // // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // // // import {
// // // // //   Activity,
// // // // //   AirVent,
// // // // //   AlertTriangle,
// // // // //   ChevronRight,
// // // // //   CircleAlert,
// // // // //   Download,
// // // // //   RefreshCw,
// // // // //   Search,
// // // // //   ShieldCheck,
// // // // //   Thermometer,
// // // // //   Wifi,
// // // // //   WifiOff,
// // // // //   Zap,
// // // // // } from "lucide-react";
// // // // // import "./ACIntelligence.css";
// // // // // import ACBenchmarking from "./ACBenchmarking";
// // // // // import PageLoader from "../../Layout/PageLoader";

// // // // // /* ========================================================================
// // // // //    Config
// // // // //    ======================================================================== */

// // // // // const API_ROOT = (
// // // // //   import.meta.env.VITE_API_BASE_URL ||
// // // // //   `http://${window.location.hostname}:8000/api`
// // // // // ).replace(/\/$/, "");

// // // // // const STALE_AFTER_MS = 120_000; // reading older than 2 min = offline
// // // // // const VOLTAGE_MIN = 234;
// // // // // const VOLTAGE_MAX = 240;
// // // // // const FREQUENCY_MIN = 49;
// // // // // const FREQUENCY_MAX = 51;
// // // // // const PF_MIN = 0.8;

// // // // // const TABS = ["Overview", "Compare", "Alerts", "Device details"];
// // // // // const STATUSES = [
// // // // //   "All statuses",
// // // // //   "Healthy",
// // // // //   "Normal",
// // // // //   "Abnormal",
// // // // //   "Maintenance Required",
// // // // //   "Offline / Unknown",
// // // // //   "Insufficient Data",
// // // // // ];

// // // // // /* ========================================================================
// // // // //    Helpers
// // // // //    ======================================================================== */

// // // // // const authHeaders = () => {
// // // // //   let token = null;
// // // // //   for (const store of [localStorage, sessionStorage]) {
// // // // //     for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
// // // // //       token = token || store.getItem(key);
// // // // //     }
// // // // //   }
// // // // //   return {
// // // // //     Accept: "application/json",
// // // // //     ...(token
// // // // //       ? { Authorization: /^(Token|Bearer)\s/i.test(token) ? token : `Token ${token}` }
// // // // //       : {}),
// // // // //   };
// // // // // };

// // // // // // First non-empty value among the given keys.
// // // // // const first = (obj, keys) => {
// // // // //   for (const k of keys) {
// // // // //     const v = obj?.[k];
// // // // //     if (v !== undefined && v !== null && v !== "") return v;
// // // // //   }
// // // // //   return null;
// // // // // };

// // // // // const num = (v) =>
// // // // //   v === null || v === undefined || v === "" || !Number.isFinite(Number(v))
// // // // //     ? null
// // // // //     : Number(v);

// // // // // const getTime = (row) => {
// // // // //   const raw = first(row, ["timestamp", "recorded_at", "created_at", "datetime", "time", "ts"]);
// // // // //   if (raw === null) return null;
// // // // //   const d = typeof raw === "number" ? new Date(raw > 1e12 ? raw : raw * 1000) : new Date(raw);
// // // // //   return Number.isNaN(d.getTime()) ? null : d;
// // // // // };

// // // // // const ID_KEYS = ["ac_id", "device_id", "device_name"];
// // // // // const deviceId = (row) => String(first(row, [...ID_KEYS, "name", "id"]) ?? "Unknown device");

// // // // // // Pull the list of rows out of whatever envelope the API returns.
// // // // // const unwrapRows = (payload, depth = 0) => {
// // // // //   if (Array.isArray(payload)) return payload.filter((x) => x && typeof x === "object");
// // // // //   if (!payload || typeof payload !== "object" || depth > 5) return [];

// // // // //   for (const key of ["data", "results", "records", "devices", "items", "ac_data", "telemetry", "latest", "payload"]) {
// // // // //     const v = payload[key];
// // // // //     if (Array.isArray(v)) return v.filter((x) => x && typeof x === "object");
// // // // //     if (v && typeof v === "object") {
// // // // //       const nested = unwrapRows(v, depth + 1);
// // // // //       if (nested.length) return nested;
// // // // //       if (first(v, ID_KEYS)) return [v];
// // // // //     }
// // // // //   }
// // // // //   if (first(payload, ID_KEYS)) return [payload];

// // // // //   const values = Object.values(payload).filter((x) => x && typeof x === "object");
// // // // //   return values.some((x) => first(x, ID_KEYS)) ? values : [];
// // // // // };

// // // // // const fmt = (v, digits = 1) =>
// // // // //   v === null || v === undefined
// // // // //     ? "—"
// // // // //     : Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits });

// // // // // const fmtTime = (d) =>
// // // // //   d ? d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

// // // // // /* ========================================================================
// // // // //    Turn one raw API row into what the page needs
// // // // //    ======================================================================== */

// // // // // function normalizeDevice(source) {
// // // // //   const row = { ...source, ...(source?.telemetry || source?.latest_data || source?.latest || {}) };

// // // // //   const v = num(first(row, ["voltage", "Voltage"]));
// // // // //   const current = num(first(row, ["current", "Current"]));
// // // // //   const power = num(first(row, ["power", "active_power", "power_w"]));
// // // // //   const freq = num(first(row, ["frequency", "Frequency"]));
// // // // //   const pf = num(first(row, ["power_factor", "pf"]));
// // // // //   const alarm = num(first(row, ["alarm_status", "alarm", "fault_status"]));

// // // // //   const at = getTime(row);
// // // // //   const online = at !== null && Date.now() - at.getTime() <= STALE_AFTER_MS;

// // // // //   // Findings: use the backend's reasons if present, otherwise simple local rules.
// // // // //   let reasons = [];
// // // // //   if (Array.isArray(source?.reasons)) {
// // // // //     reasons = source.reasons.map((d) => ({ title: "Health finding", detail: String(d) }));
// // // // //   } else if (online) {
// // // // //     if (v !== null && (v < VOLTAGE_MIN || v > VOLTAGE_MAX))
// // // // //       reasons.push({ title: v < VOLTAGE_MIN ? "Low voltage" : "High voltage", detail: `${fmt(v)} V (range ${VOLTAGE_MIN}–${VOLTAGE_MAX} V)` });
// // // // //     if (freq !== null && (freq < FREQUENCY_MIN || freq > FREQUENCY_MAX))
// // // // //       reasons.push({ title: "Frequency deviation", detail: `${fmt(freq)} Hz (range ${FREQUENCY_MIN}–${FREQUENCY_MAX} Hz)` });
// // // // //     if (pf !== null && pf < PF_MIN && (current ?? 0) > 0.2)
// // // // //       reasons.push({ title: "Low power factor", detail: `${fmt(pf, 2)} (minimum ${PF_MIN})` });
// // // // //     if (alarm !== null && alarm !== 0)
// // // // //       reasons.push({ title: "Device alarm", detail: `Alarm status: ${alarm}` });
// // // // //   }

// // // // //   const status =
// // // // //     first(source, ["health_status"]) ||
// // // // //     (!online ? "Offline / Unknown" : reasons.length ? "Abnormal" : "Insufficient Data");

// // // // //   return {
// // // // //     ...row,
// // // // //     _id: deviceId(row),
// // // // //     _branch: first(row, ["branch_name", "branch"]) || "Unassigned branch",
// // // // //     _location:
// // // // //       [first(row, ["branch_name", "branch"]), first(row, ["floor_name", "floor"]), first(row, ["room_name", "room"])]
// // // // //         .filter(Boolean)
// // // // //         .join(" · ") || "Location not assigned",
// // // // //     _brand: first(row, ["manufacturer", "brand", "make"]),
// // // // //     _model: first(row, ["model_number", "model", "ac_model"]),
// // // // //     _at: at,
// // // // //     _online: online,
// // // // //     _status: status,
// // // // //     _reasons: reasons,
// // // // //     _score: num(source?.health_score),
// // // // //     _coverage: num(source?.score_coverage_percent),
// // // // //     // readings
// // // // //     _voltage: v,
// // // // //     _current: current,
// // // // //     _power: power,
// // // // //     _energyWh: num(first(row, ["energy", "energy_wh", "energy_consumption"])),
// // // // //     _freq: freq,
// // // // //     _pf: pf,
// // // // //     _indoor: num(first(row, ["indoor_temperature", "temperature", "indoor_temp"])),
// // // // //     _outdoor: num(first(row, ["outdoor_temperature", "outdoor_temp"])),
// // // // //     _indoorHum: num(first(row, ["indoor_humidity", "humidity"])),
// // // // //     _outdoorHum: num(first(row, ["outdoor_humidity"])),
// // // // //     _relay: num(first(row, ["relay", "ac_status", "status_relay"])),
// // // // //     _alarm: alarm,
// // // // //   };
// // // // // }

// // // // // /* ========================================================================
// // // // //    Page
// // // // //    ======================================================================== */

// // // // // export default function ACIntelligence() {
// // // // //   const [rows, setRows] = useState([]);
// // // // //   const [loading, setLoading] = useState(true);
// // // // //   const [refreshing, setRefreshing] = useState(false);
// // // // //   const [error, setError] = useState("");
// // // // //   const [lastUpdated, setLastUpdated] = useState(null);

// // // // //   const [tab, setTab] = useState("Overview");
// // // // //   const [search, setSearch] = useState("");
// // // // //   const [branch, setBranch] = useState("All branches");
// // // // //   const [status, setStatus] = useState("All statuses");
// // // // //   const [selectedId, setSelectedId] = useState("");
// // // // //   const [compareIds, setCompareIds] = useState([]);

// // // // //   /* ---------- load data (tries each endpoint until one returns rows) ---------- */
// // // // //   const load = useCallback(async (background = false) => {
// // // // //     background ? setRefreshing(true) : setLoading(true);
// // // // //     setError("");
// // // // //     try {
// // // // //       let found = [];
// // // // //       let lastError = null;
// // // // //       for (const path of ["/ac-health/", "/ac-data/with-location/", "/ac-data/latest/", "/ac-data/"]) {
// // // // //         try {
// // // // //           const res = await fetch(API_ROOT + path, { headers: authHeaders(), cache: "no-store" });
// // // // //           const body = await res.json().catch(() => null);
// // // // //           if (!res.ok) {
// // // // //             lastError = new Error(body?.message || body?.detail || `Request failed (${res.status}).`);
// // // // //             continue;
// // // // //           }
// // // // //           found = unwrapRows(body);
// // // // //           if (found.length) break;
// // // // //         } catch (e) {
// // // // //           lastError = e;
// // // // //         }
// // // // //       }
// // // // //       if (!found.length && lastError) throw lastError;
// // // // //       setRows(found);
// // // // //       setLastUpdated(new Date());
// // // // //     } catch (e) {
// // // // //       setError(e.message || "Unable to load AC data.");
// // // // //     } finally {
// // // // //       setLoading(false);
// // // // //       setRefreshing(false);
// // // // //     }
// // // // //   }, []);

// // // // //   useEffect(() => {
// // // // //     load();
// // // // //     const t = setInterval(() => load(true), 30_000);
// // // // //     return () => clearInterval(t);
// // // // //   }, [load]);

// // // // //   /* ---------- derived data ---------- */
// // // // //   // Latest row per AC.
// // // // //   const devices = useMemo(() => {
// // // // //     const latest = new Map();
// // // // //     rows.forEach((r) => {
// // // // //       const id = deviceId(r);
// // // // //       const old = latest.get(id);
// // // // //       if (!old || (getTime(r)?.getTime() ?? 0) >= (getTime(old)?.getTime() ?? 0)) latest.set(id, r);
// // // // //     });
// // // // //     return [...latest.values()].map(normalizeDevice).sort((a, b) => a._id.localeCompare(b._id));
// // // // //   }, [rows]);

// // // // //   const branches = useMemo(
// // // // //     () => ["All branches", ...new Set(devices.map((d) => d._branch))],
// // // // //     [devices]
// // // // //   );

// // // // //   const filtered = useMemo(() => {
// // // // //     const q = search.trim().toLowerCase();
// // // // //     return devices.filter(
// // // // //       (d) =>
// // // // //         (branch === "All branches" || d._branch === branch) &&
// // // // //         (status === "All statuses" || d._status === status) &&
// // // // //         (!q || [d._id, d._location, d._brand, d._model].filter(Boolean).join(" ").toLowerCase().includes(q))
// // // // //     );
// // // // //   }, [devices, search, branch, status]);

// // // // //   const alerts = useMemo(
// // // // //     () => filtered.flatMap((d) => d._reasons.map((r, i) => ({ ...r, device: d, key: `${d._id}-${i}` }))),
// // // // //     [filtered]
// // // // //   );

// // // // //   const counts = {
// // // // //     total: devices.length,
// // // // //     online: devices.filter((d) => d._online).length,
// // // // //     offline: devices.filter((d) => !d._online).length,
// // // // //     abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
// // // // //     findings: devices.reduce((s, d) => s + d._reasons.length, 0),
// // // // //   };

// // // // //   const current = devices.find((d) => d._id === selectedId) || filtered[0] || null;
// // // // //   const compared = devices.filter((d) => compareIds.includes(d._id));

// // // // //   /* ---------- actions ---------- */
// // // // //   const openDevice = (id) => {
// // // // //     setSelectedId(id);
// // // // //     setTab("Device details");
// // // // //   };

// // // // //   const toggleCompare = (id) =>
// // // // //     setCompareIds((old) =>
// // // // //       old.includes(id) ? old.filter((x) => x !== id) : old.length < 6 ? [...old, id] : old
// // // // //     );

// // // // //   const exportAlerts = () => {
// // // // //     const lines = [
// // // // //       ["AC ID", "Branch", "Location", "Finding", "Details", "Last reading"],
// // // // //       ...alerts.map((a) => [a.device._id, a.device._branch, a.device._location, a.title, a.detail, fmtTime(a.device._at)]),
// // // // //     ];
// // // // //     const csv = lines.map((l) => l.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
// // // // //     const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
// // // // //     const a = document.createElement("a");
// // // // //     a.href = url;
// // // // //     a.download = "ac-alerts.csv";
// // // // //     a.click();
// // // // //     URL.revokeObjectURL(url);
// // // // //   };

// // // // //   /* ---------- extra numbers for the Overview ---------- */
// // // // //   const health = ["good", "warn", "bad", "grey"].map((tone) => ({
// // // // //     tone,
// // // // //     label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
// // // // //     count: devices.filter((d) => toneOf(d._status) === tone).length,
// // // // //   }));
// // // // //   const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
// // // // //   const attention = devices.filter((d) => d._reasons.length).slice(0, 5);

// // // // //   /* ---------- render ---------- */
// // // // //   return (
// // // // //     <main className="aci-page">
// // // // //       <header className="aci-header">
// // // // //         <div>
// // // // //           <h1>AC Intelligence</h1>
// // // // //           <p>Check AC health, find problems and compare units.</p>
// // // // //         </div>
// // // // //         <div className="aci-header-actions">
// // // // //           <span className="aci-updated">
// // // // //             <i className="aci-live-dot" />
// // // // //             {lastUpdated
// // // // //               ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
// // // // //               : "Waiting for data"}
// // // // //           </span>
// // // // //           <button className="aci-btn" onClick={() => load(true)} disabled={refreshing}>
// // // // //             <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} /> Refresh
// // // // //           </button>
// // // // //         </div>
// // // // //       </header>

// // // // //       {/* KPIs */}
// // // // //       {!loading && (
// // // // //         <section className="aci-kpis">
// // // // //           <Kpi icon={<AirVent />} label="Total ACs" value={counts.total} tone="blue" />
// // // // //           <Kpi icon={<Wifi />} label="Online" value={counts.online} tone="green" />
// // // // //           <Kpi icon={<WifiOff />} label="Offline" value={counts.offline} tone="slate" />
// // // // //           <Kpi icon={<AlertTriangle />} label="Abnormal" value={counts.abnormal} tone="amber" />
// // // // //           <Kpi icon={<CircleAlert />} label="Findings" value={counts.findings} tone="red" />
// // // // //         </section>
// // // // //       )}

// // // // //       {/* Tabs + filters in one bar */}
// // // // //       <section className="aci-toolbar">
// // // // //         <nav className="aci-tabs">
// // // // //           {TABS.map((t) => (
// // // // //             <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
// // // // //               {t}
// // // // //               {t === "Alerts" && alerts.length > 0 && <b>{alerts.length}</b>}
// // // // //             </button>
// // // // //           ))}
// // // // //         </nav>
// // // // //         {tab !== "Compare" && (
// // // // //         <div className="aci-filters">
// // // // //           <div className="aci-search">
// // // // //             <Search size={15} />
// // // // //             <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search AC, model, branch" />
// // // // //           </div>
// // // // //           <select value={branch} onChange={(e) => setBranch(e.target.value)}>
// // // // //             {branches.map((b) => <option key={b}>{b}</option>)}
// // // // //           </select>
// // // // //           <select value={status} onChange={(e) => setStatus(e.target.value)}>
// // // // //             {STATUSES.map((s) => <option key={s}>{s}</option>)}
// // // // //           </select>
// // // // //         </div>
// // // // //         )}
// // // // //       </section>

// // // // //       {error && (
// // // // //         <div className="aci-error">
// // // // //           <CircleAlert size={17} />
// // // // //           <span>{error}</span>
// // // // //           <button onClick={() => load()}>Try again</button>
// // // // //         </div>
// // // // //       )}

// // // // //       {loading ? (
// // // // //         <PageLoader card text="Loading AC benchmarks…" />
// // // // //       ) : (
// // // // //         <>
// // // // //           {/* ---------------- Overview ---------------- */}
// // // // //           {tab === "Overview" && (
// // // // //             <>
// // // // //               <section className="aci-grid-two">
// // // // //                 <div className="aci-card">
// // // // //                   <h2>Fleet health</h2>
// // // // //                   <p className="aci-sub">{counts.total} ACs by current status</p>
// // // // //                   <div className="aci-stack">
// // // // //                     {health.map((h) =>
// // // // //                       h.count ? <i key={h.tone} className={h.tone} style={{ flex: h.count }} title={`${h.label}: ${h.count}`} /> : null
// // // // //                     )}
// // // // //                   </div>
// // // // //                   <div className="aci-legend">
// // // // //                     {health.map((h) => (
// // // // //                       <div key={h.tone}>
// // // // //                         <i className={h.tone} />
// // // // //                         <span>{h.label}</span>
// // // // //                         <strong>{h.count}</strong>
// // // // //                         <small>{counts.total ? Math.round((h.count / counts.total) * 100) : 0}%</small>
// // // // //                       </div>
// // // // //                     ))}
// // // // //                   </div>
// // // // //                 </div>

// // // // //                 <div className="aci-card">
// // // // //                   <div className="aci-card-head">
// // // // //                     <div>
// // // // //                       <h2>Needs attention</h2>
// // // // //                       <p className="aci-sub">ACs with active findings</p>
// // // // //                     </div>
// // // // //                     <button className="aci-link-btn" onClick={() => setTab("Alerts")}>View all</button>
// // // // //                   </div>
// // // // //                   {attention.length ? (
// // // // //                     <ul className="aci-attention">
// // // // //                       {attention.map((d) => (
// // // // //                         <li key={d._id} onClick={() => openDevice(d._id)}>
// // // // //                           <span className="aci-attn-icon"><AlertTriangle size={15} /></span>
// // // // //                           <div>
// // // // //                             <strong>{d._id}</strong>
// // // // //                             <small>{d._reasons[0].title} · {d._branch}</small>
// // // // //                           </div>
// // // // //                           <ChevronRight size={16} />
// // // // //                         </li>
// // // // //                       ))}
// // // // //                     </ul>
// // // // //                   ) : (
// // // // //                     <Empty icon={<ShieldCheck />} text="All clear. No findings right now." />
// // // // //                   )}
// // // // //                 </div>
// // // // //               </section>

// // // // //               <section className="aci-card">
// // // // //                 <h2>AC fleet</h2>
// // // // //                 <p className="aci-sub">{filtered.length} devices · click a row for details</p>
// // // // //                 <DeviceTable devices={filtered} maxPower={maxPower} onSelect={openDevice} />
// // // // //               </section>
// // // // //             </>
// // // // //           )}

// // // // //           {/* ---------------- Compare ---------------- */}
// // // // //           {tab === "Compare" && (
// // // // //             <>
// // // // //               <ACBenchmarking />

// // // // //               {/* <section className="aci-card">
// // // // //                 <div className="aci-card-head">
// // // // //                   <div>
// // // // //                     <h2>Compare ACs side by side</h2>
// // // // //                     <p className="aci-sub">Pick 2 to 6 devices · {compareIds.length}/6 selected</p>
// // // // //                   </div>
// // // // //                   {compareIds.length > 0 && (
// // // // //                     <button className="aci-link-btn" onClick={() => setCompareIds([])}>Clear</button>
// // // // //                   )}
// // // // //                 </div>

// // // // //                 <div className="aci-pick-grid">
// // // // //                   {filtered.map((d) => (
// // // // //                     <label key={d._id} className={`aci-pick ${compareIds.includes(d._id) ? "selected" : ""}`}>
// // // // //                       <input
// // // // //                         type="checkbox"
// // // // //                         checked={compareIds.includes(d._id)}
// // // // //                         onChange={() => toggleCompare(d._id)}
// // // // //                         disabled={!compareIds.includes(d._id) && compareIds.length >= 6}
// // // // //                       />
// // // // //                       <span>
// // // // //                         <strong>{d._id}</strong>
// // // // //                         <small>{[d._brand, d._model].filter(Boolean).join(" · ") || d._branch}</small>
// // // // //                       </span>
// // // // //                     </label>
// // // // //                   ))}
// // // // //                 </div>

// // // // //                 {compared.length >= 2 ? (
// // // // //                   <div className="aci-table-wrap">
// // // // //                     <table className="aci-table">
// // // // //                       <thead>
// // // // //                         <tr>
// // // // //                           <th>Parameter</th>
// // // // //                           {compared.map((d) => <th key={d._id}>{d._id}</th>)}
// // // // //                         </tr>
// // // // //                       </thead>
// // // // //                       <tbody>
// // // // //                         {[
// // // // //                           ["Brand / model", (d) => [d._brand, d._model].filter(Boolean).join(" · ") || "—"],
// // // // //                           ["Status", (d) => <StatusPill status={d._status} />],
// // // // //                           ["Voltage", (d) => `${fmt(d._voltage)} V`],
// // // // //                           ["Current", (d) => `${fmt(d._current, 2)} A`],
// // // // //                           // lower power / current is better for the same kind of AC
// // // // //                           ["Power", (d) => `${fmt(d._power)} W`, "_power"],
// // // // //                           ["Energy counter", (d) => `${fmt(d._energyWh, 0)} Wh`],
// // // // //                           ["Power factor", (d) => fmt(d._pf, 2)],
// // // // //                           ["Indoor temp.", (d) => `${fmt(d._indoor)} °C`],
// // // // //                           ["Outdoor temp.", (d) => `${fmt(d._outdoor)} °C`],
// // // // //                           ["Findings", (d) => d._reasons.length, "_findings"],
// // // // //                         ].map(([label, get, key]) => {
// // // // //                           const vals = compared.map((d) => (key === "_findings" ? d._reasons.length : d[key]));
// // // // //                           const nums = vals.filter((v) => v !== null && v !== undefined);
// // // // //                           const lo = Math.min(...nums);
// // // // //                           const hi = Math.max(...nums);
// // // // //                           return (
// // // // //                             <tr key={label}>
// // // // //                               <th>{label}</th>
// // // // //                               {compared.map((d, i) => (
// // // // //                                 <td
// // // // //                                   key={d._id}
// // // // //                                   className={key && nums.length > 1 && lo !== hi ? (vals[i] === lo ? "best" : vals[i] === hi ? "worst" : "") : ""}
// // // // //                                 >
// // // // //                                   {get(d)}
// // // // //                                 </td>
// // // // //                               ))}
// // // // //                             </tr>
// // // // //                           );
// // // // //                         })}
// // // // //                       </tbody>
// // // // //                     </table>
// // // // //                   </div>
// // // // //                 ) : (
// // // // //                   <Empty icon={<Activity />} text="Select at least two ACs to compare." />
// // // // //                 )}
// // // // //                 <p className="aci-note">Green = lowest, red = highest. Compare ACs of the same model and tonnage for a fair result.</p>
// // // // //               </section> */}
// // // // //             </>
// // // // //           )}

// // // // //           {/* ---------------- Alerts ---------------- */}
// // // // //           {tab === "Alerts" && (
// // // // //             <section className="aci-card">
// // // // //               <div className="aci-card-head">
// // // // //                 <div>
// // // // //                   <h2>Alerts</h2>
// // // // //                   <p className="aci-sub">{alerts.length} findings from the latest readings</p>
// // // // //                 </div>
// // // // //                 <button className="aci-btn" onClick={exportAlerts} disabled={!alerts.length}>
// // // // //                   <Download size={15} /> Export CSV
// // // // //                 </button>
// // // // //               </div>

// // // // //               {alerts.length ? (
// // // // //                 <div className="aci-table-wrap">
// // // // //                   <table className="aci-table">
// // // // //                     <thead>
// // // // //                       <tr>
// // // // //                         <th>AC</th>
// // // // //                         <th>Location</th>
// // // // //                         <th>Finding</th>
// // // // //                         <th>Last reading</th>
// // // // //                         <th />
// // // // //                       </tr>
// // // // //                     </thead>
// // // // //                     <tbody>
// // // // //                       {alerts.map((a) => (
// // // // //                         <tr key={a.key}>
// // // // //                           <td><strong>{a.device._id}</strong></td>
// // // // //                           <td>{a.device._location}</td>
// // // // //                           <td className="wrap">
// // // // //                             <strong>{a.title}</strong>
// // // // //                             <small>{a.detail}</small>
// // // // //                           </td>
// // // // //                           <td>{fmtTime(a.device._at)}</td>
// // // // //                           <td>
// // // // //                             <button className="aci-link-btn" onClick={() => openDevice(a.device._id)}>Inspect</button>
// // // // //                           </td>
// // // // //                         </tr>
// // // // //                       ))}
// // // // //                     </tbody>
// // // // //                   </table>
// // // // //                 </div>
// // // // //               ) : (
// // // // //                 <Empty icon={<ShieldCheck />} text="No findings right now." />
// // // // //               )}
// // // // //             </section>
// // // // //           )}

// // // // //           {/* ---------------- Device details ---------------- */}
// // // // //           {tab === "Device details" && (
// // // // //             <>
// // // // //               <div className="aci-card aci-picker-card">
// // // // //                 <label>Select AC</label>
// // // // //                 <select value={current?._id || ""} onChange={(e) => setSelectedId(e.target.value)}>
// // // // //                   {filtered.map((d) => (
// // // // //                     <option key={d._id} value={d._id}>{d._id} · {d._branch}</option>
// // // // //                   ))}
// // // // //                 </select>
// // // // //               </div>

// // // // //               {current ? (
// // // // //                 <>
// // // // //                   <section className="aci-card aci-hero">
// // // // //                     <ScoreRing score={current._score} tone={toneOf(current._status)} />
// // // // //                     <div className="aci-hero-text">
// // // // //                       <h2>{current._id}</h2>
// // // // //                       <span>{current._location}</span>
// // // // //                       <span>{[current._brand, current._model].filter(Boolean).join(" · ") || "Model not registered"}</span>
// // // // //                       <small>Last reading: {fmtTime(current._at)}</small>
// // // // //                     </div>
// // // // //                     <div className="aci-hero-status">
// // // // //                       <StatusPill status={current._status} />
// // // // //                       <small>{current._coverage === null ? "" : `${current._coverage}% data coverage`}</small>
// // // // //                     </div>
// // // // //                   </section>

// // // // //                   <section className="aci-grid-three">
// // // // //                     <Group icon={<Zap />} title="Electrical" tone="blue" items={[
// // // // //                       ["Voltage", current._voltage, "V"],
// // // // //                       ["Current", current._current, "A", 2],
// // // // //                       ["Power", current._power, "W"],
// // // // //                       ["Power factor", current._pf, "", 2],
// // // // //                       ["Frequency", current._freq, "Hz"],
// // // // //                       ["Energy counter", current._energyWh, "Wh", 0],
// // // // //                     ]} />
// // // // //                     <Group icon={<Thermometer />} title="Temperature & humidity" tone="teal" items={[
// // // // //                       ["Indoor temp.", current._indoor, "°C"],
// // // // //                       ["Outdoor temp.", current._outdoor, "°C"],
// // // // //                       ["Indoor humidity", current._indoorHum, "%"],
// // // // //                       ["Outdoor humidity", current._outdoorHum, "%"],
// // // // //                     ]} />
// // // // //                     <Group icon={<Activity />} title="Status" tone="amber" items={[
// // // // //                       ["Relay", current._relay === null ? null : current._relay === 1 ? "ON" : "OFF", ""],
// // // // //                       ["Alarm", current._alarm, ""],
// // // // //                       ["Findings", current._reasons.length, ""],
// // // // //                     ]} />
// // // // //                   </section>

// // // // //                   <section className="aci-card">
// // // // //                     <h2>Findings</h2>
// // // // //                     <p className="aci-sub">Detected from the latest reading</p>
// // // // //                     {current._reasons.length ? (
// // // // //                       current._reasons.map((r, i) => (
// // // // //                         <div className="aci-finding" key={i}>
// // // // //                           <AlertTriangle size={16} />
// // // // //                           <div>
// // // // //                             <strong>{r.title}</strong>
// // // // //                             <span>{r.detail}</span>
// // // // //                           </div>
// // // // //                         </div>
// // // // //                       ))
// // // // //                     ) : (
// // // // //                       <Empty icon={<ShieldCheck />} text="No findings. This does not guarantee the AC is defect-free." />
// // // // //                     )}
// // // // //                   </section>
// // // // //                 </>
// // // // //               ) : (
// // // // //                 <Empty text="No AC data available." />
// // // // //               )}
// // // // //             </>
// // // // //           )}
// // // // //         </>
// // // // //       )}

// // // // //       {/* <footer className="aci-footer-note">
// // // // //         Thresholds are starter values (voltage {VOLTAGE_MIN}–{VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz,
// // // // //         power factor ≥ {PF_MIN}). A device is shown offline if its last reading is older than 2 minutes.
// // // // //       </footer> */}
// // // // //     </main>
// // // // //   );
// // // // // }

// // // // // /* ========================================================================
// // // // //    Small components
// // // // //    ======================================================================== */

// // // // // function Kpi({ icon, label, value, tone = "blue" }) {
// // // // //   return (
// // // // //     <article className={`aci-kpi ${tone}`}>
// // // // //       <span className="aci-kpi-icon">{icon}</span>
// // // // //       <div>
// // // // //         <small>{label}</small>
// // // // //         <strong>{value}</strong>
// // // // //       </div>
// // // // //     </article>
// // // // //   );
// // // // // }

// // // // // // good = green, warn = amber, bad = red, grey = no data
// // // // // const toneOf = (status) => {
// // // // //   const s = String(status).toLowerCase();
// // // // //   if (s === "healthy" || s === "normal") return "good";
// // // // //   if (s.includes("offline") || s.includes("insufficient")) return "grey";
// // // // //   if (s.includes("maintenance") || s.includes("defective")) return "bad";
// // // // //   return "warn";
// // // // // };

// // // // // function StatusPill({ status }) {
// // // // //   return (
// // // // //     <span className={`aci-status ${toneOf(status)}`}>
// // // // //       <i /> {status}
// // // // //     </span>
// // // // //   );
// // // // // }

// // // // // function Empty({ icon, text }) {
// // // // //   return (
// // // // //     <div className="aci-empty">
// // // // //       {icon}
// // // // //       <span>{text}</span>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // // Circular health score (0-100). Shows "N/A" when the backend gives no score.
// // // // // function ScoreRing({ score, tone }) {
// // // // //   const has = score !== null && score !== undefined;
// // // // //   return (
// // // // //     <div className={`aci-ring ${tone}`} style={{ "--p": has ? Math.max(0, Math.min(100, score)) : 0 }}>
// // // // //       <div>
// // // // //         <strong>{has ? Math.round(score) : "N/A"}</strong>
// // // // //         <small>{has ? "/100" : "no score"}</small>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // // A titled box of label/value tiles.  items: [label, value, unit, digits?]
// // // // // function Group({ icon, title, tone, items }) {
// // // // //   return (
// // // // //     <div className="aci-card aci-group">
// // // // //       <h3 className={tone}>{icon} {title}</h3>
// // // // //       <div className="aci-tiles">
// // // // //         {items.map(([label, value, unit, digits = 1]) => (
// // // // //           <div key={label}>
// // // // //             <span>{label}</span>
// // // // //             <strong>
// // // // //               {value === null || value === undefined
// // // // //                 ? "—"
// // // // //                 : typeof value === "number"
// // // // //                   ? `${fmt(value, digits)} ${unit}`
// // // // //                   : value}
// // // // //             </strong>
// // // // //           </div>
// // // // //         ))}
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // function DeviceTable({ devices, maxPower, onSelect }) {
// // // // //   if (!devices.length) return <Empty icon={<AirVent />} text="No ACs match the current filters." />;

// // // // //   return (
// // // // //     <div className="aci-table-wrap">
// // // // //       <table className="aci-table aci-clickable">
// // // // //         <thead>
// // // // //           <tr>
// // // // //             <th>AC</th>
// // // // //             <th>Location</th>
// // // // //             <th>Status</th>
// // // // //             <th>Voltage</th>
// // // // //             <th>Power</th>
// // // // //             <th>Indoor temp.</th>
// // // // //             <th>Last reading</th>
// // // // //           </tr>
// // // // //         </thead>
// // // // //         <tbody>
// // // // //           {devices.map((d) => (
// // // // //             <tr key={d._id} onClick={() => onSelect(d._id)}>
// // // // //               <td>
// // // // //                 <strong>{d._id}</strong>
// // // // //                 <small>{[d._brand, d._model].filter(Boolean).join(" · ") || "Model not registered"}</small>
// // // // //               </td>
// // // // //               <td>{d._location}</td>
// // // // //               <td><StatusPill status={d._status} /></td>
// // // // //               <td>{fmt(d._voltage)} V</td>
// // // // //               <td>
// // // // //                 <div className="aci-power">
// // // // //                   <span>{fmt(d._power)} W</span>
// // // // //                   <i><b style={{ width: `${((d._power ?? 0) / maxPower) * 100}%` }} /></i>
// // // // //                 </div>
// // // // //               </td>
// // // // //               <td>{fmt(d._indoor)} °C</td>
// // // // //               <td>{fmtTime(d._at)}</td>
// // // // //             </tr>
// // // // //           ))}
// // // // //         </tbody>
// // // // //       </table>
// // // // //     </div>
// // // // //   );
// // // // // }



// // // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // // import {
// // // //   Activity,
// // // //   AirVent,
// // // //   AlertTriangle,
// // // //   ChevronRight,
// // // //   CircleAlert,
// // // //   Download,
// // // //   RefreshCw,
// // // //   Search,
// // // //   ShieldCheck,
// // // //   Thermometer,
// // // //   Wifi,
// // // //   WifiOff,
// // // //   Zap,
// // // // } from "lucide-react";
// // // // import "./ACIntelligence.css";
// // // // import ACBenchmarking from "./ACBenchmarking";
// // // // import PageLoader from "../../Layout/PageLoader";

// // // // /* ========================================================================
// // // //    Config
// // // //    ======================================================================== */

// // // // const API_ROOT = (
// // // //   import.meta.env.VITE_API_BASE_URL ||
// // // //   `http://${window.location.hostname}:8000/api`
// // // // ).replace(/\/$/, "");

// // // // const STALE_AFTER_MS = 120_000; // reading older than 2 min = offline
// // // // const VOLTAGE_MIN = 234;
// // // // const VOLTAGE_MAX = 240;
// // // // const FREQUENCY_MIN = 49;
// // // // const FREQUENCY_MAX = 51;
// // // // const PF_MIN = 0.8;

// // // // const TABS = ["Overview", "Compare", "Alerts", "Device details"];
// // // // const STATUSES = [
// // // //   "All statuses",
// // // //   "Healthy",
// // // //   "Normal",
// // // //   "Abnormal",
// // // //   "Maintenance Required",
// // // //   "Offline / Unknown",
// // // //   "Insufficient Data",
// // // // ];

// // // // /* ========================================================================
// // // //    Helpers
// // // //    ======================================================================== */

// // // // const authHeaders = () => {
// // // //   let token = null;
// // // //   for (const store of [localStorage, sessionStorage]) {
// // // //     for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
// // // //       token = token || store.getItem(key);
// // // //     }
// // // //   }
// // // //   return {
// // // //     Accept: "application/json",
// // // //     ...(token
// // // //       ? { Authorization: /^(Token|Bearer)\s/i.test(token) ? token : `Token ${token}` }
// // // //       : {}),
// // // //   };
// // // // };

// // // // // First non-empty value among the given keys.
// // // // const first = (obj, keys) => {
// // // //   for (const k of keys) {
// // // //     const v = obj?.[k];
// // // //     if (v !== undefined && v !== null && v !== "") return v;
// // // //   }
// // // //   return null;
// // // // };

// // // // const num = (v) =>
// // // //   v === null || v === undefined || v === "" || !Number.isFinite(Number(v))
// // // //     ? null
// // // //     : Number(v);

// // // // const getTime = (row) => {
// // // //   const raw = first(row, ["timestamp", "recorded_at", "created_at", "datetime", "time", "ts"]);
// // // //   if (raw === null) return null;
// // // //   const d = typeof raw === "number" ? new Date(raw > 1e12 ? raw : raw * 1000) : new Date(raw);
// // // //   return Number.isNaN(d.getTime()) ? null : d;
// // // // };

// // // // const ID_KEYS = ["ac_id", "device_id", "device_name"];
// // // // const deviceId = (row) => String(first(row, [...ID_KEYS, "name", "id"]) ?? "Unknown device");

// // // // // Pull the list of rows out of whatever envelope the API returns.
// // // // const unwrapRows = (payload, depth = 0) => {
// // // //   if (Array.isArray(payload)) return payload.filter((x) => x && typeof x === "object");
// // // //   if (!payload || typeof payload !== "object" || depth > 5) return [];

// // // //   for (const key of ["data", "results", "records", "devices", "items", "ac_data", "telemetry", "latest", "payload"]) {
// // // //     const v = payload[key];
// // // //     if (Array.isArray(v)) return v.filter((x) => x && typeof x === "object");
// // // //     if (v && typeof v === "object") {
// // // //       const nested = unwrapRows(v, depth + 1);
// // // //       if (nested.length) return nested;
// // // //       if (first(v, ID_KEYS)) return [v];
// // // //     }
// // // //   }
// // // //   if (first(payload, ID_KEYS)) return [payload];

// // // //   const values = Object.values(payload).filter((x) => x && typeof x === "object");
// // // //   return values.some((x) => first(x, ID_KEYS)) ? values : [];
// // // // };

// // // // const fmt = (v, digits = 1) =>
// // // //   v === null || v === undefined
// // // //     ? "—"
// // // //     : Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits });

// // // // const fmtTime = (d) =>
// // // //   d ? d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

// // // // /* ========================================================================
// // // //    Turn one raw API row into what the page needs
// // // //    ======================================================================== */

// // // // function normalizeDevice(source) {
// // // //   const row = { ...source, ...(source?.telemetry || source?.latest_data || source?.latest || {}) };

// // // //   const v = num(first(row, ["voltage", "Voltage"]));
// // // //   const current = num(first(row, ["current", "Current"]));
// // // //   const power = num(first(row, ["power", "active_power", "power_w"]));
// // // //   const freq = num(first(row, ["frequency", "Frequency"]));
// // // //   const pf = num(first(row, ["power_factor", "pf"]));
// // // //   const alarm = num(first(row, ["alarm_status", "alarm", "fault_status"]));

// // // //   const at = getTime(row);
// // // //   const online = at !== null && Date.now() - at.getTime() <= STALE_AFTER_MS;

// // // //   // Findings: use the backend's reasons if present, otherwise simple local rules.
// // // //   let reasons = [];
// // // //   if (Array.isArray(source?.reasons)) {
// // // //     reasons = source.reasons.map((d) => ({ title: "Health finding", detail: String(d) }));
// // // //   } else if (online) {
// // // //     if (v !== null && (v < VOLTAGE_MIN || v > VOLTAGE_MAX))
// // // //       reasons.push({ title: v < VOLTAGE_MIN ? "Low voltage" : "High voltage", detail: `${fmt(v)} V (range ${VOLTAGE_MIN}–${VOLTAGE_MAX} V)` });
// // // //     if (freq !== null && (freq < FREQUENCY_MIN || freq > FREQUENCY_MAX))
// // // //       reasons.push({ title: "Frequency deviation", detail: `${fmt(freq)} Hz (range ${FREQUENCY_MIN}–${FREQUENCY_MAX} Hz)` });
// // // //     if (pf !== null && pf < PF_MIN && (current ?? 0) > 0.2)
// // // //       reasons.push({ title: "Low power factor", detail: `${fmt(pf, 2)} (minimum ${PF_MIN})` });
// // // //     if (alarm !== null && alarm !== 0)
// // // //       reasons.push({ title: "Device alarm", detail: `Alarm status: ${alarm}` });
// // // //   }

// // // //   const status =
// // // //     first(source, ["health_status"]) ||
// // // //     (!online ? "Offline / Unknown" : reasons.length ? "Abnormal" : "Insufficient Data");

// // // //   return {
// // // //     ...row,
// // // //     _id: deviceId(row),
// // // //     _branch: first(row, ["branch_name", "branch"]) || "Unassigned branch",
// // // //     _location:
// // // //       [first(row, ["branch_name", "branch"]), first(row, ["floor_name", "floor"]), first(row, ["room_name", "room"])]
// // // //         .filter(Boolean)
// // // //         .join(" · ") || "Location not assigned",
// // // //     _brand: first(row, ["manufacturer", "brand", "make"]),
// // // //     _model: first(row, ["model_number", "model", "ac_model"]),
// // // //     _at: at,
// // // //     _online: online,
// // // //     _status: status,
// // // //     _reasons: reasons,
// // // //     _score: num(source?.health_score),
// // // //     _coverage: num(source?.score_coverage_percent),
// // // //     // readings
// // // //     _voltage: v,
// // // //     _current: current,
// // // //     _power: power,
// // // //     _energyWh: num(first(row, ["energy", "energy_wh", "energy_consumption"])),
// // // //     _freq: freq,
// // // //     _pf: pf,
// // // //     _indoor: num(first(row, ["indoor_temperature", "temperature", "indoor_temp"])),
// // // //     _outdoor: num(first(row, ["outdoor_temperature", "outdoor_temp"])),
// // // //     _indoorHum: num(first(row, ["indoor_humidity", "humidity"])),
// // // //     _outdoorHum: num(first(row, ["outdoor_humidity"])),
// // // //     _relay: num(first(row, ["relay", "ac_status", "status_relay"])),
// // // //     _alarm: alarm,
// // // //   };
// // // // }

// // // // /* ========================================================================
// // // //    Page
// // // //    ======================================================================== */

// // // // export default function ACIntelligence() {
// // // //   const [rows, setRows] = useState([]);
// // // //   const [loading, setLoading] = useState(true);
// // // //   const [refreshing, setRefreshing] = useState(false);
// // // //   const [error, setError] = useState("");
// // // //   const [lastUpdated, setLastUpdated] = useState(null);

// // // //   const [tab, setTab] = useState("Overview");
// // // //   const [search, setSearch] = useState("");
// // // //   const [branch, setBranch] = useState("All branches");
// // // //   const [status, setStatus] = useState("All statuses");
// // // //   const [selectedId, setSelectedId] = useState("");
// // // //   const [compareIds, setCompareIds] = useState([]);

// // // //   /* ---------- load data (tries each endpoint until one returns rows) ---------- */
// // // //   const load = useCallback(async (_background = false) => {
// // // //     // Keep the page loader visible for every API request, including refreshes.
// // // //     setLoading(true);
// // // //     setRefreshing(true);
// // // //     setError("");
// // // //     try {
// // // //       let found = [];
// // // //       let lastError = null;
// // // //       for (const path of ["/ac-health/", "/ac-data/with-location/", "/ac-data/latest/", "/ac-data/"]) {
// // // //         try {
// // // //           const res = await fetch(API_ROOT + path, { headers: authHeaders(), cache: "no-store" });
// // // //           const body = await res.json().catch(() => null);
// // // //           if (!res.ok) {
// // // //             lastError = new Error(body?.message || body?.detail || `Request failed (${res.status}).`);
// // // //             continue;
// // // //           }
// // // //           found = unwrapRows(body);
// // // //           if (found.length) break;
// // // //         } catch (e) {
// // // //           lastError = e;
// // // //         }
// // // //       }
// // // //       if (!found.length && lastError) throw lastError;
// // // //       setRows(found);
// // // //       setLastUpdated(new Date());
// // // //     } catch (e) {
// // // //       setError(e.message || "Unable to load AC data.");
// // // //     } finally {
// // // //       setLoading(false);
// // // //       setRefreshing(false);
// // // //     }
// // // //   }, []);

// // // //   useEffect(() => {
// // // //     load();
// // // //     const t = setInterval(() => load(true), 30_000);
// // // //     return () => clearInterval(t);
// // // //   }, [load]);

// // // //   /* ---------- derived data ---------- */
// // // //   // Latest row per AC.
// // // //   const devices = useMemo(() => {
// // // //     const latest = new Map();
// // // //     rows.forEach((r) => {
// // // //       const id = deviceId(r);
// // // //       const old = latest.get(id);
// // // //       if (!old || (getTime(r)?.getTime() ?? 0) >= (getTime(old)?.getTime() ?? 0)) latest.set(id, r);
// // // //     });
// // // //     return [...latest.values()].map(normalizeDevice).sort((a, b) => a._id.localeCompare(b._id));
// // // //   }, [rows]);

// // // //   const branches = useMemo(
// // // //     () => ["All branches", ...new Set(devices.map((d) => d._branch))],
// // // //     [devices]
// // // //   );

// // // //   const filtered = useMemo(() => {
// // // //     const q = search.trim().toLowerCase();
// // // //     return devices.filter(
// // // //       (d) =>
// // // //         (branch === "All branches" || d._branch === branch) &&
// // // //         (status === "All statuses" || d._status === status) &&
// // // //         (!q || [d._id, d._location, d._brand, d._model].filter(Boolean).join(" ").toLowerCase().includes(q))
// // // //     );
// // // //   }, [devices, search, branch, status]);

// // // //   const alerts = useMemo(
// // // //     () => filtered.flatMap((d) => d._reasons.map((r, i) => ({ ...r, device: d, key: `${d._id}-${i}` }))),
// // // //     [filtered]
// // // //   );

// // // //   const counts = {
// // // //     total: devices.length,
// // // //     online: devices.filter((d) => d._online).length,
// // // //     offline: devices.filter((d) => !d._online).length,
// // // //     abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
// // // //     findings: devices.reduce((s, d) => s + d._reasons.length, 0),
// // // //   };

// // // //   const current = devices.find((d) => d._id === selectedId) || filtered[0] || null;
// // // //   const compared = devices.filter((d) => compareIds.includes(d._id));

// // // //   /* ---------- actions ---------- */
// // // //   const openDevice = (id) => {
// // // //     setSelectedId(id);
// // // //     setTab("Device details");
// // // //   };

// // // //   const toggleCompare = (id) =>
// // // //     setCompareIds((old) =>
// // // //       old.includes(id) ? old.filter((x) => x !== id) : old.length < 6 ? [...old, id] : old
// // // //     );

// // // //   const exportAlerts = () => {
// // // //     const lines = [
// // // //       ["AC ID", "Branch", "Location", "Finding", "Details", "Last reading"],
// // // //       ...alerts.map((a) => [a.device._id, a.device._branch, a.device._location, a.title, a.detail, fmtTime(a.device._at)]),
// // // //     ];
// // // //     const csv = lines.map((l) => l.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
// // // //     const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
// // // //     const a = document.createElement("a");
// // // //     a.href = url;
// // // //     a.download = "ac-alerts.csv";
// // // //     a.click();
// // // //     URL.revokeObjectURL(url);
// // // //   };

// // // //   /* ---------- extra numbers for the Overview ---------- */
// // // //   // Fleet health follows the same filtered device list as the dropdowns above.
// // // //   // This keeps the chart, its percentages, and the fleet table in sync.
// // // //   const health = ["good", "warn", "bad", "grey"].map((tone) => ({
// // // //     tone,
// // // //     label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
// // // //     count: filtered.filter((d) => toneOf(d._status) === tone).length,
// // // //   }));
// // // //   const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
// // // //   // const attention = devices.filter((d) => d._reasons.length).slice(0, 5);
// // // //   const attention = filtered
// // // //     .filter((d) => d._reasons.length > 0)
// // // //     .slice(0, 5);

// // // //   /* ---------- render ---------- */
// // // //   return (
// // // //     <main className="aci-page">
// // // //       <header className="aci-header">
// // // //         <div>
// // // //           <h1>AC Intelligence</h1>
// // // //           <p>Check AC health, find problems and compare units.</p>
// // // //         </div>
// // // //         <div className="aci-header-actions">
// // // //           <span className="aci-updated">
// // // //             <i className="aci-live-dot" />
// // // //             {lastUpdated
// // // //               ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
// // // //               : "Waiting for data"}
// // // //           </span>
// // // //           <button className="aci-btn" onClick={() => load(true)} disabled={refreshing}>
// // // //             <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} /> Refresh
// // // //           </button>
// // // //         </div>
// // // //       </header>

// // // //       {/* KPIs */}
// // // //       {!loading && (
// // // //         <section className="aci-kpis">
// // // //           <Kpi icon={<AirVent />} label="Total ACs" value={counts.total} tone="blue" />
// // // //           <Kpi icon={<Wifi />} label="Online" value={counts.online} tone="green" />
// // // //           <Kpi icon={<WifiOff />} label="Offline" value={counts.offline} tone="slate" />
// // // //           <Kpi icon={<AlertTriangle />} label="Abnormal" value={counts.abnormal} tone="amber" />
// // // //           <Kpi icon={<CircleAlert />} label="Findings" value={counts.findings} tone="red" />
// // // //         </section>
// // // //       )}

// // // //       {/* Tabs + filters in one bar */}
// // // //       <section className="aci-toolbar">
// // // //         <nav className="aci-tabs">
// // // //           {TABS.map((t) => (
// // // //             <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
// // // //               {t}
// // // //               {t === "Alerts" && alerts.length > 0 && <b>{alerts.length}</b>}
// // // //             </button>
// // // //           ))}
// // // //         </nav>
// // // //         {tab !== "Compare" && (
// // // //         <div className="aci-filters">
// // // //           <div className="aci-search">
// // // //             <Search size={15} />
// // // //             <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search AC, model, branch" />
// // // //           </div>
// // // //           <select value={branch} onChange={(e) => setBranch(e.target.value)}>
// // // //             {branches.map((b) => <option key={b}>{b}</option>)}
// // // //           </select>
// // // //           <select value={status} onChange={(e) => setStatus(e.target.value)}>
// // // //             {STATUSES.map((s) => <option key={s}>{s}</option>)}
// // // //           </select>
// // // //         </div>
// // // //         )}
// // // //       </section>

// // // //       {error && (
// // // //         <div className="aci-error">
// // // //           <CircleAlert size={17} />
// // // //           <span>{error}</span>
// // // //           <button onClick={() => load()}>Try again</button>
// // // //         </div>
// // // //       )}

// // // //       {loading ? (
// // // //         <PageLoader card text="Loading AC health data…" />
// // // //       ) : (
// // // //         <>
// // // //           {/* ---------------- Overview ---------------- */}
// // // //           {tab === "Overview" && (
// // // //             <>
// // // //               <section className="aci-grid-two">
// // // //                 <div className="aci-card">
// // // //                   <h2>Fleet health</h2>
// // // //                   <p className="aci-sub">{filtered.length} ACs matching the current filters</p>
// // // //                   <div className="aci-stack">
// // // //                     {health.map((h) =>
// // // //                       h.count ? <i key={h.tone} className={h.tone} style={{ flex: h.count }} title={`${h.label}: ${h.count}`} /> : null
// // // //                     )}
// // // //                   </div>
// // // //                   <div className="aci-legend">
// // // //                     {health.map((h) => (
// // // //                       <div key={h.tone}>
// // // //                         <i className={h.tone} />
// // // //                         <span>{h.label}</span>
// // // //                         <strong>{h.count}</strong>
// // // //                         <small>{counts.total ? Math.round((h.count / counts.total) * 100) : 0}%</small>
// // // //                       </div>
// // // //                     ))}
// // // //                   </div>
// // // //                 </div>

// // // //                 <div className="aci-card">
// // // //                   <div className="aci-card-head">
// // // //                     <div>
// // // //                       <h2>Needs attention</h2>
// // // //                       {/* <p className="aci-sub">ACs with active findings</p> */}
// // // //                       <p className="aci-sub">
// // // //                         {filtered.filter((d) => d._reasons.length > 0).length} ACs with active findings
// // // //                       </p>
// // // //                     </div>
// // // //                     <button className="aci-link-btn" onClick={() => setTab("Alerts")}>View all</button>
// // // //                   </div>
// // // //                   {attention.length ? (
// // // //                     <ul className="aci-attention">
// // // //                       {attention.map((d) => (
// // // //                         <li key={d._id} onClick={() => openDevice(d._id)}>
// // // //                           <span className="aci-attn-icon"><AlertTriangle size={15} /></span>
// // // //                           <div>
// // // //                             <strong>{d._id}</strong>
// // // //                             <small>{d._reasons[0].title} · {d._branch}</small>
// // // //                           </div>
// // // //                           <ChevronRight size={16} />
// // // //                         </li>
// // // //                       ))}
// // // //                     </ul>
// // // //                   ) : (
// // // //                     <Empty icon={<ShieldCheck />} text="All clear. No findings right now." />
// // // //                   )}
// // // //                 </div>
// // // //               </section>

// // // //               <section className="aci-card">
// // // //                 <h2>AC fleet</h2>
// // // //                 <p className="aci-sub">{filtered.length} devices · click a row for details</p>
// // // //                 <DeviceTable devices={filtered} maxPower={maxPower} onSelect={openDevice} />
// // // //               </section>
// // // //             </>
// // // //           )}

// // // //           {/* ---------------- Compare ---------------- */}
// // // //           {tab === "Compare" && (
// // // //             <>
// // // //               <ACBenchmarking />

// // // //               {/* <section className="aci-card">
// // // //                 <div className="aci-card-head">
// // // //                   <div>
// // // //                     <h2>Compare ACs side by side</h2>
// // // //                     <p className="aci-sub">Pick 2 to 6 devices · {compareIds.length}/6 selected</p>
// // // //                   </div>
// // // //                   {compareIds.length > 0 && (
// // // //                     <button className="aci-link-btn" onClick={() => setCompareIds([])}>Clear</button>
// // // //                   )}
// // // //                 </div>

// // // //                 <div className="aci-pick-grid">
// // // //                   {filtered.map((d) => (
// // // //                     <label key={d._id} className={`aci-pick ${compareIds.includes(d._id) ? "selected" : ""}`}>
// // // //                       <input
// // // //                         type="checkbox"
// // // //                         checked={compareIds.includes(d._id)}
// // // //                         onChange={() => toggleCompare(d._id)}
// // // //                         disabled={!compareIds.includes(d._id) && compareIds.length >= 6}
// // // //                       />
// // // //                       <span>
// // // //                         <strong>{d._id}</strong>
// // // //                         <small>{[d._brand, d._model].filter(Boolean).join(" · ") || d._branch}</small>
// // // //                       </span>
// // // //                     </label>
// // // //                   ))}
// // // //                 </div>

// // // //                 {compared.length >= 2 ? (
// // // //                   <div className="aci-table-wrap">
// // // //                     <table className="aci-table">
// // // //                       <thead>
// // // //                         <tr>
// // // //                           <th>Parameter</th>
// // // //                           {compared.map((d) => <th key={d._id}>{d._id}</th>)}
// // // //                         </tr>
// // // //                       </thead>
// // // //                       <tbody>
// // // //                         {[
// // // //                           ["Brand / model", (d) => [d._brand, d._model].filter(Boolean).join(" · ") || "—"],
// // // //                           ["Status", (d) => <StatusPill status={d._status} />],
// // // //                           ["Voltage", (d) => `${fmt(d._voltage)} V`],
// // // //                           ["Current", (d) => `${fmt(d._current, 2)} A`],
// // // //                           // lower power / current is better for the same kind of AC
// // // //                           ["Power", (d) => `${fmt(d._power)} W`, "_power"],
// // // //                           ["Energy counter", (d) => `${fmt(d._energyWh, 0)} Wh`],
// // // //                           ["Power factor", (d) => fmt(d._pf, 2)],
// // // //                           ["Indoor temp.", (d) => `${fmt(d._indoor)} °C`],
// // // //                           ["Outdoor temp.", (d) => `${fmt(d._outdoor)} °C`],
// // // //                           ["Findings", (d) => d._reasons.length, "_findings"],
// // // //                         ].map(([label, get, key]) => {
// // // //                           const vals = compared.map((d) => (key === "_findings" ? d._reasons.length : d[key]));
// // // //                           const nums = vals.filter((v) => v !== null && v !== undefined);
// // // //                           const lo = Math.min(...nums);
// // // //                           const hi = Math.max(...nums);
// // // //                           return (
// // // //                             <tr key={label}>
// // // //                               <th>{label}</th>
// // // //                               {compared.map((d, i) => (
// // // //                                 <td
// // // //                                   key={d._id}
// // // //                                   className={key && nums.length > 1 && lo !== hi ? (vals[i] === lo ? "best" : vals[i] === hi ? "worst" : "") : ""}
// // // //                                 >
// // // //                                   {get(d)}
// // // //                                 </td>
// // // //                               ))}
// // // //                             </tr>
// // // //                           );
// // // //                         })}
// // // //                       </tbody>
// // // //                     </table>
// // // //                   </div>
// // // //                 ) : (
// // // //                   <Empty icon={<Activity />} text="Select at least two ACs to compare." />
// // // //                 )}
// // // //                 <p className="aci-note">Green = lowest, red = highest. Compare ACs of the same model and tonnage for a fair result.</p>
// // // //               </section> */}
// // // //             </>
// // // //           )}

// // // //           {/* ---------------- Alerts ---------------- */}
// // // //           {tab === "Alerts" && (
// // // //             <section className="aci-card">
// // // //               <div className="aci-card-head">
// // // //                 <div>
// // // //                   <h2>Alerts</h2>
// // // //                   <p className="aci-sub">{alerts.length} findings from the latest readings</p>
// // // //                 </div>
// // // //                 <button className="aci-btn" onClick={exportAlerts} disabled={!alerts.length}>
// // // //                   <Download size={15} /> Export CSV
// // // //                 </button>
// // // //               </div>

// // // //               {alerts.length ? (
// // // //                 <div className="aci-table-wrap">
// // // //                   <table className="aci-table">
// // // //                     <thead>
// // // //                       <tr>
// // // //                         <th>AC</th>
// // // //                         <th>Location</th>
// // // //                         <th>Finding</th>
// // // //                         <th>Last reading</th>
// // // //                         <th />
// // // //                       </tr>
// // // //                     </thead>
// // // //                     <tbody>
// // // //                       {alerts.map((a) => (
// // // //                         <tr key={a.key}>
// // // //                           <td><strong>{a.device._id}</strong></td>
// // // //                           <td>{a.device._location}</td>
// // // //                           <td className="wrap">
// // // //                             <strong>{a.title}</strong>
// // // //                             <small>{a.detail}</small>
// // // //                           </td>
// // // //                           <td>{fmtTime(a.device._at)}</td>
// // // //                           <td>
// // // //                             <button className="aci-link-btn" onClick={() => openDevice(a.device._id)}>Inspect</button>
// // // //                           </td>
// // // //                         </tr>
// // // //                       ))}
// // // //                     </tbody>
// // // //                   </table>
// // // //                 </div>
// // // //               ) : (
// // // //                 <Empty icon={<ShieldCheck />} text="No findings right now." />
// // // //               )}
// // // //             </section>
// // // //           )}

// // // //           {/* ---------------- Device details ---------------- */}
// // // //           {tab === "Device details" && (
// // // //             <>
// // // //               <div className="aci-card aci-picker-card">
// // // //                 <label>Select AC</label>
// // // //                 <select value={current?._id || ""} onChange={(e) => setSelectedId(e.target.value)}>
// // // //                   {filtered.map((d) => (
// // // //                     <option key={d._id} value={d._id}>{d._id} · {d._branch}</option>
// // // //                   ))}
// // // //                 </select>
// // // //               </div>

// // // //               {current ? (
// // // //                 <>
// // // //                   <section className="aci-card aci-hero">
// // // //                     <ScoreRing score={current._score} tone={toneOf(current._status)} />
// // // //                     <div className="aci-hero-text">
// // // //                       <h2>{current._id}</h2>
// // // //                       <span>{current._location}</span>
// // // //                       <span>{[current._brand, current._model].filter(Boolean).join(" · ") || "Model not registered"}</span>
// // // //                       <small>Last reading: {fmtTime(current._at)}</small>
// // // //                     </div>
// // // //                     <div className="aci-hero-status">
// // // //                       <StatusPill status={current._status} />
// // // //                       <small>{current._coverage === null ? "" : `${current._coverage}% data coverage`}</small>
// // // //                     </div>
// // // //                   </section>

// // // //                   <section className="aci-grid-three">
// // // //                     <Group icon={<Zap />} title="Electrical" tone="blue" items={[
// // // //                       ["Voltage", current._voltage, "V"],
// // // //                       ["Current", current._current, "A", 2],
// // // //                       ["Power", current._power, "W"],
// // // //                       ["Power factor", current._pf, "", 2],
// // // //                       ["Frequency", current._freq, "Hz"],
// // // //                       ["Energy counter", current._energyWh, "Wh", 0],
// // // //                     ]} />
// // // //                     <Group icon={<Thermometer />} title="Temperature & humidity" tone="teal" items={[
// // // //                       ["Indoor temp.", current._indoor, "°C"],
// // // //                       ["Outdoor temp.", current._outdoor, "°C"],
// // // //                       ["Indoor humidity", current._indoorHum, "%"],
// // // //                       ["Outdoor humidity", current._outdoorHum, "%"],
// // // //                     ]} />
// // // //                     <Group icon={<Activity />} title="Status" tone="amber" items={[
// // // //                       ["Relay", current._relay === null ? null : current._relay === 1 ? "ON" : "OFF", ""],
// // // //                       ["Alarm", current._alarm, ""],
// // // //                       ["Findings", current._reasons.length, ""],
// // // //                     ]} />
// // // //                   </section>

// // // //                   <section className="aci-card">
// // // //                     <h2>Findings</h2>
// // // //                     <p className="aci-sub">Detected from the latest reading</p>
// // // //                     {current._reasons.length ? (
// // // //                       current._reasons.map((r, i) => (
// // // //                         <div className="aci-finding" key={i}>
// // // //                           <AlertTriangle size={16} />
// // // //                           <div>
// // // //                             <strong>{r.title}</strong>
// // // //                             <span>{r.detail}</span>
// // // //                           </div>
// // // //                         </div>
// // // //                       ))
// // // //                     ) : (
// // // //                       <Empty icon={<ShieldCheck />} text="No findings. This does not guarantee the AC is defect-free." />
// // // //                     )}
// // // //                   </section>
// // // //                 </>
// // // //               ) : (
// // // //                 <Empty text="No AC data available." />
// // // //               )}
// // // //             </>
// // // //           )}
// // // //         </>
// // // //       )}

// // // //       {/* <footer className="aci-footer-note">
// // // //         Thresholds are starter values (voltage {VOLTAGE_MIN}–{VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz,
// // // //         power factor ≥ {PF_MIN}). A device is shown offline if its last reading is older than 2 minutes.
// // // //       </footer> */}
// // // //     </main>
// // // //   );
// // // // }

// // // // /* ========================================================================
// // // //    Small components
// // // //    ======================================================================== */

// // // // function Kpi({ icon, label, value, tone = "blue" }) {
// // // //   return (
// // // //     <article className={`aci-kpi ${tone}`}>
// // // //       <span className="aci-kpi-icon">{icon}</span>
// // // //       <div>
// // // //         <small>{label}</small>
// // // //         <strong>{value}</strong>
// // // //       </div>
// // // //     </article>
// // // //   );
// // // // }

// // // // // good = green, warn = amber, bad = red, grey = no data
// // // // const toneOf = (status) => {
// // // //   const s = String(status).toLowerCase();
// // // //   if (s === "healthy" || s === "normal") return "good";
// // // //   if (s.includes("offline") || s.includes("insufficient")) return "grey";
// // // //   if (s.includes("maintenance") || s.includes("defective")) return "bad";
// // // //   return "warn";
// // // // };

// // // // function StatusPill({ status }) {
// // // //   return (
// // // //     <span className={`aci-status ${toneOf(status)}`}>
// // // //       <i /> {status}
// // // //     </span>
// // // //   );
// // // // }

// // // // function Empty({ icon, text }) {
// // // //   return (
// // // //     <div className="aci-empty">
// // // //       {icon}
// // // //       <span>{text}</span>
// // // //     </div>
// // // //   );
// // // // }

// // // // // Circular health score (0-100). Shows "N/A" when the backend gives no score.
// // // // function ScoreRing({ score, tone }) {
// // // //   const has = score !== null && score !== undefined;
// // // //   return (
// // // //     <div className={`aci-ring ${tone}`} style={{ "--p": has ? Math.max(0, Math.min(100, score)) : 0 }}>
// // // //       <div>
// // // //         <strong>{has ? Math.round(score) : "N/A"}</strong>
// // // //         <small>{has ? "/100" : "no score"}</small>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // // A titled box of label/value tiles.  items: [label, value, unit, digits?]
// // // // function Group({ icon, title, tone, items }) {
// // // //   return (
// // // //     <div className="aci-card aci-group">
// // // //       <h3 className={tone}>{icon} {title}</h3>
// // // //       <div className="aci-tiles">
// // // //         {items.map(([label, value, unit, digits = 1]) => (
// // // //           <div key={label}>
// // // //             <span>{label}</span>
// // // //             <strong>
// // // //               {value === null || value === undefined
// // // //                 ? "—"
// // // //                 : typeof value === "number"
// // // //                   ? `${fmt(value, digits)} ${unit}`
// // // //                   : value}
// // // //             </strong>
// // // //           </div>
// // // //         ))}
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // function DeviceTable({ devices, maxPower, onSelect }) {
// // // //   if (!devices.length) return <Empty icon={<AirVent />} text="No ACs match the current filters." />;

// // // //   return (
// // // //     <div className="aci-table-wrap">
// // // //       <table className="aci-table aci-clickable">
// // // //         <thead>
// // // //           <tr>
// // // //             <th>AC</th>
// // // //             <th>Location</th>
// // // //             <th>Status</th>
// // // //             <th>Voltage</th>
// // // //             <th>Power</th>
// // // //             <th>Indoor temp.</th>
// // // //             <th>Last reading</th>
// // // //           </tr>
// // // //         </thead>
// // // //         <tbody>
// // // //           {devices.map((d) => (
// // // //             <tr key={d._id} onClick={() => onSelect(d._id)}>
// // // //               <td>
// // // //                 <strong>{d._id}</strong>
// // // //                 <small>{[d._brand, d._model].filter(Boolean).join(" · ") || "Model not registered"}</small>
// // // //               </td>
// // // //               <td>{d._location}</td>
// // // //               <td><StatusPill status={d._status} /></td>
// // // //               <td>{fmt(d._voltage)} V</td>
// // // //               <td>
// // // //                 <div className="aci-power">
// // // //                   <span>{fmt(d._power)} W</span>
// // // //                   <i><b style={{ width: `${((d._power ?? 0) / maxPower) * 100}%` }} /></i>
// // // //                 </div>
// // // //               </td>
// // // //               <td>{fmt(d._indoor)} °C</td>
// // // //               <td>{fmtTime(d._at)}</td>
// // // //             </tr>
// // // //           ))}
// // // //         </tbody>
// // // //       </table>
// // // //     </div>
// // // //   );
// // // // }



// // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // import {
// // //   Activity,
// // //   AirVent,
// // //   AlertTriangle,
// // //   ChevronRight,
// // //   CircleAlert,
// // //   Download,
// // //   RefreshCw,
// // //   Search,
// // //   ShieldCheck,
// // //   Thermometer,
// // //   Wifi,
// // //   WifiOff,
// // //   Zap,
// // // } from "lucide-react";
// // // import "./ACIntelligence.css";
// // // import ACBenchmarking from "./ACBenchmarking";
// // // import PageLoader from "../../Layout/PageLoader";

// // // /* ========================================================================
// // //    Config
// // //    ======================================================================== */

// // // const API_ROOT = (
// // //   import.meta.env.VITE_API_BASE_URL ||
// // //   `http://${window.location.hostname}:8000/api`
// // // ).replace(/\/$/, "");

// // // const STALE_AFTER_MS = 120_000; // reading older than 2 min = offline
// // // const VOLTAGE_MIN = 234;
// // // const VOLTAGE_MAX = 240;
// // // const FREQUENCY_MIN = 49;
// // // const FREQUENCY_MAX = 51;
// // // const PF_MIN = 0.8;

// // // const TABS = ["Overview", "Compare", "Alerts", "Device details"];
// // // const STATUSES = [
// // //   "All statuses",
// // //   "Healthy",
// // //   "Normal",
// // //   "Abnormal",
// // //   "Maintenance Required",
// // //   "Offline / Unknown",
// // //   "Insufficient Data",
// // // ];

// // // /* ========================================================================
// // //    Helpers
// // //    ======================================================================== */

// // // const authHeaders = () => {
// // //   let token = null;
// // //   for (const store of [localStorage, sessionStorage]) {
// // //     for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
// // //       token = token || store.getItem(key);
// // //     }
// // //   }
// // //   return {
// // //     Accept: "application/json",
// // //     ...(token
// // //       ? { Authorization: /^(Token|Bearer)\s/i.test(token) ? token : `Token ${token}` }
// // //       : {}),
// // //   };
// // // };

// // // // First non-empty value among the given keys.
// // // const first = (obj, keys) => {
// // //   for (const k of keys) {
// // //     const v = obj?.[k];
// // //     if (v !== undefined && v !== null && v !== "") return v;
// // //   }
// // //   return null;
// // // };

// // // const num = (v) =>
// // //   v === null || v === undefined || v === "" || !Number.isFinite(Number(v))
// // //     ? null
// // //     : Number(v);

// // // const getTime = (row) => {
// // //   const raw = first(row, ["timestamp", "recorded_at", "created_at", "datetime", "time", "ts"]);
// // //   if (raw === null) return null;
// // //   const d = typeof raw === "number" ? new Date(raw > 1e12 ? raw : raw * 1000) : new Date(raw);
// // //   return Number.isNaN(d.getTime()) ? null : d;
// // // };

// // // const ID_KEYS = ["ac_id", "device_id", "device_name"];
// // // const deviceId = (row) => String(first(row, [...ID_KEYS, "name", "id"]) ?? "Unknown device");

// // // // Pull the list of rows out of whatever envelope the API returns.
// // // const unwrapRows = (payload, depth = 0) => {
// // //   if (Array.isArray(payload)) return payload.filter((x) => x && typeof x === "object");
// // //   if (!payload || typeof payload !== "object" || depth > 5) return [];

// // //   for (const key of ["data", "results", "records", "devices", "items", "ac_data", "telemetry", "latest", "payload"]) {
// // //     const v = payload[key];
// // //     if (Array.isArray(v)) return v.filter((x) => x && typeof x === "object");
// // //     if (v && typeof v === "object") {
// // //       const nested = unwrapRows(v, depth + 1);
// // //       if (nested.length) return nested;
// // //       if (first(v, ID_KEYS)) return [v];
// // //     }
// // //   }
// // //   if (first(payload, ID_KEYS)) return [payload];

// // //   const values = Object.values(payload).filter((x) => x && typeof x === "object");
// // //   return values.some((x) => first(x, ID_KEYS)) ? values : [];
// // // };

// // // const fmt = (v, digits = 1) =>
// // //   v === null || v === undefined
// // //     ? "—"
// // //     : Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits });

// // // const fmtTime = (d) =>
// // //   d ? d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

// // // /* ========================================================================
// // //    Turn one raw API row into what the page needs
// // //    ======================================================================== */

// // // function normalizeDevice(source) {
// // //   const row = { ...source, ...(source?.telemetry || source?.latest_data || source?.latest || {}) };

// // //   const v = num(first(row, ["voltage", "Voltage"]));
// // //   const current = num(first(row, ["current", "Current"]));
// // //   const power = num(first(row, ["power", "active_power", "power_w"]));
// // //   const freq = num(first(row, ["frequency", "Frequency"]));
// // //   const pf = num(first(row, ["power_factor", "pf"]));
// // //   const alarm = num(first(row, ["alarm_status", "alarm", "fault_status"]));

// // //   const at = getTime(row);
// // //   const online = at !== null && Date.now() - at.getTime() <= STALE_AFTER_MS;

// // //   // Findings: use the backend's reasons if present, otherwise simple local rules.
// // //   let reasons = [];
// // //   if (Array.isArray(source?.reasons)) {
// // //     reasons = source.reasons.map((d) => ({ title: "Health finding", detail: String(d) }));
// // //   } else if (online) {
// // //     if (v !== null && (v < VOLTAGE_MIN || v > VOLTAGE_MAX))
// // //       reasons.push({ title: v < VOLTAGE_MIN ? "Low voltage" : "High voltage", detail: `${fmt(v)} V (range ${VOLTAGE_MIN}–${VOLTAGE_MAX} V)` });
// // //     if (freq !== null && (freq < FREQUENCY_MIN || freq > FREQUENCY_MAX))
// // //       reasons.push({ title: "Frequency deviation", detail: `${fmt(freq)} Hz (range ${FREQUENCY_MIN}–${FREQUENCY_MAX} Hz)` });
// // //     if (pf !== null && pf < PF_MIN && (current ?? 0) > 0.2)
// // //       reasons.push({ title: "Low power factor", detail: `${fmt(pf, 2)} (minimum ${PF_MIN})` });
// // //     if (alarm !== null && alarm !== 0)
// // //       reasons.push({ title: "Device alarm", detail: `Alarm status: ${alarm}` });
// // //   }

// // //   const status =
// // //     first(source, ["health_status"]) ||
// // //     (!online ? "Offline / Unknown" : reasons.length ? "Abnormal" : "Insufficient Data");

// // //   return {
// // //     ...row,
// // //     _id: deviceId(row),
// // //     _branch: first(row, ["branch_name", "branch"]) || "Unassigned branch",
// // //     _location:
// // //       [first(row, ["branch_name", "branch"]), first(row, ["floor_name", "floor"]), first(row, ["room_name", "room"])]
// // //         .filter(Boolean)
// // //         .join(" · ") || "Location not assigned",
// // //     _brand: first(row, ["manufacturer", "brand", "make"]),
// // //     _model: first(row, ["model_number", "model", "ac_model"]),
// // //     _at: at,
// // //     _online: online,
// // //     _status: status,
// // //     _reasons: reasons,
// // //     _score: num(source?.health_score),
// // //     _coverage: num(source?.score_coverage_percent),
// // //     // readings
// // //     _voltage: v,
// // //     _current: current,
// // //     _power: power,
// // //     _energyWh: num(first(row, ["energy", "energy_wh", "energy_consumption"])),
// // //     _freq: freq,
// // //     _pf: pf,
// // //     _indoor: num(first(row, ["indoor_temperature", "temperature", "indoor_temp"])),
// // //     _outdoor: num(first(row, ["outdoor_temperature", "outdoor_temp"])),
// // //     _indoorHum: num(first(row, ["indoor_humidity", "humidity"])),
// // //     _outdoorHum: num(first(row, ["outdoor_humidity"])),
// // //     _relay: num(first(row, ["relay", "ac_status", "status_relay"])),
// // //     _alarm: alarm,
// // //   };
// // // }

// // // /* ========================================================================
// // //    Page
// // //    ======================================================================== */

// // // export default function ACIntelligence() {
// // //   const [rows, setRows] = useState([]);
// // //   const [loading, setLoading] = useState(true);
// // //   const [refreshing, setRefreshing] = useState(false);
// // //   const [error, setError] = useState("");
// // //   const [lastUpdated, setLastUpdated] = useState(null);

// // //   const [tab, setTab] = useState("Overview");
// // //   const [search, setSearch] = useState("");
// // //   const [branch, setBranch] = useState("All branches");
// // //   const [status, setStatus] = useState("All statuses");
// // //   const [selectedId, setSelectedId] = useState("");
// // //   const [compareIds, setCompareIds] = useState([]);

// // //   /* ---------- load data (tries each endpoint until one returns rows) ---------- */
// // //   const load = useCallback(async (_background = false) => {
// // //     // Keep the page loader visible for every API request, including refreshes.
// // //     setLoading(true);
// // //     setRefreshing(true);
// // //     setError("");
// // //     try {
// // //       let found = [];
// // //       let lastError = null;
// // //       for (const path of ["/ac-health/", "/ac-data/with-location/", "/ac-data/latest/", "/ac-data/"]) {
// // //         try {
// // //           const res = await fetch(API_ROOT + path, { headers: authHeaders(), cache: "no-store" });
// // //           const body = await res.json().catch(() => null);
// // //           if (!res.ok) {
// // //             lastError = new Error(body?.message || body?.detail || `Request failed (${res.status}).`);
// // //             continue;
// // //           }
// // //           found = unwrapRows(body);
// // //           if (found.length) break;
// // //         } catch (e) {
// // //           lastError = e;
// // //         }
// // //       }
// // //       if (!found.length && lastError) throw lastError;
// // //       setRows(found);
// // //       setLastUpdated(new Date());
// // //     } catch (e) {
// // //       setError(e.message || "Unable to load AC data.");
// // //     } finally {
// // //       setLoading(false);
// // //       setRefreshing(false);
// // //     }
// // //   }, []);

// // //   useEffect(() => {
// // //     load();
// // //     const t = setInterval(() => load(true), 30_000);
// // //     return () => clearInterval(t);
// // //   }, [load]);

// // //   /* ---------- derived data ---------- */
// // //   // Latest row per AC.
// // //   const devices = useMemo(() => {
// // //     const latest = new Map();
// // //     rows.forEach((r) => {
// // //       const id = deviceId(r);
// // //       const old = latest.get(id);
// // //       if (!old || (getTime(r)?.getTime() ?? 0) >= (getTime(old)?.getTime() ?? 0)) latest.set(id, r);
// // //     });
// // //     return [...latest.values()].map(normalizeDevice).sort((a, b) => a._id.localeCompare(b._id));
// // //   }, [rows]);

// // //   const branches = useMemo(
// // //     () => ["All branches", ...new Set(devices.map((d) => d._branch))],
// // //     [devices]
// // //   );

// // //   const filtered = useMemo(() => {
// // //     const q = search.trim().toLowerCase();
// // //     return devices.filter(
// // //       (d) =>
// // //         (branch === "All branches" || d._branch === branch) &&
// // //         (status === "All statuses" || d._status === status) &&
// // //         (!q || [d._id, d._location, d._brand, d._model].filter(Boolean).join(" ").toLowerCase().includes(q))
// // //     );
// // //   }, [devices, search, branch, status]);

// // //   const alerts = useMemo(
// // //     () => filtered.filter((d) => d._reasons.length > 0).map((d) => ({ device: d, key: d._id })), // one alert per AC
// // //     [filtered]
// // //   );

// // //   const counts = {
// // //     total: devices.length,
// // //     online: devices.filter((d) => d._online).length,
// // //     offline: devices.filter((d) => !d._online).length,
// // //     abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
// // //     findings: devices.filter((d) => d._reasons.length > 0).length, // ACs, not total findings
// // //   };

// // //   const current = devices.find((d) => d._id === selectedId) || filtered[0] || null;
// // //   const compared = devices.filter((d) => compareIds.includes(d._id));

// // //   /* ---------- actions ---------- */
// // //   const openDevice = (id) => {
// // //     setSelectedId(id);
// // //     setTab("Device details");
// // //   };

// // //   const toggleCompare = (id) =>
// // //     setCompareIds((old) =>
// // //       old.includes(id) ? old.filter((x) => x !== id) : old.length < 6 ? [...old, id] : old
// // //     );

// // //   const exportAlerts = () => {
// // //     const lines = [
// // //       ["AC ID", "Branch", "Location", "Finding", "Details", "Last reading"],
// // //       ...alerts.map(({ device: d }) => [
// // //         d._id,
// // //         d._branch,
// // //         d._location,
// // //         [...new Set(d._reasons.map((r) => r.title))].join("; "),
// // //         d._reasons.map((r) => r.detail).join(" | "),
// // //         fmtTime(d._at),
// // //       ]),
// // //     ];
// // //     const csv = lines.map((l) => l.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
// // //     const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
// // //     const a = document.createElement("a");
// // //     a.href = url;
// // //     a.download = "ac-alerts.csv";
// // //     a.click();
// // //     URL.revokeObjectURL(url);
// // //   };

// // //   /* ---------- extra numbers for the Overview ---------- */
// // //   // Fleet health follows the same filtered device list as the dropdowns above.
// // //   // This keeps the chart, its percentages, and the fleet table in sync.
// // //   const health = ["good", "warn", "bad", "grey"].map((tone) => ({
// // //     tone,
// // //     label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
// // //     count: filtered.filter((d) => toneOf(d._status) === tone).length,
// // //   }));
// // //   const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
// // //   // const attention = devices.filter((d) => d._reasons.length).slice(0, 5);
// // //   const attention = filtered
// // //     .filter((d) => d._reasons.length > 0)
// // //     .slice(0, 5);

// // //   /* ---------- render ---------- */
// // //   return (
// // //     <main className="aci-page">
// // //       <header className="aci-header">
// // //         <div>
// // //           <h1>AC Intelligence</h1>
// // //           <p>Check AC health, find problems and compare units.</p>
// // //         </div>
// // //         <div className="aci-header-actions">
// // //           <span className="aci-updated">
// // //             <i className="aci-live-dot" />
// // //             {lastUpdated
// // //               ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
// // //               : "Waiting for data"}
// // //           </span>
// // //           <button className="aci-btn" onClick={() => load(true)} disabled={refreshing}>
// // //             <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} /> Refresh
// // //           </button>
// // //         </div>
// // //       </header>

// // //       {/* KPIs */}
// // //       {!loading && (
// // //         <section className="aci-kpis">
// // //           <Kpi icon={<AirVent />} label="Total ACs" value={counts.total} tone="blue" />
// // //           <Kpi icon={<Wifi />} label="Online" value={counts.online} tone="green" />
// // //           <Kpi icon={<WifiOff />} label="Offline" value={counts.offline} tone="slate" />
// // //           <Kpi icon={<AlertTriangle />} label="Abnormal" value={counts.abnormal} tone="amber" />
// // //           <Kpi icon={<CircleAlert />} label="ACs with findings" value={counts.findings} tone="red" />
// // //         </section>
// // //       )}

// // //       {/* Tabs + filters in one bar */}
// // //       <section className="aci-toolbar">
// // //         <nav className="aci-tabs">
// // //           {TABS.map((t) => (
// // //             <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
// // //               {t}
// // //               {t === "Alerts" && alerts.length > 0 && <b>{alerts.length}</b>}
// // //             </button>
// // //           ))}
// // //         </nav>
// // //         {tab !== "Compare" && (
// // //         <div className="aci-filters">
// // //           <div className="aci-search">
// // //             <Search size={15} />
// // //             <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search AC, model, branch" />
// // //           </div>
// // //           <select value={branch} onChange={(e) => setBranch(e.target.value)}>
// // //             {branches.map((b) => <option key={b}>{b}</option>)}
// // //           </select>
// // //           <select value={status} onChange={(e) => setStatus(e.target.value)}>
// // //             {STATUSES.map((s) => <option key={s}>{s}</option>)}
// // //           </select>
// // //         </div>
// // //         )}
// // //       </section>

// // //       {error && (
// // //         <div className="aci-error">
// // //           <CircleAlert size={17} />
// // //           <span>{error}</span>
// // //           <button onClick={() => load()}>Try again</button>
// // //         </div>
// // //       )}

// // //       {loading ? (
// // //         <PageLoader card text="Loading AC health data…" />
// // //       ) : (
// // //         <>
// // //           {/* ---------------- Overview ---------------- */}
// // //           {tab === "Overview" && (
// // //             <>
// // //               <section className="aci-grid-two">
// // //                 <div className="aci-card">
// // //                   <h2>Fleet health</h2>
// // //                   <p className="aci-sub">{filtered.length} ACs matching the current filters</p>
// // //                   <div className="aci-stack">
// // //                     {health.map((h) =>
// // //                       h.count ? <i key={h.tone} className={h.tone} style={{ flex: h.count }} title={`${h.label}: ${h.count}`} /> : null
// // //                     )}
// // //                   </div>
// // //                   <div className="aci-legend">
// // //                     {health.map((h) => (
// // //                       <div key={h.tone}>
// // //                         <i className={h.tone} />
// // //                         <span>{h.label}</span>
// // //                         <strong>{h.count}</strong>
// // //                         <small>{counts.total ? Math.round((h.count / counts.total) * 100) : 0}%</small>
// // //                       </div>
// // //                     ))}
// // //                   </div>
// // //                 </div>

// // //                 <div className="aci-card">
// // //                   <div className="aci-card-head">
// // //                     <div>
// // //                       <h2>Needs attention</h2>
// // //                       {/* <p className="aci-sub">ACs with active findings</p> */}
// // //                       <p className="aci-sub">
// // //                         {filtered.filter((d) => d._reasons.length > 0).length} ACs with active findings
// // //                       </p>
// // //                     </div>
// // //                     <button className="aci-link-btn" onClick={() => setTab("Alerts")}>View all</button>
// // //                   </div>
// // //                   {attention.length ? (
// // //                     <ul className="aci-attention">
// // //                       {attention.map((d) => (
// // //                         <li key={d._id} onClick={() => openDevice(d._id)}>
// // //                           <span className="aci-attn-icon"><AlertTriangle size={15} /></span>
// // //                           <div>
// // //                             <strong>{d._id}</strong>
// // //                             <small>{d._reasons[0].title} · {d._branch}</small>
// // //                           </div>
// // //                           <ChevronRight size={16} />
// // //                         </li>
// // //                       ))}
// // //                     </ul>
// // //                   ) : (
// // //                     <Empty icon={<ShieldCheck />} text="All clear. No findings right now." />
// // //                   )}
// // //                 </div>
// // //               </section>

// // //               <section className="aci-card">
// // //                 <h2>AC fleet</h2>
// // //                 <p className="aci-sub">{filtered.length} devices · click a row for details</p>
// // //                 <DeviceTable devices={filtered} maxPower={maxPower} onSelect={openDevice} />
// // //               </section>
// // //             </>
// // //           )}

// // //           {/* ---------------- Compare ---------------- */}
// // //           {tab === "Compare" && (
// // //             <>
// // //               <ACBenchmarking />

// // //               {/* <section className="aci-card">
// // //                 <div className="aci-card-head">
// // //                   <div>
// // //                     <h2>Compare ACs side by side</h2>
// // //                     <p className="aci-sub">Pick 2 to 6 devices · {compareIds.length}/6 selected</p>
// // //                   </div>
// // //                   {compareIds.length > 0 && (
// // //                     <button className="aci-link-btn" onClick={() => setCompareIds([])}>Clear</button>
// // //                   )}
// // //                 </div>

// // //                 <div className="aci-pick-grid">
// // //                   {filtered.map((d) => (
// // //                     <label key={d._id} className={`aci-pick ${compareIds.includes(d._id) ? "selected" : ""}`}>
// // //                       <input
// // //                         type="checkbox"
// // //                         checked={compareIds.includes(d._id)}
// // //                         onChange={() => toggleCompare(d._id)}
// // //                         disabled={!compareIds.includes(d._id) && compareIds.length >= 6}
// // //                       />
// // //                       <span>
// // //                         <strong>{d._id}</strong>
// // //                         <small>{[d._brand, d._model].filter(Boolean).join(" · ") || d._branch}</small>
// // //                       </span>
// // //                     </label>
// // //                   ))}
// // //                 </div>

// // //                 {compared.length >= 2 ? (
// // //                   <div className="aci-table-wrap">
// // //                     <table className="aci-table">
// // //                       <thead>
// // //                         <tr>
// // //                           <th>Parameter</th>
// // //                           {compared.map((d) => <th key={d._id}>{d._id}</th>)}
// // //                         </tr>
// // //                       </thead>
// // //                       <tbody>
// // //                         {[
// // //                           ["Brand / model", (d) => [d._brand, d._model].filter(Boolean).join(" · ") || "—"],
// // //                           ["Status", (d) => <StatusPill status={d._status} />],
// // //                           ["Voltage", (d) => `${fmt(d._voltage)} V`],
// // //                           ["Current", (d) => `${fmt(d._current, 2)} A`],
// // //                           // lower power / current is better for the same kind of AC
// // //                           ["Power", (d) => `${fmt(d._power)} W`, "_power"],
// // //                           ["Energy counter", (d) => `${fmt(d._energyWh, 0)} Wh`],
// // //                           ["Power factor", (d) => fmt(d._pf, 2)],
// // //                           ["Indoor temp.", (d) => `${fmt(d._indoor)} °C`],
// // //                           ["Outdoor temp.", (d) => `${fmt(d._outdoor)} °C`],
// // //                           ["Findings", (d) => d._reasons.length, "_findings"],
// // //                         ].map(([label, get, key]) => {
// // //                           const vals = compared.map((d) => (key === "_findings" ? d._reasons.length : d[key]));
// // //                           const nums = vals.filter((v) => v !== null && v !== undefined);
// // //                           const lo = Math.min(...nums);
// // //                           const hi = Math.max(...nums);
// // //                           return (
// // //                             <tr key={label}>
// // //                               <th>{label}</th>
// // //                               {compared.map((d, i) => (
// // //                                 <td
// // //                                   key={d._id}
// // //                                   className={key && nums.length > 1 && lo !== hi ? (vals[i] === lo ? "best" : vals[i] === hi ? "worst" : "") : ""}
// // //                                 >
// // //                                   {get(d)}
// // //                                 </td>
// // //                               ))}
// // //                             </tr>
// // //                           );
// // //                         })}
// // //                       </tbody>
// // //                     </table>
// // //                   </div>
// // //                 ) : (
// // //                   <Empty icon={<Activity />} text="Select at least two ACs to compare." />
// // //                 )}
// // //                 <p className="aci-note">Green = lowest, red = highest. Compare ACs of the same model and tonnage for a fair result.</p>
// // //               </section> */}
// // //             </>
// // //           )}

// // //           {/* ---------------- Alerts ---------------- */}
// // //           {tab === "Alerts" && (
// // //             <section className="aci-card">
// // //               <div className="aci-card-head">
// // //                 <div>
// // //                   <h2>Alerts</h2>
// // //                   <p className="aci-sub">{alerts.length} ACs with findings in the latest readings</p>
// // //                 </div>
// // //                 <button className="aci-btn" onClick={exportAlerts} disabled={!alerts.length}>
// // //                   <Download size={15} /> Export CSV
// // //                 </button>
// // //               </div>

// // //               {alerts.length ? (
// // //                 <div className="aci-table-wrap">
// // //                   <table className="aci-table">
// // //                     <thead>
// // //                       <tr>
// // //                         <th>AC</th>
// // //                         <th>Location</th>
// // //                         <th>Finding</th>
// // //                         <th>Last reading</th>
// // //                         <th />
// // //                       </tr>
// // //                     </thead>
// // //                     <tbody>
// // //                       {alerts.map((a) => (
// // //                         <tr key={a.key}>
// // //                           <td><strong>{a.device._id}</strong></td>
// // //                           <td>{a.device._location}</td>
// // //                           <td className="wrap">
// // //                             {a.device._reasons.map((r, i) => (
// // //                               <div key={i}>
// // //                                 <strong>{r.title}</strong>
// // //                                 <small>{r.detail}</small>
// // //                               </div>
// // //                             ))}
// // //                           </td>
// // //                           <td>{fmtTime(a.device._at)}</td>
// // //                           <td>
// // //                             <button className="aci-link-btn" onClick={() => openDevice(a.device._id)}>Inspect</button>
// // //                           </td>
// // //                         </tr>
// // //                       ))}
// // //                     </tbody>
// // //                   </table>
// // //                 </div>
// // //               ) : (
// // //                 <Empty icon={<ShieldCheck />} text="No findings right now." />
// // //               )}
// // //             </section>
// // //           )}

// // //           {/* ---------------- Device details ---------------- */}
// // //           {tab === "Device details" && (
// // //             <>
// // //               <div className="aci-card aci-picker-card">
// // //                 <label>Select AC</label>
// // //                 <select value={current?._id || ""} onChange={(e) => setSelectedId(e.target.value)}>
// // //                   {filtered.map((d) => (
// // //                     <option key={d._id} value={d._id}>{d._id} · {d._branch}</option>
// // //                   ))}
// // //                 </select>
// // //               </div>

// // //               {current ? (
// // //                 <>
// // //                   <section className="aci-card aci-hero">
// // //                     <ScoreRing score={current._score} tone={toneOf(current._status)} />
// // //                     <div className="aci-hero-text">
// // //                       <h2>{current._id}</h2>
// // //                       <span>{current._location}</span>
// // //                       <span>{[current._brand, current._model].filter(Boolean).join(" · ") || "Model not registered"}</span>
// // //                       <small>Last reading: {fmtTime(current._at)}</small>
// // //                     </div>
// // //                     <div className="aci-hero-status">
// // //                       <StatusPill status={current._status} />
// // //                       <small>{current._coverage === null ? "" : `${current._coverage}% data coverage`}</small>
// // //                     </div>
// // //                   </section>

// // //                   <section className="aci-grid-three">
// // //                     <Group icon={<Zap />} title="Electrical" tone="blue" items={[
// // //                       ["Voltage", current._voltage, "V"],
// // //                       ["Current", current._current, "A", 2],
// // //                       ["Power", current._power, "W"],
// // //                       ["Power factor", current._pf, "", 2],
// // //                       ["Frequency", current._freq, "Hz"],
// // //                       ["Energy counter", current._energyWh, "Wh", 0],
// // //                     ]} />
// // //                     <Group icon={<Thermometer />} title="Temperature & humidity" tone="teal" items={[
// // //                       ["Indoor temp.", current._indoor, "°C"],
// // //                       ["Outdoor temp.", current._outdoor, "°C"],
// // //                       ["Indoor humidity", current._indoorHum, "%"],
// // //                       ["Outdoor humidity", current._outdoorHum, "%"],
// // //                     ]} />
// // //                     <Group icon={<Activity />} title="Status" tone="amber" items={[
// // //                       ["Relay", current._relay === null ? null : current._relay === 1 ? "ON" : "OFF", ""],
// // //                       ["Alarm", current._alarm, ""],
// // //                       ["Findings", current._reasons.length, ""],
// // //                     ]} />
// // //                   </section>

// // //                   <section className="aci-card">
// // //                     <h2>Findings</h2>
// // //                     <p className="aci-sub">Detected from the latest reading</p>
// // //                     {current._reasons.length ? (
// // //                       current._reasons.map((r, i) => (
// // //                         <div className="aci-finding" key={i}>
// // //                           <AlertTriangle size={16} />
// // //                           <div>
// // //                             <strong>{r.title}</strong>
// // //                             <span>{r.detail}</span>
// // //                           </div>
// // //                         </div>
// // //                       ))
// // //                     ) : (
// // //                       <Empty icon={<ShieldCheck />} text="No findings. This does not guarantee the AC is defect-free." />
// // //                     )}
// // //                   </section>
// // //                 </>
// // //               ) : (
// // //                 <Empty text="No AC data available." />
// // //               )}
// // //             </>
// // //           )}
// // //         </>
// // //       )}

// // //       {/* <footer className="aci-footer-note">
// // //         Thresholds are starter values (voltage {VOLTAGE_MIN}–{VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz,
// // //         power factor ≥ {PF_MIN}). A device is shown offline if its last reading is older than 2 minutes.
// // //       </footer> */}
// // //     </main>
// // //   );
// // // }

// // // /* ========================================================================
// // //    Small components
// // //    ======================================================================== */

// // // function Kpi({ icon, label, value, tone = "blue" }) {
// // //   return (
// // //     <article className={`aci-kpi ${tone}`}>
// // //       <span className="aci-kpi-icon">{icon}</span>
// // //       <div>
// // //         <small>{label}</small>
// // //         <strong>{value}</strong>
// // //       </div>
// // //     </article>
// // //   );
// // // }

// // // // good = green, warn = amber, bad = red, grey = no data
// // // const toneOf = (status) => {
// // //   const s = String(status).toLowerCase();
// // //   if (s === "healthy" || s === "normal") return "good";
// // //   if (s.includes("offline") || s.includes("insufficient")) return "grey";
// // //   if (s.includes("maintenance") || s.includes("defective")) return "bad";
// // //   return "warn";
// // // };

// // // function StatusPill({ status }) {
// // //   return (
// // //     <span className={`aci-status ${toneOf(status)}`}>
// // //       <i /> {status}
// // //     </span>
// // //   );
// // // }

// // // function Empty({ icon, text }) {
// // //   return (
// // //     <div className="aci-empty">
// // //       {icon}
// // //       <span>{text}</span>
// // //     </div>
// // //   );
// // // }

// // // // Circular health score (0-100). Shows "N/A" when the backend gives no score.
// // // function ScoreRing({ score, tone }) {
// // //   const has = score !== null && score !== undefined;
// // //   return (
// // //     <div className={`aci-ring ${tone}`} style={{ "--p": has ? Math.max(0, Math.min(100, score)) : 0 }}>
// // //       <div>
// // //         <strong>{has ? Math.round(score) : "N/A"}</strong>
// // //         <small>{has ? "/100" : "no score"}</small>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // // A titled box of label/value tiles.  items: [label, value, unit, digits?]
// // // function Group({ icon, title, tone, items }) {
// // //   return (
// // //     <div className="aci-card aci-group">
// // //       <h3 className={tone}>{icon} {title}</h3>
// // //       <div className="aci-tiles">
// // //         {items.map(([label, value, unit, digits = 1]) => (
// // //           <div key={label}>
// // //             <span>{label}</span>
// // //             <strong>
// // //               {value === null || value === undefined
// // //                 ? "—"
// // //                 : typeof value === "number"
// // //                   ? `${fmt(value, digits)} ${unit}`
// // //                   : value}
// // //             </strong>
// // //           </div>
// // //         ))}
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // function DeviceTable({ devices, maxPower, onSelect }) {
// // //   if (!devices.length) return <Empty icon={<AirVent />} text="No ACs match the current filters." />;

// // //   return (
// // //     <div className="aci-table-wrap">
// // //       <table className="aci-table aci-clickable">
// // //         <thead>
// // //           <tr>
// // //             <th>AC</th>
// // //             <th>Location</th>
// // //             <th>Status</th>
// // //             <th>Voltage</th>
// // //             <th>Power</th>
// // //             <th>Indoor temp.</th>
// // //             <th>Last reading</th>
// // //           </tr>
// // //         </thead>
// // //         <tbody>
// // //           {devices.map((d) => (
// // //             <tr key={d._id} onClick={() => onSelect(d._id)}>
// // //               <td>
// // //                 <strong>{d._id}</strong>
// // //                 <small>{[d._brand, d._model].filter(Boolean).join(" · ") || "Model not registered"}</small>
// // //               </td>
// // //               <td>{d._location}</td>
// // //               <td><StatusPill status={d._status} /></td>
// // //               <td>{fmt(d._voltage)} V</td>
// // //               <td>
// // //                 <div className="aci-power">
// // //                   <span>{fmt(d._power)} W</span>
// // //                   <i><b style={{ width: `${((d._power ?? 0) / maxPower) * 100}%` }} /></i>
// // //                 </div>
// // //               </td>
// // //               <td>{fmt(d._indoor)} °C</td>
// // //               <td>{fmtTime(d._at)}</td>
// // //             </tr>
// // //           ))}
// // //         </tbody>
// // //       </table>
// // //     </div>
// // //   );
// // // }

// // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // import {
// //   Activity,
// //   AirVent,
// //   AlertTriangle,
// //   ChevronRight,
// //   CircleAlert,
// //   Download,
// //   RefreshCw,
// //   Search,
// //   ShieldCheck,
// //   Thermometer,
// //   Wifi,
// //   WifiOff,
// //   Zap,
// // } from "lucide-react";
// // import "./ACIntelligence.css";
// // import ACBenchmarking from "./ACBenchmarking";
// // import PageLoader from "../../Layout/PageLoader";

// // /* ========================================================================
// //    Config
// //    ======================================================================== */

// // const API_ROOT = (
// //   import.meta.env.VITE_API_BASE_URL ||
// //   `http://${window.location.hostname}:8000/api`
// // ).replace(/\/$/, "");

// // const STALE_AFTER_MS = 120_000; // reading older than 2 min = offline
// // const VOLTAGE_MIN = 234;
// // const VOLTAGE_MAX = 240;
// // const FREQUENCY_MIN = 49;
// // const FREQUENCY_MAX = 51;
// // const PF_MIN = 0.8;

// // const TABS = ["Overview", "Compare", "Alerts", "Device details"];
// // const STATUSES = [
// //   "All statuses",
// //   "Healthy",
// //   "Normal",
// //   "Abnormal",
// //   "Maintenance Required",
// //   "Offline / Unknown",
// //   "Insufficient Data",
// // ];

// // /* ========================================================================
// //    Helpers
// //    ======================================================================== */

// // const authHeaders = () => {
// //   let token = null;
// //   for (const store of [localStorage, sessionStorage]) {
// //     for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
// //       token = token || store.getItem(key);
// //     }
// //   }
// //   return {
// //     Accept: "application/json",
// //     ...(token
// //       ? { Authorization: /^(Token|Bearer)\s/i.test(token) ? token : `Token ${token}` }
// //       : {}),
// //   };
// // };

// // // First non-empty value among the given keys.
// // const first = (obj, keys) => {
// //   for (const k of keys) {
// //     const v = obj?.[k];
// //     if (v !== undefined && v !== null && v !== "") return v;
// //   }
// //   return null;
// // };

// // const num = (v) =>
// //   v === null || v === undefined || v === "" || !Number.isFinite(Number(v))
// //     ? null
// //     : Number(v);

// // const getTime = (row) => {
// //   const raw = first(row, ["timestamp", "recorded_at", "created_at", "datetime", "time", "ts"]);
// //   if (raw === null) return null;
// //   const d = typeof raw === "number" ? new Date(raw > 1e12 ? raw : raw * 1000) : new Date(raw);
// //   return Number.isNaN(d.getTime()) ? null : d;
// // };

// // const ID_KEYS = ["ac_id", "device_id", "device_name"];
// // const deviceId = (row) => String(first(row, [...ID_KEYS, "name", "id"]) ?? "Unknown device");

// // // Pull the list of rows out of whatever envelope the API returns.
// // const unwrapRows = (payload, depth = 0) => {
// //   if (Array.isArray(payload)) return payload.filter((x) => x && typeof x === "object");
// //   if (!payload || typeof payload !== "object" || depth > 5) return [];

// //   for (const key of ["data", "results", "records", "devices", "items", "ac_data", "telemetry", "latest", "payload"]) {
// //     const v = payload[key];
// //     if (Array.isArray(v)) return v.filter((x) => x && typeof x === "object");
// //     if (v && typeof v === "object") {
// //       const nested = unwrapRows(v, depth + 1);
// //       if (nested.length) return nested;
// //       if (first(v, ID_KEYS)) return [v];
// //     }
// //   }
// //   if (first(payload, ID_KEYS)) return [payload];

// //   const values = Object.values(payload).filter((x) => x && typeof x === "object");
// //   return values.some((x) => first(x, ID_KEYS)) ? values : [];
// // };

// // const fmt = (v, digits = 1) =>
// //   v === null || v === undefined
// //     ? "—"
// //     : Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits });

// // const fmtTime = (d) =>
// //   d ? d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

// // /* ========================================================================
// //    Turn one raw API row into what the page needs
// //    ======================================================================== */

// // function normalizeDevice(source) {
// //   const row = { ...source, ...(source?.telemetry || source?.latest_data || source?.latest || {}) };

// //   const v = num(first(row, ["voltage", "Voltage"]));
// //   const current = num(first(row, ["current", "Current"]));
// //   const power = num(first(row, ["power", "active_power", "power_w"]));
// //   const freq = num(first(row, ["frequency", "Frequency"]));
// //   const pf = num(first(row, ["power_factor", "pf"]));
// //   const alarm = num(first(row, ["alarm_status", "alarm", "fault_status"]));

// //   const at = getTime(row);
// //   const online = at !== null && Date.now() - at.getTime() <= STALE_AFTER_MS;

// //   // Findings: use the backend's reasons if present, otherwise simple local rules.
// //   let reasons = [];
// //   if (Array.isArray(source?.reasons)) {
// //     reasons = source.reasons.map((d) => ({ title: "Health finding", detail: String(d) }));
// //   } else if (online) {
// //     if (v !== null && (v < VOLTAGE_MIN || v > VOLTAGE_MAX))
// //       reasons.push({ title: v < VOLTAGE_MIN ? "Low voltage" : "High voltage", detail: `${fmt(v)} V (range ${VOLTAGE_MIN}–${VOLTAGE_MAX} V)` });
// //     if (freq !== null && (freq < FREQUENCY_MIN || freq > FREQUENCY_MAX))
// //       reasons.push({ title: "Frequency deviation", detail: `${fmt(freq)} Hz (range ${FREQUENCY_MIN}–${FREQUENCY_MAX} Hz)` });
// //     if (pf !== null && pf < PF_MIN && (current ?? 0) > 0.2)
// //       reasons.push({ title: "Low power factor", detail: `${fmt(pf, 2)} (minimum ${PF_MIN})` });
// //     if (alarm !== null && alarm !== 0)
// //       reasons.push({ title: "Device alarm", detail: `Alarm status: ${alarm}` });
// //   }

// //   const status =
// //     first(source, ["health_status"]) ||
// //     (!online ? "Offline / Unknown" : reasons.length ? "Abnormal" : "Insufficient Data");

// //   return {
// //     ...row,
// //     _id: deviceId(row),
// //     _branch: first(row, ["branch_name", "branch"]) || "Unassigned branch",
// //     _location:
// //       [first(row, ["branch_name", "branch"]), first(row, ["floor_name", "floor"]), first(row, ["room_name", "room"])]
// //         .filter(Boolean)
// //         .join(" · ") || "Location not assigned",
// //     _brand: first(row, ["manufacturer", "brand", "make"]),
// //     _model: first(row, ["model_number", "model", "ac_model"]),
// //     _at: at,
// //     _online: online,
// //     _status: status,
// //     _reasons: reasons,
// //     _score: num(source?.health_score),
// //     _coverage: num(source?.score_coverage_percent),
// //     // readings
// //     _voltage: v,
// //     _current: current,
// //     _power: power,
// //     _energyWh: num(first(row, ["energy", "energy_wh", "energy_consumption"])),
// //     _freq: freq,
// //     _pf: pf,
// //     _indoor: num(first(row, ["indoor_temperature", "temperature", "indoor_temp"])),
// //     _outdoor: num(first(row, ["outdoor_temperature", "outdoor_temp"])),
// //     _indoorHum: num(first(row, ["indoor_humidity", "humidity"])),
// //     _outdoorHum: num(first(row, ["outdoor_humidity"])),
// //     _relay: num(first(row, ["relay", "ac_status", "status_relay"])),
// //     _alarm: alarm,
// //   };
// // }

// // /* ========================================================================
// //    Page
// //    ======================================================================== */

// // export default function ACIntelligence() {
// //   const [rows, setRows] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [refreshing, setRefreshing] = useState(false);
// //   const [error, setError] = useState("");
// //   const [lastUpdated, setLastUpdated] = useState(null);

// //   const [tab, setTab] = useState("Overview");
// //   const [search, setSearch] = useState("");
// //   const [branch, setBranch] = useState("All branches");
// //   const [status, setStatus] = useState("All statuses");
// //   const [selectedId, setSelectedId] = useState("");
// //   const [compareIds, setCompareIds] = useState([]);

// //   /* ---------- load data (tries each endpoint until one returns rows) ---------- */
// //   const load = useCallback(async (_background = false) => {
// //     // Keep the page loader visible for every API request, including refreshes.
// //     setLoading(true);
// //     setRefreshing(true);
// //     setError("");
// //     try {
// //       let found = [];
// //       let lastError = null;
// //       for (const path of ["/ac-health/", "/ac-data/with-location/", "/ac-data/latest/", "/ac-data/"]) {
// //         try {
// //           const res = await fetch(API_ROOT + path, { headers: authHeaders(), cache: "no-store" });
// //           const body = await res.json().catch(() => null);
// //           if (!res.ok) {
// //             lastError = new Error(body?.message || body?.detail || `Request failed (${res.status}).`);
// //             continue;
// //           }
// //           found = unwrapRows(body);
// //           if (found.length) break;
// //         } catch (e) {
// //           lastError = e;
// //         }
// //       }
// //       if (!found.length && lastError) throw lastError;
// //       setRows(found);
// //       setLastUpdated(new Date());
// //     } catch (e) {
// //       setError(e.message || "Unable to load AC data.");
// //     } finally {
// //       setLoading(false);
// //       setRefreshing(false);
// //     }
// //   }, []);

// //   useEffect(() => {
// //     load();
// //     const t = setInterval(() => load(true), 30_000);
// //     return () => clearInterval(t);
// //   }, [load]);

// //   /* ---------- derived data ---------- */
// //   // Latest row per AC.
// //   const devices = useMemo(() => {
// //     const latest = new Map();
// //     rows.forEach((r) => {
// //       const id = deviceId(r);
// //       const old = latest.get(id);
// //       if (!old || (getTime(r)?.getTime() ?? 0) >= (getTime(old)?.getTime() ?? 0)) latest.set(id, r);
// //     });
// //     return [...latest.values()].map(normalizeDevice).sort((a, b) => a._id.localeCompare(b._id));
// //   }, [rows]);

// //   const branches = useMemo(
// //     () => ["All branches", ...new Set(devices.map((d) => d._branch))],
// //     [devices]
// //   );

// //   const filtered = useMemo(() => {
// //     const q = search.trim().toLowerCase();
// //     return devices.filter(
// //       (d) =>
// //         (branch === "All branches" || d._branch === branch) &&
// //         (status === "All statuses" || d._status === status) &&
// //         (!q || [d._id, d._location, d._brand, d._model].filter(Boolean).join(" ").toLowerCase().includes(q))
// //     );
// //   }, [devices, search, branch, status]);

// //   const alerts = useMemo(
// //     () => filtered.filter((d) => d._reasons.length > 0).map((d) => ({ device: d, key: d._id })), // one alert per AC
// //     [filtered]
// //   );

// //   const counts = {
// //     total: devices.length,
// //     online: devices.filter((d) => d._online).length,
// //     offline: devices.filter((d) => !d._online).length,
// //     abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
// //     findings: devices.filter((d) => d._reasons.length > 0).length, // ACs, not total findings
// //   };

// //   const current = devices.find((d) => d._id === selectedId) || filtered[0] || null;
// //   const compared = devices.filter((d) => compareIds.includes(d._id));

// //   /* ---------- actions ---------- */
// //   const openDevice = (id) => {
// //     setSelectedId(id);
// //     setTab("Device details");
// //   };

// //   const toggleCompare = (id) =>
// //     setCompareIds((old) =>
// //       old.includes(id) ? old.filter((x) => x !== id) : old.length < 6 ? [...old, id] : old
// //     );

// //   const exportAlerts = () => {
// //     const lines = [
// //       ["AC ID", "Branch", "Location", "Finding", "Details", "Last reading"],
// //       ...alerts.map(({ device: d }) => [
// //         d._id,
// //         d._branch,
// //         d._location,
// //         [...new Set(d._reasons.map((r) => r.title))].join("; "),
// //         d._reasons.map((r) => r.detail).join(" | "),
// //         fmtTime(d._at),
// //       ]),
// //     ];
// //     const csv = lines.map((l) => l.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
// //     const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
// //     const a = document.createElement("a");
// //     a.href = url;
// //     a.download = "ac-alerts.csv";
// //     a.click();
// //     URL.revokeObjectURL(url);
// //   };

// //   /* ---------- extra numbers for the Overview ---------- */
// //   // Fleet health follows the same filtered device list as the dropdowns above.
// //   // This keeps the chart, its percentages, and the fleet table in sync.
// //   const health = ["good", "warn", "bad", "grey"].map((tone) => ({
// //     tone,
// //     label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
// //     count: filtered.filter((d) => toneOf(d._status) === tone).length,
// //   }));
// //   const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
// //   // const attention = devices.filter((d) => d._reasons.length).slice(0, 5);
// //   const attention = filtered
// //     .filter((d) => d._reasons.length > 0)
// //     .slice(0, 5);

// //   /* ---------- render ---------- */
// //   return (
// //     <main className="aci-page">
// //       <header className="aci-header">
// //         <div>
// //           <h1>AC Intelligence</h1>
// //           <p>Check AC health, find problems and compare units.</p>
// //         </div>
// //         <div className="aci-header-actions">
// //           <span className="aci-updated">
// //             <i className="aci-live-dot" />
// //             {lastUpdated
// //               ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
// //               : "Waiting for data"}
// //           </span>
// //           <button className="aci-btn" onClick={() => load(true)} disabled={refreshing}>
// //             <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} /> Refresh
// //           </button>
// //         </div>
// //       </header>

// //       {/* KPIs */}
// //       {!loading && (
// //         <section className="aci-kpis">
// //           <Kpi icon={<AirVent />} label="Total ACs" value={counts.total} tone="blue" />
// //           <Kpi icon={<Wifi />} label="Online" value={counts.online} tone="green" />
// //           <Kpi icon={<WifiOff />} label="Offline" value={counts.offline} tone="slate" />
// //           <Kpi icon={<AlertTriangle />} label="Abnormal" value={counts.abnormal} tone="amber" />
// //           <Kpi icon={<CircleAlert />} label="ACs with findings" value={counts.findings} tone="red" />
// //         </section>
// //       )}

// //       {/* Tabs + filters in one bar */}
// //       <section className="aci-toolbar">
// //         <nav className="aci-tabs">
// //           {TABS.map((t) => (
// //             <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
// //               {t}
// //               {t === "Alerts" && alerts.length > 0 && <b>{alerts.length}</b>}
// //             </button>
// //           ))}
// //         </nav>
// //         {tab !== "Compare" && (
// //         <div className="aci-filters">
// //           <div className="aci-search">
// //             <Search size={15} />
// //             <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search AC, model, branch" />
// //           </div>
// //           <select value={branch} onChange={(e) => setBranch(e.target.value)}>
// //             {branches.map((b) => <option key={b}>{b}</option>)}
// //           </select>
// //           <select value={status} onChange={(e) => setStatus(e.target.value)}>
// //             {STATUSES.map((s) => <option key={s}>{s}</option>)}
// //           </select>
// //         </div>
// //         )}
// //       </section>

// //       {error && (
// //         <div className="aci-error">
// //           <CircleAlert size={17} />
// //           <span>{error}</span>
// //           <button onClick={() => load()}>Try again</button>
// //         </div>
// //       )}

// //       {loading ? (
// //         <PageLoader card text="Loading AC health data…" />
// //       ) : (
// //         <>
// //           {/* ---------------- Overview ---------------- */}
// //           {tab === "Overview" && (
// //             <>
// //               <section className="aci-grid-two">
// //                 <div className="aci-card">
// //                   <h2>Fleet health</h2>
// //                   <p className="aci-sub">{filtered.length} ACs matching the current filters</p>
// //                   <div className="aci-stack">
// //                     {health.map((h) =>
// //                       h.count ? <i key={h.tone} className={h.tone} style={{ flex: h.count }} title={`${h.label}: ${h.count}`} /> : null
// //                     )}
// //                   </div>
// //                   <div className="aci-legend">
// //                     {health.map((h) => (
// //                       <div key={h.tone}>
// //                         <i className={h.tone} />
// //                         <span>{h.label}</span>
// //                         <strong>{h.count}</strong>
// //                         <small>{counts.total ? Math.round((h.count / counts.total) * 100) : 0}%</small>
// //                       </div>
// //                     ))}
// //                   </div>
// //                 </div>

// //                 <div className="aci-card">
// //                   <div className="aci-card-head">
// //                     <div>
// //                       <h2>Needs attention</h2>
// //                       {/* <p className="aci-sub">ACs with active findings</p> */}
// //                       <p className="aci-sub">
// //                         {filtered.filter((d) => d._reasons.length > 0).length} ACs with active findings
// //                       </p>
// //                     </div>
// //                     <button className="aci-link-btn" onClick={() => setTab("Alerts")}>View all</button>
// //                   </div>
// //                   {attention.length ? (
// //                     <ul className="aci-attention">
// //                       {attention.map((d) => (
// //                         <li key={d._id} onClick={() => openDevice(d._id)}>
// //                           <span className="aci-attn-icon"><AlertTriangle size={15} /></span>
// //                           <div>
// //                             <strong>{d._id}</strong>
// //                             <small>{d._reasons[0].title} · {d._branch}</small>
// //                           </div>
// //                           <ChevronRight size={16} />
// //                         </li>
// //                       ))}
// //                     </ul>
// //                   ) : (
// //                     <Empty icon={<ShieldCheck />} text="All clear. No findings right now." />
// //                   )}
// //                 </div>
// //               </section>

// //               <section className="aci-card">
// //                 <h2>AC fleet</h2>
// //                 <p className="aci-sub">{filtered.length} devices · click a row for details</p>
// //                 <DeviceTable devices={filtered} maxPower={maxPower} onSelect={openDevice} />
// //               </section>
// //             </>
// //           )}

// //           {/* ---------------- Compare ---------------- */}
// //           {tab === "Compare" && (
// //             <>
// //               <ACBenchmarking />
// //             </>
// //           )}

// //           {/* ---------------- Alerts ---------------- */}
// //           {tab === "Alerts" && (
// //             <section className="aci-card">
// //               <div className="aci-card-head">
// //                 <div>
// //                   <h2>Alerts</h2>
// //                   <p className="aci-sub">{alerts.length} ACs with findings in the latest readings</p>
// //                 </div>
// //                 <button className="aci-btn" onClick={exportAlerts} disabled={!alerts.length}>
// //                   <Download size={15} /> Export CSV
// //                 </button>
// //               </div>

// //               {alerts.length ? (
// //                 <div className="aci-table-wrap">
// //                   <table className="aci-table">
// //                     <thead>
// //                       <tr>
// //                         <th>AC</th>
// //                         <th>Location</th>
// //                         <th>Finding</th>
// //                         <th>Last reading</th>
// //                         <th />
// //                       </tr>
// //                     </thead>
// //                     <tbody>
// //                       {alerts.map((a) => (
// //                         <tr key={a.key}>
// //                           <td>
// //                             <strong>{a.device._id}</strong>
// //                             {a.device._reasons.length > 1 && <small><strong style={{ color: "#dc2626" }}>{ a.device._reasons.length} alerts</strong></small>}
// //                           </td>
// //                           <td>{a.device._location}</td>
// //                           <td className="wrap">
// //                             {a.device._reasons.map((r, i) => (
// //                               <div key={i}>
// //                                 <strong>{r.title}</strong>
// //                                 <small>{r.detail}</small>
// //                               </div>
// //                             ))}
// //                           </td>
// //                           <td>{fmtTime(a.device._at)}</td>
// //                           <td>
// //                             <button className="aci-link-btn" onClick={() => openDevice(a.device._id)}>Inspect</button>
// //                           </td>
// //                         </tr>
// //                       ))}
// //                     </tbody>
// //                   </table>
// //                 </div>
// //               ) : (
// //                 <Empty icon={<ShieldCheck />} text="No findings right now." />
// //               )}
// //             </section>
// //           )}

// //           {/* ---------------- Device details ---------------- */}
// //           {tab === "Device details" && (
// //             <>
// //               <div className="aci-card aci-picker-card">
// //                 <label>Select AC</label>
// //                 <select value={current?._id || ""} onChange={(e) => setSelectedId(e.target.value)}>
// //                   {filtered.map((d) => (
// //                     <option key={d._id} value={d._id}>{d._id} · {d._branch}</option>
// //                   ))}
// //                 </select>
// //               </div>

// //               {current ? (
// //                 <>
// //                   <section className="aci-card aci-hero">
// //                     <ScoreRing score={current._score} tone={toneOf(current._status)} />
// //                     <div className="aci-hero-text">
// //                       <h2>{current._id}</h2>
// //                       <span>{current._location}</span>
// //                       <span>{[current._brand, current._model].filter(Boolean).join(" · ") || "Model not registered"}</span>
// //                       <small>Last reading: {fmtTime(current._at)}</small>
// //                     </div>
// //                     <div className="aci-hero-status">
// //                       <StatusPill status={current._status} />
// //                       <small>{current._coverage === null ? "" : `${current._coverage}% data coverage`}</small>
// //                     </div>
// //                   </section>

// //                   <section className="aci-grid-three">
// //                     <Group icon={<Zap />} title="Electrical" tone="blue" items={[
// //                       ["Voltage", current._voltage, "V"],
// //                       ["Current", current._current, "A", 2],
// //                       ["Power", current._power, "W"],
// //                       ["Power factor", current._pf, "", 2],
// //                       ["Frequency", current._freq, "Hz"],
// //                       ["Energy counter", current._energyWh, "Wh", 0],
// //                     ]} />
// //                     <Group icon={<Thermometer />} title="Temperature & humidity" tone="teal" items={[
// //                       ["Indoor temp.", current._indoor, "°C"],
// //                       ["Outdoor temp.", current._outdoor, "°C"],
// //                       ["Indoor humidity", current._indoorHum, "%"],
// //                       ["Outdoor humidity", current._outdoorHum, "%"],
// //                     ]} />
// //                     <Group icon={<Activity />} title="Status" tone="amber" items={[
// //                       ["Relay", current._relay === null ? null : current._relay === 1 ? "ON" : "OFF", ""],
// //                       ["Alarm", current._alarm, ""],
// //                       ["Findings", current._reasons.length, ""],
// //                     ]} />
// //                   </section>

// //                   <section className="aci-card">
// //                     <h2>Findings</h2>
// //                     <p className="aci-sub">Detected from the latest reading</p>
// //                     {current._reasons.length ? (
// //                       current._reasons.map((r, i) => (
// //                         <div className="aci-finding" key={i}>
// //                           <AlertTriangle size={16} />
// //                           <div>
// //                             <strong>{r.title}</strong>
// //                             <span>{r.detail}</span>
// //                           </div>
// //                         </div>
// //                       ))
// //                     ) : (
// //                       <Empty icon={<ShieldCheck />} text="No findings. This does not guarantee the AC is defect-free." />
// //                     )}
// //                   </section>
// //                 </>
// //               ) : (
// //                 <Empty text="No AC data available." />
// //               )}
// //             </>
// //           )}
// //         </>
// //       )}

// //       {/* <footer className="aci-footer-note">
// //         Thresholds are starter values (voltage {VOLTAGE_MIN}–{VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz,
// //         power factor ≥ {PF_MIN}). A device is shown offline if its last reading is older than 2 minutes.
// //       </footer> */}
// //     </main>
// //   );
// // }

// // /* ========================================================================
// //    Small components
// //    ======================================================================== */

// // function Kpi({ icon, label, value, tone = "blue" }) {
// //   return (
// //     <article className={`aci-kpi ${tone}`}>
// //       <span className="aci-kpi-icon">{icon}</span>
// //       <div>
// //         <small>{label}</small>
// //         <strong>{value}</strong>
// //       </div>
// //     </article>
// //   );
// // }

// // // good = green, warn = amber, bad = red, grey = no data
// // const toneOf = (status) => {
// //   const s = String(status).toLowerCase();
// //   if (s === "healthy" || s === "normal") return "good";
// //   if (s.includes("offline") || s.includes("insufficient")) return "grey";
// //   if (s.includes("maintenance") || s.includes("defective")) return "bad";
// //   return "warn";
// // };

// // function StatusPill({ status }) {
// //   return (
// //     <span className={`aci-status ${toneOf(status)}`}>
// //       <i /> {status}
// //     </span>
// //   );
// // }

// // function Empty({ icon, text }) {
// //   return (
// //     <div className="aci-empty">
// //       {icon}
// //       <span>{text}</span>
// //     </div>
// //   );
// // }

// // // Circular health score (0-100). Shows "N/A" when the backend gives no score.
// // function ScoreRing({ score, tone }) {
// //   const has = score !== null && score !== undefined;
// //   return (
// //     <div className={`aci-ring ${tone}`} style={{ "--p": has ? Math.max(0, Math.min(100, score)) : 0 }}>
// //       <div>
// //         <strong>{has ? Math.round(score) : "N/A"}</strong>
// //         <small>{has ? "/100" : "no score"}</small>
// //       </div>
// //     </div>
// //   );
// // }

// // // A titled box of label/value tiles.  items: [label, value, unit, digits?]
// // function Group({ icon, title, tone, items }) {
// //   return (
// //     <div className="aci-card aci-group">
// //       <h3 className={tone}>{icon} {title}</h3>
// //       <div className="aci-tiles">
// //         {items.map(([label, value, unit, digits = 1]) => (
// //           <div key={label}>
// //             <span>{label}</span>
// //             <strong>
// //               {value === null || value === undefined
// //                 ? "—"
// //                 : typeof value === "number"
// //                   ? `${fmt(value, digits)} ${unit}`
// //                   : value}
// //             </strong>
// //           </div>
// //         ))}
// //       </div>
// //     </div>
// //   );
// // }

// // function DeviceTable({ devices, maxPower, onSelect }) {
// //   if (!devices.length) return <Empty icon={<AirVent />} text="No ACs match the current filters." />;

// //   return (
// //     <div className="aci-table-wrap">
// //       <table className="aci-table aci-clickable">
// //         <thead>
// //           <tr>
// //             <th>AC</th>
// //             <th>Location</th>
// //             <th>Status</th>
// //             <th>Voltage</th>
// //             <th>Power</th>
// //             <th>Indoor temp.</th>
// //             <th>Last reading</th>
// //           </tr>
// //         </thead>
// //         <tbody>
// //           {devices.map((d) => (
// //             <tr key={d._id} onClick={() => onSelect(d._id)}>
// //               <td>
// //                 <strong>{d._id}</strong>
// //                 <small>{[d._brand, d._model].filter(Boolean).join(" · ") || "Model not registered"}</small>
// //               </td>
// //               <td>{d._location}</td>
// //               <td><StatusPill status={d._status} /></td>
// //               <td>{fmt(d._voltage)} V</td>
// //               <td>
// //                 <div className="aci-power">
// //                   <span>{fmt(d._power)} W</span>
// //                   <i><b style={{ width: `${((d._power ?? 0) / maxPower) * 100}%` }} /></i>
// //                 </div>
// //               </td>
// //               <td>{fmt(d._indoor)} °C</td>
// //               <td>{fmtTime(d._at)}</td>
// //             </tr>
// //           ))}
// //         </tbody>
// //       </table>
// //     </div>
// //   );
// // }


// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import {
//   Activity,
//   AirVent,
//   AlertTriangle,
//   ChevronRight,
//   CircleAlert,
//   Download,
//   RefreshCw,
//   Search,
//   ShieldCheck,
//   Thermometer,
//   Wifi,
//   WifiOff,
//   Zap,
// } from "lucide-react";
// import "./ACIntelligence.css";
// import ACBenchmarking from "./ACBenchmarking";
// import PageLoader from "../../Layout/PageLoader";

// /* ========================================================================
//    Config
//    ======================================================================== */

// const API_ROOT = (
//   import.meta.env.VITE_API_BASE_URL ||
//   `http://${window.location.hostname}:8000/api`
// ).replace(/\/$/, "");

// const STALE_AFTER_MS = 120_000; // reading older than 2 min = offline
// const VOLTAGE_MIN = 234;
// const VOLTAGE_MAX = 240;
// const FREQUENCY_MIN = 49;
// const FREQUENCY_MAX = 51;
// const PF_MIN = 0.8;

// const TABS = ["Overview", "Compare", "Alerts", "Device details"];
// const STATUSES = [
//   "All statuses",
//   "Healthy",
//   "Normal",
//   "Abnormal",
//   "Maintenance Required",
//   "Offline / Unknown",
//   "Insufficient Data",
// ];

// /* ========================================================================
//    Helpers
//    ======================================================================== */

// const authHeaders = () => {
//   let token = null;
//   for (const store of [localStorage, sessionStorage]) {
//     for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
//       token = token || store.getItem(key);
//     }
//   }
//   return {
//     Accept: "application/json",
//     ...(token
//       ? { Authorization: /^(Token|Bearer)\s/i.test(token) ? token : `Token ${token}` }
//       : {}),
//   };
// };

// // First non-empty value among the given keys.
// const first = (obj, keys) => {
//   for (const k of keys) {
//     const v = obj?.[k];
//     if (v !== undefined && v !== null && v !== "") return v;
//   }
//   return null;
// };

// const num = (v) =>
//   v === null || v === undefined || v === "" || !Number.isFinite(Number(v))
//     ? null
//     : Number(v);

// const getTime = (row) => {
//   const raw = first(row, ["timestamp", "recorded_at", "created_at", "datetime", "time", "ts"]);
//   if (raw === null) return null;
//   const d = typeof raw === "number" ? new Date(raw > 1e12 ? raw : raw * 1000) : new Date(raw);
//   return Number.isNaN(d.getTime()) ? null : d;
// };

// const ID_KEYS = ["ac_id", "device_id", "device_name"];
// const deviceId = (row) => String(first(row, [...ID_KEYS, "name", "id"]) ?? "Unknown device");

// // Pull the list of rows out of whatever envelope the API returns.
// const unwrapRows = (payload, depth = 0) => {
//   if (Array.isArray(payload)) return payload.filter((x) => x && typeof x === "object");
//   if (!payload || typeof payload !== "object" || depth > 5) return [];

//   for (const key of ["data", "results", "records", "devices", "items", "ac_data", "telemetry", "latest", "payload"]) {
//     const v = payload[key];
//     if (Array.isArray(v)) return v.filter((x) => x && typeof x === "object");
//     if (v && typeof v === "object") {
//       const nested = unwrapRows(v, depth + 1);
//       if (nested.length) return nested;
//       if (first(v, ID_KEYS)) return [v];
//     }
//   }
//   if (first(payload, ID_KEYS)) return [payload];

//   const values = Object.values(payload).filter((x) => x && typeof x === "object");
//   return values.some((x) => first(x, ID_KEYS)) ? values : [];
// };

// const fmt = (v, digits = 1) =>
//   v === null || v === undefined
//     ? "—"
//     : Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits });

// const fmtTime = (d) =>
//   d ? d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

// // "lat,lon" as a string (stable for effect dependencies), or "" if not saved.
// const getCoords = (row) => {
//   const lat = num(first(row, ["latitude", "lat", "branch_latitude"]));
//   const lon = num(first(row, ["longitude", "lon", "branch_longitude"]));
//   return lat === null || lon === null ? "" : `${lat},${lon}`;
// };

// /* ========================================================================
//    Turn one raw API row into what the page needs
//    ======================================================================== */

// function normalizeDevice(source) {
//   const row = { ...source, ...(source?.telemetry || source?.latest_data || source?.latest || {}) };

//   const v = num(first(row, ["voltage", "Voltage"]));
//   const current = num(first(row, ["current", "Current"]));
//   const power = num(first(row, ["power", "active_power", "power_w"]));
//   const freq = num(first(row, ["frequency", "Frequency"]));
//   const pf = num(first(row, ["power_factor", "pf"]));
//   const alarm = num(first(row, ["alarm_status", "alarm", "fault_status"]));

//   const at = getTime(row);
//   const online = at !== null && Date.now() - at.getTime() <= STALE_AFTER_MS;

//   // Findings: use the backend's reasons if present, otherwise simple local rules.
//   let reasons = [];
//   if (Array.isArray(source?.reasons)) {
//     reasons = source.reasons.map((d) => ({ title: "Health finding", detail: String(d) }));
//   } else if (online) {
//     if (v !== null && (v < VOLTAGE_MIN || v > VOLTAGE_MAX))
//       reasons.push({ title: v < VOLTAGE_MIN ? "Low voltage" : "High voltage", detail: `${fmt(v)} V (range ${VOLTAGE_MIN}–${VOLTAGE_MAX} V)` });
//     if (freq !== null && (freq < FREQUENCY_MIN || freq > FREQUENCY_MAX))
//       reasons.push({ title: "Frequency deviation", detail: `${fmt(freq)} Hz (range ${FREQUENCY_MIN}–${FREQUENCY_MAX} Hz)` });
//     if (pf !== null && pf < PF_MIN && (current ?? 0) > 0.2)
//       reasons.push({ title: "Low power factor", detail: `${fmt(pf, 2)} (minimum ${PF_MIN})` });
//     if (alarm !== null && alarm !== 0)
//       reasons.push({ title: "Device alarm", detail: `Alarm status: ${alarm}` });
//   }

//   const status =
//     first(source, ["health_status"]) ||
//     (!online ? "Offline / Unknown" : reasons.length ? "Abnormal" : "Insufficient Data");

//   return {
//     ...row,
//     _id: deviceId(row),
//     _branch: first(row, ["branch_name", "branch"]) || "Unassigned branch",
//     _location:
//       [first(row, ["branch_name", "branch"]), first(row, ["floor_name", "floor"]), first(row, ["room_name", "room"])]
//         .filter(Boolean)
//         .join(" · ") || "Location not assigned",
//     _brand: first(row, ["manufacturer", "brand", "make"]),
//     _model: first(row, ["model_number", "model", "ac_model"]),
//     _at: at,
//     _online: online,
//     _status: status,
//     _reasons: reasons,
//     _score: num(source?.health_score),
//     _coverage: num(source?.score_coverage_percent),
//     // readings
//     _voltage: v,
//     _current: current,
//     _power: power,
//     _energyWh: num(first(row, ["energy", "energy_wh", "energy_consumption"])),
//     _freq: freq,
//     _pf: pf,
//     _indoor: num(first(row, ["indoor_temperature", "temperature", "indoor_temp"])),
//     _outdoor: num(first(row, ["outdoor_temperature", "outdoor_temp"])),
//     _indoorHum: num(first(row, ["indoor_humidity", "humidity"])),
//     _outdoorHum: num(first(row, ["outdoor_humidity"])),
//     _relay: num(first(row, ["relay", "ac_status", "status_relay"])),
//     _alarm: alarm,
//   };
// }

// /* ========================================================================
//    Page
//    ======================================================================== */

// export default function ACIntelligence() {
//   const [rows, setRows] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [error, setError] = useState("");
//   const [lastUpdated, setLastUpdated] = useState(null);

//   const [tab, setTab] = useState("Overview");
//   const [search, setSearch] = useState("");
//   const [branch, setBranch] = useState("All branches");
//   const [status, setStatus] = useState("All statuses");
//   const [selectedId, setSelectedId] = useState("");
//   const [compareIds, setCompareIds] = useState([]);

//   /* ---------- load data (tries each endpoint until one returns rows) ---------- */
//   const load = useCallback(async (_background = false) => {
//     // Keep the page loader visible for every API request, including refreshes.
//     setLoading(true);
//     setRefreshing(true);
//     setError("");
//     try {
//       let found = [];
//       let lastError = null;
//       for (const path of ["/ac-health/", "/ac-data/with-location/", "/ac-data/latest/", "/ac-data/"]) {
//         try {
//           const res = await fetch(API_ROOT + path, { headers: authHeaders(), cache: "no-store" });
//           const body = await res.json().catch(() => null);
//           if (!res.ok) {
//             lastError = new Error(body?.message || body?.detail || `Request failed (${res.status}).`);
//             continue;
//           }
//           found = unwrapRows(body);
//           if (found.length) break;
//         } catch (e) {
//           lastError = e;
//         }
//       }
//       if (!found.length && lastError) throw lastError;
//       setRows(found);
//       setLastUpdated(new Date());
//     } catch (e) {
//       setError(e.message || "Unable to load AC data.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     load();
//     const t = setInterval(() => load(true), 30_000);
//     return () => clearInterval(t);
//   }, [load]);

//   /* ---------- derived data ---------- */
//   // Latest row per AC.
//   const devices = useMemo(() => {
//     const latest = new Map();
//     rows.forEach((r) => {
//       const id = deviceId(r);
//       const old = latest.get(id);
//       if (!old || (getTime(r)?.getTime() ?? 0) >= (getTime(old)?.getTime() ?? 0)) latest.set(id, r);
//     });
//     return [...latest.values()].map(normalizeDevice).sort((a, b) => a._id.localeCompare(b._id));
//   }, [rows]);

//   const branches = useMemo(
//     () => ["All branches", ...new Set(devices.map((d) => d._branch))],
//     [devices]
//   );

//   const filtered = useMemo(() => {
//     const q = search.trim().toLowerCase();
//     return devices.filter(
//       (d) =>
//         (branch === "All branches" || d._branch === branch) &&
//         (status === "All statuses" || d._status === status) &&
//         (!q || [d._id, d._location, d._brand, d._model].filter(Boolean).join(" ").toLowerCase().includes(q))
//     );
//   }, [devices, search, branch, status]);

//   const alerts = useMemo(
//     () => filtered.filter((d) => d._reasons.length > 0).map((d) => ({ device: d, key: d._id })), // one alert per AC
//     [filtered]
//   );

//   const counts = {
//     total: devices.length,
//     online: devices.filter((d) => d._online).length,
//     offline: devices.filter((d) => !d._online).length,
//     abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
//     findings: devices.filter((d) => d._reasons.length > 0).length, // ACs, not total findings
//   };

//   const current = devices.find((d) => d._id === selectedId) || filtered[0] || null;
//   const compared = devices.filter((d) => compareIds.includes(d._id));

//   /* ---------- outdoor weather for the selected AC ---------- */
//   const [weather, setWeather] = useState({ id: "", temp: null, humidity: null, note: "" });
//   const weatherId = tab === "Device details" ? current?._id : undefined;
//   // Only call the weather service when the AC itself sent no outdoor reading.
//   const needsWeather = Boolean(weatherId) && (current._outdoor === null || current._outdoorHum === null);
//   const ownCoords = getCoords(current);

//   useEffect(() => {
//     if (!needsWeather) return undefined;
//     const controller = new AbortController();
//     const done = (temp, humidity, note) => setWeather({ id: weatherId, temp, humidity, note });

//     (async () => {
//       try {
//         let coords = ownCoords;
//         if (!coords) {
//           const res = await fetch(`${API_ROOT}/ac-data/with-location/`, { headers: authHeaders(), signal: controller.signal });
//           if (!res.ok) throw new Error(`Location request failed (${res.status}).`);
//           coords = unwrapRows(await res.json())
//             .filter((r) => deviceId(r) === weatherId)
//             .map(getCoords)
//             .find(Boolean);
//         }
//         if (!coords) return done(null, null, "No latitude/longitude saved for this AC's branch.");

//         const [latitude, longitude] = coords.split(",");
//         const params = new URLSearchParams({ latitude, longitude, current: "temperature_2m,relative_humidity_2m" });
//         const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal });
//         if (!res.ok) throw new Error(`Weather request failed (${res.status}).`);
//         const now = (await res.json())?.current;
//         done(num(now?.temperature_2m), num(now?.relative_humidity_2m), "Outdoor values are from local weather (Open-Meteo), not an AC sensor.");
//       } catch (e) {
//         if (e.name !== "AbortError") done(null, null, e.message || "Unable to load weather.");
//       }
//     })();

//     return () => controller.abort();
//   }, [weatherId, needsWeather, ownCoords]);

//   const local = needsWeather && weather.id === weatherId ? weather : null;

//   /* ---------- actions ---------- */
//   const openDevice = (id) => {
//     setSelectedId(id);
//     setTab("Device details");
//   };

//   const toggleCompare = (id) =>
//     setCompareIds((old) =>
//       old.includes(id) ? old.filter((x) => x !== id) : old.length < 6 ? [...old, id] : old
//     );

//   const exportAlerts = () => {
//     const lines = [
//       ["AC ID", "Branch", "Location", "Finding", "Details", "Last reading"],
//       ...alerts.map(({ device: d }) => [
//         d._id,
//         d._branch,
//         d._location,
//         [...new Set(d._reasons.map((r) => r.title))].join("; "),
//         d._reasons.map((r) => r.detail).join(" | "),
//         fmtTime(d._at),
//       ]),
//     ];
//     const csv = lines.map((l) => l.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
//     const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "ac-alerts.csv";
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   /* ---------- extra numbers for the Overview ---------- */
//   // Fleet health follows the same filtered device list as the dropdowns above.
//   // This keeps the chart, its percentages, and the fleet table in sync.
//   const health = ["good", "warn", "bad", "grey"].map((tone) => ({
//     tone,
//     label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
//     count: filtered.filter((d) => toneOf(d._status) === tone).length,
//   }));
//   const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
//   // const attention = devices.filter((d) => d._reasons.length).slice(0, 5);
//   const attention = filtered
//     .filter((d) => d._reasons.length > 0)
//     .slice(0, 5);

//   /* ---------- render ---------- */
//   return (
//     <main className="aci-page">
//       <header className="aci-header">
//         <div>
//           <h1>AC Intelligence</h1>
//           <p>Check AC health, find problems and compare units.</p>
//         </div>
//         <div className="aci-header-actions">
//           <span className="aci-updated">
//             <i className="aci-live-dot" />
//             {lastUpdated
//               ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
//               : "Waiting for data"}
//           </span>
//           <button className="aci-btn" onClick={() => load(true)} disabled={refreshing}>
//             <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} /> Refresh
//           </button>
//         </div>
//       </header>

//       {/* KPIs */}
//       {!loading && (
//         <section className="aci-kpis">
//           <Kpi icon={<AirVent />} label="Total ACs" value={counts.total} tone="blue" />
//           <Kpi icon={<Wifi />} label="Online" value={counts.online} tone="green" />
//           <Kpi icon={<WifiOff />} label="Offline" value={counts.offline} tone="slate" />
//           <Kpi icon={<AlertTriangle />} label="Abnormal" value={counts.abnormal} tone="amber" />
//           <Kpi icon={<CircleAlert />} label="ACs with findings" value={counts.findings} tone="red" />
//         </section>
//       )}

//       {/* Tabs + filters in one bar */}
//       <section className="aci-toolbar">
//         <nav className="aci-tabs">
//           {TABS.map((t) => (
//             <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
//               {t}
//               {t === "Alerts" && alerts.length > 0 && <b>{alerts.length}</b>}
//             </button>
//           ))}
//         </nav>
//         {tab !== "Compare" && (
//         <div className="aci-filters">
//           <div className="aci-search">
//             <Search size={15} />
//             <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search AC, model, branch" />
//           </div>
//           <select value={branch} onChange={(e) => setBranch(e.target.value)}>
//             {branches.map((b) => <option key={b}>{b}</option>)}
//           </select>
//           <select value={status} onChange={(e) => setStatus(e.target.value)}>
//             {STATUSES.map((s) => <option key={s}>{s}</option>)}
//           </select>
//         </div>
//         )}
//       </section>

//       {error && (
//         <div className="aci-error">
//           <CircleAlert size={17} />
//           <span>{error}</span>
//           <button onClick={() => load()}>Try again</button>
//         </div>
//       )}

//       {loading ? (
//         <PageLoader card text="Loading AC health data…" />
//       ) : (
//         <>
//           {/* ---------------- Overview ---------------- */}
//           {tab === "Overview" && (
//             <>
//               <section className="aci-grid-two">
//                 <div className="aci-card">
//                   <h2>Fleet health</h2>
//                   <p className="aci-sub">{filtered.length} ACs matching the current filters</p>
//                   <div className="aci-stack">
//                     {health.map((h) =>
//                       h.count ? <i key={h.tone} className={h.tone} style={{ flex: h.count }} title={`${h.label}: ${h.count}`} /> : null
//                     )}
//                   </div>
//                   <div className="aci-legend">
//                     {health.map((h) => (
//                       <div key={h.tone}>
//                         <i className={h.tone} />
//                         <span>{h.label}</span>
//                         <strong>{h.count}</strong>
//                         <small>{counts.total ? Math.round((h.count / counts.total) * 100) : 0}%</small>
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//                 <div className="aci-card">
//                   <div className="aci-card-head">
//                     <div>
//                       <h2>Needs attention</h2>
//                       {/* <p className="aci-sub">ACs with active findings</p> */}
//                       <p className="aci-sub">
//                         {filtered.filter((d) => d._reasons.length > 0).length} ACs with active findings
//                       </p>
//                     </div>
//                     <button className="aci-link-btn" onClick={() => setTab("Alerts")}>View all</button>
//                   </div>
//                   {attention.length ? (
//                     <ul className="aci-attention">
//                       {attention.map((d) => (
//                         <li key={d._id} onClick={() => openDevice(d._id)}>
//                           <span className="aci-attn-icon"><AlertTriangle size={15} /></span>
//                           <div>
//                             <strong>{d._id}</strong>
//                             <small>{d._reasons[0].title} · {d._branch}</small>
//                           </div>
//                           <ChevronRight size={16} />
//                         </li>
//                       ))}
//                     </ul>
//                   ) : (
//                     <Empty icon={<ShieldCheck />} text="All clear. No findings right now." />
//                   )}
//                 </div>
//               </section>

//               <section className="aci-card">
//                 <h2>AC fleet</h2>
//                 <p className="aci-sub">{filtered.length} devices · click a row for details</p>
//                 <DeviceTable devices={filtered} maxPower={maxPower} onSelect={openDevice} />
//               </section>
//             </>
//           )}

//           {/* ---------------- Compare ---------------- */}
//           {tab === "Compare" && (
//             <>
//               <ACBenchmarking />

//               {/* <section className="aci-card">
//                 <div className="aci-card-head">
//                   <div>
//                     <h2>Compare ACs side by side</h2>
//                     <p className="aci-sub">Pick 2 to 6 devices · {compareIds.length}/6 selected</p>
//                   </div>
//                   {compareIds.length > 0 && (
//                     <button className="aci-link-btn" onClick={() => setCompareIds([])}>Clear</button>
//                   )}
//                 </div>

//                 <div className="aci-pick-grid">
//                   {filtered.map((d) => (
//                     <label key={d._id} className={`aci-pick ${compareIds.includes(d._id) ? "selected" : ""}`}>
//                       <input
//                         type="checkbox"
//                         checked={compareIds.includes(d._id)}
//                         onChange={() => toggleCompare(d._id)}
//                         disabled={!compareIds.includes(d._id) && compareIds.length >= 6}
//                       />
//                       <span>
//                         <strong>{d._id}</strong>
//                         <small>{[d._brand, d._model].filter(Boolean).join(" · ") || d._branch}</small>
//                       </span>
//                     </label>
//                   ))}
//                 </div>

//                 {compared.length >= 2 ? (
//                   <div className="aci-table-wrap">
//                     <table className="aci-table">
//                       <thead>
//                         <tr>
//                           <th>Parameter</th>
//                           {compared.map((d) => <th key={d._id}>{d._id}</th>)}
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {[
//                           ["Brand / model", (d) => [d._brand, d._model].filter(Boolean).join(" · ") || "—"],
//                           ["Status", (d) => <StatusPill status={d._status} />],
//                           ["Voltage", (d) => `${fmt(d._voltage)} V`],
//                           ["Current", (d) => `${fmt(d._current, 2)} A`],
//                           // lower power / current is better for the same kind of AC
//                           ["Power", (d) => `${fmt(d._power)} W`, "_power"],
//                           ["Energy counter", (d) => `${fmt(d._energyWh, 0)} Wh`],
//                           ["Power factor", (d) => fmt(d._pf, 2)],
//                           ["Indoor temp.", (d) => `${fmt(d._indoor)} °C`],
//                           ["Outdoor temp.", (d) => `${fmt(d._outdoor)} °C`],
//                           ["Findings", (d) => d._reasons.length, "_findings"],
//                         ].map(([label, get, key]) => {
//                           const vals = compared.map((d) => (key === "_findings" ? d._reasons.length : d[key]));
//                           const nums = vals.filter((v) => v !== null && v !== undefined);
//                           const lo = Math.min(...nums);
//                           const hi = Math.max(...nums);
//                           return (
//                             <tr key={label}>
//                               <th>{label}</th>
//                               {compared.map((d, i) => (
//                                 <td
//                                   key={d._id}
//                                   className={key && nums.length > 1 && lo !== hi ? (vals[i] === lo ? "best" : vals[i] === hi ? "worst" : "") : ""}
//                                 >
//                                   {get(d)}
//                                 </td>
//                               ))}
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 ) : (
//                   <Empty icon={<Activity />} text="Select at least two ACs to compare." />
//                 )}
//                 <p className="aci-note">Green = lowest, red = highest. Compare ACs of the same model and tonnage for a fair result.</p>
//               </section> */}
//             </>
//           )}

//           {/* ---------------- Alerts ---------------- */}
//           {tab === "Alerts" && (
//             <section className="aci-card">
//               <div className="aci-card-head">
//                 <div>
//                   <h2>Alerts</h2>
//                   <p className="aci-sub">{alerts.length} ACs with findings in the latest readings</p>
//                 </div>
//                 <button className="aci-btn" onClick={exportAlerts} disabled={!alerts.length}>
//                   <Download size={15} /> Export CSV
//                 </button>
//               </div>

//               {alerts.length ? (
//                 <div className="aci-table-wrap">
//                   <table className="aci-table">
//                     <thead>
//                       <tr>
//                         <th>AC</th>
//                         <th>Location</th>
//                         <th>Finding</th>
//                         <th>Last reading</th>
//                         <th />
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {alerts.map((a) => (
//                         <tr key={a.key}>
//                           <td>
//                             <strong>{a.device._id}</strong>
//                             {a.device._reasons.length > 1 && <small><strong style={{ color: "#dc2626" }}>{a.device._reasons.length} alerts</strong></small>}
//                           </td>
//                           <td>{a.device._location}</td>
//                           <td className="wrap">
//                             {a.device._reasons.map((r, i) => (
//                               <div key={i}>
//                                 <strong>{r.title}</strong>
//                                 <small>{r.detail}</small>
//                               </div>
//                             ))}
//                           </td>
//                           <td>{fmtTime(a.device._at)}</td>
//                           <td>
//                             <button className="aci-link-btn" onClick={() => openDevice(a.device._id)}>Inspect</button>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               ) : (
//                 <Empty icon={<ShieldCheck />} text="No findings right now." />
//               )}
//             </section>
//           )}

//           {/* ---------------- Device details ---------------- */}
//           {tab === "Device details" && (
//             <>
//               <div className="aci-card aci-picker-card">
//                 <label>Select AC</label>
//                 <select value={current?._id || ""} onChange={(e) => setSelectedId(e.target.value)}>
//                   {filtered.map((d) => (
//                     <option key={d._id} value={d._id}>{d._id} · {d._branch}</option>
//                   ))}
//                 </select>
//               </div>

//               {current ? (
//                 <>
//                   <section className="aci-card aci-hero">
//                     <ScoreRing score={current._score} tone={toneOf(current._status)} />
//                     <div className="aci-hero-text">
//                       <h2>{current._id}</h2>
//                       <span>{current._location}</span>
//                       <span>{[current._brand, current._model].filter(Boolean).join(" · ") || "Model not registered"}</span>
//                       <small>Last reading: {fmtTime(current._at)}</small>
//                     </div>
//                     <div className="aci-hero-status">
//                       <StatusPill status={current._status} />
//                       <small>{current._coverage === null ? "" : `${current._coverage}% data coverage`}</small>
//                     </div>
//                   </section>

//                   <section className="aci-grid-three">
//                     <Group icon={<Zap />} title="Electrical" tone="blue" items={[
//                       ["Voltage", current._voltage, "V"],
//                       ["Current", current._current, "A", 2],
//                       ["Power", current._power, "W"],
//                       ["Power factor", current._pf, "", 2],
//                       ["Frequency", current._freq, "Hz"],
//                       ["Energy counter", current._energyWh, "Wh", 0],
//                     ]} />
//                     <Group icon={<Thermometer />} title="Temperature & humidity" tone="teal" items={[
//                       ["Indoor temp.", current._indoor, "°C"],
//                       ["Outdoor temp.", current._outdoor ?? local?.temp, "°C"],
//                       ["Indoor humidity", current._indoorHum, "%"],
//                       ["Outdoor humidity", current._outdoorHum ?? local?.humidity, "%"],
//                     ]} />
//                     <Group icon={<Activity />} title="Status" tone="amber" items={[
//                       ["Relay", current._relay === null ? null : current._relay === 1 ? "ON" : "OFF", ""],
//                       ["Alarm", current._alarm, ""],
//                       ["Findings", current._reasons.length, ""],
//                     ]} />
//                   </section>
//                   {local?.note && <p className="aci-sub">{local.note}</p>}

//                   <section className="aci-card">
//                     <h2>Findings</h2>
//                     <p className="aci-sub">Detected from the latest reading</p>
//                     {current._reasons.length ? (
//                       current._reasons.map((r, i) => (
//                         <div className="aci-finding" key={i}>
//                           <AlertTriangle size={16} />
//                           <div>
//                             <strong>{r.title}</strong>
//                             <span>{r.detail}</span>
//                           </div>
//                         </div>
//                       ))
//                     ) : (
//                       <Empty icon={<ShieldCheck />} text="No findings. This does not guarantee the AC is defect-free." />
//                     )}
//                   </section>
//                 </>
//               ) : (
//                 <Empty text="No AC data available." />
//               )}
//             </>
//           )}
//         </>
//       )}

//       {/* <footer className="aci-footer-note">
//         Thresholds are starter values (voltage {VOLTAGE_MIN}–{VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz,
//         power factor ≥ {PF_MIN}). A device is shown offline if its last reading is older than 2 minutes.
//       </footer> */}
//     </main>
//   );
// }

// /* ========================================================================
//    Small components
//    ======================================================================== */

// function Kpi({ icon, label, value, tone = "blue" }) {
//   return (
//     <article className={`aci-kpi ${tone}`}>
//       <span className="aci-kpi-icon">{icon}</span>
//       <div>
//         <small>{label}</small>
//         <strong>{value}</strong>
//       </div>
//     </article>
//   );
// }

// // good = green, warn = amber, bad = red, grey = no data
// const toneOf = (status) => {
//   const s = String(status).toLowerCase();
//   if (s === "healthy" || s === "normal") return "good";
//   if (s.includes("offline") || s.includes("insufficient")) return "grey";
//   if (s.includes("maintenance") || s.includes("defective")) return "bad";
//   return "warn";
// };

// function StatusPill({ status }) {
//   return (
//     <span className={`aci-status ${toneOf(status)}`}>
//       <i /> {status}
//     </span>
//   );
// }

// function Empty({ icon, text }) {
//   return (
//     <div className="aci-empty">
//       {icon}
//       <span>{text}</span>
//     </div>
//   );
// }

// // Circular health score (0-100). Shows "N/A" when the backend gives no score.
// function ScoreRing({ score, tone }) {
//   const has = score !== null && score !== undefined;
//   return (
//     <div className={`aci-ring ${tone}`} style={{ "--p": has ? Math.max(0, Math.min(100, score)) : 0 }}>
//       <div>
//         <strong>{has ? Math.round(score) : "N/A"}</strong>
//         <small>{has ? "/100" : "no score"}</small>
//       </div>
//     </div>
//   );
// }

// // A titled box of label/value tiles.  items: [label, value, unit, digits?]
// function Group({ icon, title, tone, items }) {
//   return (
//     <div className="aci-card aci-group">
//       <h3 className={tone}>{icon} {title}</h3>
//       <div className="aci-tiles">
//         {items.map(([label, value, unit, digits = 1]) => (
//           <div key={label}>
//             <span>{label}</span>
//             <strong>
//               {value === null || value === undefined
//                 ? "—"
//                 : typeof value === "number"
//                   ? `${fmt(value, digits)} ${unit}`
//                   : value}
//             </strong>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// function DeviceTable({ devices, maxPower, onSelect }) {
//   if (!devices.length) return <Empty icon={<AirVent />} text="No ACs match the current filters." />;

//   return (
//     <div className="aci-table-wrap">
//       <table className="aci-table aci-clickable">
//         <thead>
//           <tr>
//             <th>AC</th>
//             <th>Location</th>
//             <th>Status</th>
//             <th>Voltage</th>
//             <th>Power</th>
//             <th>Indoor temp.</th>
//             <th>Last reading</th>
//           </tr>
//         </thead>
//         <tbody>
//           {devices.map((d) => (
//             <tr key={d._id} onClick={() => onSelect(d._id)}>
//               <td>
//                 <strong>{d._id}</strong>
//                 <small>{[d._brand, d._model].filter(Boolean).join(" · ") || "Model not registered"}</small>
//               </td>
//               <td>{d._location}</td>
//               <td><StatusPill status={d._status} /></td>
//               <td>{fmt(d._voltage)} V</td>
//               <td>
//                 <div className="aci-power">
//                   <span>{fmt(d._power)} W</span>
//                   <i><b style={{ width: `${((d._power ?? 0) / maxPower) * 100}%` }} /></i>
//                 </div>
//               </td>
//               <td>{fmt(d._indoor)} °C</td>
//               <td>{fmtTime(d._at)}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }



import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AirVent,
  AlertTriangle,
  ChevronRight,
  CircleAlert,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  Thermometer,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import "./ACIntelligence.css";
import ACBenchmarking from "./ACBenchmarking";
import PageLoader from "../../Layout/PageLoader";

/* ========================================================================
   Config
   ======================================================================== */

const API_ROOT = (
  import.meta.env.VITE_API_BASE_URL ||
  `http://${window.location.hostname}:8000/api`
).replace(/\/$/, "");

const STALE_AFTER_MS = 120_000; // reading older than 2 min = offline
const VOLTAGE_MIN = 234;
const VOLTAGE_MAX = 240;
const FREQUENCY_MIN = 49;
const FREQUENCY_MAX = 51;
const PF_MIN = 0.8;

const TABS = ["Overview", "Compare", "Alerts", "Device details"];
const STATUSES = [
  "All statuses",
  "Healthy",
  "Normal",
  "Abnormal",
  "Maintenance Required",
  "Offline / Unknown",
  "Insufficient Data",
];

/* ========================================================================
   Helpers
   ======================================================================== */

const authHeaders = () => {
  let token = null;
  for (const store of [localStorage, sessionStorage]) {
    for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
      token = token || store.getItem(key);
    }
  }
  return {
    Accept: "application/json",
    ...(token
      ? { Authorization: /^(Token|Bearer)\s/i.test(token) ? token : `Token ${token}` }
      : {}),
  };
};

// First non-empty value among the given keys.
const first = (obj, keys) => {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return null;
};

const num = (v) =>
  v === null || v === undefined || v === "" || !Number.isFinite(Number(v))
    ? null
    : Number(v);

const getTime = (row) => {
  const raw = first(row, ["timestamp", "recorded_at", "created_at", "datetime", "time", "ts"]);
  if (raw === null) return null;
  const d = typeof raw === "number" ? new Date(raw > 1e12 ? raw : raw * 1000) : new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
};

const ID_KEYS = ["ac_id", "device_id", "device_name"];
const deviceId = (row) => String(first(row, [...ID_KEYS, "name", "id"]) ?? "Unknown device");

// Pull the list of rows out of whatever envelope the API returns.
const unwrapRows = (payload, depth = 0) => {
  if (Array.isArray(payload)) return payload.filter((x) => x && typeof x === "object");
  if (!payload || typeof payload !== "object" || depth > 5) return [];

  for (const key of ["data", "results", "records", "devices", "items", "ac_data", "telemetry", "latest", "payload"]) {
    const v = payload[key];
    if (Array.isArray(v)) return v.filter((x) => x && typeof x === "object");
    if (v && typeof v === "object") {
      const nested = unwrapRows(v, depth + 1);
      if (nested.length) return nested;
      if (first(v, ID_KEYS)) return [v];
    }
  }
  if (first(payload, ID_KEYS)) return [payload];

  const values = Object.values(payload).filter((x) => x && typeof x === "object");
  return values.some((x) => first(x, ID_KEYS)) ? values : [];
};

const fmt = (v, digits = 1) =>
  v === null || v === undefined
    ? "—"
    : Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits });

const fmtTime = (d) =>
  d ? d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

// "lat,lon" as a string (stable for effect dependencies), or "" if not saved.
const getCoords = (row) => {
  const lat = num(first(row, ["latitude", "lat", "branch_latitude"]));
  const lon = num(first(row, ["longitude", "lon", "branch_longitude"]));
  return lat === null || lon === null ? "" : `${lat},${lon}`;
};

/* ========================================================================
   Turn one raw API row into what the page needs
   ======================================================================== */

function normalizeDevice(source) {
  const row = { ...source, ...(source?.telemetry || source?.latest_data || source?.latest || {}) };

  const v = num(first(row, ["voltage", "Voltage"]));
  const current = num(first(row, ["current", "Current"]));
  const power = num(first(row, ["power", "active_power", "power_w"]));
  const freq = num(first(row, ["frequency", "Frequency"]));
  const pf = num(first(row, ["power_factor", "pf"]));
  const alarm = num(first(row, ["alarm_status", "alarm", "fault_status"]));

  const at = getTime(row);
  const online = at !== null && Date.now() - at.getTime() <= STALE_AFTER_MS;

  // Findings: use the backend's reasons if present, otherwise simple local rules.
  let reasons = [];
  if (Array.isArray(source?.reasons)) {
    reasons = source.reasons.map((d) => ({ title: "Health finding", detail: String(d) }));
  } else if (online) {
    if (v !== null && (v < VOLTAGE_MIN || v > VOLTAGE_MAX))
      reasons.push({ title: v < VOLTAGE_MIN ? "Low voltage" : "High voltage", detail: `${fmt(v)} V (range ${VOLTAGE_MIN}–${VOLTAGE_MAX} V)` });
    if (freq !== null && (freq < FREQUENCY_MIN || freq > FREQUENCY_MAX))
      reasons.push({ title: "Frequency deviation", detail: `${fmt(freq)} Hz (range ${FREQUENCY_MIN}–${FREQUENCY_MAX} Hz)` });
    if (pf !== null && pf < PF_MIN && (current ?? 0) > 0.2)
      reasons.push({ title: "Low power factor", detail: `${fmt(pf, 2)} (minimum ${PF_MIN})` });
    if (alarm !== null && alarm !== 0)
      reasons.push({ title: "Device alarm", detail: `Alarm status: ${alarm}` });
  }

  const status =
    first(source, ["health_status"]) ||
    (!online ? "Offline / Unknown" : reasons.length ? "Abnormal" : "Insufficient Data");

  return {
    ...row,
    _id: deviceId(row),
    _branch: first(row, ["branch_name", "branch"]) || "Unassigned branch",
    _location:
      [first(row, ["branch_name", "branch"]), first(row, ["floor_name", "floor"]), first(row, ["room_name", "room"])]
        .filter(Boolean)
        .join(" · ") || "Location not assigned",
    _brand: first(row, ["manufacturer", "brand", "make"]),
    _model: first(row, ["model_number", "model", "ac_model"]),
    _at: at,
    _online: online,
    _status: status,
    _reasons: reasons,
    _score: num(source?.health_score),
    _coverage: num(source?.score_coverage_percent),
    // readings
    _voltage: v,
    _current: current,
    _power: power,
    _energyWh: num(first(row, ["energy", "energy_wh", "energy_consumption"])),
    _freq: freq,
    _pf: pf,
    _indoor: num(first(row, ["indoor_temperature", "temperature", "indoor_temp"])),
    _outdoor: num(first(row, ["outdoor_temperature", "outdoor_temp"])),
    _indoorHum: num(first(row, ["indoor_humidity", "humidity"])),
    _outdoorHum: num(first(row, ["outdoor_humidity"])),
    _relay: num(first(row, ["relay", "ac_status", "status_relay"])),
    _alarm: alarm,
  };
}

/* ========================================================================
   Page
   ======================================================================== */

export default function ACIntelligence() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const [tab, setTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("All branches");
  const [status, setStatus] = useState("All statuses");
  const [selectedId, setSelectedId] = useState("");
  const [compareIds, setCompareIds] = useState([]);

  /* ---------- load data (tries each endpoint until one returns rows) ---------- */
  const load = useCallback(async (_background = false) => {
    // Keep the page loader visible for every API request, including refreshes.
    setLoading(true);
    setRefreshing(true);
    setError("");
    try {
      let found = [];
      let lastError = null;
      for (const path of ["/ac-health/", "/ac-data/with-location/", "/ac-data/latest/", "/ac-data/"]) {
        try {
          const res = await fetch(API_ROOT + path, { headers: authHeaders(), cache: "no-store" });
          const body = await res.json().catch(() => null);
          if (!res.ok) {
            lastError = new Error(body?.message || body?.detail || `Request failed (${res.status}).`);
            continue;
          }
          found = unwrapRows(body);
          if (found.length) break;
        } catch (e) {
          lastError = e;
        }
      }
      if (!found.length && lastError) throw lastError;
      setRows(found);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message || "Unable to load AC data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), 30_000);
    return () => clearInterval(t);
  }, [load]);

  /* ---------- derived data ---------- */
  // Latest row per AC.
  const devices = useMemo(() => {
    const latest = new Map();
    rows.forEach((r) => {
      const id = deviceId(r);
      const old = latest.get(id);
      if (!old || (getTime(r)?.getTime() ?? 0) >= (getTime(old)?.getTime() ?? 0)) latest.set(id, r);
    });
    return [...latest.values()].map(normalizeDevice).sort((a, b) => a._id.localeCompare(b._id));
  }, [rows]);

  const branches = useMemo(
    () => ["All branches", ...new Set(devices.map((d) => d._branch))],
    [devices]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return devices.filter(
      (d) =>
        (branch === "All branches" || d._branch === branch) &&
        (status === "All statuses" || d._status === status) &&
        (!q || [d._id, d._location, d._brand, d._model].filter(Boolean).join(" ").toLowerCase().includes(q))
    );
  }, [devices, search, branch, status]);

  const alerts = useMemo(
    () => filtered.filter((d) => d._reasons.length > 0).map((d) => ({ device: d, key: d._id })), // one alert per AC
    [filtered]
  );

  const counts = {
    total: devices.length,
    online: devices.filter((d) => d._online).length,
    offline: devices.filter((d) => !d._online).length,
    abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
    findings: devices.filter((d) => d._reasons.length > 0).length, // ACs, not total findings
  };

  // Selected AC (if it still matches the filters), else an exact ID match, else the first match.
  const current =
    filtered.find((d) => d._id === selectedId) ||
    filtered.find((d) => d._id.toLowerCase() === search.trim().toLowerCase()) ||
    filtered[0] ||
    null;
  const compared = devices.filter((d) => compareIds.includes(d._id));

  /* ---------- outdoor weather for the selected AC ---------- */
  const [weather, setWeather] = useState({ id: "", temp: null, humidity: null, note: "" });
  const weatherId = tab === "Device details" ? current?._id : undefined;
  // Only call the weather service when the AC itself sent no outdoor reading.
  const needsWeather = Boolean(weatherId) && (current._outdoor === null || current._outdoorHum === null);
  const ownCoords = getCoords(current);

  useEffect(() => {
    if (!needsWeather) return undefined;
    const controller = new AbortController();
    const done = (temp, humidity, note) => setWeather({ id: weatherId, temp, humidity, note });

    (async () => {
      try {
        let coords = ownCoords;
        if (!coords) {
          const res = await fetch(`${API_ROOT}/ac-data/with-location/`, { headers: authHeaders(), signal: controller.signal });
          if (!res.ok) throw new Error(`Location request failed (${res.status}).`);
          coords = unwrapRows(await res.json())
            .filter((r) => deviceId(r) === weatherId)
            .map(getCoords)
            .find(Boolean);
        }
        if (!coords) return done(null, null, "No latitude/longitude saved for this AC's branch.");

        const [latitude, longitude] = coords.split(",");
        const params = new URLSearchParams({ latitude, longitude, current: "temperature_2m,relative_humidity_2m" });
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Weather request failed (${res.status}).`);
        const now = (await res.json())?.current;
        done(num(now?.temperature_2m), num(now?.relative_humidity_2m), "Outdoor values are from local weather (Open-Meteo), not an AC sensor.");
      } catch (e) {
        if (e.name !== "AbortError") done(null, null, e.message || "Unable to load weather.");
      }
    })();

    return () => controller.abort();
  }, [weatherId, needsWeather, ownCoords]);

  const local = needsWeather && weather.id === weatherId ? weather : null;

  /* ---------- actions ---------- */
  const openDevice = (id) => {
    setSelectedId(id);
    setTab("Device details");
  };

  const toggleCompare = (id) =>
    setCompareIds((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : old.length < 6 ? [...old, id] : old
    );

  const exportAlerts = () => {
    const lines = [
      ["AC ID", "Branch", "Location", "Finding", "Details", "Last reading"],
      ...alerts.map(({ device: d }) => [
        d._id,
        d._branch,
        d._location,
        [...new Set(d._reasons.map((r) => r.title))].join("; "),
        d._reasons.map((r) => r.detail).join(" | "),
        fmtTime(d._at),
      ]),
    ];
    const csv = lines.map((l) => l.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "ac-alerts.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ---------- extra numbers for the Overview ---------- */
  // Fleet health follows the same filtered device list as the dropdowns above.
  // This keeps the chart, its percentages, and the fleet table in sync.
  const health = ["good", "warn", "bad", "grey"].map((tone) => ({
    tone,
    label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
    count: filtered.filter((d) => toneOf(d._status) === tone).length,
  }));
  const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
  // const attention = devices.filter((d) => d._reasons.length).slice(0, 5);
  const attention = filtered
    .filter((d) => d._reasons.length > 0)
    .slice(0, 5);

  /* ---------- render ---------- */
  return (
    <main className="aci-page">
      <header className="aci-header">
        <div>
          <h1>AC Intelligence</h1>
          <p>Check AC health, find problems and compare units.</p>
        </div>
        <div className="aci-header-actions">
          <span className="aci-updated">
            <i className="aci-live-dot" />
            {lastUpdated
              ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
              : "Waiting for data"}
          </span>
          {/* <button className="aci-btn" onClick={() => load(true)} disabled={refreshing}>
            <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} /> Refresh
          </button> */}
        </div>
      </header>

      {/* KPIs */}
      {!loading && (
        <section className="aci-kpis">
          <Kpi icon={<AirVent />} label="Total ACs" value={counts.total} tone="blue" />
          <Kpi icon={<Wifi />} label="Online" value={counts.online} tone="green" />
          <Kpi icon={<WifiOff />} label="Offline" value={counts.offline} tone="slate" />
          <Kpi icon={<AlertTriangle />} label="Abnormal" value={counts.abnormal} tone="amber" />
          <Kpi icon={<CircleAlert />} label="ACs with findings" value={counts.findings} tone="red" />
        </section>
      )}

      {/* Tabs + filters in one bar */}
      <section className="aci-toolbar">
        <nav className="aci-tabs">
          {TABS.map((t) => (
            <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {t}
              {t === "Alerts" && alerts.length > 0 && <b>{alerts.length}</b>}
            </button>
          ))}
        </nav>
        {tab !== "Compare" && (
        <div className="aci-filters">
          {/* <div className="aci-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedId(""); // let the new search choose the AC
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && search.trim() && current) openDevice(current._id);
              }}
              placeholder="Search AC, model, branch"
            />
          </div> */}
          <select value={branch} onChange={(e) => setBranch(e.target.value)}>
            {branches.map((b) => <option key={b}>{b}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        )}
      </section>

      {error && (
        <div className="aci-error">
          <CircleAlert size={17} />
          <span>{error}</span>
          <button onClick={() => load()}>Try again</button>
        </div>
      )}

      {loading ? (
        <PageLoader card text="Loading AC health data…" />
      ) : (
        <>
          {/* ---------------- Overview ---------------- */}
          {tab === "Overview" && (
            <>
              <section className="aci-grid-two">
                <div className="aci-card">
                  <h2>Fleet health</h2>
                  <p className="aci-sub">{filtered.length} ACs matching the current filters</p>
                  <div className="aci-stack">
                    {health.map((h) =>
                      h.count ? <i key={h.tone} className={h.tone} style={{ flex: h.count }} title={`${h.label}: ${h.count}`} /> : null
                    )}
                  </div>
                  <div className="aci-legend">
                    {health.map((h) => (
                      <div key={h.tone}>
                        <i className={h.tone} />
                        <span>{h.label}</span>
                        <strong>{h.count}</strong>
                        <small>{counts.total ? Math.round((h.count / counts.total) * 100) : 0}%</small>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="aci-card">
                  <div className="aci-card-head">
                    <div>
                      <h2>Needs attention</h2>
                      {/* <p className="aci-sub">ACs with active findings</p> */}
                      <p className="aci-sub">
                        {filtered.filter((d) => d._reasons.length > 0).length} ACs with active findings
                      </p>
                    </div>
                    <button className="aci-link-btn" onClick={() => setTab("Alerts")}>View all</button>
                  </div>
                  {attention.length ? (
                    <ul className="aci-attention">
                      {attention.map((d) => (
                        <li key={d._id} onClick={() => openDevice(d._id)}>
                          <span className="aci-attn-icon"><AlertTriangle size={15} /></span>
                          <div>
                            <strong>{d._id}</strong>
                            <small>{d._reasons[0].title} · {d._branch}</small>
                          </div>
                          <ChevronRight size={16} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Empty icon={<ShieldCheck />} text="All clear. No findings right now." />
                  )}
                </div>
              </section>

              <section className="aci-card">
                <h2>AC fleet</h2>
                <p className="aci-sub">{filtered.length} devices · click a row for details</p>
                <DeviceTable devices={filtered} maxPower={maxPower} onSelect={openDevice} />
              </section>
            </>
          )}

          {/* ---------------- Compare ---------------- */}
          {tab === "Compare" && (
            <>
              <ACBenchmarking />

              {/* <section className="aci-card">
                <div className="aci-card-head">
                  <div>
                    <h2>Compare ACs side by side</h2>
                    <p className="aci-sub">Pick 2 to 6 devices · {compareIds.length}/6 selected</p>
                  </div>
                  {compareIds.length > 0 && (
                    <button className="aci-link-btn" onClick={() => setCompareIds([])}>Clear</button>
                  )}
                </div>

                <div className="aci-pick-grid">
                  {filtered.map((d) => (
                    <label key={d._id} className={`aci-pick ${compareIds.includes(d._id) ? "selected" : ""}`}>
                      <input
                        type="checkbox"
                        checked={compareIds.includes(d._id)}
                        onChange={() => toggleCompare(d._id)}
                        disabled={!compareIds.includes(d._id) && compareIds.length >= 6}
                      />
                      <span>
                        <strong>{d._id}</strong>
                        <small>{[d._brand, d._model].filter(Boolean).join(" · ") || d._branch}</small>
                      </span>
                    </label>
                  ))}
                </div>

                {compared.length >= 2 ? (
                  <div className="aci-table-wrap">
                    <table className="aci-table">
                      <thead>
                        <tr>
                          <th>Parameter</th>
                          {compared.map((d) => <th key={d._id}>{d._id}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ["Brand / model", (d) => [d._brand, d._model].filter(Boolean).join(" · ") || "—"],
                          ["Status", (d) => <StatusPill status={d._status} />],
                          ["Voltage", (d) => `${fmt(d._voltage)} V`],
                          ["Current", (d) => `${fmt(d._current, 2)} A`],
                          // lower power / current is better for the same kind of AC
                          ["Power", (d) => `${fmt(d._power)} W`, "_power"],
                          ["Energy counter", (d) => `${fmt(d._energyWh, 0)} Wh`],
                          ["Power factor", (d) => fmt(d._pf, 2)],
                          ["Indoor temp.", (d) => `${fmt(d._indoor)} °C`],
                          ["Outdoor temp.", (d) => `${fmt(d._outdoor)} °C`],
                          ["Findings", (d) => d._reasons.length, "_findings"],
                        ].map(([label, get, key]) => {
                          const vals = compared.map((d) => (key === "_findings" ? d._reasons.length : d[key]));
                          const nums = vals.filter((v) => v !== null && v !== undefined);
                          const lo = Math.min(...nums);
                          const hi = Math.max(...nums);
                          return (
                            <tr key={label}>
                              <th>{label}</th>
                              {compared.map((d, i) => (
                                <td
                                  key={d._id}
                                  className={key && nums.length > 1 && lo !== hi ? (vals[i] === lo ? "best" : vals[i] === hi ? "worst" : "") : ""}
                                >
                                  {get(d)}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Empty icon={<Activity />} text="Select at least two ACs to compare." />
                )}
                <p className="aci-note">Green = lowest, red = highest. Compare ACs of the same model and tonnage for a fair result.</p>
              </section> */}
            </>
          )}

          {/* ---------------- Alerts ---------------- */}
          {tab === "Alerts" && (
            <section className="aci-card">
              <div className="aci-card-head">
                <div>
                  <h2>Alerts</h2>
                  <p className="aci-sub">{alerts.length} ACs with findings in the latest readings</p>
                </div>
                <button className="aci-btn" onClick={exportAlerts} disabled={!alerts.length}>
                  <Download size={15} /> Export CSV
                </button>
              </div>

              {alerts.length ? (
                <div className="aci-table-wrap">
                  <table className="aci-table">
                    <thead>
                      <tr>
                        <th>AC</th>
                        <th>Location</th>
                        <th>Finding</th>
                        <th>Last reading</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {alerts.map((a) => (
                        <tr key={a.key}>
                          <td>
                            <strong>{a.device._id}</strong>
                            {a.device._reasons.length > 1 && <small><strong style={{ color: "#dc2626" }}>{a.device._reasons.length} alerts</strong></small>}
                          </td>
                          <td>{a.device._location}</td>
                          <td className="wrap">
                            {a.device._reasons.map((r, i) => (
                              <div key={i}>
                                <strong>{r.title}</strong>
                                <small>{r.detail}</small>
                              </div>
                            ))}
                          </td>
                          <td>{fmtTime(a.device._at)}</td>
                          <td>
                            <button className="aci-link-btn" onClick={() => openDevice(a.device._id)}>Inspect</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty icon={<ShieldCheck />} text="No findings right now." />
              )}
            </section>
          )}

          {/* ---------------- Device details ---------------- */}
          {tab === "Device details" && (
            <>
              <div className="aci-card aci-picker-card">
                <label>Select AC</label>
                <select value={current?._id || ""} onChange={(e) => setSelectedId(e.target.value)}>
                  {filtered.map((d) => (
                    <option key={d._id} value={d._id}>{d._id} · {d._branch}</option>
                  ))}
                </select>
              </div>

              {current ? (
                <>
                  <section className="aci-card aci-hero">
                    <ScoreRing score={current._score} tone={toneOf(current._status)} />
                    <div className="aci-hero-text">
                      <h2>{current._id}</h2>
                      <span>{current._location}</span>
                      <span>{[current._brand, current._model].filter(Boolean).join(" · ") || "Model not registered"}</span>
                      <small>Last reading: {fmtTime(current._at)}</small>
                    </div>
                    <div className="aci-hero-status">
                      <StatusPill status={current._status} />
                      <small>{current._coverage === null ? "" : `${current._coverage}% data coverage`}</small>
                    </div>
                  </section>

                  <section className="aci-grid-three">
                    <Group icon={<Zap />} title="Electrical" tone="blue" items={[
                      ["Voltage", current._voltage, "V"],
                      ["Current", current._current, "A", 2],
                      ["Power", current._power, "W"],
                      ["Power factor", current._pf, "", 2],
                      ["Frequency", current._freq, "Hz"],
                      ["Energy counter", current._energyWh, "Wh", 0],
                    ]} />
                    <Group icon={<Thermometer />} title="Temperature & humidity" tone="teal" items={[
                      ["Indoor temp.", current._indoor, "°C"],
                      ["Outdoor temp.", current._outdoor ?? local?.temp, "°C"],
                      ["Indoor humidity", current._indoorHum, "%"],
                      ["Outdoor humidity", current._outdoorHum ?? local?.humidity, "%"],
                    ]} />
                    <Group icon={<Activity />} title="Status" tone="amber" items={[
                      ["Relay", current._relay === null ? null : current._relay === 1 ? "ON" : "OFF", ""],
                      ["Alarm", current._alarm, ""],
                      ["Findings", current._reasons.length, ""],
                    ]} />
                  </section>
                  {/* {local?.note && <p className="aci-sub">{local.note}</p>} */}

                  <section className="aci-card">
                    <h2>Findings</h2>
                    <p className="aci-sub">Detected from the latest reading</p>
                    {current._reasons.length ? (
                      current._reasons.map((r, i) => (
                        <div className="aci-finding" key={i}>
                          <AlertTriangle size={16} />
                          <div>
                            <strong>{r.title}</strong>
                            <span>{r.detail}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <Empty icon={<ShieldCheck />} text="No findings. This does not guarantee the AC is defect-free." />
                    )}
                  </section>
                </>
              ) : (
                <Empty text="No AC data available." />
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}

/* ========================================================================
   Small components
   ======================================================================== */

function Kpi({ icon, label, value, tone = "blue" }) {
  return (
    <article className={`aci-kpi ${tone}`}>
      <span className="aci-kpi-icon">{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

// good = green, warn = amber, bad = red, grey = no data
const toneOf = (status) => {
  const s = String(status).toLowerCase();
  if (s === "healthy" || s === "normal") return "good";
  if (s.includes("offline") || s.includes("insufficient")) return "grey";
  if (s.includes("maintenance") || s.includes("defective")) return "bad";
  return "warn";
};

function StatusPill({ status }) {
  return (
    <span className={`aci-status ${toneOf(status)}`}>
      <i /> {status}
    </span>
  );
}

function Empty({ icon, text }) {
  return (
    <div className="aci-empty">
      {icon}
      <span>{text}</span>
    </div>
  );
}

// Circular health score (0-100). Shows "N/A" when the backend gives no score.
function ScoreRing({ score, tone }) {
  const has = score !== null && score !== undefined;
  return (
    <div className={`aci-ring ${tone}`} style={{ "--p": has ? Math.max(0, Math.min(100, score)) : 0 }}>
      <div>
        <strong>{has ? Math.round(score) : "N/A"}</strong>
        <small>{has ? "/100" : "no score"}</small>
      </div>
    </div>
  );
}

// A titled box of label/value tiles.  items: [label, value, unit, digits?]
function Group({ icon, title, tone, items }) {
  return (
    <div className="aci-card aci-group">
      <h3 className={tone}>{icon} {title}</h3>
      <div className="aci-tiles">
        {items.map(([label, value, unit, digits = 1]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>
              {value === null || value === undefined
                ? "—"
                : typeof value === "number"
                  ? `${fmt(value, digits)} ${unit}`
                  : value}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeviceTable({ devices, maxPower, onSelect }) {
  if (!devices.length) return <Empty icon={<AirVent />} text="No ACs match the current filters." />;

  return (
    <div className="aci-table-wrap">
      <table className="aci-table aci-clickable">
        <thead>
          <tr>
            <th>AC</th>
            <th>Location</th>
            <th>Status</th>
            <th>Voltage</th>
            <th>Power</th>
            <th>Indoor temp.</th>
            <th>Last reading</th>
          </tr>
        </thead>
        <tbody>
          {devices.map((d) => (
            <tr key={d._id} onClick={() => onSelect(d._id)}>
              <td>
                <strong>{d._id}</strong>
                <small>{[d._brand, d._model].filter(Boolean).join(" · ") || "Model not registered"}</small>
              </td>
              <td>{d._location}</td>
              <td><StatusPill status={d._status} /></td>
              <td>{fmt(d._voltage)} V</td>
              <td>
                <div className="aci-power">
                  <span>{fmt(d._power)} W</span>
                  <i><b style={{ width: `${((d._power ?? 0) / maxPower) * 100}%` }} /></i>
                </div>
              </td>
              <td>{fmt(d._indoor)} °C</td>
              <td>{fmtTime(d._at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
