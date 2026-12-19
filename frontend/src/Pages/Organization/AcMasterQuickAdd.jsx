import React, { useMemo, useState } from "react";
import { FiX, FiUpload, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { uploadMasterFile } from "./acMasterApi";

/**
 * Inline panel for adding a brand / model that is missing from the AC Master DB.
 *  - "Enter manually": a form with every master-data field. It is converted to a
 *    one-row CSV and sent through the same /ac-master/import/ endpoint the AC
 *    Master dashboard uses (preview → confirm), so backend validation is reused.
 *  - "Import file": upload an .xlsx / .csv, preview it, confirm.
 *
 * NOTE: the CSV column keys below (`key`) must match the headers the backend
 * importer expects. They follow the field names returned by /ac-master/models/.
 */

const AC_TYPES = [
  "Split", "Window", "Cassette", "Tower",
  "Portable", "Ductable", "Floor Standing",
];

export const MASTER_FIELDS = [
  // Basic
  { key: "brand_name", label: "Brand", section: "Basic details", required: true, placeholder: "e.g. Daikin" },
  { key: "model_number", label: "Model number", section: "Basic details", required: true, placeholder: "e.g. FTKM50" },
  { key: "model_name", label: "Model name", section: "Basic details", placeholder: "e.g. Inverter Split 1.5T" },
  { key: "ac_type", label: "AC type", section: "Basic details", required: true, options: AC_TYPES },
  { key: "launch_year", label: "Launch year", section: "Basic details", type: "number", min: 1990, max: 2100, step: 1, placeholder: "e.g. 2024" },
  { key: "inverter_technology", label: "Inverter technology", section: "Basic details", options: ["Yes", "No"] },
  // Technical
  { key: "capacity_ton", label: "Capacity (Ton)", section: "Technical specifications", type: "number", required: true, min: 0.1, step: 0.1, placeholder: "1.5" },
  { key: "cooling_capacity_w", label: "Cooling capacity (W)", section: "Technical specifications", type: "number", min: 0, step: "any", placeholder: "5000" },
  { key: "refrigerant", label: "Refrigerant", section: "Technical specifications", placeholder: "e.g. R32" },
  { key: "max_ambient_temperature_c", label: "Max ambient temp (°C)", section: "Technical specifications", type: "number", step: "any", placeholder: "52" },
  { key: "operating_current_a", label: "Operating current (A)", section: "Technical specifications", type: "number", min: 0, step: "any", placeholder: "6.5" },
  { key: "compressor_type", label: "Compressor type", section: "Technical specifications", placeholder: "e.g. Rotary" },
  { key: "compressor_technology", label: "Compressor technology", section: "Technical specifications", placeholder: "e.g. Inverter" },
  // Power
  { key: "rated_input_power_w", label: "Rated input power (W)", section: "Power specifications", type: "number", min: 0, step: "any", placeholder: "1500" },
  { key: "rated_voltage_v", label: "Rated voltage (V)", section: "Power specifications", type: "number", min: 0, step: "any", placeholder: "230" },
  // BEE label
  { key: "label_year", label: "BEE label year", section: "BEE label", type: "number", min: 2000, max: 2100, step: 1, placeholder: "2026" },
  { key: "star_rating", label: "Star rating", section: "BEE label", type: "number", min: 1, max: 5, step: 1, placeholder: "1–5" },
  { key: "iseer_rating", label: "ISEER rating", section: "BEE label", type: "number", min: 0, step: "any", placeholder: "4.5" },
  { key: "annual_energy_consumption_kwh", label: "Annual consumption (kWh)", section: "BEE label", type: "number", min: 0, step: "any", placeholder: "840" },
  { key: "valid_from", label: "Label valid from", section: "BEE label", type: "date" },
  { key: "valid_to", label: "Label valid to", section: "BEE label", type: "date" },
  // Source
  { key: "source_type", label: "Source type", section: "Data source", placeholder: "e.g. Manufacturer datasheet" },
  { key: "source_url", label: "Source URL", section: "Data source", type: "url", placeholder: "https://…" },
];

const SECTIONS = [...new Set(MASTER_FIELDS.map((f) => f.section))];

const emptyMaster = (prefill = {}) => ({
  ...Object.fromEntries(MASTER_FIELDS.map((f) => [f.key, ""])),
  ...prefill,
});

const csvCell = (value) => {
  const s = String(value ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const buildCsvFile = (values) => {
  const toCell = (field) => {
    const v = values[field.key];
    if (field.key === "inverter_technology") {
      return v === "Yes" ? "true" : v === "No" ? "false" : "";
    }
    return String(v ?? "").trim();
  };
  const header = MASTER_FIELDS.map((f) => f.key).join(",");
  const row = MASTER_FIELDS.map((f) => csvCell(toCell(f))).join(",");
  return new File([`${header}\n${row}\n`], "ac-master-single-entry.csv", {
    type: "text/csv",
  });
};

function PreviewTable({ preview }) {
  return (
    <div className="bdc-preview">
      <div className="bdc-preview-stats">
        <span><strong>{preview.total_rows}</strong> rows</span>
        <span className="ok"><strong>{preview.valid_rows}</strong> valid</span>
        <span className={preview.invalid_rows ? "bad" : ""}>
          <strong>{preview.invalid_rows}</strong> invalid
        </span>
      </div>
      <div className="bdc-table-wrap">
        <table className="bdc-table">
          <thead>
            <tr><th>Row</th><th>Brand</th><th>Model</th><th>Action</th><th>Validation</th></tr>
          </thead>
          <tbody>
            {(preview.preview || []).map((item) => (
              <tr key={item.row}>
                <td>{item.row}</td>
                <td>{item.brand}</td>
                <td>{item.model}</td>
                <td>{item.action}</td>
                <td>
                  {item.errors?.length
                    ? <span className="bdc-bad">{item.errors.join(" ")}</span>
                    : <span className="bdc-ok">Valid</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AcMasterQuickAdd({
  prefill,
  brands,
  findExistingModel, // async (brandName, modelNumber) => model | null
  onClose,
  onAdded,           // ({ brand_name, model_number }) => void   (manual add)
  onImported,        // () => void                               (file import)
}) {
  const [tab, setTab] = useState("manual");
  const [values, setValues] = useState(() => emptyMaster(prefill));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [done, setDone] = useState("");

  const brandNames = useMemo(
    () => brands.map((b) => b.brand_name).filter(Boolean),
    [brands]
  );
  const listId = useMemo(
    () => `bdc-brands-${Math.random().toString(36).slice(2, 8)}`,
    []
  );

  const set = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  /* ---------- manual entry ---------- */
  const submitManual = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setError("");

    const missing = MASTER_FIELDS.filter(
      (f) => f.required && !String(values[f.key] ?? "").trim()
    ).map((f) => f.label);
    if (missing.length) {
      return setError(`Required: ${missing.join(", ")}.`);
    }
    if (!(Number(values.capacity_ton) > 0)) {
      return setError("Capacity must be greater than 0 Ton.");
    }
    if (values.valid_from && values.valid_to && values.valid_to < values.valid_from) {
      return setError("Label 'valid to' date cannot be before 'valid from'.");
    }

    setBusy(true);
    try {
      const brand_name = values.brand_name.trim();
      const model_number = values.model_number.trim();

      const capacity_ton = Number(values.capacity_ton);
      const existing = await findExistingModel(brand_name, model_number, capacity_ton);
      if (existing) {
        throw new Error(
          `${brand_name} ${model_number} (${capacity_ton} Ton) already exists in the AC Master. ` +
          "Close this panel and select it from the Brand / Model lists."
        );
      }

      const csv = buildCsvFile(values);
      const check = await uploadMasterFile(csv, false);
      setPreview(check);

      if (check.invalid_rows > 0 || check.valid_rows === 0) {
        const reasons = (check.preview || [])
          .flatMap((r) => r.errors || [])
          .join(" ");
        throw new Error(reasons || "The AC Master rejected this record.");
      }

      await uploadMasterFile(csv, true);
      setDone(`${brand_name} ${model_number} was added to the AC Master.`);
      await onAdded({ brand_name, model_number, capacity_ton });
    } catch (err) {
      setError(err.message || "Unable to add to AC Master.");
    } finally {
      setBusy(false);
    }
  };

  /* ---------- file import ---------- */
  const pickFile = (f) => {
    setPreview(null);
    setError("");
    setDone("");
    if (!f) return;
    if (!/\.(xlsx|csv)$/i.test(f.name)) {
      return setError("Only Excel (.xlsx) and CSV (.csv) files are supported.");
    }
    if (f.size > 10 * 1024 * 1024) {
      return setError("Maximum file size is 10 MB.");
    }
    setFile(f);
  };

  const runImport = async (confirm) => {
    if (!file) return setError("Choose an Excel or CSV file first.");
    setBusy(true);
    setError("");
    try {
      const data = await uploadMasterFile(file, confirm);
      if (confirm) {
        setDone(`Import complete — created ${data.created}, updated ${data.updated}.`);
        setPreview(null);
        setFile(null);
        await onImported();
      } else {
        setPreview(data);
      }
    } catch (err) {
      setError(err.message || "Import failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bdc-master" role="region" aria-label="Add to AC Master database">
      <div className="bdc-master-head">
        <div>
          <h4>Add to AC Master database</h4>
          <p>Brand or model not listed? Add it here — it is saved to the master DB and selected for this AC automatically.</p>
        </div>
        <button type="button" className="bdc-icon-btn" onClick={onClose} aria-label="Close" disabled={busy}>
          <FiX />
        </button>
      </div>

      <div className="bdc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "manual"}
          className={tab === "manual" ? "active" : ""} onClick={() => { setTab("manual"); setError(""); }}>
          Enter manually
        </button>
        <button type="button" role="tab" aria-selected={tab === "import"}
          className={tab === "import" ? "active" : ""} onClick={() => { setTab("import"); setError(""); }}>
          <FiUpload /> Import Excel / CSV
        </button>
      </div>

      {done && <div className="bdc-alert ok"><FiCheckCircle /> {done}</div>}
      {error && <div className="bdc-alert bad"><FiAlertCircle /> {error}</div>}

      {tab === "manual" ? (
        // A <div> + button click (not a nested <form>) — this panel lives inside the page's main <form>.
        <div className="bdc-master-body">
          <datalist id={listId}>
            {brandNames.map((n) => <option key={n} value={n} />)}
          </datalist>

          {SECTIONS.map((section) => (
            <fieldset key={section} className="bdc-fieldset">
              <legend>{section}</legend>
              <div className="bdc-grid">
                {MASTER_FIELDS.filter((f) => f.section === section).map((f) => (
                  <label key={f.key}>
                    <span>{f.label}{f.required && <b> *</b>}</span>
                    {f.options ? (
                      <select value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} disabled={busy}>
                        <option value="">{f.required ? "Select…" : "Unknown / not set"}</option>
                        {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input
                        type={f.type || "text"}
                        list={f.key === "brand_name" ? listId : undefined}
                        value={values[f.key]}
                        min={f.min} max={f.max} step={f.step}
                        placeholder={f.placeholder}
                        onChange={(e) => set(f.key, e.target.value)}
                        disabled={busy}
                        autoComplete="off"
                      />
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          {preview && error && <PreviewTable preview={preview} />}

          <div className="bdc-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="button" className="btn-primary" onClick={submitManual} disabled={busy}>
              {busy ? "Saving to AC Master…" : "Add to AC Master"}
            </button>
          </div>
        </div>
      ) : (
        <div className="bdc-master-body">
          <label className="bdc-file">
            <input type="file" accept=".xlsx,.csv" onChange={(e) => pickFile(e.target.files?.[0])} disabled={busy} />
            <FiUpload />
            <span>{file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : "Choose an .xlsx or .csv file (max 10 MB)"}</span>
          </label>

          {preview && <PreviewTable preview={preview} />}

          <div className="bdc-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>Close</button>
            <button type="button" className="btn-secondary" onClick={() => runImport(false)} disabled={!file || busy}>
              {busy && !preview ? "Checking…" : "Preview import"}
            </button>
            <button type="button" className="btn-primary" onClick={() => runImport(true)}
              disabled={busy || !preview || preview.invalid_rows > 0 || preview.valid_rows === 0}>
              {busy && preview ? "Importing…" : "Confirm import"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
