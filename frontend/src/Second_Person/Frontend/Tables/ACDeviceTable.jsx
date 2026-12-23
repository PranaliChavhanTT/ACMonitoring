
// // import React, { useMemo } from "react";

// // const value = (item, ...keys) => {
// //   for (const key of keys) {
// //     if (item?.[key] !== undefined && item?.[key] !== null && item?.[key] !== "") return item[key];
// //   }
// //   return "—";
// // };

// // const numeric = (item, ...keys) => {
// //   const raw = value(item, ...keys);
// //   const n = Number(raw);
// //   return Number.isFinite(n) ? n : null;
// // };

// // const formatTimestamp = (raw) => {
// //   if (raw === "—" || raw === undefined || raw === null) return null;
// //   const d = new Date(raw);
// //   if (Number.isNaN(d.getTime())) return { time: String(raw), date: "" };

// //   const time = d.toLocaleTimeString("en-IN", {
// //     hour: "2-digit",
// //     minute: "2-digit",
// //     second: "2-digit",
// //     hour12: false,
// //   });
// //   const date = d.toLocaleDateString("en-IN", {
// //     day: "2-digit",
// //     month: "short",
// //     year: "numeric",
// //   });
// //   return { time, date };
// // };

// // function ACDeviceTable({ data = [] }) {
// //   const rows = useMemo(
// //     () =>
// //       (Array.isArray(data) ? data : []).map((item, index) => ({
// //         key: value(item, "device_id", "tpt_device_id", "id", "ac_id") || index,
// //         id: value(item, "ac_id", "device_name", "device_id", "id"),
// //         status: String(value(item, "status", "device_status", "ac_status", "state")).toLowerCase(),
// //         energy: numeric(item, "energy_consumption", "energy", "kwh", "kWh"),
// //         power: numeric(item, "active_power", "power", "Power"),
// //         voltage: numeric(item, "voltage", "Voltage"),
// //         current: numeric(item, "current", "Current"),
// //         temperature: numeric(item, "indoor_temperature", "indoor_temp", "temperature", "temp"),
// //         humidity: numeric(item, "indoor_humidity", "humidity"),
// //         timestamp: value(item, "timestamp", "ts", "last_updated", "time"),
// //       })),
// //     [data]
// //   );

// //   return (
// //     <div className="chart-box table-chart-box">
// //       <div className="chart-header">
// //         <div>
// //           <h3>AC Units in Current Scope</h3>
// //           <span>Live telemetry available for the selected location</span>
// //         </div>
// //       </div>

// //       {rows.length === 0 ? (
// //         <div className="chart-empty">No AC telemetry available for this location.</div>
// //       ) : (
// //         <div className="table-wrapper">
// //           <table className="ac-table ac-device-table">
// //             <thead>
// //               <tr>
// //                 <th>AC / Device</th>
// //                 <th>Status</th>
// //                 <th>Energy (kWh)</th>
// //                 <th>Power (W)</th>
// //                 <th>Voltage (V)</th>
// //                 <th>Current (A)</th>
// //                 <th>Temp (°C)</th>
// //                 <th>Humidity (%)</th>
// //                 <th>Timestamp</th>
// //               </tr>
// //             </thead>
// //             <tbody>
// //               {rows.map((row) => {
// //                 const onlineState = ["online", "1", "on", "active", "running", "true"].includes(row.status);
// //                 const ts = formatTimestamp(row.timestamp);
// //                 return (
// //                   <tr key={row.key}>
// //                     <td className="branch-name">{row.id}</td>
// //                     <td>
// //                       <span className={`ac-device-status ${onlineState ? "is-on" : "is-off"}`}>
// //                         {row.status === "—" ? "Unknown" : row.status.toUpperCase()}
// //                       </span>
// //                     </td>
// //                     <td>{row.energy === null ? "—" : row.energy.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
// //                     <td>{row.power === null ? "—" : row.power.toFixed(2)}</td>
// //                     <td>{row.voltage === null ? "—" : row.voltage.toFixed(1)}</td>
// //                     <td>{row.current === null ? "—" : row.current.toFixed(2)}</td>
// //                     <td>{row.temperature === null ? "—" : row.temperature.toFixed(1)}</td>
// //                     <td>{row.humidity === null ? "—" : row.humidity.toFixed(1)}</td>
// //                     <td>
// //                       {ts === null ? (
// //                         "—"
// //                       ) : (
// //                         <span className="ts-cell">
// //                           <span className="ts-time">{ts.time}</span>
// //                           {ts.date && <span className="ts-date">{ts.date}</span>}
// //                         </span>
// //                       )}
// //                     </td>
// //                   </tr>
// //                 );
// //               })}
// //             </tbody>
// //           </table>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // export default ACDeviceTable;



// import { useMemo } from "react";

// const value = (item, ...keys) => {
//   for (const key of keys) {
//     if (item?.[key] !== undefined && item?.[key] !== null && item?.[key] !== "") return item[key];
//   }
//   return "—";
// };

