
// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import {
//   Search, RefreshCw, Upload, Database, Snowflake,
//   Building2, FileSpreadsheet, ShieldCheck, AlertCircle,
//   ChevronRight, X, Eye, CheckCircle2, Clock, Filter
// } from "lucide-react";
// import "./ACMasterDashboard.css";
// import PageLoader from "../Layout/PageLoader";

// const API_BASE = (
//   import.meta.env.VITE_API_BASE_URL ||
//   `http://${window.location.hostname}:8000/api`
// ).replace(/\/$/, "");

// const BRANDS_URL = `${API_BASE}/ac-master/brands/`;
// const MODELS_URL = `${API_BASE}/ac-master/models/`;
// const IMPORT_URL = `${API_BASE}/ac-master/import/`;

// const getToken = () =>
//   localStorage.getItem("token") ||
//   localStorage.getItem("authToken") ||
//   localStorage.getItem("access_token") ||
//   localStorage.getItem("accessToken") ||
//   "";

// const authHeaders = () => {
//   const token = getToken();
//   return token ? { Authorization: `Bearer ${token}` } : {};
// };

// const normalizeList = (data) => {
//   if (Array.isArray(data)) return data;
//   if (Array.isArray(data?.results)) return data.results;
//   if (Array.isArray(data?.data)) return data.data;
//   return [];
// };

// const formatValue = (value, unit = "") => {
//   if (value === null || value === undefined || value === "") {
//     return "Not available";
//   }
//   return `${value}${unit ? ` ${unit}` : ""}`;
// };

// async function readResponse(response) {
//   const data = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     throw new Error(
//       data?.error ||
//       data?.detail ||
//       data?.message ||
//       `Request failed (${response.status})`
//     );
//   }

//   return data;
// }

// function ACMasterDashboard() {
//   const [activeTab, setActiveTab] = useState("models");
//   const [brands, setBrands] = useState([]);
//   const [models, setModels] = useState([]);
//   const [search, setSearch] = useState("");
//   const [brandFilter, setBrandFilter] = useState("");
//   const [typeFilter, setTypeFilter] = useState("");
//   const [selectedModel, setSelectedModel] = useState(null);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const [file, setFile] = useState(null);
//   const [preview, setPreview] = useState(null);
//   const [importLoading, setImportLoading] = useState(false);
//   const [dragging, setDragging] = useState(false);

//   const loadMasterData = useCallback(async () => {
//     setLoading(true);
//     setError("");

//     try {
//       const headers = authHeaders();

//       const [brandResponse, modelResponse] = await Promise.all([
//         fetch(BRANDS_URL, { headers }),
//         fetch(MODELS_URL, { headers }),
//       ]);

//       const [brandData, modelData] = await Promise.all([
//         readResponse(brandResponse),
//         readResponse(modelResponse),
//       ]);

//       setBrands(normalizeList(brandData));
//       setModels(normalizeList(modelData));
//     } catch (err) {
//       setError(err.message || "Unable to load AC Master data.");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadMasterData();
//   }, [loadMasterData]);

//   const filteredModels = useMemo(() => {
//     const query = search.trim().toLowerCase();

//     return models.filter((model) => {
//       const brandName = model.brand_name ||
//         model.brand?.brand_name || "";

//       const matchesSearch =
//         !query ||
//         model.model_number?.toLowerCase().includes(query) ||
//         model.model_name?.toLowerCase().includes(query) ||
//         brandName.toLowerCase().includes(query);

//       const matchesBrand =
//         !brandFilter || String(model.brand) === String(brandFilter);

//       const matchesType =
//         !typeFilter || model.ac_type === typeFilter;

//       return matchesSearch && matchesBrand && matchesType;
//     });
//   }, [models, search, brandFilter, typeFilter]);

//   const totalVerified = useMemo(
//     () =>
//       models.filter((model) =>
//         model.sources?.some(
//           (source) => source.verification_status === "VERIFIED"
//         )
//       ).length,
//     [models]
//   );

//   const openModel = async (model) => {
//     setSelectedModel(model);
//     setError("");

//     try {
//       const response = await fetch(
//         `${MODELS_URL}${model.id}/`,
//         { headers: authHeaders() }
//       );

//       const data = await readResponse(response);
//       setSelectedModel(data);
//     } catch (err) {
//       setError(err.message || "Unable to load model details.");
//     }
//   };

//   const selectFile = (selectedFile) => {
//     setPreview(null);
//     setSuccess("");
//     setError("");

//     if (!selectedFile) return;

