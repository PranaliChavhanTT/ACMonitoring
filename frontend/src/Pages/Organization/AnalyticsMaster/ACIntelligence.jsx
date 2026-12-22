
// // // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // // import {
// // // //   Activity,
// // // //   AlertTriangle,
// // // //   AirVent,
// // // //   BatteryCharging,
// // // //   CheckCircle2,
// // // //   ChevronDown,
// // // //   CircleAlert,
// // // //   Download,
// // // //   Gauge,
// // // //   RefreshCw,
// // // //   Search,
// // // //   ShieldCheck,
// // // //   Thermometer,
// // // //   Wifi,
// // // //   WifiOff,
// // // //   Wrench,
// // // //   Zap,
// // // // } from "lucide-react";
// // // // import "./ACIntelligence.css";
// // // // import ACBenchmarking from "./ACBenchmarking";


// // // // /* ==========================================================================
// // // //    Configuration
// // // //    ========================================================================== */

// // // // const API_ROOT = (
// // // //   import.meta.env.VITE_API_BASE_URL ||
// // // //   `http://${window.location.hostname}:8000/api`
// // // // ).replace(/\/$/, "");

// // // // // A reading is considered live if its timestamp is no older than two minutes.
// // // // const STALE_AFTER_MS = 120_000;

// // // // // Starter electrical rule thresholds (overridable once a backend config exists).
// // // // const VOLTAGE_MIN = 234;
// // // // const VOLTAGE_MAX = 240;
// // // // const FREQUENCY_MIN = 49;
// // // // const FREQUENCY_MAX = 51;
// // // // const PF_MIN = 0.8;


// // // // /* ==========================================================================
// // // //    Storage / auth helpers
// // // //    ========================================================================== */

// // // // const tokenFromStorage = () => {
// // // //   for (const storage of [window.localStorage, window.sessionStorage]) {
// // // //     for (const key of [
// // // //       "access_token",
// // // //       "accessToken",
// // // //       "token",
// // // //       "authToken",
// // // //       "jwt",
// // // //       "id_token",
// // // //     ]) {
// // // //       const value = storage.getItem(key);
// // // //       if (value) return value;
// // // //     }
// // // //   }
// // // //   return null;
// // // // };

// // // // const authHeaders = () => {
// // // //   const token = tokenFromStorage();
// // // //   return {
// // // //     Accept: "application/json",
// // // //     ...(token
// // // //       ? {
// // // //           Authorization: /^(Token|Bearer)\s/i.test(token)
// // // //             ? token
// // // //             : `Token ${token}`,
// // // //         }
// // // //       : {}),
// // // //   };
// // // // };


// // // // /* ==========================================================================
// // // //    Field / shape helpers
// // // //    ========================================================================== */

// // // // /** First non-empty value found at the given keys of `obj`, or `null`. */
// // // // const first = (obj, keys) => {
// // // //   for (const key of keys) {
// // // //     if (
// // // //       obj?.[key] !== undefined &&
// // // //       obj?.[key] !== null &&
// // // //       obj?.[key] !== ""
// // // //     ) {
// // // //       return obj[key];
// // // //     }
// // // //   }
// // // //   return null;
// // // // };

// // // // /** Coerce to a finite number, otherwise `null`. */
// // // // const number = (value) =>
// // // //   value === null ||
// // // //   value === undefined ||
// // // //   value === "" ||
// // // //   !Number.isFinite(Number(value))
// // // //     ? null
// // // //     : Number(value);

// // // // /** Parse a timestamp from a row, accepting seconds or milliseconds. */
// // // // const timestamp = (row) => {
// // // //   const raw = first(row, [
// // // //     "timestamp",
// // // //     "recorded_at",
// // // //     "created_at",
// // // //     "datetime",
// // // //     "time",
// // // //     "ts",
// // // //   ]);
// // // //   if (raw === null) return null;

// // // //   const parsed =
// // // //     typeof raw === "number"
// // // //       ? new Date(raw > 1e12 ? raw : raw * 1000)
// // // //       : new Date(raw);
// // // //   return Number.isNaN(parsed.getTime()) ? null : parsed;
// // // // };

// // // // /** Stable AC identifier derived from whichever id-like field the API returns. */
// // // // const deviceId = (row) =>
// // // //   String(
// // // //     first(row, ["ac_id", "device_id", "device_name", "name", "id"]) ??
// // // //       "Unknown device"
// // // //   );

// // // // /** Human-readable "branch · floor · room" joined string. */
// // // // const locationOf = (row) =>
// // // //   [
// // // //     first(row, ["branch_name", "branch"]),
// // // //     first(row, ["floor_name", "floor"]),
// // // //     first(row, ["room_name", "room"]),
// // // //   ]
// // // //     .filter(Boolean)
// // // //     .join(" · ") || "Location not assigned";

// // // // /** Recursively unwrap common API response envelopes into an array of rows. */
// // // // const unwrapRows = (payload, depth = 0) => {
// // // //   if (Array.isArray(payload)) {
// // // //     return payload.filter((item) => item && typeof item === "object");
// // // //   }
// // // //   if (!payload || typeof payload !== "object" || depth > 5) return [];

// // // //   // Some API responses wrap the actual list more than once, for example:
// // // //   // { status: "success", data: { results: [...] } }.
// // // //   for (const key of [
// // // //     "data",
// // // //     "results",
// // // //     "records",
// // // //     "devices",
// // // //     "items",
// // // //     "ac_data",
// // // //     "telemetry",
// // // //     "latest",
// // // //     "payload",
// // // //   ]) {
// // // //     const value = payload[key];
// // // //     if (Array.isArray(value)) {
// // // //       return value.filter((item) => item && typeof item === "object");
// // // //     }
// // // //     if (value && typeof value === "object") {
// // // //       const nested = unwrapRows(value, depth + 1);
// // // //       if (nested.length) return nested;

// // // //       // A nested object can itself be one telemetry record.
// // // //       if (first(value, ["ac_id", "device_id", "device_name"])) return [value];
// // // //     }
// // // //   }

// // // //   // Some deployments return one record or an AC-ID keyed object instead of an array.
// // // //   if (first(payload, ["ac_id", "device_id", "device_name"])) return [payload];

// // // //   const values = Object.values(payload).filter(
// // // //     (item) => item && typeof item === "object"
// // // //   );
// // // //   if (
// // // //     values.length &&
// // // //     values.some((item) => first(item, ["ac_id", "device_id", "device_name"]))
// // // //   ) {
// // // //     return values;
// // // //   }
// // // //   return [];
// // // // };


// // // // /* ==========================================================================
// // // //    Device normalization
// // // //    ========================================================================== */

// // // // /**
// // // //  * Flatten one raw telemetry row into a normalized shape with underscored
// // // //  * derived fields. Status derivation:
// // // //  *
// // // //  *   - Offline              : timestamp missing or older than STALE_AFTER_MS
// // // //  *   - Defective candidate  : online AND at least one "Critical" rule fired
// // // //  *   - Abnormal             : online AND at least one "Warning" rule fired
// // // //  *   - Normal               : online AND no rule fired
// // // //  */
// // // // const normalizeDevice = (sourceRow) => {
// // // //   // Support APIs that keep telemetry inside a nested `telemetry` / `latest_data` object.
// // // //   const row = {
// // // //     ...sourceRow,
// // // //     ...(sourceRow?.telemetry || sourceRow?.latest_data || sourceRow?.latest || {}),
// // // //   };

// // // //   const voltage = number(first(row, ["voltage", "Voltage"]));
// // // //   const current = number(first(row, ["current", "Current"]));
// // // //   const power = number(
// // // //     first(row, ["power", "active_power", "power_w", "Active Power"])
// // // //   );
// // // //   const energyWh = number(
// // // //     first(row, ["energy", "energy_wh", "energy_consumption", "Energy"])
// // // //   );
// // // //   const frequency = number(first(row, ["frequency", "Frequency"]));
// // // //   const pf = number(first(row, ["power_factor", "pf", "Power Factor"]));
// // // //   const indoor = number(
// // // //     first(row, ["indoor_temperature", "temperature", "indoor_temp"])
// // // //   );
// // // //   const outdoor = number(first(row, ["outdoor_temperature", "outdoor_temp"]));
// // // //   const indoorHumidity = number(first(row, ["indoor_humidity", "humidity"]));
// // // //   const outdoorHumidity = number(first(row, ["outdoor_humidity"]));
// // // //   const relay = number(first(row, ["relay", "ac_status", "status_relay"]));
// // // //   const alarm = number(first(row, ["alarm_status", "alarm", "fault_status"]));

// // // //   const at = timestamp(row);
// // // //   const age = at ? Date.now() - at.getTime() : null;
// // // //   const online = age !== null && age <= STALE_AFTER_MS;

// // // //   const reasons = [];

// // // //   if (
// // // //     online &&
// // // //     voltage !== null &&
// // // //     (voltage < VOLTAGE_MIN || voltage > VOLTAGE_MAX)
// // // //   ) {
// // // //     reasons.push({
// // // //       title: voltage < VOLTAGE_MIN ? "Low voltage" : "High voltage",
// // // //       detail: `${voltage.toFixed(1)} V; configured range ${VOLTAGE_MIN}–${VOLTAGE_MAX} V`,
// // // //       severity: "Warning",
// // // //     });
// // // //   }

// // // //   if (
// // // //     online &&
// // // //     frequency !== null &&
// // // //     (frequency < FREQUENCY_MIN || frequency > FREQUENCY_MAX)
// // // //   ) {
// // // //     reasons.push({
// // // //       title: "Frequency deviation",
// // // //       detail: `${frequency.toFixed(1)} Hz; configured range ${FREQUENCY_MIN}–${FREQUENCY_MAX} Hz`,
// // // //       severity: "Warning",
// // // //     });
// // // //   }

// // // //   if (online && pf !== null && pf < PF_MIN && (current ?? 0) > 0.2) {
// // // //     reasons.push({
// // // //       title: "Low power factor",
// // // //       detail: `${pf.toFixed(2)}; configured minimum ${PF_MIN.toFixed(1)}`,
// // // //       severity: "Warning",
// // // //     });
// // // //   }

// // // //   if (
// // // //     online &&
// // // //     relay === 1 &&
// // // //     current !== null &&
// // // //     current <= 0.05 &&
// // // //     power !== null &&
// // // //     power <= 10
// // // //   ) {
// // // //     reasons.push({
// // // //       title: "Possible operating anomaly",
// // // //       detail:
// // // //         "AC relay is ON but reported current and power are very low. Verify standby state and sensor readings.",
// // // //       severity: "Warning",
// // // //     });
// // // //   }

// // // //   if (online && alarm !== null && alarm !== 0) {
// // // //     reasons.push({
// // // //       title: "Device-reported alarm",
// // // //       detail: `Alarm status: ${alarm}. Check the controller's alarm-code definition.`,
// // // //       severity: "Critical",
// // // //     });
// // // //   }

