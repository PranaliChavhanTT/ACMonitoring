
// import React, { useEffect, useMemo, useState } from "react";
// import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
// import "./ACOnOff.css";

// const API_BASE = (
//   import.meta.env.VITE_API_BASE_URL ||
//   import.meta.env.VITE_API_BASE ||
//   "http://localhost:8000/api"
// ).replace(/\/$/, "");
// const CURRENT_HISTORY_URL = `${API_BASE}/current-history/`;
// const COLORS = ["#16A34A", "#EF4444"];

// const getToken = () =>
//   localStorage.getItem("token") ||
//   localStorage.getItem("authToken") ||
//   localStorage.getItem("access_token") ||
//   localStorage.getItem("accessToken") || "";

// const formatDuration = (ms) => {
//   const minutes = Math.floor(Math.max(0, ms) / 60000);
//   const hours = Math.floor(minutes / 60);
//   const remaining = minutes % 60;
//   if (hours === 0) return `${remaining}m`;
//   return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
// };

// const timestampOf = (row) => {
//   const raw = row?.bucket ?? row?.bucket_start ?? row?.timestamp ?? row?.ts ?? row?.time;
//   if (raw === null || raw === undefined || raw === "") return null;
//   const n = typeof raw === "number" ? (raw < 1e11 ? raw * 1000 : raw) : new Date(raw).getTime();
//   return Number.isFinite(n) ? n : null;
// };

// const relayOf = (row) => {
//   const raw = row?.relay ?? row?.latest_relay ?? row?.relay_status;
//   if (raw !== null && raw !== undefined && raw !== "") {
//     if (raw === true || raw === 1 || ["1", "true", "on", "active"].includes(String(raw).toLowerCase())) return 1;
//     if (raw === false || raw === 0 || ["0", "false", "off", "inactive"].includes(String(raw).toLowerCase())) return 0;
//   }
//   const current = Number(row?.avg ?? row?.current ?? row?.value);
//   return Number.isFinite(current) ? (current > 0.0001 ? 1 : 0) : null;
// };

// const PERIODS = {
//   "24h": { label: "Last 24 Hours", center: "24h", interval: 60 },
//   "7d": { label: "Last 7 Days", center: "7d", interval: 900 },
//   "30d": { label: "Last 30 Days", center: "30d", interval: 3600 },
// };

// export default function ACOnOff({
//   deviceId = "",
//   scope = {},
//   endpoint = CURRENT_HISTORY_URL,
//   period = "24h",
//   from = null,
//   to = null,
// }) {
//   const [rows, setRows] = useState([]);
//   const [status, setStatus] = useState("idle");
//   const [error, setError] = useState("");
//   const config = PERIODS[period] || PERIODS["24h"];
//   const scopeKey = useMemo(() => JSON.stringify(scope || {}), [scope]);
//   const rangeStart = from ? new Date(from).getTime() : null;
//   const rangeEnd = to ? new Date(to).getTime() : null;

//   useEffect(() => {
//     if (!deviceId && !Object.values(scope || {}).some(v => v != null && String(v).trim())) {
//       setRows([]);
//       setStatus("idle");
//       return undefined;
//     }
//     const controller = new AbortController();
//     let cancelled = false;

//     const load = async () => {
//       setStatus(prev => prev === "loaded" ? prev : "loading");
//       try {
//         const end = Number.isFinite(rangeEnd) ? rangeEnd : Date.now();
//         const start = Number.isFinite(rangeStart) ? rangeStart : end - (period === "7d" ? 7 : period === "30d" ? 30 : 1) * 86400000;
//         const params = new URLSearchParams({
//           key: "current",
//           period: period === "7d" ? "week" : period === "30d" ? "month" : "24h",
//           interval_seconds: String(config.interval),
//           from: new Date(start).toISOString(),
//           to: new Date(end).toISOString(),
//           by_device: "1",
//         });

//         // Always send hierarchy filters, even when a single device is selected.
//         Object.entries(scope || {}).forEach(([key, value]) => {
//           if (value !== undefined && value !== null && String(value).trim() !== "") {
//             params.set(key, String(value));
//           }
//         });
//         if (deviceId) {
//           params.set("device_id", String(deviceId));
//           params.set("ac_id", String(deviceId));
//         }

//         const token = getToken();
//         const response = await fetch(`${endpoint}?${params.toString()}`, {
//           signal: controller.signal,
//           headers: token ? { Authorization: `Bearer ${token}` } : {},
//           cache: "no-store",
//         });
//         const payload = await response.json().catch(() => ({}));
//         if (!response.ok || payload?.status === "error") {
//           throw new Error(payload?.message || `Runtime history API returned HTTP ${response.status}.`);
//         }