//     const validExtension = /\.(xlsx|csv)$/i.test(selectedFile.name);

//     if (!validExtension) {
//       setError("Only Excel (.xlsx) and CSV (.csv) files are supported.");
//       return;
//     }

//     if (selectedFile.size > 10 * 1024 * 1024) {
//       setError("Maximum file size is 10 MB.");
//       return;
//     }

//     setFile(selectedFile);
//   };

//   const uploadFile = async (confirm = false) => {
//     if (!file) {
//       setError("Please select an Excel or CSV file.");
//       return;
//     }

//     setImportLoading(true);
//     setError("");
//     setSuccess("");

//     try {
//       const formData = new FormData();
//       formData.append("file", file);
//       formData.append("confirm", String(confirm));

//       const response = await fetch(IMPORT_URL, {
//         method: "POST",
//         headers: authHeaders(),
//         body: formData,
//       });

//       const data = await readResponse(response);

//       if (confirm) {
//         setSuccess(
//           `Import completed. Created: ${data.created}, Updated: ${data.updated}.`
//         );
//         setPreview(null);
//         setFile(null);
//         await loadMasterData();
//       } else {
//         setPreview(data);
//       }
//     } catch (err) {
//       setError(err.message || "Import failed.");
//     } finally {
//       setImportLoading(false);
//     }
//   };

//   const resetImport = () => {
//     setFile(null);
//     setPreview(null);
//     setError("");
//     setSuccess("");
//   };

//   return (
//     <div className="acm-page">
//       <div className="acm-header">
//         <div>
//           {/* <div className="acm-eyebrow">
//             <Database size={15} /> CENTRALIZED PRODUCT DATABASE
//           </div> */}
//           <h1>AC Master Database</h1>
//           <p>
//             Manage Indian air conditioner brands, models and verified
//             manufacturer specifications.
//           </p>
//         </div>

//         <button
//           className="acm-btn acm-btn-secondary"
//           onClick={loadMasterData}
//           disabled={loading}
//         >
//           <RefreshCw size={16} className={loading ? "acm-spin" : ""} />
//           Refresh
//         </button>
//       </div>

//       {success && (
//         <div className="acm-alert acm-alert-success">
//           <CheckCircle2 size={18} />
//           <span>{success}</span>
//           <button onClick={() => setSuccess("")} aria-label="Close">
//             <X size={16} />
//           </button>
//         </div>
//       )}

//       <div className="acm-stats">
//         <div className="acm-stat-card">
//           <div className="acm-stat-icon blue">
//             <Building2 size={21} />
//           </div>
//           <div>
//             <span>Total Brands</span>
//             <strong>{loading ? "—" : brands.length}</strong>
//           </div>
//         </div>

//         <div className="acm-stat-card">
//           <div className="acm-stat-icon purple">
//             <Snowflake size={21} />
//           </div>
//           <div>
//             <span>Total Models</span>
//             <strong>{loading ? "—" : models.length}</strong>
//           </div>
//         </div>

//         <div className="acm-stat-card">
//           <div className="acm-stat-icon green">
//             <ShieldCheck size={21} />
//           </div>
//           <div>
//             <span>Models with Verified Sources</span>
//             <strong>{loading ? "—" : totalVerified}</strong>
//           </div>
//         </div>

//         <div className="acm-stat-card">
//           <div className="acm-stat-icon orange">
//             <Clock size={21} />
//           </div>
//           <div>
//             <span>Pending Verification</span>
//             <strong>{loading ? "—" : models.length - totalVerified}</strong>
//           </div>
//         </div>
//       </div>

//       <div className="acm-tabs">
//         <button
//           className={activeTab === "models" ? "active" : ""}
//           onClick={() => setActiveTab("models")}
//         >
//           <Database size={16} /> AC Models
//         </button>

//         <button
//           className={activeTab === "import" ? "active" : ""}
//           onClick={() => setActiveTab("import")}
//         >
//           <FileSpreadsheet size={16} /> Bulk Import
//         </button>
//       </div>

//       {activeTab === "models" && (
//         <section className="acm-panel">
//           <div className="acm-panel-heading">
//             <div>
//               <h2>Model Directory</h2>
//               <p>Search and inspect centralized AC specifications.</p>
//             </div>
//             <span className="acm-count">
//               {filteredModels.length} models
//             </span>
//           </div>