// const numeric = (item, ...keys) => {
//   const raw = value(item, ...keys);
//   const n = Number(raw);
//   return Number.isFinite(n) ? n : null;
// };

// const isAlert = (item) =>
//   Number(item?.alarm_status) === 1 ||
//   ["attention", "critical", "alert", "warning", "fault", "error"].includes(
//     String(
//       item?.health_status ??
//       item?.health ??
//       item?.alert_status ??
//       ""
//     ).trim().toLowerCase()
//   );

// const formatTimestamp = (raw) => {
//   if (raw === "—" || raw === undefined || raw === null) return null;
//   const d = new Date(raw);
//   if (Number.isNaN(d.getTime())) return { time: String(raw), date: "" };

//   const time = d.toLocaleTimeString("en-IN", {
//     hour: "2-digit",
//     minute: "2-digit",
//     second: "2-digit",
//     hour12: false,
//   });
//   const date = d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
//   return { time, date };
// };

// function ACDeviceTable({ data = [] }) {
//   const rows = useMemo(
//     () =>
//       (Array.isArray(data) ? data : []).map((item, index) => ({
//         key: value(item, "device_id", "tpt_device_id", "id", "ac_id") || index,
//         id: value(item, "ac_id", "device_name", "device_id", "id"),
//         alerting: isAlert(item),
//         status: String(value(item, "status", "device_status", "ac_status", "state")).toLowerCase(),
//         energy: numeric(item, "energy_consumption", "energy", "kwh", "kWh"),
//         power: numeric(item, "active_power", "power", "Power"),
//         voltage: numeric(item, "voltage", "Voltage"),
//         current: numeric(item, "current", "Current"),
//         temperature: numeric(item, "indoor_temperature", "indoor_temp", "temperature", "temp"),
//         humidity: numeric(item, "indoor_humidity", "humidity"),
//         timestamp: value(item, "timestamp", "ts", "last_updated", "time"),
//       })),
//     [data]
//   );

//   return (
//     <div className="chart-box table-chart-box">
//       <div className="chart-header">
//         <div>
//           <h3>AC Units in Current Scope</h3>
//           <span>Live telemetry available for the selected location</span>
//         </div>
//       </div>

//       {rows.length === 0 ? (
//         <div className="chart-empty">No AC telemetry available for this location.</div>
//       ) : (
//         <div className="table-wrapper">
//           <table className="ac-table ac-device-table">
//             <thead>
//               <tr>
//                 <th>AC / Device</th>
//                 <th>Status</th>
//                 <th>Energy (kWh)</th>
//                 <th>Power (W)</th>
//                 <th>Voltage (V)</th>
//                 <th>Current (A)</th>
//                 <th>Temp (°C)</th>
//                 <th>Humidity (%)</th>
//                 <th>Timestamp</th>
//               </tr>
//             </thead>
//             <tbody>
//               {rows.map((row) => {
//                 const onlineState = ["online", "1", "on", "active", "running", "true"].includes(row.status);
//                 const ts = formatTimestamp(row.timestamp);
//                 return (
//                   <tr key={row.key} className={row.alerting ? "ac-device-alert-row" : ""}>
//                     <td className="branch-name">
//                       <span className="ac-device-name-cell">
//                         {row.id}
//                         {row.alerting && <span className="ac-device-alert-badge">ALERT</span>}
//                       </span>
//                     </td>
//                     <td>
//                       <span className={`ac-device-status ${onlineState ? "is-on" : "is-off"}`}>
//                         {row.status === "—" ? "Unknown" : row.status.toUpperCase()}
//                       </span>
//                     </td>
//                     <td>{row.energy === null ? "—" : row.energy.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
//                     <td>{row.power === null ? "—" : row.power.toFixed(2)}</td>
//                     <td>{row.voltage === null ? "—" : row.voltage.toFixed(1)}</td>
//                     <td>{row.current === null ? "—" : row.current.toFixed(2)}</td>
//                     <td>{row.temperature === null ? "—" : row.temperature.toFixed(1)}</td>
//                     <td>{row.humidity === null ? "—" : row.humidity.toFixed(1)}</td>
//                     <td>
//                       {ts === null ? (
//                         "—"
//                       ) : (
//                         <span className="ts-cell">
//                           <span className="ts-time">{ts.time}</span>
//                           {ts.date && <span className="ts-date">{ts.date}</span>}
//                         </span>
//                       )}
//                     </td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }

// export default ACDeviceTable;



import { useMemo } from "react";

const value = (item, ...keys) => {
  for (const key of keys) {
    if (item?.[key] !== undefined && item?.[key] !== null && item?.[key] !== "") return item[key];
  }
  return "—";
};