// // // //   const backendStatus = first(sourceRow, ["health_status"]);

// // // //   const backendReasons = Array.isArray(sourceRow?.reasons)
// // // //     ? sourceRow.reasons.map((detail) => ({
// // // //         title: "Health finding",
// // // //         detail: String(detail),
// // // //         severity: /alarm|exceed|overdue|significant|deviation/i.test(
// // // //           String(detail)
// // // //         )
// // // //           ? "Warning"
// // // //           : "Info",
// // // //       }))
// // // //     : null;

// // // //   const status = backendStatus || (
// // // //     !online
// // // //       ? "Offline / Unknown"
// // // //       : reasons.length
// // // //       ? "Abnormal"
// // // //       : "Insufficient Data"
// // // //   );

// // // //   const finalReasons = backendReasons ?? reasons;

// // // //   return {
// // // //     ...row,
// // // //     _id: deviceId(row),
// // // //     _location: locationOf(row),
// // // //     _at: at,
// // // //     _online: online,
// // // //     _voltage: voltage,
// // // //     _current: current,
// // // //     _power: power,
// // // //     _energyWh: energyWh,
// // // //     _frequency: frequency,
// // // //     _pf: pf,
// // // //     _indoor: indoor,
// // // //     _outdoor: outdoor,
// // // //     _indoorHumidity: indoorHumidity,
// // // //     _outdoorHumidity: outdoorHumidity,
// // // //     _relay: relay,
// // // //     _alarm: alarm,
// // // //     _reasons: finalReasons,
// // // //     _status: status,
// // // //     _healthScore: number(sourceRow?.health_score),
// // // //     _scoreCoverage: number(sourceRow?.score_coverage_percent),
// // // //     _healthComponents: sourceRow?.components || {},
// // // //     _manufacturer: first(row, ["manufacturer", "brand", "make"]),
// // // //     _model: first(row, ["model_number", "model", "ac_model"]),
// // // //     _lastService: first(row, [
// // // //       "last_service_date",
// // // //       "last_maintenance_date",
// // // //       "last_serviced_at",
// // // //     ]),
// // // //     _nextService: first(row, [
// // // //       "next_service_date",
// // // //       "next_maintenance_date",
// // // //       "maintenance_due_date",
// // // //     ]),
// // // //     _branch: first(row, ["branch_name", "branch"]) || "Unassigned branch",
// // // //   };
// // // // };


// // // // /* ==========================================================================
// // // //    Formatting helpers
// // // //    ========================================================================== */

// // // // const fmt = (v, digits = 1) =>
// // // //   v === null || v === undefined
// // // //     ? "—"
// // // //     : Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits });

// // // // const fmtTime = (date) =>
// // // //   date
// // // //     ? date.toLocaleString("en-IN", {
// // // //         dateStyle: "medium",
// // // //         timeStyle: "short",
// // // //       })
// // // //     : "Timestamp unavailable";


// // // // /* ==========================================================================
// // // //    ACIntelligence — main component
// // // //    ========================================================================== */

// // // // export default function ACIntelligence() {
// // // //   /* ------------------------------------------------------------------
// // // //      State
// // // //      ------------------------------------------------------------------ */

// // // //   const [rawRows, setRawRows] = useState([]);
// // // //   const [loading, setLoading] = useState(true);
// // // //   const [refreshing, setRefreshing] = useState(false);
// // // //   const [error, setError] = useState("");
// // // //   const [lastUpdated, setLastUpdated] = useState(null);
// // // //   const [activeTab, setActiveTab] = useState("Overview");
// // // //   const [search, setSearch] = useState("");
// // // //   const [branchFilter, setBranchFilter] = useState("All branches");
// // // //   const [statusFilter, setStatusFilter] = useState("All statuses");
// // // //   const [selected, setSelected] = useState([]);
// // // //   const [selectedDevice, setSelectedDevice] = useState("");

// // // //   /* ------------------------------------------------------------------
// // // //      Telemetry loading
// // // //      ------------------------------------------------------------------ */

// // // //   const loadTelemetry = useCallback(async (background = false) => {
// // // //     if (background) setRefreshing(true);
// // // //     else setLoading(true);
// // // //     setError("");

// // // //     try {
// // // //       // Try the location-enriched endpoint used by the existing dashboard first,
// // // //       // then the latest snapshot endpoint, and finally the base telemetry endpoint.
// // // //       // A successful HTTP response with an empty/unrecognized shape must not prevent
// // // //       // trying the next compatible endpoint.
// // // //       const endpoints = [
// // // //         `${API_ROOT}/ac-health/`,
// // // //         `${API_ROOT}/ac-data/with-location/`,
// // // //         `${API_ROOT}/ac-data/latest/`,
// // // //         `${API_ROOT}/ac-data/`,
// // // //       ];

// // // //       let rows = [];
// // // //       let lastError = null;

// // // //       for (const endpoint of endpoints) {
// // // //         try {
// // // //           const response = await fetch(endpoint, {
// // // //             headers: authHeaders(),
// // // //             cache: "no-store",
// // // //           });
// // // //           const payload = await response.json().catch(() => null);

// // // //           if (!response.ok) {
// // // //             lastError = new Error(
// // // //               payload?.message ||
// // // //                 payload?.detail ||
// // // //                 `Telemetry request failed (${response.status}).`
// // // //             );
// // // //             continue;
// // // //           }

// // // //           rows = unwrapRows(payload);
// // // //           if (rows.length) break;
// // // //         } catch (requestError) {
// // // //           lastError = requestError;
// // // //         }
// // // //       }

// // // //       if (!rows.length && lastError) throw lastError;

// // // //       setRawRows(rows);
// // // //       setLastUpdated(new Date());
// // // //     } catch (err) {
// // // //       setError(err.message || "Unable to load AC telemetry.");
// // // //     } finally {
// // // //       setLoading(false);
// // // //       setRefreshing(false);
// // // //     }
// // // //   }, []);

// // // //   useEffect(() => {
// // // //     loadTelemetry();
// // // //   }, [loadTelemetry]);

// // // //   useEffect(() => {
// // // //     const id = window.setInterval(() => loadTelemetry(true), 30_000);
// // // //     return () => window.clearInterval(id);
// // // //   }, [loadTelemetry]);

// // // //   /* ------------------------------------------------------------------
// // // //      Derived data
// // // //      ------------------------------------------------------------------ */

// // // //   /** Deduplicated, normalized device list — latest row per AC id. */
// // // //   const devices = useMemo(() => {
// // // //     const latest = new Map();

// // // //     rawRows.forEach((row) => {
// // // //       const id = deviceId(row);
// // // //       const existing = latest.get(id);
// // // //       const rowTime = timestamp(row)?.getTime() ?? 0;
// // // //       const oldTime = timestamp(existing)?.getTime() ?? 0;
// // // //       if (!existing || rowTime >= oldTime) latest.set(id, row);
// // // //     });

// // // //     return [...latest.values()]
// // // //       .map(normalizeDevice)
// // // //       .sort((a, b) => a._id.localeCompare(b._id));
// // // //   }, [rawRows]);

// // // //   const branches = useMemo(
// // // //     () => [
// // // //       "All branches",
// // // //       ...new Set(devices.map((d) => d._branch).filter(Boolean)),
// // // //     ],
// // // //     [devices]
// // // //   );

// // // //   const filtered = useMemo(() => {
// // // //     const q = search.trim().toLowerCase();

// // // //     return devices.filter(
// // // //       (d) =>
// // // //         (branchFilter === "All branches" || d._branch === branchFilter) &&
// // // //         (statusFilter === "All statuses" || d._status === statusFilter) &&
// // // //         (!q ||
// // // //           [d._id, d._location, d._branch, d._manufacturer, d._model]
// // // //             .filter(Boolean)
// // // //             .join(" ")
// // // //             .toLowerCase()
// // // //             .includes(q))
// // // //     );
// // // //   }, [devices, search, branchFilter, statusFilter]);

// // // //   const counts = useMemo(
// // // //     () => ({
// // // //       total: devices.length,
// // // //       online: devices.filter((d) => d._online).length,
// // // //       offline: devices.filter((d) => !d._online).length,
// // // //       normal: devices.filter((d) => d._status === "Normal").length,
// // // //       abnormal: devices.filter((d) => d._status === "Abnormal").length,
// // // //       defective: devices.filter((d) => d._status === "Defective candidate")
// // // //         .length,
// // // //       alerts: devices.reduce((sum, d) => sum + d._reasons.length, 0),
// // // //     }),
// // // //     [devices]
// // // //   );

// // // //   const alertRows = useMemo(
// // // //     () =>
// // // //       filtered.flatMap((d) =>
// // // //         d._reasons.map((reason, i) => ({
// // // //           ...reason,
// // // //           device: d,
// // // //           key: `${d._id}-${i}`,
// // // //         }))
// // // //       ),
// // // //     [filtered]
// // // //   );

// // // //   const current =
// // // //     devices.find((d) => d._id === selectedDevice) || filtered[0] || null;

// // // //   const compareDevices = devices.filter((d) => selected.includes(d._id));

// // // //   // NOTE: computed but not referenced in the render — preserved as-is.
// // // //   const energyBars = compareDevices.map((d) => ({
// // // //     name: d._id,
// // // //     power: d._power ?? 0,
// // // //     current: d._current ?? 0,
// // // //   }));

// // // //   // NOTE: computed but not referenced in the render — preserved as-is.
// // // //   const temperatureSeries = current
// // // //     ? [{ label: "Latest", indoor: current._indoor, outdoor: current._outdoor }]
// // // //     : [];

// // // //   /* ------------------------------------------------------------------
// // // //      Handlers
// // // //      ------------------------------------------------------------------ */

// // // //   const toggleCompare = (id) =>
// // // //     setSelected((old) =>
// // // //       old.includes(id)
// // // //         ? old.filter((x) => x !== id)
// // // //         : old.length < 6
// // // //           ? [...old, id]
// // // //           : old
// // // //     );

// // // //   const exportAlerts = () => {
// // // //     const header = [
// // // //       "AC ID",
// // // //       "Branch",
// // // //       "Location",
// // // //       "Alert",
// // // //       "Details",
// // // //       "Severity",
// // // //       "Last telemetry",
// // // //     ];
// // // //     const lines = [
// // // //       header,
// // // //       ...alertRows.map((a) => [
// // // //         a.device._id,
// // // //         a.device._branch,
// // // //         a.device._location,
// // // //         a.title,
// // // //         a.detail,
// // // //         a.severity,
// // // //         fmtTime(a.device._at),
// // // //       ]),
// // // //     ];

// // // //     const csv = lines
// // // //       .map((line) =>
// // // //         line
// // // //           .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`)
// // // //           .join(",")
// // // //       )
// // // //       .join("\n");