//           <div className="acm-filters">
//             <div className="acm-search">
//               <Search size={18} />
//               <input
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 placeholder="Search brand or model number..."
//               />
//               {search && (
//                 <button onClick={() => setSearch("")} aria-label="Clear">
//                   <X size={15} />
//                 </button>
//               )}
//             </div>

//             <select
//               value={brandFilter}
//               onChange={(e) => setBrandFilter(e.target.value)}
//               aria-label="Filter by brand"
//             >
//               <option value="">All brands</option>
//               {brands.map((brand) => (
//                 <option key={brand.id} value={brand.id}>
//                   {brand.brand_name}
//                 </option>
//               ))}
//             </select>

//             <select
//               value={typeFilter}
//               onChange={(e) => setTypeFilter(e.target.value)}
//               aria-label="Filter by AC type"
//             >
//               <option value="">All AC types</option>
//               {[
//                 "Split", "Window", "Cassette", "Tower",
//                 "Portable", "Ductable", "Floor Standing"
//               ].map((type) => (
//                 <option key={type} value={type}>{type}</option>
//               ))}
//             </select>
//           </div>

//           {loading ? (
//             <div className="acm-empty">
//               <PageLoader card text="Loading AC models..." />
//             </div>
//           ) : filteredModels.length === 0 ? (
//             <div className="acm-empty">
//               <Snowflake size={34} />
//               <h3>No AC models found</h3>
//               <p>
//                 Import model records or change your search filters.
//               </p>
//               <button
//                 className="acm-btn acm-btn-primary"
//                 onClick={() => setActiveTab("import")}
//               >
//                 <Upload size={16} /> Import Models
//               </button>
//             </div>
//           ) : (
//             <div className="acm-table-wrap">
//               <table className="acm-table">
//                 <thead>
//                   <tr>
//                     <th>Brand</th>
//                     <th>Model Number</th>
//                     <th>AC Type</th>
//                     <th>Launch Year</th>
//                     <th>Inverter</th>
//                     <th>Action</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredModels.map((model) => (
//                     <tr key={model.id}>
//                       <td>
//                         <strong>
//                           {model.brand_name || model.brand?.brand_name || "—"}
//                         </strong>
//                       </td>
//                       <td>{model.model_number}</td>
//                       <td>{model.ac_type || "—"}</td>
//                       <td>{model.launch_year || "—"}</td>
//                       <td>
//                         {model.inverter_technology === null
//                           ? "Unknown"
//                           : model.inverter_technology ? "Yes" : "No"}
//                       </td>
//                       <td>
//                         <button
//                           className="acm-view-btn"
//                           onClick={() => openModel(model)}
//                         >
//                           <Eye size={15} /> Details
//                           <ChevronRight size={14} />
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>
//       )}

//       {activeTab === "import" && (
//         <section className="acm-panel">
//           <div className="acm-panel-heading">
//             <div>
//               <h2>Import AC Models</h2>
//               <p>
//                 Upload a validated Excel or CSV file to populate the master
//                 database.
//               </p>
//             </div>
//           </div>

//           <div
//             className={`acm-dropzone ${dragging ? "dragging" : ""}`}
//             onDragOver={(e) => {
//               e.preventDefault();
//               setDragging(true);
//             }}
//             onDragLeave={() => setDragging(false)}
//             onDrop={(e) => {
//               e.preventDefault();
//               setDragging(false);
//               selectFile(e.dataTransfer.files?.[0]);
//             }}
//           >
//             <div className="acm-upload-icon">
//               <Upload size={25} />
//             </div>
//             <h3>Upload AC Master data</h3>
//             <p>Drag and drop your file here, or select from your computer.</p>
//             <label className="acm-btn acm-btn-primary acm-file-label">
//               Browse Files
//               <input
//                 type="file"
//                 accept=".xlsx,.csv"
//                 onChange={(e) => selectFile(e.target.files?.[0])}
//               />
//             </label>
//             <span className="acm-file-hint">
//               XLSX or CSV · Maximum 10 MB
//             </span>
//           </div>

//           {file && (
//             <div className="acm-selected-file">
//               <FileSpreadsheet size={21} />
//               <div>
//                 <strong>{file.name}</strong>
//                 <span>{(file.size / 1024).toFixed(1)} KB</span>
//               </div>
//               <button onClick={resetImport} aria-label="Remove file">
//                 <X size={17} />
//               </button>
//             </div>
//           )}

//           {/* IMPORT ERROR */}
//           {error && activeTab === "import" && (
//             <div className="acm-alert acm-alert-error acm-import-error">
//               <AlertCircle size={18} />
//               <span>{error}</span>
//               <button onClick={() => setError("")} aria-label="Close">
//                 <X size={16} />
//               </button>
//             </div>
//           )}

