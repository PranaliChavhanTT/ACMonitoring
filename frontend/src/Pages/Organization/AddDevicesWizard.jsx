import { useEffect, useMemo, useState } from "react";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  `http://${window.location.hostname}:8000/api`
).replace(/\/$/, "");

const BRANDS_URL = `${API_BASE}/ac-master/brands/`;
const MODELS_URL = `${API_BASE}/ac-master/models/`;
const CREATE_MASTER_MODEL_URL = `${API_BASE}/ac-master/models/create/`;
const IMPORT_MASTER_URL = `${API_BASE}/ac-master/import/`;
const CREATE_DEVICE_URL = `${API_BASE}/devices/create/`;

const token = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  localStorage.getItem("access_token") ||
  localStorage.getItem("accessToken") || "";

const headers = () => ({
  "Content-Type": "application/json",
  ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
});

const listFrom = (value) =>
  Array.isArray(value) ? value :
  Array.isArray(value?.results) ? value.results :
  Array.isArray(value?.data) ? value.data : [];

const blankDevice = () => ({
  ac_id: "",
  device_name: "",
  status: "OFF",
  capacity_ton: "",
  installation_date: "",
  last_maintenance_date: "",
  brand_id: "",
  master_model: "",
  manufacturer: "",
  model_number: "",
  ac_type: "",
  compressor_technology: "",
  rated_cooling_capacity_w: "",
  rated_input_power_w: "",
  iseer_rating: "",
  bee_star_rating: "",
  bee_label_year: "",
  annual_energy_consumption_kwh: "",
  _created: false,
});

const blankMaster = () => ({
  brand_name: "",
  manufacturer_name: "",
  country_of_origin: "",
  official_website: "",
  model_number: "",
  model_name: "",
  ac_type: "Split",
  launch_year: "",
  availability_start_year: "",
  availability_end_year: "",
  inverter_technology: "",
  operating_modes: "",
  capacity_ton: "",
  cooling_capacity_w: "",
  min_cooling_capacity_w: "",
  max_cooling_capacity_w: "",
  refrigerant: "",
  max_ambient_temperature_c: "",
  operating_current_a: "",
  compressor_type: "",
  compressor_technology: "",
  rated_input_power_w: "",
  min_input_power_w: "",
  max_input_power_w: "",
  rated_voltage_v: "",
  min_voltage_v: "",
  max_voltage_v: "",
  frequency_hz: "",
  power_factor: "",
  label_year: "",
  star_rating: "",
  iseer_rating: "",
  annual_energy_consumption_kwh: "",
  valid_from: "",
  valid_to: "",
  bee_registration_number: "",
  source_type: "MANUFACTURER",
  source_url: "",
});

