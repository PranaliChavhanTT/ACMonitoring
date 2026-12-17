
// import React, { useEffect, useState } from "react";
// import {
//   Search,
//   Pencil,
//   Save,
//   X,
//   RefreshCw,
// } from "lucide-react";
// import "./StatewiseCostMaster.css";

// const API_BASE = "/api";

// const emptyValues = {
//   discom: "",
//   cost_100: "",
//   cost_300: "",
//   cost_500: "",
//   tariff_year: "",
//   city_ac_cost: "",
// };

// const fields = [
//   "discom",
//   "cost_100",
//   "cost_300",
//   "cost_500",
//   "tariff_year",
//   "city_ac_cost",
// ];

// function StatewiseCostMaster({ onBack }) {
//   const [records, setRecords] = useState([]);
//   const [editingState, setEditingState] = useState(null);
//   const [editValues, setEditValues] = useState(emptyValues);
//   const [search, setSearch] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");

//   const getHeaders = () => {
//     const token =
//       localStorage.getItem("token") ||
//       localStorage.getItem("authToken") ||
//       localStorage.getItem("access_token") ||
//       localStorage.getItem("accessToken");

//     return {
//       "Content-Type": "application/json",
//       ...(token ? { Authorization: `Token ${token}` } : {}),
//     };
//   };

// //   const fetchRecords = async () => {
// //     setLoading(true);
// //     setError("");

// //     try {
// //       const response = await fetch(
// //         `${API_BASE}/state-electricity-costs/`,
// //         {
// //           headers: getHeaders(),
// //         }
// //       );

// //       if (!response.ok) {
// //         throw new Error("Unable to fetch state costing records.");
// //       }

// //       const result = await response.json();
// //       setRecords(result.data || []);
// //     } catch (err) {
// //       setError(err.message);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

//     const fetchRecords = async () => {
//     setLoading(true);
//     setError("");

//     try {
//         const response = await fetch(
//         "/api/state-electricity-costs/",
//         {
//             method: "GET",
//             headers: getHeaders(),
//         }
//         );

//         const contentType = response.headers.get("content-type");

//         const responseText = await response.text();

//         if (!contentType?.includes("application/json")) {
//         console.error("Expected JSON but received:", {
//             status: response.status,
//             url: response.url,
//             contentType,
//             response: responseText.slice(0, 500),
//         });

//         throw new Error(
//             `API returned HTML instead of JSON. HTTP ${response.status}. Check API URL and Django routing.`
//         );
//         }

//         const result = JSON.parse(responseText);

//         if (!response.ok) {
//         throw new Error(result.message || "Failed to fetch records.");
//         }

//         setRecords(result.data || []);

//     } catch (err) {
//         console.error("State costing API error:", err);
//         setError(err.message);
//     } finally {
//         setLoading(false);
//     }
//     };


//   useEffect(() => {
//     fetchRecords();
//   }, []);

//   const handleEdit = (record) => {
//     setEditingState(record.state_name);

//     setEditValues({
//       discom: record.discom || "",
//       cost_100: record.cost_100 ?? "",
//       cost_300: record.cost_300 ?? "",
//       cost_500: record.cost_500 ?? "",
//       tariff_year: record.tariff_year || "",
//       city_ac_cost: record.city_ac_cost || "",
//     });
//   };

//   const handleChange = (e) => {
//     setEditValues((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));
//   };

//   const handleCancel = () => {
//     setEditingState(null);
//     setEditValues(emptyValues);
//   };

//   const handleSave = async (stateName) => {
//     setSaving(true);
//     setError("");

//     try {
//       const response = await fetch(
//         `${API_BASE}/state-electricity-costs/${encodeURIComponent(stateName)}/`,
//         {
//           method: "PATCH",
//           headers: getHeaders(),
//           body: JSON.stringify(editValues),
//         }
//       );

//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           result.message || "Failed to save electricity costs."
//         );
//       }

//       setRecords((prev) =>
//         prev.map((item) =>
//           item.state_name === stateName
//             ? { ...item, ...result.data, configured: true }
//             : item
//         )
//       );