//           <div className="acm-import-actions">
//             <button
//               className="acm-btn acm-btn-primary"
//               onClick={() => uploadFile(false)}
//               disabled={!file || importLoading}
//             >
//               <Eye size={16} />
//               Preview Import
//             </button>

//             <button
//               className="acm-btn acm-btn-secondary"
//               onClick={resetImport}
//               disabled={importLoading}
//             >
//               Clear
//             </button>
//           </div>

//           {importLoading && (
//             <div className="acm-import-loader">
//               <PageLoader card text="Processing AC Master data..." />
//             </div>
//           )}

//           {/* IMPORT PREVIEW */}
//           {preview && !importLoading && (
//             <div className="acm-preview">
//               <h3>Import Preview</h3>

//               <div className="acm-preview-stats">
//                 <div>
//                   <strong>{preview.total_rows}</strong>
//                   <span>Total</span>
//                 </div>

//                 <div>
//                   <strong>{preview.valid_rows}</strong>
//                   <span>Valid</span>
//                 </div>

//                 <div>
//                   <strong>{preview.invalid_rows}</strong>
//                   <span>Invalid</span>
//                 </div>
//               </div>

//               <div className="acm-table-wrap">
//                 <table className="acm-table">
//                   <thead>
//                     <tr>
//                       <th>Row</th>
//                       <th>Brand</th>
//                       <th>Model</th>
//                       <th>Action</th>
//                       <th>Validation</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {(preview.preview || []).map((item) => (
//                       <tr key={item.row}>
//                         <td>{item.row}</td>
//                         <td>{item.brand}</td>
//                         <td>{item.model}</td>
//                         <td>{item.action}</td>
//                         <td>
//                           {item.errors?.length ? (
//                             <span className="acm-invalid">
//                               {item.errors.join(" ")}
//                             </span>
//                           ) : (
//                             <span className="acm-valid">Valid</span>
//                           )}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>

//               <div className="acm-import-actions">
//                 <button
//                   className="acm-btn acm-btn-primary"
//                   disabled={
//                     importLoading ||
//                     preview.invalid_rows > 0 ||
//                     preview.valid_rows === 0
//                   }
//                   onClick={() => uploadFile(true)}
//                 >
//                   <CheckCircle2 size={16} />
//                   Confirm Import
//                 </button>

//                 <button
//                   className="acm-btn acm-btn-secondary"
//                   onClick={resetImport}
//                   disabled={importLoading}
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </div>
//           )}
//         </section>
//       )}

//       {selectedModel && (
//         <div
//           className="acm-modal-backdrop"
//           onMouseDown={(e) => {
//             if (e.target === e.currentTarget) setSelectedModel(null);
//           }}
//         >
//           <div className="acm-modal">
//             <div className="acm-modal-header">
//               <div>
//                 <span>AC MODEL SPECIFICATIONS</span>
//                 <h2>{selectedModel.model_number}</h2>
//                 <p>{selectedModel.brand_name}</p>
//               </div>
//               <button
//                 onClick={() => setSelectedModel(null)}
//                 aria-label="Close details"
//               >
//                 <X size={20} />
//               </button>
//             </div>

//             <div className="acm-detail-grid">
//               <div><span>AC Type</span><strong>{formatValue(selectedModel.ac_type)}</strong></div>
//               <div><span>Launch Year</span><strong>{formatValue(selectedModel.launch_year)}</strong></div>
//               <div><span>Capacity</span><strong>{formatValue(selectedModel.technical_specs?.capacity_ton, "Ton")}</strong></div>
//               <div><span>Cooling Capacity</span><strong>{formatValue(selectedModel.technical_specs?.cooling_capacity_w, "W")}</strong></div>
//               <div><span>Refrigerant</span><strong>{formatValue(selectedModel.technical_specs?.refrigerant)}</strong></div>
//               <div><span>Max Ambient Temperature</span><strong>{formatValue(selectedModel.technical_specs?.max_ambient_temperature_c, "°C")}</strong></div>
//               <div><span>Operating Current</span><strong>{formatValue(selectedModel.technical_specs?.operating_current_a, "A")}</strong></div>
//               <div><span>Compressor</span><strong>{formatValue(selectedModel.technical_specs?.compressor_type)}</strong></div>
//               <div><span>Compressor Technology</span><strong>{formatValue(selectedModel.technical_specs?.compressor_technology)}</strong></div>
//               <div><span>Rated Input Power</span><strong>{formatValue(selectedModel.power_specs?.rated_input_power_w, "W")}</strong></div>
//               <div><span>Rated Voltage</span><strong>{formatValue(selectedModel.power_specs?.rated_voltage_v, "V")}</strong></div>
//               <div><span>Inverter Technology</span><strong>{selectedModel.inverter_technology == null ? "Unknown" : selectedModel.inverter_technology ? "Yes" : "No"}</strong></div>
//             </div>