//         const series = Array.isArray(payload?.series) ? payload.series : [];
//         const flattened = series.flatMap(item =>
//           (Array.isArray(item?.data) ? item.data : []).map(point => ({
//             ...point,
//             device_id: item.device_id,
//             device_name: item.device_name,
//           }))
//         );
//         if (cancelled) return;
//         setRows(flattened);
//         setStatus(flattened.length ? "loaded" : "empty");
//         setError("");
//       } catch (err) {
//         if (err.name === "AbortError" || cancelled) return;
//         setStatus("error");
//         setError(err.message || "Unable to load AC runtime.");
//       }
//     };

//     load();
//     const timer = window.setInterval(load, 30000);
//     return () => {
//       cancelled = true;
//       controller.abort();
//       window.clearInterval(timer);
//     };
//   }, [deviceId, scopeKey, endpoint, period, rangeStart, rangeEnd, config.interval]);

//   const runtime = useMemo(() => {
//     if (!rows.length) return { onMs: 0, offMs: 0, unknownMs: 0, onPercent: 0, offPercent: 0, knownMinutes: 0 };

//     const now = Date.now();
//     const end = Number.isFinite(rangeEnd) ? Math.min(rangeEnd, now) : now;
//     const start = Number.isFinite(rangeStart) ? rangeStart : end - (period === "7d" ? 7 : period === "30d" ? 30 : 1) * 86400000;
//     const maxHoldMs = Math.max(config.interval * 1000 * 2, 2 * 60000);
//     const byDevice = new Map();
//     rows.forEach(row => {
//       const ts = timestampOf(row);
//       const state = relayOf(row);
//       if (ts === null || state === null || ts < start || ts > end) return;
//       const id = String(row.device_id || "selected-device");
//       if (!byDevice.has(id)) byDevice.set(id, []);
//       byDevice.get(id).push({ ts, state });
//     });

//     let onMs = 0, offMs = 0, unknownMs = 0;
//     byDevice.forEach(points => {
//       points.sort((a, b) => a.ts - b.ts);
//       points.forEach((point, index) => {
//         const nextTs = points[index + 1]?.ts ?? end;
//         const duration = Math.max(0, Math.min(nextTs, point.ts + maxHoldMs, end) - Math.max(point.ts, start));
//         if (point.state === 1) onMs += duration;
//         else offMs += duration;
//       });
//     });
//     const totalMs = Math.max(0, end - start) * byDevice.size;
//     unknownMs = Math.max(0, totalMs - onMs - offMs);
//     const knownMs = onMs + offMs;
//     return {
//       onMs, offMs, unknownMs,
//       onPercent: knownMs ? onMs / knownMs * 100 : 0,
//       offPercent: knownMs ? offMs / knownMs * 100 : 0,
//       knownMinutes: Math.floor(knownMs / 60000),
//     };
//   }, [rows, rangeStart, rangeEnd, period, config.interval]);

//   const chartData = [
//     { name: "ON", value: runtime.onMs, color: COLORS[0] },
//     { name: "OFF", value: runtime.offMs, color: COLORS[1] },
//   ];

//   return (
//     <div className="ac-power-state-card">
//       <div className="ac-power-state-header">
//         <div className="ac-power-state-title">AC Runtime ({config.label})</div>
//         <span className="ac-runtime-live">Selected range</span>
//       </div>
//       {status === "loading" && <div className="ac-runtime-message">Loading AC runtime...</div>}
//       {status === "error" && <div className="ac-runtime-message error">{error}</div>}
//       {status === "empty" && <div className="ac-runtime-message">No relay/current history available for the selected filters and time range.</div>}
//       {status === "loaded" && runtime.knownMinutes > 0 && (
//         <>
//           <div className="ac-runtime-chart">
//             <ResponsiveContainer width="100%" height={230}>
//               <PieChart>
//                 <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={65} outerRadius={90} paddingAngle={1} stroke="none">
//                   {chartData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
//                 </Pie>
//                 <Tooltip formatter={(value, name) => [formatDuration(value), name]} />
//               </PieChart>
//             </ResponsiveContainer>
//             <div className="ac-runtime-center"><strong>{config.center}</strong><span>Runtime</span></div>
//           </div>
//           <div className="ac-runtime-stats">
//             <div className="ac-runtime-stat">
//               <div className="ac-runtime-label"><span className="ac-runtime-indicator on" />ON TIME</div>
//               <strong>{formatDuration(runtime.onMs)}</strong><span>{runtime.onPercent.toFixed(1)}%</span>
//             </div>
//             <div className="ac-runtime-stat">
//               <div className="ac-runtime-label"><span className="ac-runtime-indicator off" />OFF TIME</div>
//               <strong>{formatDuration(runtime.offMs)}</strong><span>{runtime.offPercent.toFixed(1)}%</span>
//             </div>
//           </div>
//           {runtime.unknownMs > 0 && <div className="ac-runtime-unknown">No data: {formatDuration(runtime.unknownMs)}</div>}
//         </>
//       )}
//     </div>
//   );
// }



