import React, { useEffect, useMemo, useState } from "react";
import { GitCompareArrows, RefreshCw } from "lucide-react";
import "./ACToACComparison.css";
import PageLoader from "../../Layout/PageLoader";

const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
  `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

const tokenFromStorage = () => {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    for (const key of ["access_token", "accessToken", "token", "authToken", "jwt", "id_token"]) {
      const value = storage.getItem(key);
      if (value) return value;
    }
  }
  return null;
};

const SPEC_FIELDS = [
  ["manufacturer", "Manufacturer / Brand"],
  ["model_number", "Model Number"],
  ["ac_type", "AC Type"],
  ["compressor_technology", "Compressor Technology"],
  ["rated_cooling_capacity_w", "Rated Cooling Capacity", " W"],
  ["rated_input_power_w", "Rated Input Power", " W"],
  ["iseer_rating", "ISEER Rating"],
  ["bee_star_rating", "BEE Star Rating", " Star"],
  ["bee_label_year", "BEE Label Validity Year"],
  ["annual_energy_consumption_kwh", "Annual Energy Consumption", " kWh"],
];

const TELEMETRY_FIELDS = [
  ["energy_kwh", "Energy Consumption", " kWh"],
  ["average_power_kw", "Average Active Power", " kW"],
  ["average_voltage_v", "Average Voltage", " V"],
  ["average_current_a", "Average Current", " A"],
  ["average_temperature_c", "Average Temperature", " °C"],
  ["average_humidity_pct", "Average Humidity", " %"],
  ["operating_hours", "Operating Hours", " hrs"],
  ["sample_minutes", "Recorded Minutes", " min"],
];

const display = (value, suffix = "") =>
  value === null || value === undefined || value === "" ? "—" :
    `${typeof value === "number" ? Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 }) : value}${suffix}`;

export default function ACToACComparison() {
  const now = new Date();
  const [devices, setDevices] = useState([]);
  const [devicesLoading, setDevicesLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const headers = useMemo(() => {
    const token = tokenFromStorage();
    return { Accept: "application/json", ...(token ? {
      Authorization: token.startsWith("Token ") || token.startsWith("Bearer ") ? token : `Token ${token}`
    } : {}) };
  }, []);

  // useEffect(() => {
  //   let alive = true;
  //   fetch(`${API_ROOT}/analytics/ac-to-ac/`, { headers })
  //     .then(async (response) => {
  //       const data = await response.json();
  //       if (!response.ok) throw new Error(data?.message || "Unable to load AC devices.");
  //       if (alive) setDevices(data.devices || []);
  //     })
  //     .catch((err) => { if (alive) setError(err.message); });
  //   return () => { alive = false; };
  // }, [headers]);

  useEffect(() => {
    let alive = true;

    const loadDevices = async () => {
      setDevicesLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_ROOT}/analytics/ac-to-ac/`,
          { headers, cache: "no-store" }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data?.message || "Unable to load AC devices."
          );
        }

        if (alive) {
          setDevices(Array.isArray(data.devices) ? data.devices : []);
        }
      } catch (err) {
        if (alive) {
          setError(err.message || "Unable to load AC devices.");
        }
      } finally {
        if (alive) setDevicesLoading(false);
      }
    };

    loadDevices();

    return () => {
      alive = false;
    };
  }, [headers]);

  const toggleDevice = (id) => {
    setSelectedIds((previous) => previous.includes(id)
      ? previous.filter((item) => item !== id)
      : previous.length < 6 ? [...previous, id] : previous);
  };

  const compare = async () => {
    if (selectedIds.length < 2) {
      setError("Select at least two AC units to compare.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({
        device_ids: selectedIds.join(","),
        year: String(year),
        month: String(month),
      });
      const response = await fetch(`${API_ROOT}/analytics/ac-to-ac/?${query}`, { headers });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || "Unable to compare selected ACs.");
      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to compare selected ACs.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  if (devicesLoading) {
    return <PageLoader card text="Loading AC devices…" />;
  }

  return (
    <section className="ac2ac-panel">
      <div className="ac2ac-heading">
        <div>
          <h2><GitCompareArrows size={19} /> Particular AC-to-AC Comparison</h2>
          <p>Select specific AC units and compare their registered product specifications and actual telemetry.</p>
        </div>
        <span className="ac2ac-count">{selectedIds.length}/6 selected</span>
      </div>

      <div className="ac2ac-controls">
        <div className="ac2ac-device-picker">
          <div className="ac2ac-picker-title">Select AC units (minimum 2)</div>
          {devices.length ? (
            <div className="ac2ac-device-list">
              {devices.map((device) => (
                <label className={`ac2ac-device-option${selectedIds.includes(device.id) ? " selected" : ""}`} key={device.id}>
                  <input type="checkbox" checked={selectedIds.includes(device.id)} onChange={() => toggleDevice(device.id)} disabled={!selectedIds.includes(device.id) && selectedIds.length >= 6} />
                  <span><strong>{device.label}</strong><small>{[device.manufacturer, device.model_number, device.ac_type, device.capacity_ton ? `${device.capacity_ton} Ton` : ""].filter(Boolean).join(" · ") || device.ac_id}</small></span>
                </label>
              ))}
            </div>
          ) : <p className="ac2ac-muted">No accessible AC devices found.</p>}
        </div>
        <div className="ac2ac-period">
          <label>Year<select value={year} onChange={(e) => setYear(Number(e.target.value))}>{Array.from({ length: 7 }, (_, i) => now.getFullYear() - i).map((y) => <option key={y} value={y}>{y}</option>)}</select></label>
          <label>Month<select value={month} onChange={(e) => setMonth(Number(e.target.value))}>{Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{new Date(2000, i, 1).toLocaleString("en", { month: "long" })}</option>)}</select></label>
          <button type="button" onClick={compare} disabled={loading || selectedIds.length < 2}><RefreshCw size={15} /> {loading ? "Comparing…" : "Compare Selected ACs"}</button>
        </div>
      </div>

      {error && <p className="ac2ac-error">{error}</p>}

      {result && (
        <>
          <div className="ac2ac-result-heading"><strong>Comparison results</strong><span>{result.period}</span></div>
          <div className="ac2ac-table-wrap">
            <table className="ac2ac-table">
              <thead><tr><th>Parameter</th>{result.devices.map((d) => <th key={d.id}>{d.label}<small>{d.id}</small></th>)}</tr></thead>
              <tbody>
                <tr className="ac2ac-group-row"><th colSpan={result.devices.length + 1}>AC Product Specifications (from AC Creation)</th></tr>
                {SPEC_FIELDS.map(([key, label, suffix]) => <tr key={key}><th>{label}</th>{result.devices.map((d) => <td key={d.id}>{display(d.specifications?.[key], suffix)}</td>)}</tr>)}
                <tr className="ac2ac-group-row"><th colSpan={result.devices.length + 1}>Actual Operating Performance · {result.period}</th></tr>
                {TELEMETRY_FIELDS.map(([key, label, suffix]) => <tr key={key}><th>{label}</th>{result.devices.map((d) => <td key={d.id}>{display(d.telemetry?.[key], suffix)}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
          <p className="ac2ac-note">{result.note}</p>
        </>
      )}
    </section>
  );
}