// // // //     const url = URL.createObjectURL(
// // // //       new Blob([csv], { type: "text/csv;charset=utf-8" })
// // // //     );
// // // //     const link = document.createElement("a");
// // // //     link.href = url;
// // // //     link.download = "ac-intelligence-alerts.csv";
// // // //     link.click();
// // // //     URL.revokeObjectURL(url);
// // // //   };

// // // //   /* ------------------------------------------------------------------
// // // //      Render
// // // //      ------------------------------------------------------------------ */

// // // //   return (
// // // //     <main className="aci-page">
// // // //       {/* ---------- Header ---------- */}
// // // //       <header className="aci-header">
// // // //         <div>
// // // //           <div className="aci-eyebrow">
// // // //             <Activity size={14} /> FLEET INTELLIGENCE
// // // //           </div>
// // // //           <h1>AC Intelligence</h1>
// // // //           <p>
// // // //             Monitor device health, investigate abnormal behaviour and compare
// // // //             AC performance across your accessible locations.
// // // //           </p>
// // // //         </div>

// // // //         <div className="aci-header-actions">
// // // //           <span className="aci-updated">
// // // //             <span className="aci-live-dot" />{" "}
// // // //             {lastUpdated
// // // //               ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", {
// // // //                   hour: "2-digit",
// // // //                   minute: "2-digit",
// // // //                 })}`
// // // //               : "Waiting for data"}
// // // //           </span>
// // // //           <button
// // // //             className="aci-btn aci-btn-light"
// // // //             onClick={() => loadTelemetry(true)}
// // // //             disabled={refreshing}
// // // //           >
// // // //             <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} />{" "}
// // // //             Refresh
// // // //           </button>
// // // //         </div>
// // // //       </header>

// // // //       {/* ---------- Filters ---------- */}
// // // //       <section className="aci-filterbar">
// // // //         <div className="aci-search">
// // // //           <Search size={16} />
// // // //           <input
// // // //             value={search}
// // // //             onChange={(e) => setSearch(e.target.value)}
// // // //             placeholder="Search AC, model or branch..."
// // // //           />
// // // //         </div>

// // // //         <label className="aci-select-wrap">
// // // //           <span>Branch</span>
// // // //           <select
// // // //             value={branchFilter}
// // // //             onChange={(e) => setBranchFilter(e.target.value)}
// // // //           >
// // // //             {branches.map((b) => (
// // // //               <option key={b}>{b}</option>
// // // //             ))}
// // // //           </select>
// // // //           <ChevronDown size={14} />
// // // //         </label>

// // // //         <label className="aci-select-wrap">
// // // //           <span>Status</span>
// // // //           <select
// // // //             value={statusFilter}
// // // //             onChange={(e) => setStatusFilter(e.target.value)}
// // // //           >
// // // //             {[
// // // //               "All statuses",
// // // //               "Healthy",
// // // //               "Normal",
// // // //               "Abnormal",
// // // //               "Maintenance Required",
// // // //               "Offline / Unknown",
// // // //               "Insufficient Data"
// // // //             ].map((s) => (
// // // //               <option key={s}>{s}</option>
// // // //             ))}
// // // //           </select>
// // // //           <ChevronDown size={14} />
// // // //         </label>
// // // //       </section>

// // // //       {/* ---------- Error ---------- */}
// // // //       {error && (
// // // //         <div className="aci-error">
// // // //           <CircleAlert size={17} />
// // // //           <div>
// // // //             <strong>Could not load live telemetry</strong>
// // // //             <span>{error}</span>
// // // //           </div>
// // // //           <button onClick={() => loadTelemetry()}>Try again</button>
// // // //         </div>
// // // //       )}

// // // //       {/* ---------- Loading / content ---------- */}
// // // //       {loading ? (
// // // //         <div className="aci-loading">
// // // //           <span className="aci-loader" /> Loading accessible AC telemetry…
// // // //         </div>
// // // //       ) : (
// // // //         <>
// // // //           {/* ---------- KPI cards ---------- */}
// // // //           <section className="aci-kpis">
// // // //             <Kpi
// // // //               icon={<AirVent />}
// // // //               label="Total AC devices"
// // // //               value={counts.total}
// // // //               hint="Devices returned by your access scope"
// // // //               tone="blue"
// // // //             />
// // // //             <Kpi
// // // //               icon={<Wifi />}
// // // //               label="Online"
// // // //               value={counts.online}
// // // //               hint={`${
// // // //                 counts.total
// // // //                   ? Math.round((counts.online / counts.total) * 100)
// // // //                   : 0
// // // //               }% with fresh timestamp`}
// // // //               tone="green"
// // // //             />
// // // //             <Kpi
// // // //               icon={<AlertTriangle />}
// // // //               label="Abnormal"
// // // //               value={counts.abnormal + counts.defective}
// // // //               hint="Rule-based candidates for investigation"
// // // //               tone="amber"
// // // //             />
// // // //             <Kpi
// // // //               icon={<WifiOff />}
// // // //               label="Offline / unknown"
// // // //               value={counts.offline}
// // // //               hint="No timestamp or telemetry older than 2 min"
// // // //               tone="slate"
// // // //             />
// // // //             <Kpi
// // // //               icon={<CircleAlert />}
// // // //               label="Active findings"
// // // //               value={counts.alerts}
// // // //               hint="Findings from latest readings"
// // // //               tone="red"
// // // //             />
// // // //           </section>

// // // //           {/* ---------- Tabs ---------- */}
// // // //           <nav className="aci-tabs">
// // // //             {[
// // // //               "Overview",
// // // //               "Electrical",
// // // //               "Energy",
// // // //               "Cooling",
// // // //               "Compare",
// // // //               "Alerts",
// // // //               "Maintenance",
// // // //               "Device details",
// // // //             ].map((tab) => (
// // // //               <button
// // // //                 key={tab}
// // // //                 className={activeTab === tab ? "active" : ""}
// // // //                 onClick={() => setActiveTab(tab)}
// // // //               >
// // // //                 {tab}
// // // //               </button>
// // // //             ))}
// // // //           </nav>

// // // //           {/* ============================================================
// // // //               Tab: Overview
// // // //              ============================================================ */}
// // // //           {activeTab === "Overview" && (
// // // //             <>
// // // //               <section className="aci-grid-two">
// // // //                 <div className="aci-card">
// // // //                   <CardTitle
// // // //                     title="Fleet health distribution"
// // // //                     subtitle="Based on latest valid telemetry and configurable starter rules"
// // // //                   />
// // // //                   <div className="aci-health-list">
// // // //                     <HealthBar
// // // //                       label="Normal"
// // // //                       value={counts.normal}
// // // //                       total={counts.total}
// // // //                       tone="green"
// // // //                     />
// // // //                     <HealthBar
// // // //                       label="Abnormal"
// // // //                       value={counts.abnormal}
// // // //                       total={counts.total}
// // // //                       tone="amber"
// // // //                     />
// // // //                     <HealthBar
// // // //                       label="Defective candidates"
// // // //                       value={counts.defective}
// // // //                       total={counts.total}
// // // //                       tone="red"
// // // //                     />
// // // //                     <HealthBar
// // // //                       label="Offline / unknown"
// // // //                       value={counts.offline}
// // // //                       total={counts.total}
// // // //                       tone="slate"
// // // //                     />
// // // //                   </div>
// // // //                   <p className="aci-footnote">
// // // //                     A candidate status is not a confirmed mechanical diagnosis.
// // // //                     Devices with insufficient or stale data are not scored as
// // // //                     healthy.
// // // //                   </p>
// // // //                 </div>

// // // //                 <div className="aci-card">
// // // //                   <CardTitle
// // // //                     title="Priority findings"
// // // //                     subtitle="Issues requiring review from latest device readings"
// // // //                     action={
// // // //                       <button
// // // //                         className="aci-link-btn"
// // // //                         onClick={() => setActiveTab("Alerts")}
// // // //                       >
// // // //                         View all
// // // //                       </button>
// // // //                     }
// // // //                   />
// // // //                   {alertRows.length ? (
// // // //                     <div className="aci-finding-list">
// // // //                       {alertRows.slice(0, 5).map((a) => (
// // // //                         <Finding key={a.key} item={a} />
// // // //                       ))}
// // // //                     </div>
// // // //                   ) : (
// // // //                     <Empty
// // // //                       icon={<ShieldCheck />}
// // // //                       title="No rule-based findings"
// // // //                       text="No configured electrical or operational rule has been triggered by the latest readings."
// // // //                     />
// // // //                   )}
// // // //                 </div>
// // // //               </section>

// // // //               <section className="aci-card">
// // // //                 <CardTitle
// // // //                   title="AC fleet"
// // // //                   subtitle={`${filtered.length} devices in the current view`}
// // // //                 />
// // // //                 <DeviceTable
// // // //                   devices={filtered}
// // // //                   selectedDevice={selectedDevice}
// // // //                   onSelect={(d) => {
// // // //                     setSelectedDevice(d._id);
// // // //                     setActiveTab("Device details");
// // // //                   }}
// // // //                 />
// // // //               </section>
// // // //             </>
// // // //           )}

// // // //           {/* ============================================================
// // // //               Tab: Electrical
// // // //              ============================================================ */}
// // // //           {activeTab === "Electrical" && (
// // // //             <>
// // // //               <section className="aci-kpis aci-kpis-four">
// // // //                 <Kpi
// // // //                   icon={<Zap />}
// // // //                   label="Average voltage"
// // // //                   value={
// // // //                     average(devices, "_voltage", 1) === null
// // // //                       ? "—"
// // // //                       : `${fmt(average(devices, "_voltage", 1))} V`
// // // //                   }
// // // //                   hint={`Configured range ${VOLTAGE_MIN}–${VOLTAGE_MAX} V`}
// // // //                   tone="blue"
// // // //                 />
// // // //                 <Kpi
// // // //                   icon={<Gauge />}
// // // //                   label="Average current"
// // // //                   value={
// // // //                     average(devices, "_current", 1) === null
// // // //                       ? "—"
// // // //                       : `${fmt(average(devices, "_current", 1), 2)} A`
// // // //                   }
// // // //                   hint="Across latest readings"
// // // //                   tone="slate"
// // // //                 />
// // // //                 <Kpi
// // // //                   icon={<Activity />}
// // // //                   label="Average power"
// // // //                   value={
// // // //                     average(devices, "_power", 1) === null
// // // //                       ? "—"
// // // //                       : `${fmt(average(devices, "_power", 1))} W`
// // // //                   }
// // // //                   hint="Active power"
// // // //                   tone="amber"
// // // //                 />
// // // //                 <Kpi
// // // //                   icon={<BatteryCharging />}
// // // //                   label="Average power factor"
// // // //                   value={
// // // //                     average(
// // // //                       devices.filter((d) => (d._current ?? 0) > 0.2),
// // // //                       "_pf",
// // // //                       1
// // // //                     ) === null
// // // //                       ? "—"
// // // //                       : fmt(
// // // //                           average(
// // // //                             devices.filter((d) => (d._current ?? 0) > 0.2),
// // // //                             "_pf",
// // // //                             1
// // // //                           ),
// // // //                           2
// // // //                         )
// // // //                   }
// // // //                   hint="Excludes near-zero current"
// // // //                   tone="green"
// // // //                 />
// // // //               </section>