//             <h3 className="acm-subheading">Historical BEE Labels</h3>
//             {selectedModel.label_history?.length ? (
//               <div className="acm-table-wrap">
//                 <table className="acm-table">
//                   <thead>
//                     <tr>
//                       <th>Year</th>
//                       <th>Stars</th>
//                       <th>ISEER</th>
//                       <th>Annual Consumption</th>
//                       <th>Validity</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {selectedModel.label_history.map((label) => (
//                       <tr key={label.id}>
//                         <td>{label.label_year}</td>
//                         <td>{formatValue(label.star_rating)}</td>
//                         <td>{formatValue(label.iseer_rating)}</td>
//                         <td>{formatValue(label.annual_energy_consumption_kwh, "kWh")}</td>
//                         <td>
//                           {label.valid_from || "—"} – {label.valid_to || "—"}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             ) : (
//               <p className="acm-muted">No historical BEE labels available.</p>
//             )}

//             <h3 className="acm-subheading">Data Sources</h3>
//             {selectedModel.sources?.length ? (
//               <div className="acm-source-list">
//                 {selectedModel.sources.map((source) => (
//                   <div key={source.id} className="acm-source-item">
//                     <div>
//                       <strong>{source.source_type}</strong>
//                       <span>{source.specification_field || "Model record"}</span>
//                     </div>
//                     <span className={`acm-status ${source.verification_status?.toLowerCase()}`}>
//                       {source.verification_status}
//                     </span>
//                     {source.source_url && (
//                       <a href={source.source_url} target="_blank" rel="noreferrer">
//                         Open source
//                       </a>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <p className="acm-muted">No source records available.</p>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


// export default ACMasterDashboard;


import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, RefreshCw, Upload, Database, Snowflake,
  Building2, FileSpreadsheet, ShieldCheck, AlertCircle,
  ChevronRight, X, Eye, CheckCircle2, Clock, Filter
} from "lucide-react";
import "./ACMasterDashboard.css";
import PageLoader from "../Layout/PageLoader";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  `http://${window.location.hostname}:8000/api`
).replace(/\/$/, "");

const BRANDS_URL = `${API_BASE}/ac-master/brands/`;
const MODELS_URL = `${API_BASE}/ac-master/models/`;
const IMPORT_URL = `${API_BASE}/ac-master/import/`;

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  localStorage.getItem("access_token") ||
  localStorage.getItem("accessToken") ||
  "";

const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const normalizeList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const formatValue = (value, unit = "") => {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }
  return `${value}${unit ? ` ${unit}` : ""}`;
};

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.error ||
      data?.detail ||
      data?.message ||
      `Request failed (${response.status})`
    );
  }

  return data;
}