//       handleCancel();
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const filteredRecords = records.filter((item) =>
//     `${item.state_name} ${item.discom || ""}`
//       .toLowerCase()
//       .includes(search.toLowerCase())
//   );

//   const configuredCount = records.filter(
//     (item) => item.configured
//   ).length;

//   const renderValue = (record, field) => {
//     const isEditing = editingState === record.state_name;

//     if (isEditing) {
//       const isCost = [
//         "cost_100",
//         "cost_300",
//         "cost_500",
//       ].includes(field);

//       return (
//         <input
//           className="cost-inline-input"
//           name={field}
//           type={isCost ? "number" : "text"}
//           min={isCost ? "0" : undefined}
//           step={isCost ? "0.01" : undefined}
//           value={editValues[field]}
//           onChange={handleChange}
//           placeholder="Enter value"
//         />
//       );
//     }

//     const value = record[field];

//     if (value === null || value === undefined || value === "") {
//       return <span className="cost-dash">-</span>;
//     }

//     if (["cost_100", "cost_300", "cost_500"].includes(field)) {
//       return `₹${Number(value).toFixed(2)}`;
//     }

//     return value;
//   };

//   return (
//     <div className="state-cost-container">

//       <div className="state-cost-header">
//         <div>
//           {onBack && (
//             <button className="cost-back-btn" onClick={onBack}>
//               ← Back to Settings
//             </button>
//           )}

//           <h2>Statewise Current Cost Master</h2>
//           <p>
//             Configure and maintain electricity tariffs for
//             all states across the application.
//           </p>
//         </div>

//         <button
//           className="cost-refresh-btn"
//           onClick={fetchRecords}
//           disabled={loading}
//         >
//           <RefreshCw size={16} />
//           Refresh
//         </button>
//       </div>

//       <div className="cost-summary-grid">
//         <div className="cost-summary-card">
//           <span>Total States</span>
//           <strong>{records.length}</strong>
//         </div>

//         <div className="cost-summary-card">
//           <span>Configured</span>
//           <strong>{configuredCount}</strong>
//         </div>

//         <div className="cost-summary-card">
//           <span>Pending</span>
//           <strong>{records.length - configuredCount}</strong>
//         </div>
//       </div>

//       {error && (
//         <div className="cost-error-message">
//           {error}
//         </div>
//       )}

//       <div className="cost-table-card">

//         <div className="cost-table-heading">
//           <div>
//             <h3>Electricity Tariff Records</h3>
//             <p>{filteredRecords.length} states found</p>
//           </div>

//           <div className="cost-search">
//             <Search size={17} />
//             <input
//               placeholder="Search state or DISCOM..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//             />
//           </div>
//         </div>

//         <div className="cost-table-wrapper">
//           <table className="cost-table">
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>STATE (DISCOM)</th>
//                 <th>AT 100 UNITS</th>
//                 <th>AT 300 UNITS</th>
//                 <th>AT 500 UNITS</th>
//                 <th>TARIFF YEAR</th>
//                 <th>CITY AC COST</th>
//                 <th>ACTION</th>
//               </tr>
//             </thead>

//             <tbody>
//               {loading ? (
//                 <tr>
//                   <td colSpan="8" className="cost-empty">
//                     Loading states from database...
//                   </td>
//                 </tr>
//               ) : filteredRecords.length === 0 ? (
//                 <tr>
//                   <td colSpan="8" className="cost-empty">
//                     No states found in the database.
//                   </td>
//                 </tr>
//               ) : (
//                 filteredRecords.map((record, index) => {
//                   const isEditing =
//                     editingState === record.state_name;

//                   return (
//                     <tr key={record.state_name}>
//                       <td>{index + 1}</td>

//                       <td>
//                         <strong>{record.state_name}</strong>
//                         {isEditing ? (
//                           <input
//                             className="cost-inline-input"
//                             name="discom"
//                             value={editValues.discom}
//                             onChange={handleChange}
//                             placeholder="Enter DISCOM"
//                           />
//                         ) : (
//                           <small>{record.discom || "-"}</small>
//                         )}
//                       </td>

//                       <td>{renderValue(record, "cost_100")}</td>
//                       <td>{renderValue(record, "cost_300")}</td>
//                       <td>{renderValue(record, "cost_500")}</td>
//                       <td>{renderValue(record, "tariff_year")}</td>
//                       <td>{renderValue(record, "city_ac_cost")}</td>

//                       <td>
//                         <div className="cost-actions">
//                           {isEditing ? (
//                             <>
//                               <button
//                                 className="cost-save-btn"
//                                 onClick={() =>
//                                   handleSave(record.state_name)
//                                 }
//                                 disabled={saving}
//                                 title="Save"
//                               >
//                                 <Save size={16} />
//                               </button>

//                               <button
//                                 className="cost-cancel-btn"
//                                 onClick={handleCancel}
//                                 disabled={saving}
//                                 title="Cancel"
//                               >
//                                 <X size={16} />
//                               </button>
//                             </>
//                           ) : (
//                             <button
//                               className="cost-edit-btn"
//                               onClick={() => handleEdit(record)}
//                               title="Edit"
//                             >
//                               <Pencil size={16} />
//                             </button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default StatewiseCostMaster;



import React, { useEffect, useState } from "react";
import PageLoader from "../Layout/PageLoader";
import {
  Search,
  Pencil,
  Save,
  X,
  RefreshCw,
} from "lucide-react";
import "./StatewiseCostMaster.css";

const API_BASE = "/api";

const emptyValues = {
  discom: "",
  cost_100: "",
  cost_300: "",
  cost_500: "",
  tariff_year: "",
  city_ac_cost: "",
};

const fields = [
  "discom",
  "cost_100",
  "cost_300",
  "cost_500",
  "tariff_year",
  "city_ac_cost",
];

function StatewiseCostMaster({ onBack }) {
  const [records, setRecords] = useState([]);
  const [editingState, setEditingState] = useState(null);
  const [editValues, setEditValues] = useState(emptyValues);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getHeaders = () => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("access_token") ||
      localStorage.getItem("accessToken");

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Token ${token}` } : {}),
    };
  };

//   const fetchRecords = async () => {
//     setLoading(true);
//     setError("");

//     try {
//       const response = await fetch(
//         `${API_BASE}/state-electricity-costs/`,
//         {
//           headers: getHeaders(),
//         }
//       );

//       if (!response.ok) {
//         throw new Error("Unable to fetch state costing records.");
//       }

//       const result = await response.json();
//       setRecords(result.data || []);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

    const fetchRecords = async () => {
    setLoading(true);
    setError("");

    try {
        const response = await fetch(
        "/api/state-electricity-costs/",
        {
            method: "GET",
            headers: getHeaders(),
        }
        );

        const contentType = response.headers.get("content-type");

        const responseText = await response.text();

        if (!contentType?.includes("application/json")) {
        console.error("Expected JSON but received:", {
            status: response.status,
            url: response.url,
            contentType,
            response: responseText.slice(0, 500),
        });

        throw new Error(
            `API returned HTML instead of JSON. HTTP ${response.status}. Check API URL and Django routing.`
        );
        }

        const result = JSON.parse(responseText);

        if (!response.ok) {
        throw new Error(result.message || "Failed to fetch records.");
        }

        setRecords(result.data || []);

    } catch (err) {
        console.error("State costing API error:", err);
        setError(err.message);
    } finally {
        setLoading(false);
    }
    };


  useEffect(() => {
    fetchRecords();
  }, []);

  const handleEdit = (record) => {
    setEditingState(record.state_name);

    setEditValues({
      discom: record.discom || "",
      cost_100: record.cost_100 ?? "",
      cost_300: record.cost_300 ?? "",
      cost_500: record.cost_500 ?? "",
      tariff_year: record.tariff_year || "",
      city_ac_cost: record.city_ac_cost || "",
    });
  };

  const handleChange = (e) => {
    setEditValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCancel = () => {
    setEditingState(null);
    setEditValues(emptyValues);
  };

  const handleSave = async (stateName) => {
    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/state-electricity-costs/${encodeURIComponent(stateName)}/`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify(editValues),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to save electricity costs."
        );
      }

      setRecords((prev) =>
        prev.map((item) =>
          item.state_name === stateName
            ? { ...item, ...result.data, configured: true }
            : item
        )
      );

      handleCancel();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredRecords = records.filter((item) =>
    `${item.state_name} ${item.discom || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const configuredCount = records.filter(
    (item) => item.configured
  ).length;

  const renderValue = (record, field) => {
    const isEditing = editingState === record.state_name;

    if (isEditing) {
      const isCost = [
        "cost_100",
        "cost_300",
        "cost_500",
      ].includes(field);

      return (
        <input
          className="cost-inline-input"
          name={field}
          type={isCost ? "number" : "text"}
          min={isCost ? "0" : undefined}
          step={isCost ? "0.01" : undefined}
          value={editValues[field]}
          onChange={handleChange}
          placeholder="Enter value"
        />
      );
    }

    const value = record[field];

    if (value === null || value === undefined || value === "") {
      return <span className="cost-dash">-</span>;
    }

    if (["cost_100", "cost_300", "cost_500"].includes(field)) {
      return `₹${Number(value).toFixed(2)}`;
    }

    return value;
  };

  return (
    <div className="state-cost-container">

      <div className="state-cost-header">
        <div>
          {onBack && (
            <button className="cost-back-btn" onClick={onBack}>
              ← Back to Settings
            </button>
          )}

          <h2>Statewise Current Cost Master</h2>
          <p>
            Configure and maintain electricity tariffs for
            all states across the application.
          </p>
        </div>

        <button
          className="cost-refresh-btn"
          onClick={fetchRecords}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="cost-summary-grid">
        <div className="cost-summary-card">
          <span>Total States</span>
          <strong>{records.length}</strong>
        </div>

        <div className="cost-summary-card">
          <span>Configured</span>
          <strong>{configuredCount}</strong>
        </div>

        <div className="cost-summary-card">
          <span>Pending</span>
          <strong>{records.length - configuredCount}</strong>
        </div>
      </div>

      {error && (
        <div className="cost-error-message">
          {error}
        </div>
      )}

      <div className="cost-table-card">

        <div className="cost-table-heading">
          <div>
            <h3>Electricity Tariff Records</h3>
            <p>{filteredRecords.length} states found</p>
          </div>

          <div className="cost-search">
            <Search size={17} />
            <input
              placeholder="Search state or DISCOM..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="cost-table-wrapper">
          <table className="cost-table">
            <thead>
              <tr>
                <th>#</th>
                <th>STATE (DISCOM)</th>
                <th>AT 100 UNITS</th>
                <th>AT 300 UNITS</th>
                <th>AT 500 UNITS</th>
                <th>TARIFF YEAR</th>
                <th>CITY AC COST</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="cost-empty">
                    <PageLoader card text="Loading states…" />
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan="8" className="cost-empty">
                    No states found in the database.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record, index) => {
                  const isEditing =
                    editingState === record.state_name;

                  return (
                    <tr key={record.state_name}>
                      <td>{index + 1}</td>

                      <td>
                        <strong>{record.state_name}</strong>
                        {isEditing ? (
                          <input
                            className="cost-inline-input"
                            name="discom"
                            value={editValues.discom}
                            onChange={handleChange}
                            placeholder="Enter DISCOM"
                          />
                        ) : (
                          <small>{record.discom || "-"}</small>
                        )}
                      </td>

                      <td>{renderValue(record, "cost_100")}</td>
                      <td>{renderValue(record, "cost_300")}</td>
                      <td>{renderValue(record, "cost_500")}</td>
                      <td>{renderValue(record, "tariff_year")}</td>
                      <td>{renderValue(record, "city_ac_cost")}</td>

                      <td>
                        <div className="cost-actions">
                          {isEditing ? (
                            <>
                              <button
                                className="cost-save-btn"
                                onClick={() =>
                                  handleSave(record.state_name)
                                }
                                disabled={saving}
                                title="Save"
                              >
                                <Save size={16} />
                              </button>

                              <button
                                className="cost-cancel-btn"
                                onClick={handleCancel}
                                disabled={saving}
                                title="Cancel"
                              >
                                <X size={16} />
                              </button>
                            </>
                          ) : (
                            <button
                              className="cost-edit-btn"
                              onClick={() => handleEdit(record)}
                              title="Edit"
                            >
                              <Pencil size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default StatewiseCostMaster;