// // // //               <section className="aci-card">
// // // //                 <CardTitle
// // // //                   title="Electrical readings by AC"
// // // //                   subtitle="Latest reading per device; thresholds are starter settings and should be validated against supply and model specifications."
// // // //                 />
// // // //                 <DeviceTable
// // // //                   devices={filtered}
// // // //                   selectedDevice={selectedDevice}
// // // //                   onSelect={(d) => {
// // // //                     setSelectedDevice(d._id);
// // // //                     setActiveTab("Device details");
// // // //                   }}
// // // //                   showElectrical
// // // //                 />
// // // //               </section>
// // // //             </>
// // // //           )}

// // // //           {/* ============================================================
// // // //               Tab: Energy
// // // //              ============================================================ */}
// // // //           {activeTab === "Energy" && (
// // // //             <section className="aci-card">
// // // //               <CardTitle
// // // //                 title="Energy intelligence"
// // // //                 subtitle="The incoming energy field is Wh. A cumulative counter difference is required to calculate interval consumption."
// // // //               />
// // // //               <div className="aci-info-banner">
// // // //                 <BatteryCharging size={18} />
// // // //                 <div>
// // // //                   <strong>Energy unit confirmed: Wh</strong>
// // // //                   <span>
// // // //                     This page currently shows the latest cumulative counter
// // // //                     where available. It does not treat the counter as
// // // //                     daily/monthly consumption. Historical interval differences
// // // //                     and reset handling belong in the backend aggregation layer.
// // // //                   </span>
// // // //                 </div>
// // // //               </div>
// // // //               <DeviceTable
// // // //                 devices={filtered}
// // // //                 selectedDevice={selectedDevice}
// // // //                 onSelect={(d) => {
// // // //                   setSelectedDevice(d._id);
// // // //                   setActiveTab("Device details");
// // // //                 }}
// // // //                 showEnergy
// // // //               />
// // // //               <div className="aci-footnote">
// // // //                 For cost and daily/monthly comparisons, the backend must retain
// // // //                 timestamped counter readings, detect resets and aggregate valid
// // // //                 positive differences in Wh before converting to kWh.
// // // //               </div>
// // // //             </section>
// // // //           )}

// // // //           {/* ============================================================
// // // //               Tab: Cooling
// // // //              ============================================================ */}
// // // //           {activeTab === "Cooling" && (
// // // //             <section className="aci-grid-two">
// // // //               <div className="aci-card">
// // // //                 <CardTitle
// // // //                   title="Indoor / outdoor conditions"
// // // //                   subtitle="Latest available temperatures; no setpoint is currently received."
// // // //                 />
// // // //                 {current ? (
// // // //                   <div className="aci-temp-pair">
// // // //                     <div>
// // // //                       <Thermometer />
// // // //                       <span>Indoor</span>
// // // //                       <strong>{fmt(current._indoor, 1)}°C</strong>
// // // //                     </div>
// // // //                     <div>
// // // //                       <Thermometer />
// // // //                       <span>Outdoor</span>
// // // //                       <strong>{fmt(current._outdoor, 1)}°C</strong>
// // // //                     </div>
// // // //                   </div>
// // // //                 ) : (
// // // //                   <Empty
// // // //                     title="No device selected"
// // // //                     text="Select an AC from Overview or Device details."
// // // //                   />
// // // //                 )}
// // // //                 <p className="aci-footnote">
// // // //                   Without setpoint, room size, occupancy and compressor status,
// // // //                   temperature difference is environmental context—not proof of
// // // //                   cooling efficiency.
// // // //                 </p>
// // // //               </div>

// // // //               <div className="aci-card">
// // // //                 <CardTitle
// // // //                   title="Humidity readings"
// // // //                   subtitle="Latest indoor and outdoor humidity"
// // // //                 />
// // // //                 {current ? (
// // // //                   <div className="aci-temp-pair aci-humidity-pair">
// // // //                     <div>
// // // //                       <span>Indoor humidity</span>
// // // //                       <strong>{fmt(current._indoorHumidity, 1)}%</strong>
// // // //                     </div>
// // // //                     <div>
// // // //                       <span>Outdoor humidity</span>
// // // //                       <strong>{fmt(current._outdoorHumidity, 1)}%</strong>
// // // //                     </div>
// // // //                   </div>
// // // //                 ) : (
// // // //                   <Empty
// // // //                     title="No device selected"
// // // //                     text="No current device data."
// // // //                   />
// // // //                 )}
// // // //                 <p className="aci-footnote">
// // // //                   Cooling trend analysis requires a time series of readings
// // // //                   with comparable operating and environmental conditions.
// // // //                 </p>
// // // //               </div>

// // // //               <div className="aci-card aci-span-two">
// // // //                 <CardTitle
// // // //                   title="Cooling analysis readiness"
// // // //                   subtitle="What is needed to make a reliable cooling comparison"
// // // //                 />
// // // //                 <div className="aci-requirement-grid">
// // // //                   <Requirement
// // // //                     label="Indoor / outdoor temperature"
// // // //                     state="Available in telemetry"
// // // //                     good
// // // //                   />
// // // //                   <Requirement
// // // //                     label="Indoor / outdoor humidity"
// // // //                     state="Available in telemetry"
// // // //                     good
// // // //                   />
// // // //                   <Requirement
// // // //                     label="Timestamped history"
// // // //                     state="Required for trend analysis"
// // // //                   />
// // // //                   <Requirement
// // // //                     label="Temperature setpoint"
// // // //                     state="Not currently available"
// // // //                   />
// // // //                   <Requirement
// // // //                     label="Compressor run status"
// // // //                     state="Recommended additional telemetry"
// // // //                   />
// // // //                   <Requirement
// // // //                     label="Room size / occupancy"
// // // //                     state="Recommended contextual data"
// // // //                   />
// // // //                 </div>
// // // //               </div>
// // // //             </section>
// // // //           )}

// // // //           {/* ============================================================
// // // //               Tab: Compare
// // // //              ============================================================ */}
// // // //           {activeTab === "Compare" && (
// // // //             <>
// // // //               <ACBenchmarking />
// // // //               <section className="aci-card">
// // // //                 <CardTitle
// // // //                   title="Multi-AC comparison"
// // // //                   subtitle="Select up to six devices. Compare their latest readings; select similar models and operating conditions for fair interpretation."
// // // //                 />
// // // //                 <div className="aci-compare-toolbar">
// // // //                   <span>{selected.length}/6 devices selected</span>
// // // //                   <button
// // // //                     className="aci-btn aci-btn-light"
// // // //                     onClick={() => setSelected([])}
// // // //                   >
// // // //                     Clear selection
// // // //                   </button>
// // // //                 </div>

// // // //                 <div className="aci-device-pick-grid">
// // // //                   {filtered.map((d) => (
// // // //                     <label
// // // //                       key={d._id}
// // // //                       className={`aci-device-pick ${
// // // //                         selected.includes(d._id) ? "selected" : ""
// // // //                       }`}
// // // //                     >
// // // //                       <input
// // // //                         type="checkbox"
// // // //                         checked={selected.includes(d._id)}
// // // //                         onChange={() => toggleCompare(d._id)}
// // // //                         disabled={
// // // //                           !selected.includes(d._id) && selected.length >= 6
// // // //                         }
// // // //                       />
// // // //                       <span>
// // // //                         <strong>{d._id}</strong>
// // // //                         <small>
// // // //                           {[d._manufacturer, d._model, d._branch]
// // // //                             .filter(Boolean)
// // // //                             .join(" · ")}
// // // //                         </small>
// // // //                       </span>
// // // //                       <StatusPill status={d._status} />
// // // //                     </label>
// // // //                   ))}
// // // //                 </div>

// // // //                 {compareDevices.length >= 2 ? (
// // // //                   <div className="aci-table-wrap">
// // // //                     <table className="aci-table aci-compare-table">
// // // //                       <thead>
// // // //                         <tr>
// // // //                           <th>Parameter</th>
// // // //                           {compareDevices.map((d) => (
// // // //                             <th key={d._id}>
// // // //                               {d._id}
// // // //                               <small>{d._branch}</small>
// // // //                             </th>
// // // //                           ))}
// // // //                         </tr>
// // // //                       </thead>
// // // //                       <tbody>
// // // //                         {[
// // // //                           ["Health / rule status", (d) => d._status],
// // // //                           [
// // // //                             "Relay",
// // // //                             (d) =>
// // // //                               d._relay === null
// // // //                                 ? "—"
// // // //                                 : d._relay === 1
// // // //                                   ? "ON"
// // // //                                   : "OFF",
// // // //                           ],
// // // //                           ["Voltage", (d) => `${fmt(d._voltage, 1)} V`],
// // // //                           ["Current", (d) => `${fmt(d._current, 2)} A`],
// // // //                           ["Active power", (d) => `${fmt(d._power, 1)} W`],
// // // //                           [
// // // //                             "Energy counter",
// // // //                             (d) => `${fmt(d._energyWh, 0)} Wh`,
// // // //                           ],
// // // //                           ["Power factor", (d) => fmt(d._pf, 2)],
// // // //                           ["Frequency", (d) => `${fmt(d._frequency, 1)} Hz`],
// // // //                           [
// // // //                             "Indoor temperature",
// // // //                             (d) => `${fmt(d._indoor, 1)}°C`,
// // // //                           ],
// // // //                           [
// // // //                             "Outdoor temperature",
// // // //                             (d) => `${fmt(d._outdoor, 1)}°C`,
// // // //                           ],
// // // //                           [
// // // //                             "Indoor humidity",
// // // //                             (d) => `${fmt(d._indoorHumidity, 1)}%`,
// // // //                           ],
// // // //                           [
// // // //                             "Outdoor humidity",
// // // //                             (d) => `${fmt(d._outdoorHumidity, 1)}%`,
// // // //                           ],
// // // //                           ["Active findings", (d) => d._reasons.length],
// // // //                           ["Last telemetry", (d) => fmtTime(d._at)],
// // // //                         ].map(([label, getter]) => (
// // // //                           <tr key={label}>
// // // //                             <th>{label}</th>
// // // //                             {compareDevices.map((d) => (
// // // //                               <td key={d._id}>{getter(d)}</td>
// // // //                             ))}
// // // //                           </tr>
// // // //                         ))}
// // // //                       </tbody>
// // // //                     </table>
// // // //                   </div>
// // // //                 ) : (
// // // //                   <Empty
// // // //                     icon={<Activity />}
// // // //                     title="Select at least two AC units"
// // // //                     text="Choose devices above to compare their latest electrical, environmental and operational readings."
// // // //                   />
// // // //                 )}