const numeric = (item, ...keys) => {
  const raw = value(item, ...keys);
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

const isAlert = (item) =>
  Number(item?.alarm_status) === 1 ||
  ["attention", "critical", "alert", "warning", "fault", "error"].includes(
    String(
      item?.health_status ??
      item?.health ??
      item?.alert_status ??
      ""
    ).trim().toLowerCase()
  );

const getAlertMetrics = (item) => {
  const alerts = [];
  const voltage = numeric(item, "voltage", "Voltage");
  const powerFactor = numeric(item, "power_factor", "Power_Factor", "powerFactor");
  const frequency = numeric(item, "frequency", "Frequency");

  // Keep these limits aligned with the Alerts page threshold checks.
  if (voltage !== null && (voltage < 234 || voltage > 240)) alerts.push("voltage");
  if (powerFactor !== null && (powerFactor < 0.8 || powerFactor > 1)) alerts.push("powerFactor");
  if (frequency !== null && (frequency < 45 || frequency > 51)) alerts.push("frequency");

  return alerts;
};

const alertCellClass = (row, metric) =>
  row.alertMetrics.includes(metric) ? "ac-device-alert-value" : "";

const formatTimestamp = (raw) => {
  if (raw === "—" || raw === undefined || raw === null) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return { time: String(raw), date: "" };

  const time = d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const date = d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  return { time, date };
};

function ACDeviceTable({ data = [] }) {
  const rows = useMemo(
    () =>
      (Array.isArray(data) ? data : []).map((item, index) => ({
        key: value(item, "device_id", "tpt_device_id", "id", "ac_id") || index,
        id: value(item, "ac_id", "device_name", "device_id", "id"),
        alerting: isAlert(item),
        alertMetrics: getAlertMetrics(item),
        status: String(value(item, "status", "device_status", "ac_status", "state")).toLowerCase(),
        energy: numeric(item, "energy_consumption", "energy", "kwh", "kWh"),
        power: numeric(item, "active_power", "power", "Power"),
        voltage: numeric(item, "voltage", "Voltage"),
        powerFactor: numeric(item, "power_factor", "Power_Factor", "powerFactor"),
        frequency: numeric(item, "frequency", "Frequency"),
        current: numeric(item, "current", "Current"),
        temperature: numeric(item, "indoor_temperature", "indoor_temp", "temperature", "temp"),
        humidity: numeric(item, "indoor_humidity", "humidity"),
        timestamp: value(item, "timestamp", "ts", "last_updated", "time"),
      })),
    [data]
  );

  return (
    <div className="chart-box table-chart-box">
      <div className="chart-header">
        <div>
          <h3>AC Units in Current Scope</h3>
          <span>Live telemetry available for the selected location</span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="chart-empty">No AC telemetry available for this location.</div>
      ) : (
        <div className="table-wrapper">
          <table className="ac-table ac-device-table">
            <thead>
              <tr>
                <th>AC / Device</th>
                <th>Status</th>
                <th>Energy (kWh)</th>
                <th>Power (W)</th>
                <th>Voltage (V)</th>
                <th>Power Factor</th>
                <th>Frequency (Hz)</th>
                <th>Current (A)</th>
                <th>Temp (°C)</th>
                <th>Humidity (%)</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const onlineState = ["online", "1", "on", "active", "running", "true"].includes(row.status);
                const ts = formatTimestamp(row.timestamp);
                return (
                  <tr key={row.key} className={row.alerting ? "ac-device-alert-row" : ""}>
                    <td className="branch-name">
                      <span className="ac-device-name-cell">
                        {row.id}
                        {row.alerting && <span className="ac-device-alert-badge">ALERT</span>}
                      </span>
                    </td>
                    <td>
                      <span className={`ac-device-status ${onlineState ? "is-on" : "is-off"}`}>
                        {row.status === "—" ? "Unknown" : row.status.toUpperCase()}
                      </span>
                    </td>
                    <td>{row.energy === null ? "—" : row.energy.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                    <td>{row.power === null ? "—" : row.power.toFixed(2)}</td>
                    <td className={alertCellClass(row, "voltage")} title={row.alertMetrics.includes("voltage") ? "Outside expected range: 234–240 V" : ""}>
                      {row.voltage === null ? "—" : row.voltage.toFixed(1)}
                    </td>
                    <td className={alertCellClass(row, "powerFactor")} title={row.alertMetrics.includes("powerFactor") ? "Outside expected range: 0.80–1.00" : ""}>
                      {row.powerFactor === null ? "—" : row.powerFactor.toFixed(2)}
                    </td>
                    <td className={alertCellClass(row, "frequency")} title={row.alertMetrics.includes("frequency") ? "Outside expected range: 45–51 Hz" : ""}>
                      {row.frequency === null ? "—" : row.frequency.toFixed(1)}
                    </td>
                    <td>{row.current === null ? "—" : row.current.toFixed(2)}</td>
                    <td>{row.temperature === null ? "—" : row.temperature.toFixed(1)}</td>
                    <td>{row.humidity === null ? "—" : row.humidity.toFixed(1)}</td>
                    <td>
                      {ts === null ? (
                        "—"
                      ) : (
                        <span className="ts-cell">
                          <span className="ts-time">{ts.time}</span>
                          {ts.date && <span className="ts-date">{ts.date}</span>}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ACDeviceTable;