import React, { useEffect, useMemo, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import "./ACOnOff.css";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:8000/api"
).replace(/\/$/, "");

const CURRENT_HISTORY_URL = `${API_BASE}/current-history/`;

const COLORS = ["#16A34A", "#EF4444"];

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

// Prefer actual relay state.
// Current is used only as a fallback if relay data is unavailable.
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

  // Stringify directly so changes to filter values are detected
  // even if the parent reuses the same scope object.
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

    // Clear results from previous filters immediately.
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

        // Preserve every selected hierarchy filter.
        Object.entries(scope || {}).forEach(([key, value]) => {
          if (
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ""
          ) {
            params.set(key, String(value));
          }
        });

        // When a device is selected, keep its filter as well
        // as the hierarchy filters.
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

        // setDevices(deviceList);
        // setRows(flattened);
        // setStatus(flattened.length ? "loaded" : "empty");
        
        // If a selected AC has no telemetry records,
        // still calculate its entire duration as OFF.
        if (deviceId && deviceList.length === 0) {
            deviceList.push({
                id: String(deviceId),
                name: "Selected AC",
            });
        }

        setDevices(deviceList);
        setRows(flattened);

        // A device with zero readings is still a valid device.
        setStatus(deviceList.length ? "loaded" : "empty");
        setLastUpdated(Date.now());
        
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

  // Calculate runtime independently for every AC.
  // const runtime = useMemo(() => {
  //   const empty = {
  //     onMs: 0,
  //     offMs: 0,
  //     unknownMs: 0,
  //     onPercent: 0,
  //     offPercent: 0,
  //     knownMs: 0,
  //     totalMs: 0,
  //     deviceCount: 0,
  //     perDevice: [],
  //   };

  //   if (!devices.length || range.duration <= 0) {
  //     return empty;
  //   }

  //   const grouped = new Map();

  //   // Initialize every returned device, including devices
  //   // with no valid relay readings.
  //   devices.forEach((device) => {
  //     grouped.set(device.id, []);
  //   });

  //   rows.forEach((row) => {
  //     const ts = timestampOf(row);
  //     const state = relayOf(row);

  //     if (
  //       ts === null ||
  //       state === null ||
  //       ts < range.start ||
  //       ts >= range.end
  //     ) {
  //       return;
  //     }

  //     const id = String(row._seriesKey);

  //     if (!grouped.has(id)) {
  //       grouped.set(id, []);
  //     }

  //     grouped.get(id).push({
  //       ts,
  //       state,
  //     });
  //   });

  //   const maxHoldMs = Math.max(
  //     intervalSeconds * 1000 * 2,
  //     2 * 60000
  //   );

  //   const perDevice = [];

  //   let totalOn = 0;
  //   let totalOff = 0;
  //   let totalUnknown = 0;

  //   grouped.forEach((points, id) => {
  //     // Sort and remove duplicate timestamps.
  //     points.sort((a, b) => a.ts - b.ts);

  //     const unique = new Map();

  //     points.forEach((point) => {
  //       unique.set(point.ts, point);
  //     });

  //     const sorted = Array.from(unique.values());

  //     let onMs = 0;
  //     let offMs = 0;

  //     sorted.forEach((point, index) => {
  //       const nextTs =
  //         sorted[index + 1]?.ts ?? range.end;

  //       // A state is valid only for a limited period.
  //       // Gaps beyond maxHoldMs become unknown time.
  //       const validUntil = Math.min(
  //         nextTs,
  //         point.ts + maxHoldMs,
  //         range.end
  //       );

  //       const intervalStart = Math.max(
  //         point.ts,
  //         range.start
  //       );

  //       const duration = Math.max(
  //         0,
  //         validUntil - intervalStart
  //       );

  //       if (point.state === 1) {
  //         onMs += duration;
  //       } else {
  //         offMs += duration;
  //       }
  //     });

  //     const deviceTotalMs = range.duration;
  //     const knownMs = onMs + offMs;
  //     const unknownMs = Math.max(
  //       0,
  //       deviceTotalMs - knownMs
  //     );

  //     const deviceInfo =
  //       devices.find((device) => device.id === id);

  //     totalOn += onMs;
  //     totalOff += offMs;
  //     totalUnknown += unknownMs;

  //     perDevice.push({
  //       id,
  //       name: deviceInfo?.name || id,
  //       onMs,
  //       offMs,
  //       unknownMs,
  //       knownMs,
  //       onPercent: knownMs
  //         ? (onMs / knownMs) * 100
  //         : 0,
  //       offPercent: knownMs
  //         ? (offMs / knownMs) * 100
  //         : 0,
  //     });
  //   });

  //   const totalMs = range.duration * grouped.size;
  //   const knownMs = totalOn + totalOff;

  //   return {
  //     onMs: totalOn,
  //     offMs: totalOff,
  //     unknownMs: totalUnknown,
  //     knownMs,
  //     totalMs,
  //     deviceCount: grouped.size,
  //     onPercent: knownMs
  //       ? (totalOn / knownMs) * 100
  //       : 0,
  //     offPercent: knownMs
  //       ? (totalOff / knownMs) * 100
  //       : 0,
  //     perDevice: perDevice.sort(
  //       (a, b) => b.onMs - a.onMs
  //     ),
  //   };
  // }, [
  //   rows,
  //   devices,
  //   range.start,
  //   range.end,
  //   range.duration,
  //   intervalSeconds,
  // ]);

  const runtime = useMemo(() => {
      const empty = {
          onMs: 0,
          offMs: 0,
          unknownMs: 0,
          onPercent: 0,
          offPercent: 0,
          knownMs: 0,
          totalMs: 0,
          deviceCount: 0,
          perDevice: [],
      };

      if (!devices.length || range.duration <= 0) {
          return empty;
      }

      const grouped = new Map();

      devices.forEach((device) => {
          grouped.set(device.id, []);
      });

      rows.forEach((row) => {
          const ts = timestampOf(row);

          if (
              ts === null ||
              ts < range.start ||
              ts >= range.end
          ) {
              return;
          }

          const id = String(row._seriesKey);

          if (!grouped.has(id)) {
              grouped.set(id, []);
          }

          const state = relayOf(row);

          grouped.get(id).push({
              ts,
              state: state === 1 ? 1 : 0,
          });
      });

      const maxHoldMs = Math.max(
          intervalSeconds * 1000 * 2,
          2 * 60000
      );

      const perDevice = [];

      let totalOn = 0;
      let totalOff = 0;

      grouped.forEach((points, id) => {
          points.sort((a, b) => a.ts - b.ts);

          // Remove duplicate timestamps.
          const unique = new Map();

          points.forEach((point) => {
              unique.set(point.ts, point);
          });

          const sorted = Array.from(unique.values());

          let onMs = 0;

          sorted.forEach((point, index) => {
              if (point.state !== 1) return;

              const nextTs =
                  sorted[index + 1]?.ts ?? range.end;

              // ON is valid only within the maximum hold period.
              const validUntil = Math.min(
                  nextTs,
                  point.ts + maxHoldMs,
                  range.end
              );

              const duration = Math.max(
                  0,
                  validUntil - Math.max(point.ts, range.start)
              );

              onMs += duration;
          });

          const deviceTotalMs = range.duration;

          // Everything not confirmed ON is considered OFF.
          const offMs = Math.max(
              0,
              deviceTotalMs - onMs
          );

          totalOn += onMs;
          totalOff += offMs;

          const deviceInfo = devices.find(
              (device) => device.id === id
          );

          const knownMs = deviceTotalMs;

          perDevice.push({
              id,
              name: deviceInfo?.name || id,
              onMs,
              offMs,
              unknownMs: 0,
              knownMs,

              onPercent: knownMs
                  ? (onMs / knownMs) * 100
                  : 0,

              offPercent: knownMs
                  ? (offMs / knownMs) * 100
                  : 0,
          });
      });

      const totalMs = range.duration * grouped.size;
      const knownMs = totalMs;

      return {
          onMs: totalOn,
          offMs: totalOff,
          unknownMs: 0,
          knownMs,
          totalMs,
          deviceCount: grouped.size,

          onPercent: knownMs
              ? (totalOn / knownMs) * 100
              : 0,

          offPercent: knownMs
              ? (totalOff / knownMs) * 100
              : 0,

          perDevice: perDevice.sort(
              (a, b) => b.onMs - a.onMs
          ),
      };

  }, [
      rows,
      devices,
      range.start,
      range.end,
      range.duration,
      intervalSeconds,
  ]);


  const chartData = [
    {
      name: "ON",
      value: runtime.onMs,
      color: COLORS[0],
    },
    {
      name: "OFF",
      value: runtime.offMs,
      color: COLORS[1],
    },
  ];

  const rangeLabel = getRangeLabel(
    range.start,
    range.end
  );

  const scopeDescription =
    getScopeDescription(scope);

  const headerTitle = isSingleDevice
    ? "AC Runtime"
    : hasScope
      ? "Filtered AC Runtime"
      : "AC Runtime";

  const centerTitle = isSingleDevice
    ? rangeLabel
    : `${runtime.deviceCount} ACs`;

  const centerSubtitle = isSingleDevice
    ? "Selected range"
    : "Combined fleet";

  return (
    <div className="ac-power-state-card">

      <div className="ac-power-state-header">
        <div className="ac-power-state-title">
          {headerTitle}
        </div>

        <span className="ac-runtime-live">
          {rangeLabel}
        </span>
      </div>

      {scopeDescription && !isSingleDevice && (
        <div className="ac-runtime-filter-label">
          Filters: {scopeDescription}
        </div>
      )}

      {status === "loading" && (
        <div className="ac-runtime-message">
          Loading AC runtime for selected filters...
        </div>
      )}

      {status === "error" && (
        <div className="ac-runtime-message error">
          {error}
        </div>
      )}

      {status === "empty" && (
        <div className="ac-runtime-message">
          No relay/current history available for
          the selected devices and time range.
        </div>
      )}

      {status === "loaded" && (
        <>
          {runtime.knownMs > 0 ? (
            <>
              <div className="ac-runtime-chart">
                <ResponsiveContainer
                  width="100%"
                  height={230}
                >
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={1}
                      stroke="none"
                    >
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value, name) => [
                        formatDuration(value),
                        name,
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="ac-runtime-center">
                  <strong>{centerTitle}</strong>
                  <span>{centerSubtitle}</span>
                </div>
              </div>

              <div className="ac-runtime-stats">

                <div className="ac-runtime-stat">
                  <div className="ac-runtime-label">
                    <span className="ac-runtime-indicator on" />
                    {isSingleDevice
                      ? "ON TIME"
                      : "COMBINED ON TIME"}
                  </div>

                  <strong>
                    {formatDuration(runtime.onMs)}
                  </strong>

                  <span>
                    {runtime.onPercent.toFixed(1)}%
                  </span>
                </div>

                <div className="ac-runtime-stat">
                  <div className="ac-runtime-label">
                    <span className="ac-runtime-indicator off" />
                    {isSingleDevice
                      ? "OFF TIME"
                      : "COMBINED OFF TIME"}
                  </div>

                  <strong>
                    {formatDuration(runtime.offMs)}
                  </strong>

                  <span>
                    {runtime.offPercent.toFixed(1)}%
                  </span>
                </div>

              </div>
            </>
          ) : (
            <div className="ac-runtime-message">
              No valid ON/OFF readings are available
              for the selected range.
            </div>
          )}

          {runtime.unknownMs > 0 && (
            <div className="ac-runtime-unknown">
              No data: {formatDuration(runtime.unknownMs)}
              {!isSingleDevice &&
                ` across ${runtime.deviceCount} ACs`}
            </div>
          )}

          {!isSingleDevice &&
            runtime.perDevice.length > 0 && (
              <div className="ac-runtime-device-list">
                <div className="ac-runtime-device-heading">
                  Individual AC Runtime
                </div>

                {runtime.perDevice.map((device) => (
                  <div
                    className="ac-runtime-device-row"
                    key={device.id}
                  >
                    <div className="ac-runtime-device-info">
                      <strong>{device.name}</strong>
                      <span>
                        {device.onPercent.toFixed(1)}% ON
                        {" · "}
                        {device.offPercent.toFixed(1)}% OFF
                      </span>
                    </div>

                    <div className="ac-runtime-device-times">
                      <span className="on-time">
                        ON {formatDuration(device.onMs)}
                      </span>

                      <span className="off-time">
                        OFF {formatDuration(device.offMs)}
                      </span>
                    </div>

                    {device.unknownMs > 0 && (
                      <div className="ac-runtime-device-unknown">
                        No data: {formatDuration(device.unknownMs)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

          {/* {lastUpdated && (
            <div className="ac-runtime-updated">
              Last updated:{" "}
              {new Date(lastUpdated).toLocaleTimeString()}
            </div>
          )} */}
        </>
      )}
    </div>
  );
}

export default ACOnOff;