// // // //                 <div className="aci-footnote">
// // // //                   This is a live-reading comparison, not a normalized efficiency
// // // //                   ranking. For cross-brand efficiency ranking, add rated
// // // //                   capacity, rated input power, operating hours and richer
// // // //                   environmental/contextual data.
// // // //                 </div>
// // // //               </section>
// // // //             </>
// // // //           )}

// // // //           {/* ============================================================
// // // //               Tab: Alerts
// // // //              ============================================================ */}
// // // //           {activeTab === "Alerts" && (
// // // //             <section className="aci-card">
// // // //               <CardTitle
// // // //                 title="Alerts & investigation queue"
// // // //                 subtitle={`${alertRows.length} findings generated from current latest telemetry`}
// // // //                 action={
// // // //                   <button
// // // //                     className="aci-btn aci-btn-light"
// // // //                     onClick={exportAlerts}
// // // //                   >
// // // //                     <Download size={15} /> Export CSV
// // // //                   </button>
// // // //                 }
// // // //               />

// // // //               {alertRows.length ? (
// // // //                 <div className="aci-alert-table-wrap">
// // // //                   <table className="aci-table">
// // // //                     <thead>
// // // //                       <tr>
// // // //                         <th>Device</th>
// // // //                         <th>Branch / location</th>
// // // //                         <th>Finding</th>
// // // //                         <th>Severity</th>
// // // //                         <th>Last telemetry</th>
// // // //                         <th />
// // // //                       </tr>
// // // //                     </thead>
// // // //                     <tbody>
// // // //                       {alertRows.map((a) => (
// // // //                         <tr key={a.key}>
// // // //                           <td>
// // // //                             <strong>{a.device._id}</strong>
// // // //                           </td>
// // // //                           <td>{a.device._location}</td>
// // // //                           <td>
// // // //                             <strong>{a.title}</strong>
// // // //                             <small>{a.detail}</small>
// // // //                           </td>
// // // //                           <td>
// // // //                             <span
// // // //                               className={`aci-severity ${a.severity.toLowerCase()}`}
// // // //                             >
// // // //                               {a.severity}
// // // //                             </span>
// // // //                           </td>
// // // //                           <td>{fmtTime(a.device._at)}</td>
// // // //                           <td>
// // // //                             <button
// // // //                               className="aci-link-btn"
// // // //                               onClick={() => {
// // // //                                 setSelectedDevice(a.device._id);
// // // //                                 setActiveTab("Device details");
// // // //                               }}
// // // //                             >
// // // //                               Inspect
// // // //                             </button>
// // // //                           </td>
// // // //                         </tr>
// // // //                       ))}
// // // //                     </tbody>
// // // //                   </table>
// // // //                 </div>
// // // //               ) : (
// // // //                 <Empty
// // // //                   icon={<CheckCircle2 />}
// // // //                   title="No active findings"
// // // //                   text="No configured rules are currently triggered by the latest readings."
// // // //                 />
// // // //               )}
// // // //             </section>
// // // //           )}

// // // //           {/* ============================================================
// // // //               Tab: Maintenance
// // // //              ============================================================ */}
// // // //           {activeTab === "Maintenance" && (
// // // //             <section className="aci-card">
// // // //               <CardTitle
// // // //                 title="Maintenance planning"
// // // //                 subtitle="Uses service dates when they are included in the device data. No service history or work orders are fabricated."
// // // //               />

// // // //               <div className="aci-info-banner">
// // // //                 <Wrench size={18} />
// // // //                 <div>
// // // //                   <strong>Maintenance data availability</strong>
// // // //                   <span>
// // // //                     For a complete workflow, your backend needs maintenance
// // // //                     history, next-service schedules, runtime thresholds,
// // // //                     engineer assignments and work-order APIs. This view
// // // //                     displays dates already supplied with the device records.
// // // //                   </span>
// // // //                 </div>
// // // //               </div>

// // // //               <div className="aci-table-wrap">
// // // //                 <table className="aci-table">
// // // //                   <thead>
// // // //                     <tr>
// // // //                       <th>AC device</th>
// // // //                       <th>Branch / location</th>
// // // //                       <th>Last service</th>
// // // //                       <th>Next service / due date</th>
// // // //                       <th>Planning status</th>
// // // //                     </tr>
// // // //                   </thead>
// // // //                   <tbody>
// // // //                     {filtered.map((d) => {
// // // //                       const due = d._nextService
// // // //                         ? new Date(d._nextService)
// // // //                         : null;
// // // //                       const validDue = due && !Number.isNaN(due.getTime());
// // // //                       const days = validDue
// // // //                         ? Math.ceil((due.getTime() - Date.now()) / 86400000)
// // // //                         : null;
// // // //                       const state =
// // // //                         days === null
// // // //                           ? "Schedule not recorded"
// // // //                           : days < 0
// // // //                             ? "Overdue"
// // // //                             : days <= 14
// // // //                               ? "Due soon"
// // // //                               : "Scheduled";

// // // //                       return (
// // // //                         <tr key={d._id}>
// // // //                           <td>
// // // //                             <strong>{d._id}</strong>
// // // //                           </td>
// // // //                           <td>{d._location}</td>
// // // //                           <td>
// // // //                             {d._lastService
// // // //                               ? String(d._lastService).slice(0, 10)
// // // //                               : "Not recorded"}
// // // //                           </td>
// // // //                           <td>
// // // //                             {validDue
// // // //                               ? due.toLocaleDateString("en-IN")
// // // //                               : "Not scheduled"}
// // // //                           </td>
// // // //                           <td>
// // // //                             <span
// // // //                               className={`aci-severity ${
// // // //                                 state === "Overdue" ? "critical" : ""
// // // //                               }`}
// // // //                             >
// // // //                               {state}
// // // //                             </span>
// // // //                           </td>
// // // //                         </tr>
// // // //                       );
// // // //                     })}
// // // //                   </tbody>
// // // //                 </table>
// // // //               </div>

// // // //               <p className="aci-footnote">
// // // //                 To enable service reminders and engineer work orders, add
// // // //                 maintenance schedule and maintenance record APIs to Django.
// // // //                 This page currently provides visibility only; it does not
// // // //                 create or modify service bookings.
// // // //               </p>
// // // //             </section>
// // // //           )}

// // // //           {/* ============================================================
// // // //               Tab: Device details
// // // //              ============================================================ */}
// // // //           {activeTab === "Device details" && (
// // // //             <section className="aci-card">
// // // //               <CardTitle
// // // //                 title="Individual AC investigation"
// // // //                 subtitle="Select a device to inspect its latest telemetry, status and detected conditions."
// // // //               />

// // // //               <div className="aci-detail-select">
// // // //                 <select
// // // //                   value={current?._id || ""}
// // // //                   onChange={(e) => setSelectedDevice(e.target.value)}
// // // //                 >
// // // //                   {filtered.map((d) => (
// // // //                     <option key={d._id} value={d._id}>
// // // //                       {d._id} · {d._branch}
// // // //                     </option>
// // // //                   ))}
// // // //                 </select>
// // // //               </div>

// // // //               {current ? (
// // // //                 <>
// // // //                   <div className="aci-device-detail-head">
// // // //                     <div>
// // // //                       <h3>{current._id}</h3>
// // // //                       <span>{current._location}</span>
// // // //                     </div>
// // // //                     <StatusPill status={current._status} />
// // // //                   </div>

// // // //                   <div className="aci-detail-grid">
// // // //                     {[
// // // //                       ["Voltage", current._voltage, "V"],
// // // //                       ["Current", current._current, "A"],
// // // //                       ["Active power", current._power, "W"],
// // // //                       ["Energy counter", current._energyWh, "Wh"],
// // // //                       ["Power factor", current._pf, ""],
// // // //                       ["Frequency", current._frequency, "Hz"],
// // // //                       ["Indoor temperature", current._indoor, "°C"],
// // // //                       ["Outdoor temperature", current._outdoor, "°C"],
// // // //                       ["Indoor humidity", current._indoorHumidity, "%"],
// // // //                       ["Outdoor humidity", current._outdoorHumidity, "%"],
// // // //                       [
// // // //                         "Relay",
// // // //                         current._relay === null
// // // //                           ? null
// // // //                           : current._relay === 1
// // // //                             ? "ON"
// // // //                             : "OFF",
// // // //                         "",
// // // //                       ],
// // // //                       ["Alarm status", current._alarm, ""],
// // // //                     ].map(([label, value, unit]) => (
// // // //                       <div key={label}>
// // // //                         <span>{label}</span>
// // // //                         <strong>
// // // //                           {value === null
// // // //                             ? "—"
// // // //                             : typeof value === "number"
// // // //                               ? `${fmt(value, 2)} ${unit}`
// // // //                               : value}
// // // //                         </strong>
// // // //                       </div>
// // // //                     ))}
// // // //                   </div>

// // // //                   <div className="aci-detail-grid">
// // // //                     <div>
// // // //                       <span>Health Score</span>
// // // //                       <strong>
// // // //                         {current._healthScore === null
// // // //                           ? "Not Available"
// // // //                           : `${current._healthScore}/100`}
// // // //                       </strong>
// // // //                     </div>

// // // //                     <div>
// // // //                       <span>Health Classification</span>
// // // //                       <strong>{current._status}</strong>
// // // //                     </div>

// // // //                     <div>
// // // //                       <span>Data Coverage</span>
// // // //                       <strong>
// // // //                         {current._scoreCoverage === null
// // // //                           ? "—"
// // // //                           : `${current._scoreCoverage}%`}
// // // //                       </strong>
// // // //                     </div>
// // // //                   </div>

// // // //                   <div className="aci-device-detail-head aci-detail-subhead">
// // // //                     <h4>Detected conditions</h4>
// // // //                     <span>{fmtTime(current._at)}</span>
// // // //                   </div>

// // // //                   {current._reasons.length ? (
// // // //                     current._reasons.map((r, i) => (
// // // //                       <div className="aci-detail-reason" key={i}>
// // // //                         <AlertTriangle size={16} />
// // // //                         <div>
// // // //                           <strong>{r.title}</strong>
// // // //                           <span>{r.detail}</span>
// // // //                         </div>
// // // //                       </div>
// // // //                     ))
// // // //                   ) : (
// // // //                     <Empty
// // // //                       icon={<ShieldCheck />}
// // // //                       title="No configured rule triggered"
// // // //                       text="This does not certify that the AC is mechanically defect-free."
// // // //                     />
// // // //                   )}
// // // //                 </>
// // // //               ) : (
// // // //                 <Empty
// // // //                   title="No AC data available"
// // // //                   text="No device telemetry was returned for your current access scope."
// // // //                 />
// // // //               )}
// // // //             </section>
// // // //           )}
// // // //         </>
// // // //       )}

