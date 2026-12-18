import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BarChart3, RefreshCw, ShieldCheck, LockKeyhole, AlertCircle } from "lucide-react";
import "./ACBenchmarking.css";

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
  return { Accept: "application/json", ...(token ? { Authorization: /^(Token|Bearer)\\s/i.test(token) ? token : `Token ${token}` } : {}) };
};

const MODES = [
  { value: "customer", label: "Customer-wise", description: "Anonymous customer fleet aggregates. Platform administrator access only." },
  { value: "brand", label: "Brand-wise", description: "Compare manufacturer-level performance across eligible AC cohorts." },
  { value: "model", label: "Model-wise", description: "Compare models within equivalent capacity and equipment groups." },
  { value: "industry", label: "Industry-wide", description: "Platform-level aggregate benchmarks with privacy thresholds." },
];
const METRICS = [
  { value: "health_score", label: "Average health score", unit: "/100", higherBetter: true },
  { value: "abnormal_rate", label: "Abnormal device rate", unit: "%", lowerBetter: true },
  { value: "energy_per_ton_hour", label: "Energy per ton-hour", unit: "kWh/ton-hour", lowerBetter: true },
  { value: "avg_power", label: "Average active power", unit: "W", lowerBetter: true },
  { value: "alert_rate", label: "Alert rate", unit: "%", lowerBetter: true },
  { value: "maintenance_rate", label: "Maintenance rate", unit: "%", lowerBetter: true },
  { value: "availability", label: "Telemetry availability", unit: "%", higherBetter: true },
];
const safeNum = (v) => Number.isFinite(Number(v)) ? Number(v) : null;