function ACMasterDashboard() {
  const [activeTab, setActiveTab] = useState("models");
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [selectedModel, setSelectedModel] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [importLoading, setImportLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const loadMasterData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const headers = authHeaders();

      const [brandResponse, modelResponse] = await Promise.all([
        fetch(BRANDS_URL, { headers }),
        fetch(MODELS_URL, { headers }),
      ]);

      const [brandData, modelData] = await Promise.all([
        readResponse(brandResponse),
        readResponse(modelResponse),
      ]);

      setBrands(normalizeList(brandData));
      setModels(normalizeList(modelData));
    } catch (err) {
      setError(err.message || "Unable to load AC Master data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMasterData();
  }, [loadMasterData]);

  const filteredModels = useMemo(() => {
    const query = search.trim().toLowerCase();

    return models.filter((model) => {
      const brandName = model.brand_name ||
        model.brand?.brand_name || "";

      const matchesSearch =
        !query ||
        model.model_number?.toLowerCase().includes(query) ||
        model.model_name?.toLowerCase().includes(query) ||
        brandName.toLowerCase().includes(query);

      const matchesBrand =
        !brandFilter || String(model.brand) === String(brandFilter);

      const matchesType =
        !typeFilter || model.ac_type === typeFilter;

      return matchesSearch && matchesBrand && matchesType;
    });
  }, [models, search, brandFilter, typeFilter]);

  const totalVerified = useMemo(
    () =>
      models.filter((model) =>
        model.sources?.some(
          (source) => source.verification_status === "VERIFIED"
        )
      ).length,
    [models]
  );

  const openModel = async (model) => {
    setSelectedModel(model);
    setError("");

    try {
      const response = await fetch(
        `${MODELS_URL}${model.id}/`,
        { headers: authHeaders() }
      );

      const data = await readResponse(response);
      setSelectedModel(data);
    } catch (err) {
      setError(err.message || "Unable to load model details.");
    }
  };

  const selectFile = (selectedFile) => {
    setPreview(null);
    setSuccess("");
    setError("");

    if (!selectedFile) return;

    const validExtension = /\.(xlsx|csv)$/i.test(selectedFile.name);

    if (!validExtension) {
      setError("Only Excel (.xlsx) and CSV (.csv) files are supported.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Maximum file size is 10 MB.");
      return;
    }

    setFile(selectedFile);
  };

  const uploadFile = async (confirm = false) => {
    if (!file) {
      setError("Please select an Excel or CSV file.");
      return;
    }

    setImportLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("confirm", String(confirm));

      const response = await fetch(IMPORT_URL, {
        method: "POST",
        headers: authHeaders(),
        body: formData,
      });

      const data = await readResponse(response);

      if (confirm) {
        setSuccess(
          `Import completed. Created: ${data.created}, Updated: ${data.updated}.`
        );
        setPreview(null);
        setFile(null);
        await loadMasterData();
      } else {
        setPreview(data);
      }
    } catch (err) {
      setError(err.message || "Import failed.");
    } finally {
      setImportLoading(false);
    }
  };

  const resetImport = () => {
    setFile(null);
    setPreview(null);
    setError("");
    setSuccess("");
  };

  return (
    <div className="acm-page">
      <div className="acm-header">
        <div>
          {/* <div className="acm-eyebrow">
            <Database size={15} /> CENTRALIZED PRODUCT DATABASE
          </div> */}
          <h1>AC Master Database</h1>
          <p>
            Manage Indian air conditioner brands, models and verified
            manufacturer specifications.
          </p>
        </div>

        <button
          className="acm-btn acm-btn-secondary"
          onClick={loadMasterData}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "acm-spin" : ""} />
          Refresh
        </button>
      </div>

      {success && (
        <div className="acm-alert acm-alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")} aria-label="Close">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="acm-stats">
        <div className="acm-stat-card">
          <div className="acm-stat-icon blue">
            <Building2 size={21} />
          </div>
          <div>
            <span>Total Brands</span>
            <strong>{loading ? "—" : brands.length}</strong>
          </div>
        </div>

        <div className="acm-stat-card">
          <div className="acm-stat-icon purple">
            <Snowflake size={21} />
          </div>
          <div>
            <span>Total Models</span>
            <strong>{loading ? "—" : models.length}</strong>
          </div>
        </div>

        <div className="acm-stat-card">
          <div className="acm-stat-icon green">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Models with Verified Sources</span>
            <strong>{loading ? "—" : totalVerified}</strong>
          </div>
        </div>

        <div className="acm-stat-card">
          <div className="acm-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Verification</span>
            <strong>{loading ? "—" : models.length - totalVerified}</strong>
          </div>
        </div>
      </div>

      <div className="acm-tabs">
        <button
          className={activeTab === "models" ? "active" : ""}
          onClick={() => setActiveTab("models")}
        >
          <Database size={16} /> AC Models
        </button>

        <button
          className={activeTab === "import" ? "active" : ""}
          onClick={() => setActiveTab("import")}
        >
          <FileSpreadsheet size={16} /> Bulk Import
        </button>
      </div>

      {activeTab === "models" && (
        <section className="acm-panel">
          <div className="acm-panel-heading">
            <div>
              <h2>Model Directory</h2>
              <p>Search and inspect centralized AC specifications.</p>
            </div>
            <span className="acm-count">
              {filteredModels.length} models
            </span>
          </div>

          <div className="acm-filters">
            <div className="acm-search">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search brand or model number..."
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear">
                  <X size={15} />
                </button>
              )}
            </div>

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label="Filter by brand"
            >
              <option value="">All brands</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.brand_name}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by AC type"
            >
              <option value="">All AC types</option>
              {[
                "Split", "Window", "Cassette", "Tower",
                "Portable", "Ductable", "Floor Standing"
              ].map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="acm-empty">
              <PageLoader card text="Loading AC models..." />
            </div>
          ) : filteredModels.length === 0 ? (
            <div className="acm-empty">
              <Snowflake size={34} />
              <h3>No AC models found</h3>
              <p>
                Import model records or change your search filters.
              </p>
              <button
                className="acm-btn acm-btn-primary"
                onClick={() => setActiveTab("import")}
              >
                <Upload size={16} /> Import Models
              </button>
            </div>
          ) : (
            <div className="acm-table-wrap">
              <table className="acm-table">
                <thead>
                  <tr>
                    <th>Brand</th>
                    <th>Model Number</th>
                    <th>AC Type</th>
                    <th>Capacity</th>
                    <th>Launch Year</th>
                    <th>Inverter</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredModels.map((model) => (
                    <tr key={model.id}>
                      <td>
                        <strong>
                          {model.brand_name || model.brand?.brand_name || "—"}
                        </strong>
                      </td>
                      <td>{model.model_number}</td>
                      <td>{model.ac_type || "—"}</td>
                      <td>{(model.capacity_ton ?? model.technical_specs?.capacity_ton) != null ? `${Number(model.capacity_ton ?? model.technical_specs?.capacity_ton)} Ton` : "—"}</td>
                      <td>{model.launch_year || "—"}</td>
                      <td>
                        {model.inverter_technology === null
                          ? "Unknown"
                          : model.inverter_technology ? "Yes" : "No"}
                      </td>
                      <td>
                        <button
                          className="acm-view-btn"
                          onClick={() => openModel(model)}
                        >
                          <Eye size={15} /> Details
                          <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === "import" && (
        <section className="acm-panel">
          <div className="acm-panel-heading">
            <div>
              <h2>Import AC Models</h2>
              <p>
                Upload a validated Excel or CSV file to populate the master
                database.
              </p>
            </div>
          </div>

          {!importLoading && !preview && (
          <>
          <div
            className={`acm-dropzone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              selectFile(e.dataTransfer.files?.[0]);
            }}
          >
            <div className="acm-upload-icon">
              <Upload size={25} />
            </div>
            <h3>Upload AC Master data</h3>
            <p>Drag and drop your file here, or select from your computer.</p>
            <label className="acm-btn acm-btn-primary acm-file-label">
              Browse Files
              <input
                type="file"
                accept=".xlsx,.csv"
                onChange={(e) => selectFile(e.target.files?.[0])}
              />
            </label>
            <span className="acm-file-hint">
              XLSX or CSV · Maximum 10 MB
            </span>
          </div>

          {file && (
            <div className="acm-selected-file">
              <FileSpreadsheet size={21} />
              <div>
                <strong>{file.name}</strong>
                <span>{(file.size / 1024).toFixed(1)} KB</span>
              </div>
              <button onClick={resetImport} aria-label="Remove file">
                <X size={17} />
              </button>
            </div>
          )}

          {/* IMPORT ERROR */}
          {error && activeTab === "import" && (
            <div className="acm-alert acm-alert-error acm-import-error">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Close">
                <X size={16} />
              </button>
            </div>
          )}

          <div className="acm-import-actions">
            <button
              className="acm-btn acm-btn-primary"
              onClick={() => uploadFile(false)}
              disabled={!file || importLoading}
            >
              <Eye size={16} />
              Preview Import
            </button>

            <button
              className="acm-btn acm-btn-secondary"
              onClick={resetImport}
              disabled={importLoading}
            >
              Clear
            </button>
          </div>

          </>
          )}

          {importLoading && (
            <div className="acm-import-loader">
              <PageLoader card text="Processing AC Master data..." />
            </div>
          )}

          {/* IMPORT PREVIEW (replaces the upload section) */}
          {preview && !importLoading && (
            <div className="acm-preview">
              {error && (
                <div className="acm-alert acm-alert-error acm-import-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                  <button onClick={() => setError("")} aria-label="Close">
                    <X size={16} />
                  </button>
                </div>
              )}
              <h3>Import Preview</h3>

              <div className="acm-preview-stats">
                <div>
                  <strong>{preview.total_rows}</strong>
                  <span>Total</span>
                </div>

                <div>
                  <strong>{preview.valid_rows}</strong>
                  <span>Valid</span>
                </div>

                <div>
                  <strong>{preview.invalid_rows}</strong>
                  <span>Invalid</span>
                </div>
              </div>

              <div className="acm-table-wrap">
                <table className="acm-table">
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Brand</th>
                      <th>Model</th>
                      <th>Action</th>
                      <th>Validation</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(preview.preview || []).map((item) => (
                      <tr key={item.row}>
                        <td>{item.row}</td>
                        <td>{item.brand}</td>
                        <td>{item.model}</td>
                        <td>{item.action}</td>
                        <td>
                          {item.errors?.length ? (
                            <span className="acm-invalid">
                              {item.errors.join(" ")}
                            </span>
                          ) : (
                            <span className="acm-valid">Valid</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="acm-import-actions">
                <button
                  className="acm-btn acm-btn-primary"
                  disabled={
                    importLoading ||
                    preview.invalid_rows > 0 ||
                    preview.valid_rows === 0
                  }
                  onClick={() => uploadFile(true)}
                >
                  <CheckCircle2 size={16} />
                  Confirm Import
                </button>

                <button
                  className="acm-btn acm-btn-secondary"
                  onClick={resetImport}
                  disabled={importLoading}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {selectedModel && (
        <div
          className="acm-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedModel(null);
          }}
        >
          <div className="acm-modal">
            <div className="acm-modal-header">
              <div>
                <span>AC MODEL SPECIFICATIONS</span>
                <h2>{selectedModel.model_number}</h2>
                <p>{selectedModel.brand_name}</p>
              </div>
              <button
                onClick={() => setSelectedModel(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="acm-detail-grid">
              <div><span>AC Type</span><strong>{formatValue(selectedModel.ac_type)}</strong></div>
              <div><span>Launch Year</span><strong>{formatValue(selectedModel.launch_year)}</strong></div>
              <div><span>Capacity</span><strong>{formatValue(selectedModel.technical_specs?.capacity_ton, "Ton")}</strong></div>
              <div><span>Cooling Capacity</span><strong>{formatValue(selectedModel.technical_specs?.cooling_capacity_w, "W")}</strong></div>
              <div><span>Refrigerant</span><strong>{formatValue(selectedModel.technical_specs?.refrigerant)}</strong></div>
              <div><span>Max Ambient Temperature</span><strong>{formatValue(selectedModel.technical_specs?.max_ambient_temperature_c, "°C")}</strong></div>
              <div><span>Operating Current</span><strong>{formatValue(selectedModel.technical_specs?.operating_current_a, "A")}</strong></div>
              <div><span>Compressor</span><strong>{formatValue(selectedModel.technical_specs?.compressor_type)}</strong></div>
              <div><span>Compressor Technology</span><strong>{formatValue(selectedModel.technical_specs?.compressor_technology)}</strong></div>
              <div><span>Rated Input Power</span><strong>{formatValue(selectedModel.power_specs?.rated_input_power_w, "W")}</strong></div>
              <div><span>Rated Voltage</span><strong>{formatValue(selectedModel.power_specs?.rated_voltage_v, "V")}</strong></div>
              <div><span>Inverter Technology</span><strong>{selectedModel.inverter_technology == null ? "Unknown" : selectedModel.inverter_technology ? "Yes" : "No"}</strong></div>
            </div>

            <h3 className="acm-subheading">Historical BEE Labels</h3>
            {selectedModel.label_history?.length ? (
              <div className="acm-table-wrap">
                <table className="acm-table">
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Stars</th>
                      <th>ISEER</th>
                      <th>Annual Consumption</th>
                      <th>Validity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedModel.label_history.map((label) => (
                      <tr key={label.id}>
                        <td>{label.label_year}</td>
                        <td>{formatValue(label.star_rating)}</td>
                        <td>{formatValue(label.iseer_rating)}</td>
                        <td>{formatValue(label.annual_energy_consumption_kwh, "kWh")}</td>
                        <td>
                          {label.valid_from || "—"} – {label.valid_to || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="acm-muted">No historical BEE labels available.</p>
            )}

            <h3 className="acm-subheading">Data Sources</h3>
            {selectedModel.sources?.length ? (
              <div className="acm-source-list">
                {selectedModel.sources.map((source) => (
                  <div key={source.id} className="acm-source-item">
                    <div>
                      <strong>{source.source_type}</strong>
                      <span>{source.specification_field || "Model record"}</span>
                    </div>
                    <span className={`acm-status ${source.verification_status?.toLowerCase()}`}>
                      {source.verification_status}
                    </span>
                    {source.source_url && (
                      <a href={source.source_url} target="_blank" rel="noreferrer">
                        Open source
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="acm-muted">No source records available.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


export default ACMasterDashboard;