// // // //       {/* ---------- Footer note ---------- */}
// // // //       <footer className="aci-footer-note">
// // // //         Rule thresholds are starter configuration values (voltage {VOLTAGE_MIN}–
// // // //         {VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz, PF minimum{" "}
// // // //         {PF_MIN}). Validate them against the site's electrical supply, device
// // // //         specifications and sensor accuracy. Health status is provisional; no
// // // //         mechanical defect is confirmed from these readings alone.
// // // //       </footer>
// // // //     </main>
// // // //   );
// // // // }


// // // // /* ==========================================================================
// // // //    Sub-components
// // // //    ========================================================================== */

// // // // function Kpi({ icon, label, value, hint, tone }) {
// // // //   return (
// // // //     <article className={`aci-kpi ${tone}`}>
// // // //       <div className="aci-kpi-top">
// // // //         <span className="aci-kpi-icon">{icon}</span>
// // // //         <span>{label}</span>
// // // //       </div>
// // // //       <strong>{value}</strong>
// // // //       <small>{hint}</small>
// // // //     </article>
// // // //   );
// // // // }

// // // // function CardTitle({ title, subtitle, action }) {
// // // //   return (
// // // //     <div className="aci-card-title">
// // // //       <div>
// // // //         <h2>{title}</h2>
// // // //         {subtitle && <p>{subtitle}</p>}
// // // //       </div>
// // // //       {action}
// // // //     </div>
// // // //   );
// // // // }

// // // // function HealthBar({ label, value, total, tone }) {
// // // //   return (
// // // //     <div className="aci-health-row">
// // // //       <div>
// // // //         <span>{label}</span>
// // // //         <strong>{value}</strong>
// // // //       </div>
// // // //       <div className="aci-progress">
// // // //         <i
// // // //           className={tone}
// // // //           style={{ width: `${total ? (value / total) * 100 : 0}%` }}
// // // //         />
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // function StatusPill({ status }) {
// // // //   const cls =
// // // //     status === "Normal"
// // // //       ? "normal"
// // // //       : status === "Offline"
// // // //         ? "offline"
// // // //         : status === "Defective candidate"
// // // //           ? "critical"
// // // //           : "abnormal";

// // // //   return <span className={`aci-status ${cls}`}>{status}</span>;
// // // // }

// // // // function Finding({ item }) {
// // // //   return (
// // // //     <div className="aci-finding">
// // // //       <span className={`aci-finding-icon ${item.severity.toLowerCase()}`}>
// // // //         <AlertTriangle size={16} />
// // // //       </span>
// // // //       <div>
// // // //         <strong>
// // // //           {item.device._id} · {item.title}
// // // //         </strong>
// // // //         <span>
// // // //           {item.device._branch} · {item.detail}
// // // //         </span>
// // // //       </div>
// // // //       <StatusPill status={item.device._status} />
// // // //     </div>
// // // //   );
// // // // }

// // // // function Empty({ icon, title, text }) {
// // // //   return (
// // // //     <div className="aci-empty">
// // // //       {icon}
// // // //       <strong>{title}</strong>
// // // //       <span>{text}</span>
// // // //     </div>
// // // //   );
// // // // }

// // // // function Requirement({ label, state, good }) {
// // // //   return (
// // // //     <div className="aci-requirement">
// // // //       <span>{good ? <CheckCircle2 /> : <CircleAlert />}</span>
// // // //       <div>
// // // //         <strong>{label}</strong>
// // // //         <small>{state}</small>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // function DeviceTable({
// // // //   devices,
// // // //   selectedDevice,
// // // //   onSelect,
// // // //   showElectrical = false,
// // // //   showEnergy = false,
// // // // }) {
// // // //   if (!devices.length) {
// // // //     return (
// // // //       <Empty
// // // //         icon={<AirVent />}
// // // //         title="No devices found"
// // // //         text="No AC telemetry matches the current search and filters."
// // // //       />
// // // //     );
// // // //   }

// // // //   return (
// // // //     <div className="aci-table-wrap">
// // // //       <table className="aci-table">
// // // //         <thead>
// // // //           <tr>
// // // //             <th>AC device</th>
// // // //             <th>Branch / location</th>
// // // //             <th>Status</th>
// // // //             {showElectrical && (
// // // //               <>
// // // //                 <th>Voltage</th>
// // // //                 <th>Current</th>
// // // //                 <th>Power</th>
// // // //                 <th>PF</th>
// // // //                 <th>Frequency</th>
// // // //               </>
// // // //             )}
// // // //             {showEnergy && (
// // // //               <>
// // // //                 <th>Energy counter</th>
// // // //                 <th>Relay</th>
// // // //                 <th>Power</th>
// // // //               </>
// // // //             )}
// // // //             {!showElectrical && !showEnergy && (
// // // //               <>
// // // //                 <th>Voltage</th>
// // // //                 <th>Power</th>
// // // //                 <th>Indoor temp.</th>
// // // //               </>
// // // //             )}
// // // //             <th>Last reading</th>
// // // //             <th />
// // // //           </tr>
// // // //         </thead>
// // // //         <tbody>
// // // //           {devices.map((d) => (
// // // //             <tr key={d._id}>
// // // //               <td>
// // // //                 <strong>{d._id}</strong>
// // // //                 <small>
// // // //                   {[d._manufacturer, d._model].filter(Boolean).join(" · ") ||
// // // //                     "Model not registered"}
// // // //                 </small>
// // // //               </td>
// // // //               <td>{d._location}</td>
// // // //               <td>
// // // //                 <StatusPill status={d._status} />
// // // //               </td>
// // // //               {showElectrical && (
// // // //                 <>
// // // //                   <td>{fmt(d._voltage, 1)} V</td>
// // // //                   <td>{fmt(d._current, 2)} A</td>
// // // //                   <td>{fmt(d._power)} W</td>
// // // //                   <td>{fmt(d._pf, 2)}</td>
// // // //                   <td>{fmt(d._frequency, 1)} Hz</td>
// // // //                 </>
// // // //               )}
// // // //               {showEnergy && (
// // // //                 <>
// // // //                   <td>{fmt(d._energyWh, 0)} Wh</td>
// // // //                   <td>{d._relay === null ? "—" : d._relay ? "ON" : "OFF"}</td>
// // // //                   <td>{fmt(d._power)} W</td>
// // // //                 </>
// // // //               )}
// // // //               {!showElectrical && !showEnergy && (
// // // //                 <>
// // // //                   <td>{fmt(d._voltage, 1)} V</td>
// // // //                   <td>{fmt(d._power)} W</td>
// // // //                   <td>{fmt(d._indoor, 1)}°C</td>
// // // //                 </>
// // // //               )}
// // // //               <td>{fmtTime(d._at)}</td>
// // // //               <td>
// // // //                 <button className="aci-link-btn" onClick={() => onSelect(d)}>
// // // //                   Details
// // // //                 </button>
// // // //               </td>
// // // //             </tr>
// // // //           ))}
// // // //         </tbody>
// // // //       </table>
// // // //     </div>
// // // //   );
// // // // }

// // // // /* ==========================================================================
// // // //    Misc helpers
// // // //    ========================================================================== */

// // // // function average(rows, key) {
// // // //   const values = rows
// // // //     .map((r) => r[key])
// // // //     .filter((v) => v !== null && v !== undefined && Number.isFinite(v));
// // // //   return values.length
// // // //     ? values.reduce((a, b) => a + b, 0) / values.length
// // // //     : null;
// // // // }

// // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // import {
// // //   AirVent,
// // //   AlertTriangle,
// // //   CircleAlert,
// // //   Download,
// // //   RefreshCw,
// // //   Search,
// // //   ShieldCheck,
// // //   Wifi,
// // //   WifiOff,
// // // } from "lucide-react";
// // // import "./ACIntelligence.css";
// // // import ACBenchmarking from "./ACBenchmarking";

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
// // //   const load = useCallback(async (background = false) => {
// // //     background ? setRefreshing(true) : setLoading(true);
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
// // //     () => filtered.flatMap((d) => d._reasons.map((r, i) => ({ ...r, device: d, key: `${d._id}-${i}` }))),
// // //     [filtered]
// // //   );

// // //   const counts = {
// // //     total: devices.length,
// // //     online: devices.filter((d) => d._online).length,
// // //     offline: devices.filter((d) => !d._online).length,
// // //     abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
// // //     findings: devices.reduce((s, d) => s + d._reasons.length, 0),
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
// // //       ...alerts.map((a) => [a.device._id, a.device._branch, a.device._location, a.title, a.detail, fmtTime(a.device._at)]),
// // //     ];
// // //     const csv = lines.map((l) => l.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
// // //     const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
// // //     const a = document.createElement("a");
// // //     a.href = url;
// // //     a.download = "ac-alerts.csv";
// // //     a.click();
// // //     URL.revokeObjectURL(url);
// // //   };

// // //   /* ---------- render ---------- */
// // //   return (
// // //     <main className="aci-page">
// // //       {/* Header */}
// // //       {/* <header className="aci-header">
// // //         <div>
// // //           <h1>AC Intelligence</h1>
// // //           <p>Check AC health, find problems and compare units.</p>
// // //         </div>
// // //         <div className="aci-header-actions">
// // //           <span className="aci-updated">
// // //             {lastUpdated
// // //               ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
// // //               : "Waiting for data"}
// // //           </span>
// // //           <button className="aci-btn" onClick={() => load(true)} disabled={refreshing}>
// // //             <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} /> Refresh
// // //           </button>
// // //         </div>
// // //       </header> */}

// // //       {/* Filters */}
// // //       <section className="aci-filterbar">
// // //         <div className="aci-search">
// // //           <Search size={16} />
// // //           <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search AC, model or branch..." />
// // //         </div>
// // //         <select value={branch} onChange={(e) => setBranch(e.target.value)}>
// // //           {branches.map((b) => <option key={b}>{b}</option>)}
// // //         </select>
// // //         <select value={status} onChange={(e) => setStatus(e.target.value)}>
// // //           {STATUSES.map((s) => <option key={s}>{s}</option>)}
// // //         </select>
// // //       </section>

// // //       {error && (
// // //         <div className="aci-error">
// // //           <CircleAlert size={17} />
// // //           <span>{error}</span>
// // //           <button onClick={() => load()}>Try again</button>
// // //         </div>
// // //       )}

// // //       {loading ? (
// // //         <div className="aci-loading">Loading AC data…</div>
// // //       ) : (
// // //         <>
// // //           {/* KPIs */}
// // //           <section className="aci-kpis">
// // //             <Kpi icon={<AirVent />} label="Total ACs" value={counts.total} />
// // //             <Kpi icon={<Wifi />} label="Online" value={counts.online} tone="green" />
// // //             <Kpi icon={<WifiOff />} label="Offline" value={counts.offline} tone="slate" />
// // //             <Kpi icon={<AlertTriangle />} label="Abnormal" value={counts.abnormal} tone="amber" />
// // //             <Kpi icon={<CircleAlert />} label="Findings" value={counts.findings} tone="red" />
// // //           </section>