function AddDevicesWizard({ branches, branchesLoading, onCancel, onComplete }) {
  const [branchId, setBranchId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [devices, setDevices] = useState([]);
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [loadingMaster, setLoadingMaster] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [masterOpen, setMasterOpen] = useState({});
  const [masterForms, setMasterForms] = useState({});
  const [savingMaster, setSavingMaster] = useState({});
  const [importFile, setImportFile] = useState(null);
  const [importPreview, setImportPreview] = useState(null);
  const [importBusy, setImportBusy] = useState(false);
  const [importMessage, setImportMessage] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoadingMaster(true);
      try {
        const [brandResponse, modelResponse] = await Promise.all([
          fetch(BRANDS_URL, { headers: headers(), cache: "no-store" }),
          fetch(MODELS_URL, { headers: headers(), cache: "no-store" }),
        ]);
        const [brandData, modelData] = await Promise.all([
          brandResponse.json().catch(() => []),
          modelResponse.json().catch(() => []),
        ]);
        if (!brandResponse.ok) throw new Error(brandData?.detail || brandData?.error || "Unable to load AC brands.");
        if (!modelResponse.ok) throw new Error(modelData?.detail || modelData?.error || "Unable to load AC models.");
        if (active) {
          setBrands(listFrom(brandData));
          setModels(listFrom(modelData));
        }
      } catch (e) {
        if (active) setError(e.message || "Unable to load AC Master Database.");
      } finally {
        if (active) setLoadingMaster(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const branchOptions = useMemo(() => branches || [], [branches]);

  const updateDevice = (index, patch) => {
    setDevices((current) => current.map((item, i) => i === index ? { ...item, ...patch } : item));
  };

  const startForms = () => {
    setError("");
    const count = Number(quantity);
    if (!branchId) return setError("Select a branch before entering the AC quantity.");
    if (!Number.isInteger(count) || count < 1 || count > 10) {
      return setError("You can add between 1 and 10 AC devices at a time.");
    }
    setDevices(Array.from({ length: count }, blankDevice));
  };

  const loadModelDetails = async (index, modelId) => {
    updateDevice(index, { master_model: modelId });
    if (!modelId) return;
    try {
      const response = await fetch(`${MODELS_URL}${modelId}/`, { headers: headers(), cache: "no-store" });
      const detail = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(detail?.error || detail?.detail || "Unable to fetch model specifications.");
      const technical = detail.technical_specs || {};
      const power = detail.power_specs || {};
      const labels = [...(detail.label_history || [])].sort((a, b) => Number(b.label_year || 0) - Number(a.label_year || 0));
      const label = labels[0] || {};
      const rawCompressor = String(technical.compressor_technology || "").toLowerCase();
      const compressor = rawCompressor.includes("inverter")
        ? (rawCompressor.includes("non") ? "NON_INVERTER" : "INVERTER")
        : detail.inverter_technology === true ? "INVERTER"
        : detail.inverter_technology === false ? "NON_INVERTER" : "";
      updateDevice(index, {
        brand_id: String(detail.brand || ""),
        manufacturer: detail.brand_name || "",
        model_number: detail.model_number || "",
        ac_type: String(detail.ac_type || "").toUpperCase().replace(/\s+/g, "_"),
        compressor_technology: compressor,
        capacity_ton: technical.capacity_ton ?? "",
        rated_cooling_capacity_w: technical.cooling_capacity_w ?? "",
        rated_input_power_w: power.rated_input_power_w ?? "",
        iseer_rating: label.iseer_rating ?? "",
        bee_star_rating: label.star_rating ?? "",
        bee_label_year: label.label_year ?? "",
        annual_energy_consumption_kwh: label.annual_energy_consumption_kwh ?? "",
      });
    } catch (e) {
      setError(`AC ${index + 1}: ${e.message}`);
    }
  };

  const openMasterForm = (index) => {
    setMasterOpen((s) => ({ ...s, [index]: !s[index] }));
    setMasterForms((s) => ({ ...s, [index]: s[index] || blankMaster() }));
  };

  const updateMaster = (index, key, value) => {
    setMasterForms((s) => ({ ...s, [index]: { ...(s[index] || blankMaster()), [key]: value } }));
  };

  const saveMaster = async (index) => {
    const data = masterForms[index] || blankMaster();
    if (!data.brand_name.trim() || !data.model_number.trim()) {
      setError(`AC ${index + 1}: Brand name and model number are required to save master data.`);
      return;
    }
    setSavingMaster((s) => ({ ...s, [index]: true }));
    setError("");
    try {
      const payload = {
        ...data,
        technical_specs: {
          capacity_ton: data.capacity_ton,
          cooling_capacity_w: data.cooling_capacity_w,
          min_cooling_capacity_w: data.min_cooling_capacity_w,
          max_cooling_capacity_w: data.max_cooling_capacity_w,
          refrigerant: data.refrigerant,
          max_ambient_temperature_c: data.max_ambient_temperature_c,
          operating_current_a: data.operating_current_a,
          compressor_type: data.compressor_type,
          compressor_technology: data.compressor_technology,
        },
        power_specs: {
          rated_input_power_w: data.rated_input_power_w,
          min_input_power_w: data.min_input_power_w,
          max_input_power_w: data.max_input_power_w,
          rated_voltage_v: data.rated_voltage_v,
          min_voltage_v: data.min_voltage_v,
          max_voltage_v: data.max_voltage_v,
          frequency_hz: data.frequency_hz,
          power_factor: data.power_factor,
        },
        operating_modes: data.operating_modes.split(/[;,]/).map((x) => x.trim()).filter(Boolean),
        label_history: data.label_year ? {
          label_year: data.label_year,
          star_rating: data.star_rating,
          iseer_rating: data.iseer_rating,
          annual_energy_consumption_kwh: data.annual_energy_consumption_kwh,
          valid_from: data.valid_from,
          valid_to: data.valid_to,
          bee_registration_number: data.bee_registration_number,
        } : null,
      };
      const response = await fetch(CREATE_MASTER_MODEL_URL, {
        method: "POST", headers: headers(), body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result?.error || result?.detail || JSON.stringify(result));
      const brandId = String(result.brand || result.brand_id || "");
      const modelId = String(result.id || "");
      const [brandResponse, modelResponse] = await Promise.all([
        fetch(BRANDS_URL, { headers: headers(), cache: "no-store" }),
        fetch(MODELS_URL, { headers: headers(), cache: "no-store" }),
      ]);
      const [brandData, modelData] = await Promise.all([brandResponse.json(), modelResponse.json()]);
      setBrands(listFrom(brandData));
      setModels(listFrom(modelData));
      updateDevice(index, {
        brand_id: brandId,
        master_model: modelId,
        manufacturer: data.brand_name,
        model_number: data.model_number,
        ac_type: String(data.ac_type || "Split").toUpperCase().replace(/\s+/g, "_"),
        compressor_technology: data.compressor_technology || (data.inverter_technology === "true" ? "INVERTER" : data.inverter_technology === "false" ? "NON_INVERTER" : ""),
        capacity_ton: data.capacity_ton,
        rated_cooling_capacity_w: data.cooling_capacity_w,
        rated_input_power_w: data.rated_input_power_w,
        iseer_rating: data.iseer_rating,
        bee_star_rating: data.star_rating,
        bee_label_year: data.label_year,
        annual_energy_consumption_kwh: data.annual_energy_consumption_kwh,
      });
      setMasterOpen((s) => ({ ...s, [index]: false }));
      setImportMessage(`Saved ${data.brand_name} ${data.model_number} to AC Master Database.`);
    } catch (e) {
      setError(`AC ${index + 1}: ${e.message}`);
    } finally {
      setSavingMaster((s) => ({ ...s, [index]: false }));
    }
  };

  const importMaster = async (confirm = false) => {
    if (!importFile) return setError("Choose an Excel (.xlsx) or CSV file first.");
    setImportBusy(true);
    setError("");
    setImportMessage("");
    try {
      const body = new FormData();
      body.append("file", importFile);
      if (confirm) body.append("confirm", "true");
      const response = await fetch(IMPORT_MASTER_URL, {
        method: "POST",
        headers: { ...(token() ? { Authorization: `Bearer ${token()}` } : {}) },
        body,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result?.error || result?.detail || JSON.stringify(result));
      if (result.status === "preview") {
        setImportPreview(result);
        setImportMessage(`Preview: ${result.valid_rows} valid, ${result.invalid_rows} invalid rows.`);
      } else {
        setImportPreview(null);
        setImportMessage(`AC Master import complete: ${result.created || 0} created, ${result.updated || 0} updated.`);
        const [brandResponse, modelResponse] = await Promise.all([
          fetch(BRANDS_URL, { headers: headers(), cache: "no-store" }),
          fetch(MODELS_URL, { headers: headers(), cache: "no-store" }),
        ]);
        setBrands(listFrom(await brandResponse.json()));
        setModels(listFrom(await modelResponse.json()));
      }
    } catch (e) {
      setError(e.message || "AC Master import failed.");
    } finally {
      setImportBusy(false);
    }
  };

  const submitAll = async (event) => {
    event.preventDefault();
    setError("");
    if (!branchId) return setError("Select a branch.");
    if (!devices.length) return setError("Enter the number of ACs and generate the forms.");
    const seen = new Set();
    for (let i = 0; i < devices.length; i += 1) {
      const d = devices[i];
      if (d._created) continue;
      if (!d.ac_id.trim()) return setError(`AC ${i + 1}: AC ID is required.`);
      if (!d.device_name.trim()) return setError(`AC ${i + 1}: Device name is required.`);
      if (!d.installation_date) return setError(`AC ${i + 1}: Installation date is required.`);
      if (!d.capacity_ton || Number(d.capacity_ton) <= 0) return setError(`AC ${i + 1}: Enter a valid capacity in Ton.`);
      if (d.last_maintenance_date && d.installation_date && d.last_maintenance_date < d.installation_date) {
        return setError(`AC ${i + 1}: Maintenance date cannot be before installation date.`);
      }
      const normalized = d.ac_id.trim().toLowerCase();
      if (seen.has(normalized)) return setError(`Duplicate AC ID "${d.ac_id}" in this submission.`);
      seen.add(normalized);
    }

    setSaving(true);
    const failures = [];
    let created = devices.filter((item) => item._created).length;
    try {
      for (let i = 0; i < devices.length; i += 1) {
        const d = devices[i];
        if (d._created) continue;
        const payload = {
          ac_id: d.ac_id.trim(),
          device_name: d.device_name.trim(),
          status: d.status,
          branch: branchId,
          capacity_ton: Number(d.capacity_ton),
          master_model: d.master_model ? Number(d.master_model) : null,
          manufacturer: d.manufacturer,
          model_number: d.model_number,
          ac_type: d.ac_type,
          compressor_technology: d.compressor_technology,
          rated_cooling_capacity_w: d.rated_cooling_capacity_w === "" ? null : Number(d.rated_cooling_capacity_w),
          rated_input_power_w: d.rated_input_power_w === "" ? null : Number(d.rated_input_power_w),
          iseer_rating: d.iseer_rating === "" ? null : Number(d.iseer_rating),
          bee_star_rating: d.bee_star_rating === "" ? null : Number(d.bee_star_rating),
          bee_label_year: d.bee_label_year === "" ? null : Number(d.bee_label_year),
          annual_energy_consumption_kwh: d.annual_energy_consumption_kwh === "" ? null : Number(d.annual_energy_consumption_kwh),
          installation_date: d.installation_date,
          ...(d.last_maintenance_date ? { last_maintenance_date: d.last_maintenance_date } : {}),
        };
        try {
          const response = await fetch(CREATE_DEVICE_URL, {
            method: "POST", headers: headers(), body: JSON.stringify(payload),
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok) {
            const detail = result?.message || result?.detail ||
              Object.entries(result || {}).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join(" | ") ||
              `HTTP ${response.status}`;
            throw new Error(detail);
          }
          created += 1;
          updateDevice(i, { _created: true });
        } catch (e) {
          failures.push(`AC ${i + 1} (${d.ac_id}): ${e.message}`);
        }
      }
      if (failures.length) {
        setError(`${created} of ${devices.length} ACs created. Successful forms are marked as created. Correct the failed forms and submit again. Details: ${failures.join(" || ")}`);
      } else {
        onComplete({ partial: false, created, total: devices.length });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admins-panel">
      <div className="admins-panel-header">
        <div>
          <h2>Add Multiple AC Devices</h2>
          <p>Select the destination branch first, then choose how many AC devices to create (maximum 10).</p>
        </div>
      </div>

      <div className="admins-form">
        <div className="form-grid">
          <label>
            Assign all ACs to Branch *
            <select value={branchId} onChange={(e) => { setBranchId(e.target.value); setDevices([]); }} disabled={branchesLoading || saving}>
              <option value="">{branchesLoading ? "Loading branches..." : "Select a branch"}</option>
              {branchOptions.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {[branch.customer_name, branch.name, branch.location_label].filter(Boolean).join(" — ")}
                </option>
              ))}
            </select>
          </label>
        </div>

        {branchId && (
          <div className="form-grid" style={{ marginTop: 16, maxWidth: 420 }}>
            <label>
              Number of ACs to add (1–10) *
              <input type="number" min="1" max="10" step="1" value={quantity}
                onChange={(e) => { setQuantity(e.target.value); setDevices([]); }}
                disabled={saving} />
            </label>
            <div style={{ display: "flex", alignItems: "end" }}>
              <button type="button" className="btn-primary" onClick={startForms} disabled={saving}>
                Generate {Math.max(0, Math.min(10, Number(quantity) || 0))} AC Form(s)
              </button>
            </div>
          </div>
        )}

        <details style={{ marginTop: 18, padding: 14, border: "1px solid #dbe3ee", borderRadius: 10 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>Import AC Master Data (Excel / CSV)</summary>
          <p style={{ margin: "10px 0" }}>Upload the existing AC Master template. The system previews and validates the rows before saving them to the master database.</p>
          <div className="form-grid">
            <label>
              Excel or CSV file
              <input type="file" accept=".xlsx,.csv" onChange={(e) => { setImportFile(e.target.files?.[0] || null); setImportPreview(null); }} />
            </label>
            <div style={{ display: "flex", alignItems: "end", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="btn-secondary" onClick={() => importMaster(false)} disabled={!importFile || importBusy}>
                {importBusy ? "Checking..." : "Preview Import"}
              </button>
              {importPreview && importPreview.invalid_rows === 0 && (
                <button type="button" className="btn-primary" onClick={() => importMaster(true)} disabled={importBusy}>
                  Confirm Import
                </button>
              )}
            </div>
          </div>
          {importPreview && (
            <div style={{ marginTop: 12, maxHeight: 220, overflow: "auto" }}>
              <p>{importPreview.total_rows} rows · {importPreview.valid_rows} valid · {importPreview.invalid_rows} invalid</p>
              {importPreview.preview?.map((row) => (
                <div key={row.row} style={{ padding: "6px 0", borderBottom: "1px solid #e5eaf1", fontSize: 13 }}>
                  Row {row.row}: {row.brand} / {row.model} — {row.action}
                  {row.errors?.length ? <span style={{ color: "#b91c1c" }}> · {row.errors.join("; ")}</span> : null}
                </div>
              ))}
            </div>
          )}
          {importMessage && <p style={{ color: "#166534", marginTop: 10 }}>{importMessage}</p>}
        </details>
      </div>

      {devices.length > 0 && (
        <form className="admins-form" onSubmit={submitAll}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, margin: "22px 0 12px" }}>
            <h3 style={{ margin: 0 }}>Device details ({devices.length})</h3>
            <span style={{ fontSize: 13, color: "#475569" }}>Branch: {branchOptions.find((b) => String(b.id) === String(branchId))?.name || "Selected branch"}</span>
          </div>

          {devices.map((device, index) => {
            const brandModels = models.filter((model) => String(model.brand) === String(device.brand_id));
            const master = masterForms[index] || blankMaster();
            return (
              <section key={index} style={{ border: "1px solid #dbe3ee", borderRadius: 12, padding: 16, marginBottom: 16 }}>
                <h3 style={{ margin: "0 0 14px" }}>
                  AC Device {index + 1}
                  {device._created ? <span style={{ marginLeft: 10, color: "#15803d", fontSize: 13 }}>✓ Created</span> : null}
                </h3>
                <fieldset disabled={device._created || saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
                <div className="form-grid">
                  <label>AC ID *<input required value={device.ac_id} onChange={(e) => updateDevice(index, { ac_id: e.target.value })} placeholder={`AC-001`} /></label>
                  <label>Device Name *<input required value={device.device_name} onChange={(e) => updateDevice(index, { device_name: e.target.value })} placeholder={`Office AC ${index + 1}`} /></label>
                  <label>Status *<select value={device.status} onChange={(e) => updateDevice(index, { status: e.target.value })}><option value="OFF">OFF</option><option value="ON">ON</option></select></label>
                  <label>Capacity (Ton) *<input required type="number" min="0.1" step="0.1" value={device.capacity_ton} onChange={(e) => updateDevice(index, { capacity_ton: e.target.value })} /></label>
                  <label>Installation Date *<input required type="date" value={device.installation_date} onChange={(e) => updateDevice(index, { installation_date: e.target.value })} /></label>
                  <label>Last Maintenance Date<input type="date" min={device.installation_date || undefined} value={device.last_maintenance_date} onChange={(e) => updateDevice(index, { last_maintenance_date: e.target.value })} /></label>
                </div>

                <div className="ac-master-picker" style={{ marginTop: 16 }}>
                  <div className="ac-master-picker-header">
                    <div><h3>AC Master Database</h3><p>Select brand and model to auto-fill specifications.</p></div>
                    <span className="ac-master-status">Master Data</span>
                  </div>
                  <div className="ac-master-picker-grid">
                    <label>AC Brand
                      <select value={device.brand_id} disabled={loadingMaster || saving} onChange={(e) => updateDevice(index, {
                        brand_id: e.target.value, master_model: "", manufacturer: "", model_number: "",
                        ac_type: "", compressor_technology: "", rated_cooling_capacity_w: "",
                        rated_input_power_w: "", iseer_rating: "", bee_star_rating: "",
                        bee_label_year: "", annual_energy_consumption_kwh: "",
                      })}>
                        <option value="">{loadingMaster ? "Loading brands..." : "Select AC Brand"}</option>
                        {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.brand_name}</option>)}
                      </select>
                    </label>
                    <label>AC Model
                      <select value={device.master_model} disabled={!device.brand_id || saving} onChange={(e) => loadModelDetails(index, e.target.value)}>
                        <option value="">Select AC Model</option>
                        {brandModels.map((model) => <option key={model.id} value={model.id}>{model.model_number}{model.model_name ? ` — ${model.model_name}` : ""}</option>)}
                      </select>
                    </label>
                  </div>
                  {device.master_model && (
                    <div className="ac-master-detail" style={{ marginTop: 12 }}>
                      <h4>✓ Specifications auto-filled</h4>
                      <div className="form-grid">
                        <label>Brand<input readOnly value={device.manufacturer} /></label>
                        <label>Model<input readOnly value={device.model_number} /></label>
                        <label>AC Type<input readOnly value={device.ac_type} /></label>
                        <label>Compressor Technology<input readOnly value={device.compressor_technology} /></label>
                        <label>Cooling Capacity (W)<input readOnly value={device.rated_cooling_capacity_w} /></label>
                        <label>Rated Input Power (W)<input readOnly value={device.rated_input_power_w} /></label>
                        <label>ISEER<input readOnly value={device.iseer_rating} /></label>
                        <label>BEE Star Rating<input readOnly value={device.bee_star_rating} /></label>
                        <label>BEE Label Year<input readOnly value={device.bee_label_year} /></label>
                        <label>Annual Energy (kWh)<input readOnly value={device.annual_energy_consumption_kwh} /></label>
                      </div>
                    </div>
                  )}
                  <button type="button" className="btn-secondary" style={{ marginTop: 12 }} onClick={() => openMasterForm(index)}>
                    {masterOpen[index] ? "Close New Brand / Model" : "＋ Add New Brand / Model"}
                  </button>

                  {masterOpen[index] && (
                    <div style={{ marginTop: 14, padding: 14, border: "1px solid #dbe3ee", borderRadius: 10 }}>
                      <h4 style={{ marginTop: 0 }}>Add AC Master Data</h4>
                      <p style={{ fontSize: 13, color: "#64748b" }}>The new brand and model will be saved to the existing AC Master Database and become available in all device forms.</p>
                      <div className="form-grid">
                        {[
                          ["brand_name","Brand Name *"],["manufacturer_name","Manufacturer Name"],["country_of_origin","Country of Origin"],["official_website","Official Website"],
                          ["model_number","Model Number *"],["model_name","Model Name"],["ac_type","AC Type"],["launch_year","Launch Year"],
                          ["availability_start_year","Availability Start Year"],["availability_end_year","Availability End Year"],["inverter_technology","Inverter Technology"],["operating_modes","Operating Modes (comma separated)"],
                          ["capacity_ton","Capacity (Ton)"],["cooling_capacity_w","Cooling Capacity (W)"],["min_cooling_capacity_w","Min Cooling Capacity (W)"],["max_cooling_capacity_w","Max Cooling Capacity (W)"],
                          ["refrigerant","Refrigerant"],["max_ambient_temperature_c","Max Ambient Temperature (°C)"],["operating_current_a","Operating Current (A)"],["compressor_type","Compressor Type"],
                          ["compressor_technology","Compressor Technology"],["rated_input_power_w","Rated Input Power (W)"],["min_input_power_w","Min Input Power (W)"],["max_input_power_w","Max Input Power (W)"],
                          ["rated_voltage_v","Rated Voltage (V)"],["min_voltage_v","Min Voltage (V)"],["max_voltage_v","Max Voltage (V)"],["frequency_hz","Frequency (Hz)"],
                          ["power_factor","Power Factor"],["label_year","BEE Label Year"],["star_rating","BEE Star Rating"],["iseer_rating","ISEER Rating"],
                          ["annual_energy_consumption_kwh","Annual Energy Consumption (kWh)"],["valid_from","BEE Valid From"],["valid_to","BEE Valid To"],
                          ["bee_registration_number","BEE Registration Number"],["source_type","Source Type"],["source_url","Source URL"],
                        ].map(([key,label]) => (
                          <label key={key}>{label}
                            {key === "ac_type" ? (
                              <select value={master[key]} onChange={(e) => updateMaster(index,key,e.target.value)}>
                                {["Split","Window","Cassette","Tower","Portable","Ductable","Floor Standing"].map((v) => <option key={v}>{v}</option>)}
                              </select>
                            ) : key === "inverter_technology" ? (
                              <select value={master[key]} onChange={(e) => updateMaster(index,key,e.target.value)}><option value="">Unknown</option><option value="true">Yes</option><option value="false">No</option></select>
                            ) : key === "valid_from" || key === "valid_to" ? (
                              <input type="date" value={master[key]} onChange={(e) => updateMaster(index,key,e.target.value)} />
                            ) : (
                              <input value={master[key]} onChange={(e) => updateMaster(index,key,e.target.value)} />
                            )}
                          </label>
                        ))}
                      </div>
                      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
                        <button type="button" className="btn-primary" onClick={() => saveMaster(index)} disabled={savingMaster[index]}>
                          {savingMaster[index] ? "Saving Master Data..." : "Save Brand & Model to AC Master DB"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                </fieldset>
              </section>
            );
          })}

          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="panel-actions">
            <button type="button" className="btn-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving || devices.length === 0}>
              {saving ? "Creating AC Devices..." : `Create ${devices.length} AC Device(s)`}
            </button>
          </div>
        </form>
      )}
      {error && devices.length === 0 && <div className="form-error" role="alert" style={{ marginTop: 12 }}>{error}</div>}
      {importMessage && <p style={{ color: "#166534", marginTop: 10 }}>{importMessage}</p>}
    </div>
  );
}

export default AddDevicesWizard;
