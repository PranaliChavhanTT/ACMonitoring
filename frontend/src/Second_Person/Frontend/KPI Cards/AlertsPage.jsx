import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    AlertTriangle, ArrowLeft, RefreshCw, Search, ShieldAlert,
    Activity, Thermometer, Zap, Gauge, Clock3, Wifi,
    ChevronRight, X, Info, CheckCircle2
} from "lucide-react";
import "./AlertsPage.css";

const API_ROOT = (import.meta.env.VITE_API_BASE_URL ||
    `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");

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

const firstValue = (item, keys, fallback = null) => {
    for (const key of keys) {
        const value = item?.[key];
        if (value !== undefined && value !== null && value !== "") return value;
    }
    return fallback;
};

const numericValue = (item, keys) => {
    const value = firstValue(item, keys);
    if (value === null) return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
};

const formatValue = (value, unit = "") =>
    value === null || value === undefined || value === ""
        ? "—"
        : `${Number.isFinite(Number(value)) ? Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 }) : value}${unit ? ` ${unit}` : ""}`;

const getDeviceId = (item) =>
    String(firstValue(item, ["ac_id", "device_id", "tpt_device_id", "device_name", "id"], "Unknown AC"));

const getHealth = (item) =>
    String(firstValue(item, ["health_status", "health", "alert_status", "status", "device_status"], "Unknown"))
        .trim().toLowerCase();

const isAlert = (item) =>
    Number(item?.alarm_status) === 1 ||
    ["attention", "critical", "alert", "warning", "fault", "error"].includes(getHealth(item));

const getReasonList = (item) => {
    const reasons = [];
    const explicit = firstValue(item, [
        "reason", "fault_reason", "alert_reason", "fault_type", "fault",
        "alarm_message", "alert_message", "message"
    ]);
    if (explicit && !["0", "false", "none", "null"].includes(String(explicit).trim().toLowerCase())) {
        reasons.push({
            title: String(firstValue(item, ["fault_type", "fault"], "Reported fault")).replaceAll("_", " "),
            detail: String(explicit),
            source: "Device / fault telemetry",
        });
    }

    const voltage = numericValue(item, ["voltage", "Voltage"]);
    const powerFactor = numericValue(item, ["power_factor", "Power_Factor", "powerFactor"]);
    const frequency = numericValue(item, ["frequency", "Frequency"]);

    if (voltage !== null && (voltage < 234 || voltage > 240)) {
        reasons.push({
            title: voltage < 234 ? "Low voltage" : "High voltage",
            detail: `${formatValue(voltage, "V")} detected. Expected range: 234–240 V.`,
            source: "Telemetry threshold",
        });
    }
    if (powerFactor !== null && (powerFactor < 0.8 || powerFactor > 1)) {
        reasons.push({
            title: "Power factor out of range",
            detail: `${formatValue(powerFactor)} detected. Expected range: 0.80–1.00.`,
            source: "Telemetry threshold",
        });
    }
    if (frequency !== null && (frequency < 45 || frequency > 51)) {
        reasons.push({
            title: frequency < 45 ? "Low frequency" : "High frequency",
            detail: `${formatValue(frequency, "Hz")} detected. Expected range: 45–51 Hz.`,
            source: "Telemetry threshold",
        });
    }

    if (!reasons.length && isAlert(item)) {
        const health = firstValue(item, ["health_status", "health", "alert_status"]);
        reasons.push({
            title: "Device alert reported",
            detail: health
                ? `The device reported a health state of "${health}". No specific fault reason was included in the latest telemetry.`
                : "The device alarm flag is active, but the latest telemetry does not include a detailed fault reason.",
            source: "Alarm status",
        });
    }
    return reasons;
};

const severityFor = (item, reasons) => {
    const raw = String(firstValue(item, ["severity", "alert_severity"], "")).toLowerCase();
    if (raw.includes("critical") || getHealth(item) === "critical") return "Critical";
    if (raw.includes("high")) return "High";
    if (reasons.some((reason) => reason.title.toLowerCase().includes("out of range") ||
        reason.title.toLowerCase().includes("voltage") ||
        reason.title.toLowerCase().includes("frequency"))) return "Warning";
    return "Attention";
};

const getTimestamp = (item) =>
    firstValue(item, ["timestamp", "ts", "last_updated", "last_seen", "created_at", "time"]);

const formatTimestamp = (value) => {
    if (!value) return "Not provided";
    const date = typeof value === "number"
        ? new Date(value > 1e12 ? value : value * 1000)
        : new Date(value);
    return Number.isNaN(date.getTime())
        ? String(value)
        : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

const getLocation = (item) => [
    firstValue(item, ["branch_name", "branch"]),
    firstValue(item, ["floor_name", "floor"]),
    firstValue(item, ["room_name", "room"]),
].filter(Boolean).join(" · ") || "Location not assigned";

function AlertsPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const initialAlerts = location.state?.alerts;
    const [records, setRecords] = useState(Array.isArray(initialAlerts) ? initialAlerts : []);
    const [loading, setLoading] = useState(!Array.isArray(initialAlerts));
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [severityFilter, setSeverityFilter] = useState("All");
    const [selectedId, setSelectedId] = useState("");
    const [faultDetails, setFaultDetails] = useState(null);
    const [faultLoading, setFaultLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(new Date());

    const loadAlerts = useCallback(async ({ background = false } = {}) => {
        if (background) setRefreshing(true);
        else setLoading(true);
        setError("");
        try {
            const token = tokenFromStorage();
            const response = await fetch(`${API_ROOT}/ac-data/`, {
                headers: {
                    Accept: "application/json",
                    ...(token ? {
                        Authorization: token.startsWith("Token ") || token.startsWith("Bearer ")
                            ? token
                            : `Token ${token}`
                    } : {}),
                },
            });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload?.message || "Unable to load AC telemetry.");
            const allRecords = Array.isArray(payload) ? payload : (payload?.data || []);
            setRecords(allRecords.filter(isAlert));
            setLastUpdated(new Date());
        } catch (err) {
            setError(err.message || "Unable to load alerts.");
            if (!records.length && Array.isArray(initialAlerts)) setRecords(initialAlerts);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [initialAlerts, records.length]);

    useEffect(() => {
        if (!Array.isArray(initialAlerts)) {
            Promise.resolve().then(() => loadAlerts());
        }
        // State data is used for the initial navigation; refresh is user controlled.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const enriched = useMemo(() => records.filter(isAlert).map((item) => {
        const reasons = getReasonList(item);
        return {
            ...item,
            _id: getDeviceId(item),
            _reasons: reasons,
            _severity: severityFor(item, reasons),
            _location: getLocation(item),
        };
    }), [records]);

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        return enriched.filter((item) => {
            const matchesSeverity = severityFilter === "All" || item._severity === severityFilter;
            const haystack = [
                item._id, item.device_name, item.model, item.manufacturer,
                item._location, ...item._reasons.map((reason) => `${reason.title} ${reason.detail}`)
            ].join(" ").toLowerCase();
            return matchesSeverity && (!query || haystack.includes(query));
        });
    }, [enriched, search, severityFilter]);

    const selected = filtered.find((item) => item._id === selectedId) || filtered[0] || null;

    useEffect(() => {
        let cancelled = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFaultDetails(null);
        const thingsBoardDeviceId = selected?.tpt_device_id;
        if (!thingsBoardDeviceId) return undefined;

        const loadFaultDetails = async () => {
            setFaultLoading(true);
            try {
                const token = tokenFromStorage();
                const response = await fetch(
                    `${API_ROOT}/ac-faults/?device_id=${encodeURIComponent(thingsBoardDeviceId)}`,
                    {
                        headers: {
                            Accept: "application/json",
                            ...(token ? {
                                Authorization: token.startsWith("Token ") || token.startsWith("Bearer ")
                                    ? token
                                    : `Token ${token}`
                            } : {}),
                        },
                    }
                );
                const payload = await response.json();
                if (!response.ok) throw new Error(payload?.message || "Unable to load processed fault details.");
                if (!cancelled) setFaultDetails(Array.isArray(payload?.data) ? payload.data[0] || null : null);
            } catch {
                // The page still shows reasons derived from the latest AC telemetry.
            } finally {
                if (!cancelled) setFaultLoading(false);
            }
        };
        loadFaultDetails();
        return () => { cancelled = true; };
    }, [selected?.tpt_device_id]);

    const selectedReasons = selected
        ? getReasonList({ ...selected, ...(faultDetails || {}) })
        : [];

    const criticalCount = enriched.filter((item) => item._severity === "Critical").length;
    const warningCount = enriched.filter((item) => item._severity === "Warning").length;
    const attentionCount = enriched.length - criticalCount - warningCount;

    const metricCards = [
        { label: "Voltage", value: numericValue(selected, ["voltage", "Voltage"]), unit: "V", icon: Zap },
        { label: "Current", value: numericValue(selected, ["current", "Current"]), unit: "A", icon: Activity },
        { label: "Active power", value: numericValue(selected, ["active_power", "Active_Power", "activePower", "power", "Power"]), unit: "kW", icon: Gauge },
        { label: "Power factor", value: numericValue(selected, ["power_factor", "Power_Factor", "powerFactor"]), unit: "", icon: Activity },
        { label: "Frequency", value: numericValue(selected, ["frequency", "Frequency"]), unit: "Hz", icon: Activity },
        { label: "Indoor temperature", value: numericValue(selected, ["indoor_temperature", "indoor_temp", "temperature", "temp"]), unit: "°C", icon: Thermometer },
        { label: "Indoor humidity", value: numericValue(selected, ["indoor_humidity", "humidity"]), unit: "%", icon: Activity },
        { label: "Energy", value: numericValue(selected, ["energy_consumption", "Energy_Consumption", "energy", "kwh", "kWh"]), unit: "kWh", icon: Zap },
    ];

    return (
        <main className="alerts-page">
            {/* <header className="alerts-page-header">
                <div className="alerts-title-wrap">
                    <button className="alerts-back-button" type="button" onClick={() => navigate(-1)} aria-label="Back to dashboard">
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <div className="alerts-eyebrow"><ShieldAlert size={15} /> AC MONITORING / ALERT CENTER</div>
                        <h1>Alerts & Fault Monitoring</h1>
                        <p>Review affected AC units, live telemetry, and the reason each alert was triggered.</p>
                    </div>
                </div>
                <div className="alerts-header-actions">
                    <span className="alerts-updated"><Clock3 size={14} /> Updated {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                    <button className="alerts-refresh-button" type="button" onClick={() => loadAlerts({ background: true })} disabled={loading || refreshing}>
                        <RefreshCw size={15} className={refreshing ? "is-spinning" : ""} /> Refresh
                    </button>
                </div>
            </header> */}

            <header className="alerts-page-header">
                <button
                    className="alerts-back-link"
                    type="button"
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft size={16} />
                    <span>Back to Dashboard</span>
                </button>

                <div className="alerts-header-content">
                    <div className="alerts-title-wrap">
                        <div>
                            <h1>Alerts & Fault Monitoring</h1>
                            <p>
                                Review affected AC units, live telemetry, and the
                                reason each alert was triggered.
                            </p>
                        </div>
                    </div>

                    <div className="alerts-header-actions">
                        <span className="alerts-updated">
                            <Clock3 size={14} />
                            Updated {lastUpdated.toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </span>

                        <button
                            className="alerts-refresh-button"
                            type="button"
                            onClick={() => loadAlerts({ background: true })}
                            disabled={loading || refreshing}
                        >
                            <RefreshCw
                                size={15}
                                className={refreshing ? "is-spinning" : ""}
                            />
                            Refresh
                        </button>
                    </div>
                </div>
            </header>

            <section className="alerts-summary-grid">
                <article className="alerts-summary-card total">
                    <span className="alerts-summary-icon"><AlertTriangle size={19} /></span>
                    <div><span>Total active alerts</span><strong>{enriched.length}</strong></div>
                </article>
                <article className="alerts-summary-card critical">
                    <span className="alerts-summary-icon"><ShieldAlert size={19} /></span>
                    <div><span>Critical</span><strong>{criticalCount}</strong></div>
                </article>
                <article className="alerts-summary-card warning">
                    <span className="alerts-summary-icon"><Activity size={19} /></span>
                    <div><span>Warning</span><strong>{warningCount}</strong></div>
                </article>
                <article className="alerts-summary-card attention">
                    <span className="alerts-summary-icon"><Info size={19} /></span>
                    <div><span>Attention</span><strong>{attentionCount}</strong></div>
                </article>
            </section>

            {error && <div className="alerts-error" role="alert">{error}</div>}

            <section className="alerts-workspace">
                <div className="alerts-list-panel">
                    <div className="alerts-list-heading">
                        <div><h2>Alerting AC units</h2><span>{filtered.length} devices shown</span></div>
                        {/* <span className="alerts-live-indicator"><i /> Live</span> */}
                    </div>
                    <div className="alerts-controls">
                        <label className="alerts-search">
                            <Search size={16} />
                            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search AC, branch or reason..." />
                            {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={14} /></button>}
                        </label>
                        <select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)} aria-label="Filter by severity">
                            {["All", "Critical", "Warning", "Attention"].map((item) => <option key={item}>{item}</option>)}
                        </select>
                    </div>

                    {loading ? (
                        <div className="alerts-empty-state"><RefreshCw className="is-spinning" size={22} /><span>Loading alerting devices...</span></div>
                    ) : filtered.length ? (
                        <div className="alerts-device-list">
                            {filtered.map((item) => (
                                <button
                                    type="button"
                                    key={item._id}
                                    className={`alerts-device-row${selectedId === item._id ? " selected" : ""}`}
                                    onClick={() => setSelectedId(item._id)}
                                >
                                    <span className={`alerts-device-symbol ${item._severity.toLowerCase()}`}><AlertTriangle size={17} /></span>
                                    <span className="alerts-device-main">
                                        <strong>{item.device_name || item._id}</strong>
                                        <small>{item._id} · {item._location}</small>
                                        <span className="alerts-device-reason">{item._reasons[0]?.title || "Device alert reported"}</span>
                                    </span>
                                    <span className={`alerts-severity ${item._severity.toLowerCase()}`}>{item._severity}</span>
                                    <ChevronRight size={16} className="alerts-row-chevron" />
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="alerts-empty-state">
                            <CheckCircle2 size={27} />
                            <strong>No active alerts found</strong>
                            <span>{search || severityFilter !== "All" ? "Try changing your search or severity filter." : "All visible AC units are currently clear of reported alerts."}</span>
                        </div>
                    )}
                </div>

                <div className="alerts-detail-panel">
                    {selected ? (
                        <>
                            <div className="alerts-detail-heading">
                                <div>
                                    <span className={`alerts-severity ${selected._severity.toLowerCase()}`}>{selected._severity} alert</span>
                                    <h2>{selected.device_name || selected._id}</h2>
                                    <p>{selected._id} <span>·</span> {selected._location}</p>
                                </div>
                                <span
                                    className={`alerts-status-pill ${
                                        String(firstValue(selected, ["connectivity_status", "device_status", "status"], "Unknown")).toLowerCase() === "online"
                                        ? "online"
                                        : ""
                                    }`}
                                    >
                                    <Wifi size={13} />
                                    {String(firstValue(selected, ["connectivity_status", "device_status", "status"], "Unknown")).toUpperCase()}
                                </span>
                            </div>

                            <div className="alerts-reason-section">
                                <div className="alerts-section-title"><AlertTriangle size={16} /><h3>Why this AC is alerting</h3></div>
                                {selectedReasons.map((reason, index) => (
                                    <article className="alerts-reason-card" key={`${reason.title}-${index}`}>
                                        <strong>{reason.title}</strong>
                                        <p>{reason.detail}</p>
                                        <small>{reason.source}</small>
                                    </article>
                                ))}
                                {faultLoading && <small className="alerts-fault-loading">Checking processed fault details…</small>}
                                {firstValue(faultDetails || selected, ["recommendation", "suggested_action", "action_required"]) && (
                                    <div className="alerts-recommendation">
                                        <strong>Suggested action</strong>
                                        <p>{String(firstValue(faultDetails || selected, ["recommendation", "suggested_action", "action_required"]))}</p>
                                    </div>
                                )}
                            </div>

                            <div className="alerts-section-title telemetry-title"><Activity size={16} /><h3>Latest AC telemetry</h3></div>
                            <div className="alerts-telemetry-grid">
                                {metricCards.map(({ label, value, unit, icon: Icon }) => (
                                    <article className="alerts-telemetry-card" key={label}>
                                        <span><Icon size={15} /> {label}</span>
                                        <strong>{formatValue(value, unit)}</strong>
                                    </article>
                                ))}
                            </div>

                            <div className="alerts-device-info">
                                <div><span>Manufacturer / Model</span><strong>{[selected.manufacturer, selected.model].filter(Boolean).join(" / ") || "Not available"}</strong></div>
                                <div><span>AC type / Capacity</span><strong>{[selected.ac_type || selected.type, selected.capacity_ton ? `${selected.capacity_ton} Ton` : ""].filter(Boolean).join(" / ") || "Not available"}</strong></div>
                                <div><span>Last telemetry</span><strong>{formatTimestamp(getTimestamp(selected))}</strong></div>
                                <div><span>Maintenance date</span><strong>{firstValue(selected, ["last_maintenance_date", "maintenance_date"], "Not available")}</strong></div>
                            </div>
                        </>
                    ) : (
                        <div className="alerts-empty-detail"><AlertTriangle size={25} /><strong>Select an alerting AC</strong><span>Choose a device from the list to inspect its alert reason and telemetry.</span></div>
                    )}
                </div>
            </section>
        </main>
    );
}

export default AlertsPage;