// // //           {/* Tabs */}
// // //           <nav className="aci-tabs">
// // //             {TABS.map((t) => (
// // //               <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
// // //                 {t}
// // //               </button>
// // //             ))}
// // //           </nav>

// // //           {/* ---------------- Overview ---------------- */}
// // //           {tab === "Overview" && (
// // //             <section className="aci-card">
// // //               <h2>AC fleet</h2>
// // //               <p className="aci-sub">{filtered.length} devices in the current view</p>
// // //               <DeviceTable devices={filtered} onSelect={openDevice} />
// // //             </section>
// // //           )}

// // //           {/* ---------------- Compare ---------------- */}
// // //           {tab === "Compare" && (
// // //             <>
// // //               <ACBenchmarking />

// // //               {/* <section className="aci-card">
// // //                 <h2>Compare ACs side by side</h2>
// // //                 <p className="aci-sub">
// // //                   Pick 2 to 6 devices. {compareIds.length}/6 selected.{" "}
// // //                   <button className="aci-link-btn" onClick={() => setCompareIds([])}>Clear</button>
// // //                 </p>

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
// // //                           ["Status", (d) => d._status],
// // //                           ["Voltage", (d) => `${fmt(d._voltage)} V`],
// // //                           ["Current", (d) => `${fmt(d._current, 2)} A`],
// // //                           ["Power", (d) => `${fmt(d._power)} W`],
// // //                           ["Energy counter", (d) => `${fmt(d._energyWh, 0)} Wh`],
// // //                           ["Power factor", (d) => fmt(d._pf, 2)],
// // //                           ["Indoor temp.", (d) => `${fmt(d._indoor)} °C`],
// // //                           ["Outdoor temp.", (d) => `${fmt(d._outdoor)} °C`],
// // //                           ["Findings", (d) => d._reasons.length],
// // //                         ].map(([label, get]) => (
// // //                           <tr key={label}>
// // //                             <th>{label}</th>
// // //                             {compared.map((d) => <td key={d._id}>{get(d)}</td>)}
// // //                           </tr>
// // //                         ))}
// // //                       </tbody>
// // //                     </table>
// // //                   </div>
// // //                 ) : (
// // //                   <Empty text="Select at least two ACs to compare." />
// // //                 )}
// // //               </section> */}
// // //             </>
// // //           )}

// // //           {/* ---------------- Alerts ---------------- */}
// // //           {tab === "Alerts" && (
// // //             <section className="aci-card">
// // //               <div className="aci-card-head">
// // //                 <div>
// // //                   <h2>Alerts</h2>
// // //                   <p className="aci-sub">{alerts.length} findings from the latest readings</p>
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
// // //                             <strong>{a.title}</strong>
// // //                             <small>{a.detail}</small>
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
// // //             <section className="aci-card">
// // //               <h2>Device details</h2>
// // //               <select className="aci-device-select" value={current?._id || ""} onChange={(e) => setSelectedId(e.target.value)}>
// // //                 {filtered.map((d) => (
// // //                   <option key={d._id} value={d._id}>{d._id} · {d._branch}</option>
// // //                 ))}
// // //               </select>

// // //               {current ? (
// // //                 <>
// // //                   <div className="aci-detail-head">
// // //                     <div>
// // //                       <h3>{current._id}</h3>
// // //                       <span>{current._location}</span>
// // //                       <span>{[current._brand, current._model].filter(Boolean).join(" · ") || "Model not registered"}</span>
// // //                     </div>
// // //                     <StatusPill status={current._status} />
// // //                   </div>

// // //                   <div className="aci-detail-grid">
// // //                     {[
// // //                       ["Voltage", current._voltage, "V"],
// // //                       ["Current", current._current, "A"],
// // //                       ["Power", current._power, "W"],
// // //                       ["Energy counter", current._energyWh, "Wh"],
// // //                       ["Power factor", current._pf, ""],
// // //                       ["Frequency", current._freq, "Hz"],
// // //                       ["Indoor temp.", current._indoor, "°C"],
// // //                       ["Outdoor temp.", current._outdoor, "°C"],
// // //                       ["Indoor humidity", current._indoorHum, "%"],
// // //                       ["Outdoor humidity", current._outdoorHum, "%"],
// // //                       ["Health score", current._score, "/100"],
// // //                       ["Data coverage", current._coverage, "%"],
// // //                     ].map(([label, value, unit]) => (
// // //                       <div key={label}>
// // //                         <span>{label}</span>
// // //                         <strong>{value === null ? "—" : `${fmt(value, 2)} ${unit}`}</strong>
// // //                       </div>
// // //                     ))}
// // //                     <div>
// // //                       <span>Relay</span>
// // //                       <strong>{current._relay === null ? "—" : current._relay === 1 ? "ON" : "OFF"}</strong>
// // //                     </div>
// // //                     <div>
// // //                       <span>Last reading</span>
// // //                       <strong className="small">{fmtTime(current._at)}</strong>
// // //                     </div>
// // //                   </div>

// // //                   <h4>Findings</h4>
// // //                   {current._reasons.length ? (
// // //                     current._reasons.map((r, i) => (
// // //                       <div className="aci-finding" key={i}>
// // //                         <AlertTriangle size={16} />
// // //                         <div>
// // //                           <strong>{r.title}</strong>
// // //                           <span>{r.detail}</span>
// // //                         </div>
// // //                       </div>
// // //                     ))
// // //                   ) : (
// // //                     <Empty icon={<ShieldCheck />} text="No findings. This does not guarantee the AC is defect-free." />
// // //                   )}
// // //                 </>
// // //               ) : (
// // //                 <Empty text="No AC data available." />
// // //               )}
// // //             </section>
// // //           )}
// // //         </>
// // //       )}

// // //       <footer className="aci-footer-note">
// // //         Thresholds are starter values (voltage {VOLTAGE_MIN}–{VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz,
// // //         power factor ≥ {PF_MIN}). A device is shown offline if its last reading is older than 2 minutes.
// // //       </footer>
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

// // // function StatusPill({ status }) {
// // //   const s = String(status).toLowerCase();
// // //   const cls =
// // //     s === "healthy" || s === "normal" ? "good"
// // //     : s.includes("offline") || s.includes("insufficient") ? "grey"
// // //     : s.includes("maintenance") || s.includes("defective") ? "bad"
// // //     : "warn";
// // //   return <span className={`aci-status ${cls}`}>{status}</span>;
// // // }

// // // function Empty({ icon, text }) {
// // //   return (
// // //     <div className="aci-empty">
// // //       {icon}
// // //       <span>{text}</span>
// // //     </div>
// // //   );
// // // }

// // // function DeviceTable({ devices, onSelect }) {
// // //   if (!devices.length) return <Empty icon={<AirVent />} text="No ACs match the current filters." />;

// // //   return (
// // //     <div className="aci-table-wrap">
// // //       <table className="aci-table">
// // //         <thead>
// // //           <tr>
// // //             <th>AC</th>
// // //             <th>Location</th>
// // //             <th>Status</th>
// // //             <th>Voltage</th>
// // //             <th>Power</th>
// // //             <th>Indoor temp.</th>
// // //             <th>Last reading</th>
// // //             <th />
// // //           </tr>
// // //         </thead>
// // //         <tbody>
// // //           {devices.map((d) => (
// // //             <tr key={d._id}>
// // //               <td>
// // //                 <strong>{d._id}</strong>
// // //                 <small>{[d._brand, d._model].filter(Boolean).join(" · ") || "Model not registered"}</small>
// // //               </td>
// // //               <td>{d._location}</td>
// // //               <td><StatusPill status={d._status} /></td>
// // //               <td>{fmt(d._voltage)} V</td>
// // //               <td>{fmt(d._power)} W</td>
// // //               <td>{fmt(d._indoor)} °C</td>
// // //               <td>{fmtTime(d._at)}</td>
// // //               <td><button className="aci-link-btn" onClick={() => onSelect(d._id)}>Details</button></td>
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
// //   const load = useCallback(async (background = false) => {
// //     background ? setRefreshing(true) : setLoading(true);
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
// //     () => filtered.flatMap((d) => d._reasons.map((r, i) => ({ ...r, device: d, key: `${d._id}-${i}` }))),
// //     [filtered]
// //   );

// //   const counts = {
// //     total: devices.length,
// //     online: devices.filter((d) => d._online).length,
// //     offline: devices.filter((d) => !d._online).length,
// //     abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
// //     findings: devices.reduce((s, d) => s + d._reasons.length, 0),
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
// //       ...alerts.map((a) => [a.device._id, a.device._branch, a.device._location, a.title, a.detail, fmtTime(a.device._at)]),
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
// //   const health = ["good", "warn", "bad", "grey"].map((tone) => ({
// //     tone,
// //     label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
// //     count: devices.filter((d) => toneOf(d._status) === tone).length,
// //   }));
// //   const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
// //   const attention = devices.filter((d) => d._reasons.length).slice(0, 5);

// //   /* ---------- render ---------- */
// //   return (
// //     <main className="aci-page">
// //       {/* Header */}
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
// //           <Kpi icon={<CircleAlert />} label="Findings" value={counts.findings} tone="red" />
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
// //       </section>

// //       {error && (
// //         <div className="aci-error">
// //           <CircleAlert size={17} />
// //           <span>{error}</span>
// //           <button onClick={() => load()}>Try again</button>
// //         </div>
// //       )}

// //       {loading ? (
// //         <PageLoader card text="Loading AC benchmarks…" />
// //       ) : (
// //         <>
// //           {/* ---------------- Overview ---------------- */}
// //           {tab === "Overview" && (
// //             <>
// //               <section className="aci-grid-two">
// //                 <div className="aci-card">
// //                   <h2>Fleet health</h2>
// //                   <p className="aci-sub">{counts.total} ACs by current status</p>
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
// //                       <p className="aci-sub">ACs with active findings</p>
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

// //               {/* <section className="aci-card">
// //                 <div className="aci-card-head">
// //                   <div>
// //                     <h2>Compare ACs side by side</h2>
// //                     <p className="aci-sub">Pick 2 to 6 devices · {compareIds.length}/6 selected</p>
// //                   </div>
// //                   {compareIds.length > 0 && (
// //                     <button className="aci-link-btn" onClick={() => setCompareIds([])}>Clear</button>
// //                   )}
// //                 </div>