export default function ACBenchmarking() {
  const [mode, setMode] = useState("brand");
  const [metric, setMetric] = useState("health_score");
  const [period, setPeriod] = useState("30d");
  const [capacity, setCapacity] = useState("all");
  const [acType, setAcType] = useState("all");
  const [compressor, setCompressor] = useState("all");
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ min_cohort_size: 10, suppressed_count: 0, generated_at: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [role, setRole] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ mode, metric, period, capacity, ac_type: acType, compressor });
      const response = await fetch(`${API_ROOT}/analytics/benchmarks/?${params.toString()}`, {
        headers: headers(), cache: "no-store",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || payload.message || `Benchmark request failed (${response.status}).`);
      setRows(Array.isArray(payload.results) ? payload.results : []);
      setMeta(payload.meta || {});
      setRole(payload.viewer_role || "");
    } catch (e) {
      setRows([]);
      setError(e.message || "Unable to load anonymous benchmarks.");
    } finally {
      setLoading(false);
    }
  }, [mode, metric, period, capacity, acType, compressor]);

  useEffect(() => { load(); }, [load]);

  const metricInfo = METRICS.find((m) => m.value === metric) || METRICS[0];
  const validRows = useMemo(() => rows.filter((r) => safeNum(r.value) !== null), [rows]);
  const maxValue = Math.max(1, ...validRows.map((r) => safeNum(r.value) || 0));
  const minValue = Math.min(...validRows.map((r) => safeNum(r.value) || 0));
  const best = validRows.length ? validRows.reduce((a, b) => {
    const av = safeNum(a.value), bv = safeNum(b.value);
    return metricInfo.higherBetter ? (bv > av ? b : a) : (bv < av ? b : a);
  }) : null;

  return (
    <section className="acb-wrap">
      <header className="acb-heading">
        <div>
          <div className="acb-eyebrow"><ShieldCheck size={14}/> PRIVACY-SAFE BENCHMARKING</div>
          <h3>Anonymous AC benchmarking</h3>
          <p>Compare aggregate performance without exposing customer owners, branch names, addresses or device identities.</p>
        </div>
        <button className="acb-refresh" onClick={load} disabled={loading}><RefreshCw size={14} className={loading ? "acb-spin" : ""}/> Refresh</button>
      </header>

      <div className="acb-mode-grid">
        {MODES.map((item) => (
          <button key={item.value} className={`acb-mode ${mode === item.value ? "active" : ""}`} onClick={() => setMode(item.value)}>
            <strong>{item.label}</strong><span>{item.description}</span>
          </button>
        ))}
      </div>

      <div className="acb-filters">
        <label>Metric<select value={metric} onChange={(e) => setMetric(e.target.value)}>{METRICS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select></label>
        <label>Period<select value={period} onChange={(e) => setPeriod(e.target.value)}><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="90d">Last 90 days</option><option value="365d">Last 12 months</option></select></label>
        <label>Capacity<select value={capacity} onChange={(e) => setCapacity(e.target.value)}><option value="all">All capacities</option><option value="0.8-1.2">Around 1 ton</option><option value="1.3-1.8">1.5 ton class</option><option value="1.9-2.2">2 ton class</option><option value="2.3+">Above 2 ton</option></select></label>
        <label>AC type<select value={acType} onChange={(e) => setAcType(e.target.value)}><option value="all">All types</option><option value="split">Split</option><option value="window">Window</option><option value="cassette">Cassette</option><option value="ducted">Ducted</option></select></label>
        <label>Compressor<select value={compressor} onChange={(e) => setCompressor(e.target.value)}><option value="all">All technologies</option><option value="inverter">Inverter</option><option value="non_inverter">Non-inverter</option></select></label>
      </div>

      <div className="acb-privacy-note"><LockKeyhole size={16}/><span><strong>Privacy protection:</strong> the server returns aggregate labels only. Small cohorts are suppressed; no owner, customer legal name, branch, address, AC ID or serial number is sent to this page.</span></div>

      {error && <div className="acb-error"><AlertCircle size={17}/><span>{error}</span></div>}
      {loading ? <div className="acb-empty">Loading anonymous benchmark data…</div> : validRows.length ? (
        <>
          <div className="acb-summary-row">
            <div><span>Benchmark groups</span><strong>{validRows.length}</strong></div>
            <div><span>Suppressed small groups</span><strong>{meta.suppressed_count ?? 0}</strong></div>
            <div><span>Minimum cohort</span><strong>{meta.min_cohort_size ?? 10} ACs</strong></div>
            <div><span>Best result for selected metric</span><strong>{best?.label || "—"}</strong></div>
          </div>
          <div className="acb-results">
            <div className="acb-chart-card">
              <div className="acb-card-title"><div><h4>{metricInfo.label}</h4><p>{mode} · {period} · {metricInfo.unit}</p></div><BarChart3 size={19}/></div>
              {validRows.map((row, index) => {
                const value = safeNum(row.value) || 0;
                const width = metricInfo.lowerBetter ? (maxValue === minValue ? 100 : ((maxValue - value) / (maxValue - minValue)) * 100) : (value / maxValue) * 100;
                return <div className="acb-bar-row" key={`${row.label}-${index}`}>
                  <div className="acb-bar-label"><strong>{row.label}</strong><span>{value.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {metricInfo.unit}</span></div>
                  <div className="acb-track"><div className="acb-bar" style={{ width: `${Math.max(2, Math.min(100, width))}%` }}/></div>
                  <small>{row.device_count} eligible ACs · {row.period_label || period}</small>
                </div>;
              })}
            </div>
            <div className="acb-table-card">
              <h4>Benchmark details</h4>
              <div className="acb-table-scroll"><table><thead><tr><th>Anonymous group</th><th>ACs</th><th>Value</th><th>Data coverage</th></tr></thead>
                <tbody>{validRows.map((row, index) => <tr key={`${row.label}-${index}`}><td>{row.label}</td><td>{row.device_count}</td><td>{safeNum(row.value)?.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {metricInfo.unit}</td><td>{row.coverage_pct == null ? "—" : `${row.coverage_pct}%`}</td></tr>)}</tbody>
              </table></div>
            </div>
          </div>
        </>
      ) : !error ? <div className="acb-empty"><ShieldCheck size={24}/><strong>No eligible benchmark groups</strong><span>There may not be enough comparable ACs, historical readings or model specifications for this selection. Broaden the filters or select another period.</span></div> : null}
      <p className="acb-footnote">Benchmark values are descriptive aggregates, not proof that one brand or model is inherently more efficient. Energy comparisons require valid cumulative-Wh differences, operating hours, rated capacity and comparable conditions. Last updated: {meta.generated_at ? new Date(meta.generated_at).toLocaleString("en-IN") : "not available"}.</p>
    </section>
  );
}
