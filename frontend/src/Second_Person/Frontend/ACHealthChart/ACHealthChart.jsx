// import React, { useMemo } from "react";
// import {
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
//   Tooltip,
//   Legend,
// } from "recharts";

// const COLORS = {
//   Healthy: "#16a34a",
//   Attention: "#f59e0b",
//   Critical: "#ef4444",
// };

// function ACHealthChart({ data = [] }) {
//   const chartData = useMemo(() => {
//     const counts = { Healthy: 0, Attention: 0, Critical: 0 };

//     data.forEach((item) => {
//       const status = String(item.health_status ?? item.health ?? "Healthy").toLowerCase();

//       if (status === "critical") {
//         counts.Critical++;
//       } else if (status === "attention" || status === "warning") {
//         counts.Attention++;
//       } else {
//         counts.Healthy++;
//       }
//     });

//     return [
//       { name: "Healthy", value: counts.Healthy },
//       { name: "Attention", value: counts.Attention },
//       { name: "Critical", value: counts.Critical },
//     ];
//   }, [data]);

//   const total = data.length;

//   return (
//     <div className="chart-box">
//       <div className="chart-header">
//         <div>
//           <h3>❤️ AC Health Status</h3>
//           <span>Current unit health</span>
//         </div>
//       </div>

//       {total === 0 ? (
//         <div className="chart-empty">No health data available</div>
//       ) : (
//         <div className="health-chart-container">
//           <ResponsiveContainer width="60%" height={240}>
//             <PieChart>
//               <Pie
//                 data={chartData}
//                 dataKey="value"
//                 nameKey="name"
//                 cx="40%"
//                 cy="50%"
//                 innerRadius={60}
//                 outerRadius={90}
//                 paddingAngle={3}
//               >
//                 {chartData.map((entry) => (
//                   <Cell key={entry.name} fill={COLORS[entry.name]} />
//                 ))}
//               </Pie>
//               <Tooltip />
//               <Legend />
//             </PieChart>
//           </ResponsiveContainer>

//           <div className="health-center">
//             <strong>{total}</strong>
//             <span>Total AC Units</span>
//           </div>

//           <div className="health-legend">
//             {chartData.map((item) => {
//               const percentage =
//                 total > 0 ? ((item.value / total) * 100).toFixed(0) : 0;

//               return (
//                 <div className="health-item" key={item.name}>
//                   <span
//                     className="health-dot"
//                     style={{ backgroundColor: COLORS[item.name] }}
//                   />
//                   <span>{item.name}</span>
//                   <strong>
//                     {item.value} {" "}
//                     <span>{percentage}%</span>
//                     {/* ({percentage}%) */}
//                   </strong>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default ACHealthChart;


import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

const COLORS = {
  Healthy: "#16a34a",
  Attention: "#f59e0b",
  Critical: "#ef4444",
  "Offline / Unknown": "#64748b",
};

function getCategory(item) {
  const status = String(
    item.health_status ?? ""
  ).trim().toLowerCase();

  switch (status) {
    case "healthy":
    case "normal":
      return "Healthy";

    case "abnormal":
    case "attention":
    case "warning":
      return "Attention";

    case "maintenance required":
    case "critical":
      return "Critical";

    default:
      return "Offline / Unknown";
  }
}

function ACHealthChart({ data = [] }) {
  // const chartData = useMemo(() => {
  //   const counts = {
  //     Healthy: 0,
  //     Attention: 0,
  //     Critical: 0,
  //     "Offline / Unknown": 0,
  //   };

  //   data.forEach((item) => {
  //     counts[getCategory(item)]++;
  //   });

  //   return Object.entries(counts).map(
  //     ([name, value]) => ({ name, value })
  //   );
  // }, [data]);

  const chartData = useMemo(() => {
    const counts = {
        Healthy: 0,
        Attention: 0,
        Critical: 0,
        "Offline / Unknown": 0,
    };

    data.forEach((item) => {
        const status = String(item.health_status ?? "")
            .trim()
            .toLowerCase();

        if (status === "healthy" || status === "normal") {
            counts.Healthy++;
        } else if (
            status === "abnormal" ||
            status === "attention" ||
            status === "warning"
        ) {
            counts.Attention++;
        } else if (status === "critical") {
            counts.Critical++;
        } else if (status === "maintenance required") {
            counts.Attention++;
        } else {
            counts["Offline / Unknown"]++;
        }
    });

    return Object.entries(counts).map(([name, value]) => ({
        name,
        value,
    }));
}, [data]);

  const total = data.length;

  return (
    <div className="chart-box">
      <div className="chart-header">
        <div>
          <h3>❤️ AC Health Status</h3>
          <span>Current unit health</span>
        </div>
      </div>

      {total === 0 ? (
        <div className="chart-empty">
          No health data available
        </div>
      ) : (
        <div className="health-chart-container">
          <div className="health-donut">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.filter(
                    (item) => item.value > 0
                  )}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="65%"
                  outerRadius="90%"
                  paddingAngle={0}
                  stroke="none"
                >
                  {chartData
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <Cell
                        key={item.name}
                        fill={COLORS[item.name]}
                      />
                    ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="health-center">
              <strong>{total}</strong>
              <span>Total AC Units</span>
            </div>
          </div>

          <div className="health-legend">
            {chartData.map((item) => (
              <div className="health-item" key={item.name}>
                <span
                  className="health-dot"
                  style={{
                    backgroundColor: COLORS[item.name],
                  }}
                />
                <span>{item.name}</span>
                <strong>
                  {item.value} ·{" "}
                  {((item.value / total) * 100).toFixed(1)}%
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ACHealthChart;