// //                 <div className="aci-pick-grid">
// //                   {filtered.map((d) => (
// //                     <label key={d._id} className={`aci-pick ${compareIds.includes(d._id) ? "selected" : ""}`}>
// //                       <input
// //                         type="checkbox"
// //                         checked={compareIds.includes(d._id)}
// //                         onChange={() => toggleCompare(d._id)}
// //                         disabled={!compareIds.includes(d._id) && compareIds.length >= 6}
// //                       />
// //                       <span>
// //                         <strong>{d._id}</strong>
// //                         <small>{[d._brand, d._model].filter(Boolean).join(" · ") || d._branch}</small>
// //                       </span>
// //                     </label>
// //                   ))}
// //                 </div>

// //                 {compared.length >= 2 ? (
// //                   <div className="aci-table-wrap">
// //                     <table className="aci-table">
// //                       <thead>
// //                         <tr>
// //                           <th>Parameter</th>
// //                           {compared.map((d) => <th key={d._id}>{d._id}</th>)}
// //                         </tr>
// //                       </thead>
// //                       <tbody>
// //                         {[
// //                           ["Brand / model", (d) => [d._brand, d._model].filter(Boolean).join(" · ") || "—"],
// //                           ["Status", (d) => <StatusPill status={d._status} />],
// //                           ["Voltage", (d) => `${fmt(d._voltage)} V`],
// //                           ["Current", (d) => `${fmt(d._current, 2)} A`],
// //                           // lower power / current is better for the same kind of AC
// //                           ["Power", (d) => `${fmt(d._power)} W`, "_power"],
// //                           ["Energy counter", (d) => `${fmt(d._energyWh, 0)} Wh`],
// //                           ["Power factor", (d) => fmt(d._pf, 2)],
// //                           ["Indoor temp.", (d) => `${fmt(d._indoor)} °C`],
// //                           ["Outdoor temp.", (d) => `${fmt(d._outdoor)} °C`],
// //                           ["Findings", (d) => d._reasons.length, "_findings"],
// //                         ].map(([label, get, key]) => {
// //                           const vals = compared.map((d) => (key === "_findings" ? d._reasons.length : d[key]));
// //                           const nums = vals.filter((v) => v !== null && v !== undefined);
// //                           const lo = Math.min(...nums);
// //                           const hi = Math.max(...nums);
// //                           return (
// //                             <tr key={label}>
// //                               <th>{label}</th>
// //                               {compared.map((d, i) => (
// //                                 <td
// //                                   key={d._id}
// //                                   className={key && nums.length > 1 && lo !== hi ? (vals[i] === lo ? "best" : vals[i] === hi ? "worst" : "") : ""}
// //                                 >
// //                                   {get(d)}
// //                                 </td>
// //                               ))}
// //                             </tr>
// //                           );
// //                         })}
// //                       </tbody>
// //                     </table>
// //                   </div>
// //                 ) : (
// //                   <Empty icon={<Activity />} text="Select at least two ACs to compare." />
// //                 )}
// //                 <p className="aci-note">Green = lowest, red = highest. Compare ACs of the same model and tonnage for a fair result.</p>
// //               </section> */}
// //             </>
// //           )}

// //           {/* ---------------- Alerts ---------------- */}
// //           {tab === "Alerts" && (
// //             <section className="aci-card">
// //               <div className="aci-card-head">
// //                 <div>
// //                   <h2>Alerts</h2>
// //                   <p className="aci-sub">{alerts.length} findings from the latest readings</p>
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
// //                           <td><strong>{a.device._id}</strong></td>
// //                           <td>{a.device._location}</td>
// //                           <td className="wrap">
// //                             <strong>{a.title}</strong>
// //                             <small>{a.detail}</small>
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

// //       <footer className="aci-footer-note">
// //         Thresholds are starter values (voltage {VOLTAGE_MIN}–{VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz,
// //         power factor ≥ {PF_MIN}). A device is shown offline if its last reading is older than 2 minutes.
// //       </footer>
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
//     // _brand: first(row, ["manufacturer", "brand", "make"]),
//     // _model: first(row, ["model_number", "model", "ac_model"]),
//     _brand: first(row, [
//       "brand_name",
//       "manufacturer",
//       "brand",
//       "make",
//     ]),

//     _model: first(row, [
//       "model_name",
//       "model_number",
//       "model",
//       "ac_model",
//     ]),
    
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

// export default function ACIntelligence({ globalFilters = {} }) {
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
//   const load = useCallback(async (background = false) => {
//     background ? setRefreshing(true) : setLoading(true);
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
//     () => filtered.flatMap((d) => d._reasons.map((r, i) => ({ ...r, device: d, key: `${d._id}-${i}` }))),
//     [filtered]
//   );

//   const counts = {
//     total: devices.length,
//     online: devices.filter((d) => d._online).length,
//     offline: devices.filter((d) => !d._online).length,
//     abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
//     findings: devices.reduce((s, d) => s + d._reasons.length, 0),
//   };

//   const current = devices.find((d) => d._id === selectedId) || filtered[0] || null;
//   const compared = devices.filter((d) => compareIds.includes(d._id));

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
//       ...alerts.map((a) => [a.device._id, a.device._branch, a.device._location, a.title, a.detail, fmtTime(a.device._at)]),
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
//   const health = ["good", "warn", "bad", "grey"].map((tone) => ({
//     tone,
//     label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
//     count: devices.filter((d) => toneOf(d._status) === tone).length,
//   }));
//   const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
//   const attention = devices.filter((d) => d._reasons.length).slice(0, 5);

//   /* ---------- render ---------- */
//   return (
//     <main className="aci-page">
//       {/* Header */}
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
//           <Kpi icon={<CircleAlert />} label="Findings" value={counts.findings} tone="red" />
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
//       </section>

//       {error && (
//         <div className="aci-error">
//           <CircleAlert size={17} />
//           <span>{error}</span>
//           <button onClick={() => load()}>Try again</button>
//         </div>
//       )}

//       {loading ? (
//         <PageLoader card text="Loading AC benchmarks…" />
//       ) : (
//         <>
//           {/* ---------------- Overview ---------------- */}
//           {tab === "Overview" && (
//             <>
//               <section className="aci-grid-two">
//                 <div className="aci-card">
//                   <h2>Fleet health</h2>
//                   <p className="aci-sub">{counts.total} ACs by current status</p>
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
//                       <p className="aci-sub">ACs with active findings</p>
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
//               <ACBenchmarking globalFilters={globalFilters} />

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
//                   <p className="aci-sub">{alerts.length} findings from the latest readings</p>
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
//                           <td><strong>{a.device._id}</strong></td>
//                           <td>{a.device._location}</td>
//                           <td className="wrap">
//                             <strong>{a.title}</strong>
//                             <small>{a.detail}</small>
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
//                       ["Outdoor temp.", current._outdoor, "°C"],
//                       ["Indoor humidity", current._indoorHum, "%"],
//                       ["Outdoor humidity", current._outdoorHum, "%"],
//                     ]} />
//                     <Group icon={<Activity />} title="Status" tone="amber" items={[
//                       ["Relay", current._relay === null ? null : current._relay === 1 ? "ON" : "OFF", ""],
//                       ["Alarm", current._alarm, ""],
//                       ["Findings", current._reasons.length, ""],
//                     ]} />
//                   </section>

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
  const load = useCallback(async (background = false) => {
    background ? setRefreshing(true) : setLoading(true);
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
    () => filtered.flatMap((d) => d._reasons.map((r, i) => ({ ...r, device: d, key: `${d._id}-${i}` }))),
    [filtered]
  );

  const counts = {
    total: devices.length,
    online: devices.filter((d) => d._online).length,
    offline: devices.filter((d) => !d._online).length,
    abnormal: devices.filter((d) => ["Abnormal", "Maintenance Required"].includes(d._status)).length,
    findings: devices.reduce((s, d) => s + d._reasons.length, 0),
  };

  const current = devices.find((d) => d._id === selectedId) || filtered[0] || null;
  const compared = devices.filter((d) => compareIds.includes(d._id));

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
      ...alerts.map((a) => [a.device._id, a.device._branch, a.device._location, a.title, a.detail, fmtTime(a.device._at)]),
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
  const health = ["good", "warn", "bad", "grey"].map((tone) => ({
    tone,
    label: { good: "Healthy", warn: "Abnormal", bad: "Needs service", grey: "Offline / no data" }[tone],
    count: devices.filter((d) => toneOf(d._status) === tone).length,
  }));
  const maxPower = Math.max(1, ...filtered.map((d) => d._power ?? 0));
  const attention = devices.filter((d) => d._reasons.length).slice(0, 5);

  /* ---------- render ---------- */
  return (
    <main className="aci-page">
      {/* Header */}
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
          <button className="aci-btn" onClick={() => load(true)} disabled={refreshing}>
            <RefreshCw size={15} className={refreshing ? "aci-spin" : ""} /> Refresh
          </button>
        </div>
      </header>

      {/* KPIs */}
      {!loading && (
        <section className="aci-kpis">
          <Kpi icon={<AirVent />} label="Total ACs" value={counts.total} tone="blue" />
          <Kpi icon={<Wifi />} label="Online" value={counts.online} tone="green" />
          <Kpi icon={<WifiOff />} label="Offline" value={counts.offline} tone="slate" />
          <Kpi icon={<AlertTriangle />} label="Abnormal" value={counts.abnormal} tone="amber" />
          <Kpi icon={<CircleAlert />} label="Findings" value={counts.findings} tone="red" />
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
          <div className="aci-search">
            <Search size={15} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search AC, model, branch" />
          </div>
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
        <PageLoader card text="Loading AC benchmarks…" />
      ) : (
        <>
          {/* ---------------- Overview ---------------- */}
          {tab === "Overview" && (
            <>
              <section className="aci-grid-two">
                <div className="aci-card">
                  <h2>Fleet health</h2>
                  <p className="aci-sub">{counts.total} ACs by current status</p>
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
                      <p className="aci-sub">ACs with active findings</p>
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
                  <p className="aci-sub">{alerts.length} findings from the latest readings</p>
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
                          <td><strong>{a.device._id}</strong></td>
                          <td>{a.device._location}</td>
                          <td className="wrap">
                            <strong>{a.title}</strong>
                            <small>{a.detail}</small>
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
                      ["Outdoor temp.", current._outdoor, "°C"],
                      ["Indoor humidity", current._indoorHum, "%"],
                      ["Outdoor humidity", current._outdoorHum, "%"],
                    ]} />
                    <Group icon={<Activity />} title="Status" tone="amber" items={[
                      ["Relay", current._relay === null ? null : current._relay === 1 ? "ON" : "OFF", ""],
                      ["Alarm", current._alarm, ""],
                      ["Findings", current._reasons.length, ""],
                    ]} />
                  </section>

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

      {/* <footer className="aci-footer-note">
        Thresholds are starter values (voltage {VOLTAGE_MIN}–{VOLTAGE_MAX} V, frequency {FREQUENCY_MIN}–{FREQUENCY_MAX} Hz,
        power factor ≥ {PF_MIN}). A device is shown offline if its last reading is older than 2 minutes.
      </footer> */}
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
