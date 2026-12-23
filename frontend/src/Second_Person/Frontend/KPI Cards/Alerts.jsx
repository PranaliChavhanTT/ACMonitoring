// // import React from "react";

// // function Alerts({ data = [], active = false, onClick }) {
// //   const alertCount = data.filter(
// //     (item) => Number(item.alarm_status) === 1
// //   ).length;

// //   return (
// //     <button
// //       type="button"
// //       className="kpi-card"
// //       onClick={onClick}
// //       title={active ? "Showing alert ACs. Click to clear." : "Show alert ACs"}
// //       style={{
// //         textAlign: "left",
// //         width: "100%",
// //         cursor: onClick ? "pointer" : "default",
// //         border: active ? "2px solid #dc2626" : undefined,
// //       }}
// //     >
// //       <div className="kpi-icon">⚠️</div>

// //       <div className="kpi-content">
// //         <p>Alerts</p>
// //         <h2>{alertCount}</h2>
// //         <span>{active ? "Filtered Alerts" : "Active Alerts"}</span>
// //       </div>
// //     </button>
// //   );
// // }

// // export default Alerts;


// import React from "react";
// // import { color } from "three/src/nodes/tsl/TSLCore.js";

// function Alerts({ data = [], }) {
//   const alertCount = data.filter(
//     (item) => Number(item.alarm_status) === 1
//   ).length;

//   return (
//     <button
//       type="button"
//       className="kpi-card"
//       // onClick={onClick}
//       // title={"Show alert ACs"}
//       style={{
//         textAlign: "left",
//         width: "100%",
//         cursor: "default",
//         // border: undefined,
//       }}
//     >
//       <div className="kpi-icon">⚠️</div>

//       <div className="kpi-content">
//         <p style={{
//           color:"red",
//         }}>Alerts</p>
//         <h2 style={{
//           // color:"red",
//         }}>{alertCount}</h2>
//         <span>{"Active Alerts"}</span>
//       </div>
//     </button>
//   );
// }

// export default Alerts;


function Alerts({ data = [], onClick }) {
    const alertCount = data.filter(
        (item) =>
            Number(item?.alarm_status) === 1 ||
            ["attention", "critical", "alert", "warning", "fault", "error"].includes(
                String(item?.health_status ?? item?.health ?? item?.alert_status ?? "")
                    .trim()
                    .toLowerCase()
            )
    ).length;

    return (
        <button
            type="button"
            className="kpi-card"
            onClick={onClick}
            title="Open alert and fault monitoring"
            style={{
                textAlign: "left",
                width: "100%",
                cursor: "pointer",
                border: "1px solid #fee2e2",
            }}
        >
            <div className="kpi-icon">⚠️</div>
            <div className="kpi-content">
                <p style={{ color: "#dc2626" }}>Alerts</p>
                <h2>{alertCount}</h2>
                <span>View alert details</span>
            </div>
        </button>
    );
}

export default Alerts;
