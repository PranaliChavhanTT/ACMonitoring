import React, { useEffect, useMemo, useRef, useState } from "react";
import { formatZoomTick, makeZoomTicks } from "../shared/chartZoom";
import "./ACOnOff.css";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:8000/api"
).replace(/\/$/, "");

const CURRENT_HISTORY_URL = `${API_BASE}/current-history/`;

const ON_COLOR = "#16A34A";
const OFF_COLOR = "#EF4444";

const PERIODS = {
  "24h": {
    label: "Last 24 Hours",
    apiPeriod: "24h",
    days: 1,
  },
  "7d": {
    label: "Last 7 Days",
    apiPeriod: "week",
    days: 7,
  },
  "30d": {
    label: "Last 30 Days",
    apiPeriod: "month",
    days: 30,
  },
};

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  localStorage.getItem("access_token") ||
  localStorage.getItem("accessToken") ||
  "";

const parseDate = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const timestamp =
    typeof value === "number"
      ? value < 1e11
        ? value * 1000
        : value
      : new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : null;
};

const formatDuration = (ms) => {
  const totalMinutes = Math.floor(Math.max(0, ms) / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h`;
  }

  if (hours > 0) {
    return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  return `${minutes}m`;
};

const getRangeLabel = (start, end) => {
  const duration = Math.max(0, end - start);
  return formatDuration(duration);
};

const timestampOf = (row) => {
  return parseDate(
    row?.bucket ??
    row?.bucket_start ??
    row?.timestamp ??
    row?.ts ??
    row?.time
  );
};
const relayOf = (row) => {
  const raw =
    row?.relay ??
    row?.latest_relay ??
    row?.relay_status;

  if (raw !== null && raw !== undefined && raw !== "") {
    if (
      raw === true ||
      raw === 1 ||
      ["1", "true", "on", "active"].includes(
        String(raw).toLowerCase()
      )
    ) {
      return 1;
    }

    if (
      raw === false ||
      raw === 0 ||
      ["0", "false", "off", "inactive"].includes(
        String(raw).toLowerCase()
      )
    ) {
      return 0;
    }
  }

  const current = Number(
    row?.avg ?? row?.current ?? row?.value
  );

  if (Number.isFinite(current)) {
    return current > 0.0001 ? 1 : 0;
  }

  return null;
};

const getIntervalSeconds = (durationMs) => {
  const hours = durationMs / 3600000;

  if (hours <= 24) return 60;
  if (hours <= 24 * 7) return 900;

  return 3600;
};

const getScopeDescription = (scope) => {
  return Object.entries(scope || {})
    .filter(
      ([, value]) =>
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
    )
    .map(([key]) =>
      key
        .replace(/_id$/i, "")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
    )
    .join(" · ");
};

function ACOnOff({
  deviceId = "",
  scope = {},
  endpoint = CURRENT_HISTORY_URL,
  period = "24h",
  from = null,
  to = null,
}) {
  const [rows, setRows] = useState([]);
  const [devices, setDevices] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const config = PERIODS[period] || PERIODS["24h"];
  const scopeKey = JSON.stringify(scope || {});

  const range = useMemo(() => {
    const now = Date.now();

    const selectedEnd = parseDate(to);
    const selectedStart = parseDate(from);

    const end = Math.min(selectedEnd ?? now, now);

    const start =
      selectedStart ??
      end - config.days * 86400000;

    return {
      start,
      end,
      duration: Math.max(0, end - start),
    };
  }, [from, to, config.days]);

  const intervalSeconds = useMemo(
    () => getIntervalSeconds(range.duration),
    [range.duration]
  );

  const hasScope = useMemo(() => {
    return Object.values(scope || {}).some(
      (value) =>
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
    );
  }, [scopeKey]);

  const isSingleDevice = Boolean(deviceId);

  useEffect(() => {
    if (!deviceId && !hasScope) {
      setRows([]);
      setDevices([]);
      setStatus("idle");
      setError("");
      return undefined;
    }

    if (range.duration <= 0) {
      setRows([]);
      setDevices([]);
      setStatus("error");
      setError("Please select a valid date and time range.");
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setRows([]);
    setDevices([]);
    setStatus("loading");
    setError("");

    const load = async () => {
      try {
        const params = new URLSearchParams({
          key: "current",
          period: config.apiPeriod,
          interval_seconds: String(intervalSeconds),
          from: new Date(range.start).toISOString(),
          to: new Date(range.end).toISOString(),
          by_device: "1",
        });
        Object.entries(scope || {}).forEach(([key, value]) => {
          if (
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ""
          ) {
            params.set(key, String(value));
          }
        });
        if (deviceId) {
          params.set("device_id", String(deviceId));
          params.set("ac_id", String(deviceId));
        }

        const token = getToken();

        const response = await fetch(
          `${endpoint}?${params.toString()}`,
          {
            signal: controller.signal,
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {},
            cache: "no-store",
          }
        );

        const payload = await response.json().catch(() => ({}));

        if (!response.ok || payload?.status === "error") {
          throw new Error(
            payload?.message ||
            `Runtime history API returned HTTP ${response.status}.`
          );
        }

        const series = Array.isArray(payload?.series)
          ? payload.series
          : [];

        const deviceList = [];
        const flattened = [];

        series.forEach((item, index) => {
          const id = String(
            item?.device_id ??
            item?.ac_id ??
            item?.id ??
            (deviceId ? deviceId : `series-${index}`)
          );

          const name =
            item?.device_name ||
            item?.ac_name ||
            item?.name ||
            (deviceId ? "Selected AC" : `AC ${index + 1}`);

          deviceList.push({
            id,
            name,
          });

          const data = Array.isArray(item?.data)
            ? item.data
            : [];

          data.forEach((point) => {
            flattened.push({
              ...point,
              device_id: id,
              device_name: name,
              _seriesKey: id,
            });
          });
        });

        if (cancelled) return;
        if (deviceId && deviceList.length === 0) {
            deviceList.push({
                id: String(deviceId),
                name: "Selected AC",
            });
        }

        setDevices(deviceList);
        setRows(flattened);
        setStatus(deviceList.length ? "loaded" : "empty");
        setLastUpdated(Date.now());
      } catch (err) {
        if (
          err.name === "AbortError" ||
          cancelled
        ) {
          return;
        }

        setStatus("error");
        setError(
          err.message || "Unable to load AC runtime."
        );
      }
    };

    load();

    const timer = window.setInterval(load, 30000);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearInterval(timer);
    };
  }, [
    deviceId,
    scopeKey,
    endpoint,
    config.apiPeriod,
    intervalSeconds,
    range.start,
    range.end,
    range.duration,
    hasScope,
  ]);

  const deviceCount = devices.length;
  const maxHoldMs = Math.max(intervalSeconds * 1000 * 2, 2 * 60000);

  // Per-device ON/OFF history -> runtime totals + one step timeline.
  const { runtime, timeline } = useMemo(() => {
    const empty = {
      runtime: { onMs: 0, offMs: 0, onPercent: 0, offPercent: 0 },
      timeline: [],
    };
    if (!devices.length || range.duration <= 0) return empty;

    const grouped = new Map(devices.map((d) => [d.id, []]));

    rows.forEach((row) => {
      const ts = timestampOf(row);
      if (ts === null || ts < range.start || ts >= range.end) return;
      const id = String(row._seriesKey);
      if (!grouped.has(id)) grouped.set(id, []);
      grouped.get(id).push({ ts, state: relayOf(row) === 1 ? 1 : 0 });
    });

    const perDevice = [];
    const eventTimes = new Set([range.start, range.end]);
    let totalOn = 0;

    grouped.forEach((points) => {
      const unique = new Map();
      points.sort((a, b) => a.ts - b.ts).forEach((p) => unique.set(p.ts, p));
      const sorted = Array.from(unique.values());

      let onMs = 0;
      sorted.forEach((p, i) => {
        eventTimes.add(p.ts);
        const validUntil = Math.min(
          sorted[i + 1]?.ts ?? range.end,
          p.ts + maxHoldMs,
          range.end
        );
        if (validUntil < range.end) eventTimes.add(validUntil);
        if (p.state === 1) onMs += Math.max(0, validUntil - p.ts);
      });

      totalOn += onMs;
      perDevice.push({ sorted, cursor: -1 });
    });

    const times = Array.from(eventTimes).sort((a, b) => a - b);

    const line = times.map((t) => {
      let count = 0;
      perDevice.forEach((dev) => {
        while (
          dev.cursor + 1 < dev.sorted.length &&
          dev.sorted[dev.cursor + 1].ts <= t
        ) {
          dev.cursor += 1;
        }
        const p = dev.sorted[dev.cursor];
        if (p && p.state === 1 && t < p.ts + maxHoldMs) count += 1;
      });
      return { t, value: count };
    });

    const totalMs = range.duration * grouped.size;
    const offMs = Math.max(0, totalMs - totalOn);

    return {
      runtime: {
        onMs: totalOn,
        offMs,
        onPercent: totalMs ? (totalOn / totalMs) * 100 : 0,
        offPercent: totalMs ? (offMs / totalMs) * 100 : 0,
      },
      timeline: line,
    };
  }, [rows, devices, range.start, range.end, range.duration, maxHoldMs]);

  // Turn the step timeline into coloured segments for the bar.
  const isFleet = !isSingleDevice && deviceCount > 1;
  const segments = useMemo(() => {
    const out = [];
    for (let i = 0; i < timeline.length - 1; i += 1) {
      const a = timeline[i];
      const b = timeline[i + 1];
      if (b.t <= a.t) continue;
      const last = out[out.length - 1];
      if (last && last.value === a.value) {
        last.end = b.t;
      } else {
        out.push({ start: a.t, end: b.t, value: a.value });
      }
    }
    return out;
  }, [timeline]);

  // Measure the bar so the axis only shows as many labels as actually fit.
  const barRef = useRef(null);
  const [barWidth, setBarWidth] = useState(0);
  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(([entry]) =>
      setBarWidth(entry.contentRect.width)
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [status, timeline.length]);

  const ticks = useMemo(() => {
    const all = makeZoomTicks(range.start, range.end);
    const maxLabels = Math.max(2, Math.floor((barWidth || 600) / 70));
    const step = Math.max(1, Math.ceil(all.length / maxLabels));
    return all.filter((_, i) => i % step === 0);
  }, [range.start, range.end, barWidth]);
  const pct = (t) => ((t - range.start) / range.duration) * 100;

  const fmtTime = (t) =>
    new Date(t).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const rangeLabel = getRangeLabel(range.start, range.end);
  const scopeDescription = getScopeDescription(scope);
  const message =
    status === "loading"
      ? "Loading AC runtime…"
      : status === "error"
        ? error
        : !deviceId && !hasScope
          ? "Select an AC to see its ON / OFF timing."
          : "No relay history for the selected range.";

  return (
    <div className="ac-onoff-card">
      <div className="ac-onoff-head">
        <div className="ac-onoff-title">
          AC ON / OFF
          <span>{rangeLabel}</span>
        </div>

        {status === "loaded" && (
          <div className="ac-onoff-legend">
            <span className="on">
              <i /> ON {formatDuration(runtime.onMs)} ·{" "}
              {runtime.onPercent.toFixed(1)}%
            </span>
            <span className="off">
              <i /> OFF {formatDuration(runtime.offMs)} ·{" "}
              {runtime.offPercent.toFixed(1)}%
            </span>
          </div>
        )}
      </div>

      {status === "loaded" && timeline.length > 0 ? (
        <>
          <div ref={barRef} className="ac-onoff-bar" role="img" aria-label="AC on/off timeline">
            {segments
              .filter((s) => s.value > 0)
              .map((s) => (
                <div
                  key={s.start}
                  className="ac-onoff-seg"
                  style={{
                    left: `${pct(s.start)}%`,
                    width: `${Math.max(pct(s.end) - pct(s.start), 0.15)}%`,
                    opacity: isFleet ? 0.35 + 0.65 * (s.value / deviceCount) : 1,
                  }}
                  title={`${isFleet ? `${s.value} of ${deviceCount} ACs ON` : "ON"}\n${fmtTime(
                    s.start
                  )} → ${fmtTime(s.end)} (${formatDuration(s.end - s.start)})`}
                />
              ))}
          </div>

          <div className="ac-onoff-axis">
            {ticks.map((t) => (
              <span key={t} style={{ left: `${pct(t)}%` }}>
                {formatZoomTick(t, range.start, range.end)}
              </span>
            ))}
          </div>
        </>
      ) : (
        <div className={`ac-onoff-message${status === "error" ? " error" : ""}`}>
          {message}
        </div>
      )}

      {!isSingleDevice && scopeDescription && (
        <div className="ac-onoff-foot">Filters: {scopeDescription}</div>
      )}
    </div>
  );
}

export default ACOnOff;
