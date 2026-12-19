import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiCpu, FiCheckCircle, FiPlus, FiChevronLeft } from "react-icons/fi";
import AcMasterQuickAdd from "./AcMasterQuickAdd";
import {
  API_BASE,
  jsonHeaders,
  fetchBrands,
  fetchModelsForBrand,
  fetchModelDetail,
  specsFromDetail,
} from "./acMasterApi";
import "./BulkDeviceCreator.css";

const CREATE_DEVICE_URL = `${API_BASE}/devices/create/`;
export const MAX_DEVICES = 10;

const EMPTY_SPECS = {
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
};

let uidCounter = 0;
const newDevice = (branch_id = "") => ({
  uid: `dev-${++uidCounter}`,
  ac_id: "",
  device_name: "",
  branch_id,
  status: "OFF",
  capacity_ton: "",
  installation_date: "",
  last_maintenance_date: "",
  brandId: "",
  master_model: "",
  detail: null,
  detailLoading: false,
  specs: { ...EMPTY_SPECS },
  clientid: "",
  username: "",
  password: "",
  state: "idle", // idle | saving | created | error
  error: "",
});

const modelCap = (m) => m?.capacity_ton ?? m?.technical_specs?.capacity_ton ?? null;
const sameCap = (m, cap) =>
  cap == null || modelCap(m) == null || Number(modelCap(m)) === Number(cap);

const clampCount = (n) => Math.min(MAX_DEVICES, Math.max(1, Math.floor(n)));

const fmt = (v, unit = "") =>
  v === null || v === undefined || v === "" ? "—" : `${v}${unit ? ` ${unit}` : ""}`;

export default function BulkDeviceCreator({
  branches,
  branchesLoading,
  onCancel,
  onFinished, // (createdCount) => void
}) {
  const [step, setStep] = useState("count"); // count | forms
  const [countInput, setCountInput] = useState("1");
  const [countError, setCountError] = useState("");
  const [devices, setDevices] = useState([]);
  const [sharedBranch, setSharedBranch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState(null); // {type, text}

  const [brands, setBrands] = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(false);
  const [masterError, setMasterError] = useState("");
  const [modelsByBrand, setModelsByBrand] = useState({});
  const [modelsLoading, setModelsLoading] = useState({});
  const [masterOpenFor, setMasterOpenFor] = useState(null);

  const detailCache = useRef({});
  const modelsRef = useRef({});
  modelsRef.current = modelsByBrand;

  /* ---------------- AC master data ---------------- */

  const loadBrands = useCallback(async () => {
    setBrandsLoading(true);
    setMasterError("");
    try {
      const list = await fetchBrands();
      setBrands(list);
      return list;
    } catch (err) {
      setMasterError(err.message);
      return [];
    } finally {
      setBrandsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  const ensureModels = useCallback(async (brandId, force = false) => {
    if (!brandId) return [];
    if (!force && modelsRef.current[brandId]) return modelsRef.current[brandId];
    setModelsLoading((p) => ({ ...p, [brandId]: true }));
    try {
      const list = await fetchModelsForBrand(brandId);
      setModelsByBrand((p) => ({ ...p, [brandId]: list }));
      modelsRef.current = { ...modelsRef.current, [brandId]: list };
      return list;
    } catch (err) {
      setMasterError(err.message);
      return [];
    } finally {
      setModelsLoading((p) => ({ ...p, [brandId]: false }));
    }
  }, []);

  /* ---------------- device list helpers ---------------- */

  const update = useCallback((uid, patch) => {
    setDevices((prev) =>
      prev.map((d) => (d.uid === uid ? { ...d, ...patch } : d))
    );
  }, []);

  const selectBrand = (uid, brandId) => {
    update(uid, {
      brandId,
      master_model: "",
      detail: null,
      detailLoading: false,
      capacity_ton: "",
      specs: { ...EMPTY_SPECS },
    });
    ensureModels(brandId);
  };

  const selectModel = useCallback(async (uid, modelId) => {
    const id = String(modelId || "");
    if (!id) {
      update(uid, {
        master_model: "",
        detail: null,
        detailLoading: false,
        capacity_ton: "",
        specs: { ...EMPTY_SPECS },
      });
      return;
    }
    update(uid, { master_model: id, detailLoading: true, error: "" });
    try {
      const detail =
        detailCache.current[id] ||
        (detailCache.current[id] = await fetchModelDetail(id));
      const mapped = specsFromDetail(detail);
      setDevices((prev) =>
        prev.map((d) =>
          // ignore stale responses if the user changed the model meanwhile
          d.uid === uid && d.master_model === id
            ? {
                ...d,
                detail,
                detailLoading: false,
                specs: mapped.specs,
                capacity_ton:
                  mapped.capacity_ton !== "" ? String(mapped.capacity_ton) : d.capacity_ton,
              }
            : d
        )
      );
    } catch (err) {
      delete detailCache.current[id];
      setMasterError(err.message);
      setDevices((prev) =>
        prev.map((d) =>
          d.uid === uid && d.master_model === id ? { ...d, detailLoading: false } : d
        )
      );
    }
  }, [update]);

  /* ---------------- step 1: count ---------------- */

  const startForms = (raw) => {
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1) {
      return setCountError("Enter a whole number of at least 1.");
    }
    if (n > MAX_DEVICES) {
      return setCountError(`You can add at most ${MAX_DEVICES} ACs at a time.`);
    }
    setCountError("");
    setDevices((prev) => {
      if (prev.length === n) return prev;
      if (prev.length > n) return prev.slice(0, n);
      return [
        ...prev,
        ...Array.from({ length: n - prev.length }, () => newDevice(sharedBranch)),
      ];
    });
    setStep("forms");
  };

  const anyCreated = devices.some((d) => d.state === "created");

  /* ---------------- master quick-add callbacks ---------------- */

  const findExistingModel = async (brandName, modelNumber, capacity) => {
    const brand = brands.find(
      (b) => b.brand_name?.trim().toLowerCase() === brandName.trim().toLowerCase()
    );
    if (!brand) return null;
    const models = await ensureModels(brand.id, true);
    return (
      models.find(
        (m) =>
          m.model_number?.trim().toLowerCase() === modelNumber.trim().toLowerCase() &&
          sameCap(m, capacity)
      ) || null
    );
  };

  const handleMasterAdded = async (uid, { brand_name, model_number, capacity_ton }) => {
    const list = await loadBrands();
    const brand = list.find(
      (b) => b.brand_name?.trim().toLowerCase() === brand_name.trim().toLowerCase()
    );
    if (brand) {
      const models = await ensureModels(brand.id, true);
      const model = models.find(
        (m) =>
          m.model_number?.trim().toLowerCase() === model_number.trim().toLowerCase() &&
          sameCap(m, capacity_ton)
      );
      update(uid, { brandId: String(brand.id) });
      if (model) await selectModel(uid, model.id);
    }
    // keep the success message visible briefly, then close the panel
    window.setTimeout(() => setMasterOpenFor(null), 1200);
  };

  const handleMasterImported = async () => {
    await loadBrands();
    // refresh any brand whose models are already loaded so new rows show up
    await Promise.all(Object.keys(modelsRef.current).map((id) => ensureModels(id, true)));
  };

  /* ---------------- validation + submit ---------------- */

  const validate = (d, all) => {
    if (!d.ac_id.trim()) return "AC ID is required.";
    if (!d.device_name.trim()) return "Device name is required.";
    if (!d.branch_id) return "Select a branch for this AC.";
    if (!d.brandId) return "Select the AC brand.";
    if (!d.master_model) return "Select the AC model.";
    if (d.detailLoading) return "Model specifications are still loading.";
    const cap = Number(d.capacity_ton);
    if (d.capacity_ton === "" || !Number.isFinite(cap) || cap <= 0)
      return "Capacity must be greater than 0 Ton.";
    if (!d.installation_date) return "Installation date is required.";
    if (d.last_maintenance_date && d.last_maintenance_date < d.installation_date)
      return "Last maintenance date cannot be before the installation date.";
    if (!d.clientid.trim()) return "MQTT Client ID is required.";
    if (!d.username.trim()) return "MQTT Username is required.";
    if (!d.password) return "MQTT Password is required.";

    const dupId = all.some(
      (o) => o.uid !== d.uid && o.ac_id.trim().toLowerCase() === d.ac_id.trim().toLowerCase()
    );
    if (dupId) return `AC ID "${d.ac_id.trim()}" is used by another form in this batch.`;
    const dupClient = all.some(
      (o) => o.uid !== d.uid && o.clientid.trim() && o.clientid.trim() === d.clientid.trim()
    );
    if (dupClient) return `MQTT Client ID "${d.clientid.trim()}" is used by another form in this batch.`;
    return "";
  };

  const buildPayload = (d) => {
    const s = d.specs;
    const payload = {
      ac_id: d.ac_id.trim(),
      device_name: d.device_name.trim(),
      status: d.status,
      branch_id: d.branch_id,
      master_model: Number(d.master_model),
      capacity_ton: Number(d.capacity_ton),
      manufacturer: String(s.manufacturer || "").trim(),
      model_number: String(s.model_number || "").trim(),
      ac_type: s.ac_type,
      compressor_technology: s.compressor_technology,
      installation_date: d.installation_date,
      clientid: d.clientid.trim(),
      username: d.username.trim(),
      password: d.password,
    };
    [
      "rated_cooling_capacity_w",
      "rated_input_power_w",
      "iseer_rating",
      "bee_star_rating",
      "bee_label_year",
      "annual_energy_consumption_kwh",
    ].forEach((k) => {
      payload[k] = s[k] === "" || s[k] === null || s[k] === undefined ? null : Number(s[k]);
    });
    if (d.last_maintenance_date) payload.last_maintenance_date = d.last_maintenance_date;
    return payload;
  };

  const errorFromResponse = (result, status) => {
    let message = result?.message || result?.detail || `HTTP ${status}`;
    if (result && typeof result === "object" && !result.message && !result.detail) {
      const joined = Object.entries(result)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
        .join(" | ");
      if (joined) message = joined;
    }
    return message;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setBanner(null);

    const pending = devices.filter((d) => d.state !== "created");
    let firstInvalid = null;
    const errors = {};
    pending.forEach((d) => {
      const msg = validate(d, devices);
      if (msg) {
        errors[d.uid] = msg;
        if (!firstInvalid) firstInvalid = d.uid;
      }
    });

    setDevices((prev) =>
      prev.map((d) =>
        d.state === "created"
          ? d
          : { ...d, error: errors[d.uid] || "", state: errors[d.uid] ? "error" : "idle" }
      )
    );

    if (firstInvalid) {
      setBanner({
        type: "error",
        text: `Fix the highlighted ${Object.keys(errors).length === 1 ? "form" : "forms"} before creating.`,
      });
      document
        .getElementById(`bdc-card-${firstInvalid}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    let created = devices.filter((d) => d.state === "created").length;
    let failed = 0;

    for (const d of pending) {
      update(d.uid, { state: "saving", error: "" });
      try {
        const response = await fetch(CREATE_DEVICE_URL, {
          method: "POST",
          headers: jsonHeaders(),
          body: JSON.stringify(buildPayload(d)),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(errorFromResponse(result, response.status));
        created += 1;
        update(d.uid, { state: "created", error: "", password: "" });
      } catch (err) {
        failed += 1;
        update(d.uid, { state: "error", error: err.message || "Unable to create device." });
      }
    }

    setSubmitting(false);

    if (failed === 0) {
      onFinished(created);
    } else {
      setBanner({
        type: "error",
        text: `${created} created, ${failed} failed. Correct the failed forms and press Create again — created ACs are not re-submitted.`,
      });
    }
  };

  /* ---------------- render ---------------- */

  const branchOptions = useMemo(
    () =>
      branches.map((b) => ({
        id: b.id,
        label: [b.customer_name, b.name, b.location_label].filter(Boolean).join(" — "),
      })),
    [branches]
  );

  if (step === "count") {
    return (
      <div className="admins-panel bdc-root">
        <div className="admins-panel-header">
          <FiCpu size={22} />
          <div>
            <h2>Add AC Devices</h2>
            <p>Step 1 of 2 — choose how many ACs you want to add in one go.</p>
          </div>
        </div>

        <div className="bdc-count-card">
          <label htmlFor="bdc-count" className="bdc-count-label">
            How many ACs do you want to add?
          </label>

          <div className="bdc-chips" role="group" aria-label="Quick pick">
            {Array.from({ length: MAX_DEVICES }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                className={String(n) === String(countInput) ? "active" : ""}
                onClick={() => { setCountInput(String(n)); setCountError(""); }}
              >
                {n}
              </button>
            ))}
          </div>

          {/* <div className="bdc-count-row">
            <input
              id="bdc-count"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_DEVICES}
              step={1}
              value={countInput}
              onChange={(e) => { setCountInput(e.target.value); setCountError(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); startForms(countInput); } }}
            />
            <span className="bdc-hint">Maximum {MAX_DEVICES} at a time</span>
          </div> */}

          {countError && <div className="form-error">{countError}</div>}
        </div>

        <div className="panel-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn-primary" onClick={() => startForms(countInput)}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  const createdCount = devices.filter((d) => d.state === "created").length;
  const pendingCount = devices.length - createdCount;

  return (
    <div className="admins-panel bdc-root">
      <div className="admins-panel-header">
        <FiCpu size={22} />
        <div>
          <h2>Add {devices.length} AC {devices.length === 1 ? "Device" : "Devices"}</h2>
          <p>
            Step 2 of 2 — fill one form per AC. Pick the brand and model and the
            specifications are fetched from the AC Master database.
          </p>
        </div>
      </div>

      <form className="admins-form" onSubmit={handleSubmit} noValidate>
        <div className="bdc-toolbar">
          {!anyCreated && (
            <button type="button" className="btn-secondary" onClick={() => setStep("count")} disabled={submitting}>
              <FiChevronLeft /> Change number ({devices.length})
            </button>
          )}
          <label className="bdc-shared-branch">
            <span>Apply one branch to all ACs</span>
            <select
              value={sharedBranch}
              disabled={branchesLoading || submitting}
              onChange={(e) => {
                const id = e.target.value;
                setSharedBranch(id);
                if (id) {
                  setDevices((prev) =>
                    prev.map((d) => (d.state === "created" ? d : { ...d, branch_id: id }))
                  );
                }
              }}
            >
              <option value="">{branchesLoading ? "Loading branches…" : "Choose a branch (optional)"}</option>
              {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </label>
        </div>

        {masterError && <div className="form-error">{masterError}</div>}
        {banner && <div className={banner.type === "error" ? "form-error" : "bdc-alert ok"}>{banner.text}</div>}

        {devices.map((d, index) => {
          const locked = d.state === "created" || d.state === "saving";
          const models = modelsByBrand[d.brandId] || [];
          const brandName = brands.find((b) => String(b.id) === String(d.brandId))?.brand_name || "";
          const tech = d.detail?.technical_specs || {};
          const power = d.detail?.power_specs || {};

          return (
            <section
              key={d.uid}
              id={`bdc-card-${d.uid}`}
              className={`bdc-card ${d.state}`}
            >
              <header className="bdc-card-head">
                <h3>AC {index + 1} <small>of {devices.length}</small></h3>
                {d.state === "created" && <span className="bdc-badge ok"><FiCheckCircle /> Created</span>}
                {d.state === "saving" && <span className="bdc-badge">Creating…</span>}
                {d.state === "error" && <span className="bdc-badge bad">Needs attention</span>}
              </header>

              <fieldset disabled={locked} className="bdc-card-body">
                <div className="form-grid">
                  <label>
                    AC ID *
                    <input value={d.ac_id} placeholder="AC-MH-PUN-001"
                      onChange={(e) => update(d.uid, { ac_id: e.target.value })} />
                  </label>
                  <label>
                    Device Name *
                    <input value={d.device_name} placeholder="Pune Office AC 01"
                      onChange={(e) => update(d.uid, { device_name: e.target.value })} />
                  </label>
                  <label>
                    Assign to Branch *
                    <select className="branch-select" value={d.branch_id}
                      disabled={branchesLoading}
                      onChange={(e) => update(d.uid, { branch_id: e.target.value })}>
                      <option value="">{branchesLoading ? "Loading branches…" : "Select a branch"}</option>
                      {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                    </select>
                  </label>
                  <label>
                    Status *
                    <select value={d.status} onChange={(e) => update(d.uid, { status: e.target.value })}>
                      <option value="OFF">OFF</option>
                      <option value="ON">ON</option>
                    </select>
                  </label>
                  <label>
                    Installation Date *
                    <input type="date" value={d.installation_date}
                      onChange={(e) => update(d.uid, { installation_date: e.target.value })} />
                  </label>
                  <label>
                    Last Maintenance Date
                    <input type="date" value={d.last_maintenance_date}
                      min={d.installation_date || undefined}
                      onChange={(e) => update(d.uid, { last_maintenance_date: e.target.value })} />
                  </label>
                </div>

                {/* ----- brand / model → auto-fetched specs ----- */}
                <div className="bdc-model-box">
                  <div className="bdc-model-title">
                    <strong>AC Brand &amp; Model</strong>
                    <span>Remaining specifications are fetched automatically</span>
                  </div>

                  <div className="form-grid">
                    <label>
                      AC Brand *
                      <select value={d.brandId} disabled={brandsLoading}
                        onChange={(e) => selectBrand(d.uid, e.target.value)}>
                        <option value="">{brandsLoading ? "Loading brands…" : "Select AC Brand"}</option>
                        {brands.map((b) => <option key={b.id} value={b.id}>{b.brand_name}</option>)}
                      </select>
                    </label>
                    <label>
                      AC Model *
                      <select value={d.master_model}
                        disabled={!d.brandId || modelsLoading[d.brandId]}
                        onChange={(e) => selectModel(d.uid, e.target.value)}>
                        <option value="">
                          {!d.brandId ? "Select brand first"
                            : modelsLoading[d.brandId] ? "Loading models…"
                            : models.length ? "Select AC Model" : "No models for this brand"}
                        </option>
                        {models.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.model_number}{modelCap(m) != null ? ` — ${Number(modelCap(m))} Ton` : ""}{m.model_name ? ` — ${m.model_name}` : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Capacity (Ton) *
                      <input type="number" min="0.1" step="0.1" value={d.capacity_ton}
                        placeholder="Auto-filled from model"
                        onChange={(e) => update(d.uid, { capacity_ton: e.target.value })} />
                    </label>
                  </div>

                  {!locked && (
                    <button
                      type="button"
                      className="bdc-link-btn"
                      onClick={() => setMasterOpenFor(masterOpenFor === d.uid ? null : d.uid)}
                    >
                      <FiPlus /> Need another brand or model? Add / import it to the AC Master
                    </button>
                  )}

                  {d.detailLoading && <p className="bdc-muted">Fetching AC specifications…</p>}

                  {d.detail && !d.detailLoading && (
                    <div className="bdc-spec">
                      <h4><span>✓</span> Specifications retrieved</h4>
                      <div className="bdc-spec-grid">
                        <div><small>Brand</small><strong>{fmt(d.detail.brand_name)}</strong></div>
                        <div><small>Model</small><strong>{fmt(d.detail.model_number)}</strong></div>
                        <div><small>AC Type</small><strong>{fmt(d.detail.ac_type)}</strong></div>
                        <div><small>Compressor</small><strong>{fmt(d.specs.compressor_technology === "INVERTER" ? "Inverter" : d.specs.compressor_technology === "NON_INVERTER" ? "Non-inverter" : "")}</strong></div>
                        <div><small>Cooling Capacity</small><strong>{fmt(tech.cooling_capacity_w, "W")}</strong></div>
                        <div><small>Rated Input Power</small><strong>{fmt(power.rated_input_power_w, "W")}</strong></div>
                        <div><small>Rated Voltage</small><strong>{fmt(power.rated_voltage_v, "V")}</strong></div>
                        <div><small>Refrigerant</small><strong>{fmt(tech.refrigerant)}</strong></div>
                        <div><small>BEE Stars</small><strong>{fmt(d.specs.bee_star_rating)}</strong></div>
                        <div><small>ISEER</small><strong>{fmt(d.specs.iseer_rating)}</strong></div>
                        <div><small>BEE Label Year</small><strong>{fmt(d.specs.bee_label_year)}</strong></div>
                        <div><small>Annual Energy</small><strong>{fmt(d.specs.annual_energy_consumption_kwh, "kWh")}</strong></div>
                      </div>
                    </div>
                  )}

                  {masterOpenFor === d.uid && (
                    <AcMasterQuickAdd
                      prefill={brandName ? { brand_name: brandName } : {}}
                      brands={brands}
                      findExistingModel={findExistingModel}
                      onClose={() => setMasterOpenFor(null)}
                      onAdded={(info) => handleMasterAdded(d.uid, info)}
                      onImported={handleMasterImported}
                    />
                  )}
                </div>

                {/* ----- MQTT ----- */}
                <div className="bdc-mqtt-title">MQTT Credentials</div>
                <div className="form-grid">
                  <label>
                    MQTT Client ID *
                    <input value={d.clientid} placeholder="AC-MH-PUN-001" autoComplete="off"
                      onChange={(e) => update(d.uid, { clientid: e.target.value })} />
                  </label>
                  <label>
                    MQTT Username *
                    <input value={d.username} placeholder="Enter MQTT username" autoComplete="off"
                      onChange={(e) => update(d.uid, { username: e.target.value })} />
                  </label>
                  <label>
                    MQTT Password *
                    <input type="password" value={d.password} placeholder="Enter MQTT password"
                      autoComplete="new-password"
                      onChange={(e) => update(d.uid, { password: e.target.value })} />
                  </label>
                </div>
              </fieldset>

              {d.error && <div className="form-error bdc-card-error">{d.error}</div>}
            </section>
          );
        })}

        <div className="panel-actions">
          <button type="button" className="btn-secondary" onClick={createdCount ? () => onFinished(createdCount) : onCancel} disabled={submitting}>
            {createdCount ? "Back to devices" : "Cancel"}
          </button>
          <button type="submit" className="btn-primary" disabled={submitting || pendingCount === 0}>
            {submitting
              ? "Creating…"
              : createdCount
              ? `Create remaining ${pendingCount}`
              : `Create ${devices.length} ${devices.length === 1 ? "Device" : "Devices"}`}
          </button>
        </div>
      </form>
    </div>
  );
}


// // import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
// // import { FiCpu, FiCheckCircle, FiPlus, FiChevronLeft, FiChevronDown, FiChevronUp } from "react-icons/fi";
// // import AcMasterQuickAdd from "./AcMasterQuickAdd";
// // import {
// //   API_BASE,
// //   jsonHeaders,
// //   fetchBrands,
// //   fetchModelsForBrand,
// //   fetchModelDetail,
// //   specsFromDetail,
// // } from "./acMasterApi";
// // import "./BulkDeviceCreator.css";

// // const CREATE_DEVICE_URL = `${API_BASE}/devices/create/`;
// // export const MAX_DEVICES = 10;

// // const EMPTY_SPECS = {
// //   manufacturer: "",
// //   model_number: "",
// //   ac_type: "",
// //   compressor_technology: "",
// //   rated_cooling_capacity_w: "",
// //   rated_input_power_w: "",
// //   iseer_rating: "",
// //   bee_star_rating: "",
// //   bee_label_year: "",
// //   annual_energy_consumption_kwh: "",
// // };

// // let uidCounter = 0;
// // const newDevice = (branch_id = "") => ({
// //   uid: `dev-${++uidCounter}`,
// //   ac_id: "",
// //   device_name: "",
// //   branch_id,
// //   status: "OFF",
// //   capacity_ton: "",
// //   installation_date: "",
// //   last_maintenance_date: "",
// //   brandId: "",
// //   master_model: "",
// //   detail: null,
// //   detailLoading: false,
// //   specs: { ...EMPTY_SPECS },
// //   clientid: "",
// //   username: "",
// //   password: "",
// //   state: "idle", // idle | saving | created | error
// //   error: "",
// // });

// // const modelCap = (m) => m?.capacity_ton ?? m?.technical_specs?.capacity_ton ?? null;
// // const sameCap = (m, cap) =>
// //   cap == null || modelCap(m) == null || Number(modelCap(m)) === Number(cap);

// // const clampCount = (n) => Math.min(MAX_DEVICES, Math.max(1, Math.floor(n)));

// // const fmt = (v, unit = "") =>
// //   v === null || v === undefined || v === "" ? "—" : `${v}${unit ? ` ${unit}` : ""}`;

// // export default function BulkDeviceCreator({
// //   branches,
// //   branchesLoading,
// //   onCancel,
// //   onFinished, // (createdCount) => void
// // }) {
// //   const [step, setStep] = useState("count"); // count | forms
// //   const [countInput, setCountInput] = useState("1");
// //   const [countError, setCountError] = useState("");
// //   const [devices, setDevices] = useState([]);
// //   const [sharedBranch, setSharedBranch] = useState("");
// //   const [submitting, setSubmitting] = useState(false);
// //   const [banner, setBanner] = useState(null); // {type, text}

// //   const [brands, setBrands] = useState([]);
// //   const [brandsLoading, setBrandsLoading] = useState(false);
// //   const [masterError, setMasterError] = useState("");
// //   const [modelsByBrand, setModelsByBrand] = useState({});
// //   const [modelsLoading, setModelsLoading] = useState({});
// //   const [masterOpenFor, setMasterOpenFor] = useState(null);
// //   const [expanded, setExpanded] = useState({});

// //   const detailCache = useRef({});
// //   const modelsRef = useRef({});
// //   modelsRef.current = modelsByBrand;

// //   /* ---------------- AC master data ---------------- */

// //   const loadBrands = useCallback(async () => {
// //     setBrandsLoading(true);
// //     setMasterError("");
// //     try {
// //       const list = await fetchBrands();
// //       setBrands(list);
// //       return list;
// //     } catch (err) {
// //       setMasterError(err.message);
// //       return [];
// //     } finally {
// //       setBrandsLoading(false);
// //     }
// //   }, []);

// //   useEffect(() => {
// //     loadBrands();
// //   }, [loadBrands]);

// //   const ensureModels = useCallback(async (brandId, force = false) => {
// //     if (!brandId) return [];
// //     if (!force && modelsRef.current[brandId]) return modelsRef.current[brandId];
// //     setModelsLoading((p) => ({ ...p, [brandId]: true }));
// //     try {
// //       const list = await fetchModelsForBrand(brandId);
// //       setModelsByBrand((p) => ({ ...p, [brandId]: list }));
// //       modelsRef.current = { ...modelsRef.current, [brandId]: list };
// //       return list;
// //     } catch (err) {
// //       setMasterError(err.message);
// //       return [];
// //     } finally {
// //       setModelsLoading((p) => ({ ...p, [brandId]: false }));
// //     }
// //   }, []);

// //   /* ---------------- device list helpers ---------------- */

// //   const update = useCallback((uid, patch) => {
// //     setDevices((prev) =>
// //       prev.map((d) => (d.uid === uid ? { ...d, ...patch } : d))
// //     );
// //   }, []);

// //   const selectBrand = (uid, brandId) => {
// //     update(uid, {
// //       brandId,
// //       master_model: "",
// //       detail: null,
// //       detailLoading: false,
// //       capacity_ton: "",
// //       specs: { ...EMPTY_SPECS },
// //     });
// //     ensureModels(brandId);
// //   };

// //   const selectModel = useCallback(async (uid, modelId) => {
// //     const id = String(modelId || "");
// //     if (!id) {
// //       update(uid, {
// //         master_model: "",
// //         detail: null,
// //         detailLoading: false,
// //         capacity_ton: "",
// //         specs: { ...EMPTY_SPECS },
// //       });
// //       return;
// //     }
// //     update(uid, { master_model: id, detailLoading: true, error: "" });
// //     try {
// //       const detail =
// //         detailCache.current[id] ||
// //         (detailCache.current[id] = await fetchModelDetail(id));
// //       const mapped = specsFromDetail(detail);
// //       setDevices((prev) =>
// //         prev.map((d) =>
// //           // ignore stale responses if the user changed the model meanwhile
// //           d.uid === uid && d.master_model === id
// //             ? {
// //                 ...d,
// //                 detail,
// //                 detailLoading: false,
// //                 specs: mapped.specs,
// //                 capacity_ton:
// //                   mapped.capacity_ton !== "" ? String(mapped.capacity_ton) : d.capacity_ton,
// //               }
// //             : d
// //         )
// //       );
// //     } catch (err) {
// //       delete detailCache.current[id];
// //       setMasterError(err.message);
// //       setDevices((prev) =>
// //         prev.map((d) =>
// //           d.uid === uid && d.master_model === id ? { ...d, detailLoading: false } : d
// //         )
// //       );
// //     }
// //   }, [update]);

// //   /* ---------------- step 1: count ---------------- */

// //   const startForms = (raw) => {
// //     const n = Number(raw);
// //     if (!Number.isInteger(n) || n < 1) {
// //       return setCountError("Enter a whole number of at least 1.");
// //     }
// //     if (n > MAX_DEVICES) {
// //       return setCountError(`You can add at most ${MAX_DEVICES} ACs at a time.`);
// //     }
// //     setCountError("");
// //     setDevices((prev) => {
// //       if (prev.length === n) return prev;
// //       if (prev.length > n) return prev.slice(0, n);
// //       return [
// //         ...prev,
// //         ...Array.from({ length: n - prev.length }, () => newDevice(sharedBranch)),
// //       ];
// //     });
// //     setStep("forms");
// //   };

// //   const anyCreated = devices.some((d) => d.state === "created");

// //   /* ---------------- master quick-add callbacks ---------------- */

// //   const findExistingModel = async (brandName, modelNumber, capacity) => {
// //     const brand = brands.find(
// //       (b) => b.brand_name?.trim().toLowerCase() === brandName.trim().toLowerCase()
// //     );
// //     if (!brand) return null;
// //     const models = await ensureModels(brand.id, true);
// //     return (
// //       models.find(
// //         (m) =>
// //           m.model_number?.trim().toLowerCase() === modelNumber.trim().toLowerCase() &&
// //           sameCap(m, capacity)
// //       ) || null
// //     );
// //   };

// //   const handleMasterAdded = async (uid, { brand_name, model_number, capacity_ton }) => {
// //     const list = await loadBrands();
// //     const brand = list.find(
// //       (b) => b.brand_name?.trim().toLowerCase() === brand_name.trim().toLowerCase()
// //     );
// //     if (brand) {
// //       const models = await ensureModels(brand.id, true);
// //       const model = models.find(
// //         (m) =>
// //           m.model_number?.trim().toLowerCase() === model_number.trim().toLowerCase() &&
// //           sameCap(m, capacity_ton)
// //       );
// //       update(uid, { brandId: String(brand.id) });
// //       if (model) await selectModel(uid, model.id);
// //     }
// //     // keep the success message visible briefly, then close the panel
// //     window.setTimeout(() => setMasterOpenFor(null), 1200);
// //   };

// //   const handleMasterImported = async () => {
// //     await loadBrands();
// //     // refresh any brand whose models are already loaded so new rows show up
// //     await Promise.all(Object.keys(modelsRef.current).map((id) => ensureModels(id, true)));
// //   };

// //   /* ---------------- validation + submit ---------------- */

// //   const validate = (d, all) => {
// //     if (!d.ac_id.trim()) return "AC ID is required.";
// //     if (!d.device_name.trim()) return "Device name is required.";
// //     if (!d.branch_id) return "Select a branch for this AC.";
// //     if (!d.brandId) return "Select the AC brand.";
// //     if (!d.master_model) return "Select the AC model.";
// //     if (d.detailLoading) return "Model specifications are still loading.";
// //     const cap = Number(d.capacity_ton);
// //     if (d.capacity_ton === "" || !Number.isFinite(cap) || cap <= 0)
// //       return "Capacity must be greater than 0 Ton.";
// //     if (!d.installation_date) return "Installation date is required.";
// //     if (d.last_maintenance_date && d.last_maintenance_date < d.installation_date)
// //       return "Last maintenance date cannot be before the installation date.";
// //     if (!d.clientid.trim()) return "MQTT Client ID is required.";
// //     if (!d.username.trim()) return "MQTT Username is required.";
// //     if (!d.password) return "MQTT Password is required.";

// //     const dupId = all.some(
// //       (o) => o.uid !== d.uid && o.ac_id.trim().toLowerCase() === d.ac_id.trim().toLowerCase()
// //     );
// //     if (dupId) return `AC ID "${d.ac_id.trim()}" is used by another form in this batch.`;
// //     const dupClient = all.some(
// //       (o) => o.uid !== d.uid && o.clientid.trim() && o.clientid.trim() === d.clientid.trim()
// //     );
// //     if (dupClient) return `MQTT Client ID "${d.clientid.trim()}" is used by another form in this batch.`;
// //     return "";
// //   };

// //   const buildPayload = (d) => {
// //     const s = d.specs;
// //     const payload = {
// //       ac_id: d.ac_id.trim(),
// //       device_name: d.device_name.trim(),
// //       status: d.status,
// //       branch_id: d.branch_id,
// //       master_model: Number(d.master_model),
// //       capacity_ton: Number(d.capacity_ton),
// //       manufacturer: String(s.manufacturer || "").trim(),
// //       model_number: String(s.model_number || "").trim(),
// //       ac_type: s.ac_type,
// //       compressor_technology: s.compressor_technology,
// //       installation_date: d.installation_date,
// //       clientid: d.clientid.trim(),
// //       username: d.username.trim(),
// //       password: d.password,
// //     };
// //     [
// //       "rated_cooling_capacity_w",
// //       "rated_input_power_w",
// //       "iseer_rating",
// //       "bee_star_rating",
// //       "bee_label_year",
// //       "annual_energy_consumption_kwh",
// //     ].forEach((k) => {
// //       payload[k] = s[k] === "" || s[k] === null || s[k] === undefined ? null : Number(s[k]);
// //     });
// //     if (d.last_maintenance_date) payload.last_maintenance_date = d.last_maintenance_date;
// //     return payload;
// //   };

// //   const errorFromResponse = (result, status) => {
// //     let message = result?.message || result?.detail || `HTTP ${status}`;
// //     if (result && typeof result === "object" && !result.message && !result.detail) {
// //       const joined = Object.entries(result)
// //         .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
// //         .join(" | ");
// //       if (joined) message = joined;
// //     }
// //     return message;
// //   };

// //   const handleSubmit = async (event) => {
// //     event.preventDefault();
// //     if (submitting) return;
// //     setBanner(null);

// //     const pending = devices.filter((d) => d.state !== "created");
// //     let firstInvalid = null;
// //     const errors = {};
// //     pending.forEach((d) => {
// //       const msg = validate(d, devices);
// //       if (msg) {
// //         errors[d.uid] = msg;
// //         if (!firstInvalid) firstInvalid = d.uid;
// //       }
// //     });

// //     setDevices((prev) =>
// //       prev.map((d) =>
// //         d.state === "created"
// //           ? d
// //           : { ...d, error: errors[d.uid] || "", state: errors[d.uid] ? "error" : "idle" }
// //       )
// //     );

// //     if (firstInvalid) {
// //       setBanner({
// //         type: "error",
// //         text: `Fix the highlighted ${Object.keys(errors).length === 1 ? "form" : "forms"} before creating.`,
// //       });
// //       document
// //         .getElementById(`bdc-card-${firstInvalid}`)
// //         ?.scrollIntoView({ behavior: "smooth", block: "center" });
// //       return;
// //     }

// //     setSubmitting(true);
// //     let created = devices.filter((d) => d.state === "created").length;
// //     let failed = 0;

// //     for (const d of pending) {
// //       update(d.uid, { state: "saving", error: "" });
// //       try {
// //         const response = await fetch(CREATE_DEVICE_URL, {
// //           method: "POST",
// //           headers: jsonHeaders(),
// //           body: JSON.stringify(buildPayload(d)),
// //         });
// //         const result = await response.json().catch(() => ({}));
// //         if (!response.ok) throw new Error(errorFromResponse(result, response.status));
// //         created += 1;
// //         update(d.uid, { state: "created", error: "", password: "" });
// //       } catch (err) {
// //         failed += 1;
// //         update(d.uid, { state: "error", error: err.message || "Unable to create device." });
// //       }
// //     }

// //     setSubmitting(false);

// //     if (failed === 0) {
// //       onFinished(created);
// //     } else {
// //       setBanner({
// //         type: "error",
// //         text: `${created} created, ${failed} failed. Correct the failed forms and press Create again — created ACs are not re-submitted.`,
// //       });
// //     }
// //   };

// //   /* ---------------- render ---------------- */

// //   const branchOptions = useMemo(
// //     () =>
// //       branches.map((b) => ({
// //         id: b.id,
// //         label: [b.customer_name, b.name, b.location_label].filter(Boolean).join(" — "),
// //       })),
// //     [branches]
// //   );

// //   if (step === "count") {
// //     return (
// //       <div className="admins-panel bdc-root">
// //         <div className="admins-panel-header">
// //           <FiCpu size={22} />
// //           <div>
// //             <h2>Add AC Devices</h2>
// //             <p>Step 1 of 2 — choose how many ACs you want to add in one go.</p>
// //           </div>
// //         </div>

// //         <div className="bdc-count-card">
// //           <label htmlFor="bdc-count" className="bdc-count-label">
// //             How many ACs do you want to add?
// //           </label>

// //           <div className="bdc-chips" role="group" aria-label="Quick pick">
// //             {Array.from({ length: MAX_DEVICES }, (_, i) => i + 1).map((n) => (
// //               <button
// //                 key={n}
// //                 type="button"
// //                 className={String(n) === String(countInput) ? "active" : ""}
// //                 onClick={() => { setCountInput(String(n)); setCountError(""); }}
// //               >
// //                 {n}
// //               </button>
// //             ))}
// //           </div>

// //           <div className="bdc-count-row">
// //             <input
// //               id="bdc-count"
// //               type="number"
// //               inputMode="numeric"
// //               min={1}
// //               max={MAX_DEVICES}
// //               step={1}
// //               value={countInput}
// //               onChange={(e) => { setCountInput(e.target.value); setCountError(""); }}
// //               onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); startForms(countInput); } }}
// //             />
// //             <span className="bdc-hint">Maximum {MAX_DEVICES} at a time</span>
// //           </div>

// //           {countError && <div className="form-error">{countError}</div>}
// //         </div>

// //         <div className="panel-actions">
// //           <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
// //           <button type="button" className="btn-primary" onClick={() => startForms(countInput)}>
// //             Continue
// //           </button>
// //         </div>
// //       </div>
// //     );
// //   }

// //   const createdCount = devices.filter((d) => d.state === "created").length;
// //   const pendingCount = devices.length - createdCount;

// //   return (
// //     <div className="admins-panel bdc-root">
// //       <div className="admins-panel-header">
// //         <FiCpu size={22} />
// //         <div>
// //           <h2>Add {devices.length} AC {devices.length === 1 ? "Device" : "Devices"}</h2>
// //           <p>
// //             Step 2 of 2 — fill one form per AC. Pick the brand and model and the
// //             specifications are fetched from the AC Master database.
// //           </p>
// //         </div>
// //       </div>

// //       <form className="admins-form" onSubmit={handleSubmit} noValidate>
// //         <div className="bdc-toolbar">
// //           {!anyCreated && (
// //             <button type="button" className="btn-secondary" onClick={() => setStep("count")} disabled={submitting}>
// //               <FiChevronLeft /> Change number ({devices.length})
// //             </button>
// //           )}
// //           <label className="bdc-shared-branch">
// //             <span>Apply one branch to all ACs</span>
// //             <select
// //               value={sharedBranch}
// //               disabled={branchesLoading || submitting}
// //               onChange={(e) => {
// //                 const id = e.target.value;
// //                 setSharedBranch(id);
// //                 if (id) {
// //                   setDevices((prev) =>
// //                     prev.map((d) => (d.state === "created" ? d : { ...d, branch_id: id }))
// //                   );
// //                 }
// //               }}
// //             >
// //               <option value="">{branchesLoading ? "Loading branches…" : "Choose a branch (optional)"}</option>
// //               {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
// //             </select>
// //           </label>
// //         </div>

// //         {masterError && <div className="form-error">{masterError}</div>}
// //         {banner && <div className={banner.type === "error" ? "form-error" : "bdc-alert ok"}>{banner.text}</div>}

// //         <div className="bdc-sheet-wrap">
// //           <table className="bdc-sheet">
// //             <thead>
// //               <tr>
// //                 <th className="c-n">#</th>
// //                 <th className="c-id">AC ID *</th>
// //                 <th className="c-name">Device name *</th>
// //                 <th className="c-branch">Branch *</th>
// //                 <th className="c-brand">Brand *</th>
// //                 <th className="c-model">Model *</th>
// //                 <th className="c-cap">Capacity (Ton) *</th>
// //                 <th className="c-date">Installed on *</th>
// //                 <th className="c-status">Status</th>
// //                 <th className="c-act" aria-label="Details" />
// //               </tr>
// //             </thead>
// //             <tbody>
// //               {devices.map((d, index) => {
// //                 const locked = d.state === "created" || d.state === "saving";
// //                 const models = modelsByBrand[d.brandId] || [];
// //                 const brandName = brands.find((b) => String(b.id) === String(d.brandId))?.brand_name || "";
// //                 const tech = d.detail?.technical_specs || {};
// //                 const power = d.detail?.power_specs || {};
// //                 const open = Boolean(expanded[d.uid]) || d.state === "error";
// //                 const mqttMissing = !d.clientid.trim() || !d.username.trim() || !d.password;

// //                 return (
// //                   <React.Fragment key={d.uid}>
// //                     <tr id={`bdc-card-${d.uid}`} className={`bdc-row ${d.state}`}>
// //                       <td className="c-n">{index + 1}</td>
// //                       <td>
// //                         <input value={d.ac_id} placeholder="AC-MH-PUN-001" disabled={locked}
// //                           onChange={(e) => update(d.uid, { ac_id: e.target.value })} />
// //                       </td>
// //                       <td>
// //                         <input value={d.device_name} placeholder="Pune Office AC 01" disabled={locked}
// //                           onChange={(e) => update(d.uid, { device_name: e.target.value })} />
// //                       </td>
// //                       <td>
// //                         <select value={d.branch_id} disabled={locked || branchesLoading}
// //                           onChange={(e) => update(d.uid, { branch_id: e.target.value })}>
// //                           <option value="">{branchesLoading ? "Loading…" : "Select branch"}</option>
// //                           {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
// //                         </select>
// //                       </td>
// //                       <td>
// //                         <select value={d.brandId} disabled={locked || brandsLoading}
// //                           onChange={(e) => selectBrand(d.uid, e.target.value)}>
// //                           <option value="">{brandsLoading ? "Loading…" : "Select brand"}</option>
// //                           {brands.map((b) => <option key={b.id} value={b.id}>{b.brand_name}</option>)}
// //                         </select>
// //                       </td>
// //                       <td>
// //                         <select value={d.master_model} disabled={locked || !d.brandId || modelsLoading[d.brandId]}
// //                           onChange={(e) => selectModel(d.uid, e.target.value)}>
// //                           <option value="">
// //                             {!d.brandId ? "Select brand first"
// //                               : modelsLoading[d.brandId] ? "Loading…"
// //                               : models.length ? "Select model" : "No models"}
// //                           </option>
// //                           {models.map((m) => (
// //                             <option key={m.id} value={m.id}>
// //                               {m.model_number}{modelCap(m) != null ? ` — ${Number(modelCap(m))} Ton` : ""}
// //                             </option>
// //                           ))}
// //                         </select>
// //                       </td>
// //                       <td>
// //                         <input type="number" min="0.1" step="0.1" value={d.capacity_ton} disabled={locked}
// //                           placeholder={d.detailLoading ? "Fetching…" : "Auto"}
// //                           onChange={(e) => update(d.uid, { capacity_ton: e.target.value })} />
// //                       </td>
// //                       <td>
// //                         <input type="date" value={d.installation_date} disabled={locked}
// //                           onChange={(e) => update(d.uid, { installation_date: e.target.value })} />
// //                       </td>
// //                       <td className="c-status">
// //                         {d.state === "created" ? <span className="bdc-badge ok"><FiCheckCircle /> Created</span>
// //                           : d.state === "saving" ? <span className="bdc-badge">Creating…</span>
// //                           : d.state === "error" ? <span className="bdc-badge bad">Fix</span>
// //                           : mqttMissing ? <span className="bdc-badge warn">MQTT needed</span>
// //                           : <span className="bdc-badge">Ready</span>}
// //                       </td>
// //                       <td className="c-act">
// //                         <button type="button" className="bdc-icon-btn" aria-expanded={open}
// //                           title={open ? "Hide details" : "Details: MQTT, specs, maintenance"}
// //                           onClick={() => setExpanded((p) => ({ ...p, [d.uid]: !open }))}>
// //                           {open ? <FiChevronUp /> : <FiChevronDown />}
// //                         </button>
// //                       </td>
// //                     </tr>

// //                     {open && (
// //                       <tr className={`bdc-detail ${d.state}`}>
// //                         <td colSpan={10}>
// //                           <fieldset disabled={locked} className="bdc-detail-grid">
// //                             <div className="bdc-detail-col">
// //                               <h5>MQTT credentials *</h5>
// //                               <label>Client ID
// //                                 <input value={d.clientid} placeholder="AC-MH-PUN-001" autoComplete="off"
// //                                   onChange={(e) => update(d.uid, { clientid: e.target.value })} />
// //                               </label>
// //                               <label>Username
// //                                 <input value={d.username} placeholder="Enter MQTT username" autoComplete="off"
// //                                   onChange={(e) => update(d.uid, { username: e.target.value })} />
// //                               </label>
// //                               <label>Password
// //                                 <input type="password" value={d.password} placeholder="Enter MQTT password"
// //                                   autoComplete="new-password"
// //                                   onChange={(e) => update(d.uid, { password: e.target.value })} />
// //                               </label>
// //                             </div>

// //                             <div className="bdc-detail-col">
// //                               <h5>Other details</h5>
// //                               <label>Device status
// //                                 <select value={d.status} onChange={(e) => update(d.uid, { status: e.target.value })}>
// //                                   <option value="OFF">OFF</option>
// //                                   <option value="ON">ON</option>
// //                                 </select>
// //                               </label>
// //                               <label>Last maintenance date
// //                                 <input type="date" value={d.last_maintenance_date}
// //                                   min={d.installation_date || undefined}
// //                                   onChange={(e) => update(d.uid, { last_maintenance_date: e.target.value })} />
// //                               </label>
// //                               {!locked && (
// //                                 <button type="button" className="bdc-link-btn"
// //                                   onClick={() => setMasterOpenFor(masterOpenFor === d.uid ? null : d.uid)}>
// //                                   <FiPlus /> Brand / model not listed? Add to AC Master
// //                                 </button>
// //                               )}
// //                             </div>

// //                             <div className="bdc-detail-col bdc-spec-col">
// //                               <h5>Specifications (auto-fetched)</h5>
// //                               {d.detailLoading ? (
// //                                 <p className="bdc-muted">Fetching AC specifications…</p>
// //                               ) : d.detail ? (
// //                                 <dl className="bdc-spec-list">
// //                                   <div><dt>Type</dt><dd>{fmt(d.detail.ac_type)}</dd></div>
// //                                   <div><dt>Compressor</dt><dd>{fmt(d.specs.compressor_technology === "INVERTER" ? "Inverter" : d.specs.compressor_technology === "NON_INVERTER" ? "Non-inverter" : "")}</dd></div>
// //                                   <div><dt>Cooling</dt><dd>{fmt(tech.cooling_capacity_w, "W")}</dd></div>
// //                                   <div><dt>Input power</dt><dd>{fmt(power.rated_input_power_w, "W")}</dd></div>
// //                                   <div><dt>Voltage</dt><dd>{fmt(power.rated_voltage_v, "V")}</dd></div>
// //                                   <div><dt>Refrigerant</dt><dd>{fmt(tech.refrigerant)}</dd></div>
// //                                   <div><dt>BEE stars</dt><dd>{fmt(d.specs.bee_star_rating)}</dd></div>
// //                                   <div><dt>ISEER</dt><dd>{fmt(d.specs.iseer_rating)}</dd></div>
// //                                   <div><dt>Label year</dt><dd>{fmt(d.specs.bee_label_year)}</dd></div>
// //                                   <div><dt>Annual energy</dt><dd>{fmt(d.specs.annual_energy_consumption_kwh, "kWh")}</dd></div>
// //                                 </dl>
// //                               ) : (
// //                                 <p className="bdc-muted">Select a brand and model to fetch specifications.</p>
// //                               )}
// //                             </div>
// //                           </fieldset>

// //                           {masterOpenFor === d.uid && (
// //                             <AcMasterQuickAdd
// //                               prefill={brandName ? { brand_name: brandName } : {}}
// //                               brands={brands}
// //                               findExistingModel={findExistingModel}
// //                               onClose={() => setMasterOpenFor(null)}
// //                               onAdded={(info) => handleMasterAdded(d.uid, info)}
// //                               onImported={handleMasterImported}
// //                             />
// //                           )}

// //                           {d.error && <div className="form-error bdc-card-error">{d.error}</div>}
// //                         </td>
// //                       </tr>
// //                     )}
// //                   </React.Fragment>
// //                 );
// //               })}
// //             </tbody>
// //           </table>
// //         </div>

// //         <div className="panel-actions">
// //           <button type="button" className="btn-secondary" onClick={createdCount ? () => onFinished(createdCount) : onCancel} disabled={submitting}>
// //             {createdCount ? "Back to devices" : "Cancel"}
// //           </button>
// //           <button type="submit" className="btn-primary" disabled={submitting || pendingCount === 0}>
// //             {submitting
// //               ? "Creating…"
// //               : createdCount
// //               ? `Create remaining ${pendingCount}`
// //               : `Create ${devices.length} ${devices.length === 1 ? "Device" : "Devices"}`}
// //           </button>
// //         </div>
// //       </form>
// //     </div>
// //   );
// // }



// import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { FiCpu, FiCheckCircle, FiPlus, FiChevronLeft, FiChevronDown, FiChevronUp } from "react-icons/fi";
// import AcMasterQuickAdd from "./AcMasterQuickAdd";
// import {
//   API_BASE,
//   jsonHeaders,
//   fetchBrands,
//   fetchModelsForBrand,
//   fetchModelDetail,
//   specsFromDetail,
// } from "./acMasterApi";
// import "./BulkDeviceCreator.css";

// const CREATE_DEVICE_URL = `${API_BASE}/devices/create/`;
// export const MAX_DEVICES = 10;

// const EMPTY_SPECS = {
//   manufacturer: "",
//   model_number: "",
//   ac_type: "",
//   compressor_technology: "",
//   rated_cooling_capacity_w: "",
//   rated_input_power_w: "",
//   iseer_rating: "",
//   bee_star_rating: "",
//   bee_label_year: "",
//   annual_energy_consumption_kwh: "",
// };

// let uidCounter = 0;
// const newDevice = (branch_id = "") => ({
//   uid: `dev-${++uidCounter}`,
//   ac_id: "",
//   device_name: "",
//   branch_id,
//   status: "OFF",
//   capacity_ton: "",
//   installation_date: "",
//   last_maintenance_date: "",
//   brandId: "",
//   master_model: "",
//   detail: null,
//   detailLoading: false,
//   specs: { ...EMPTY_SPECS },
//   mqttCredentials: null,
//   state: "idle", // idle | saving | created | error
//   error: "",
// });

// const modelCap = (m) => m?.capacity_ton ?? m?.technical_specs?.capacity_ton ?? null;
// const sameCap = (m, cap) =>
//   cap == null || modelCap(m) == null || Number(modelCap(m)) === Number(cap);

// const clampCount = (n) => Math.min(MAX_DEVICES, Math.max(1, Math.floor(n)));

// const fmt = (v, unit = "") =>
//   v === null || v === undefined || v === "" ? "—" : `${v}${unit ? ` ${unit}` : ""}`;

// export default function BulkDeviceCreator({
//   branches,
//   branchesLoading,
//   onCancel,
//   onFinished, // (createdCount) => void
// }) {
//   const [step, setStep] = useState("count"); // count | forms
//   const [countInput, setCountInput] = useState("1");
//   const [countError, setCountError] = useState("");
//   const [devices, setDevices] = useState([]);
//   const [sharedBranch, setSharedBranch] = useState("");
//   const [submitting, setSubmitting] = useState(false);
//   const [banner, setBanner] = useState(null); // {type, text}

//   const [brands, setBrands] = useState([]);
//   const [brandsLoading, setBrandsLoading] = useState(false);
//   const [masterError, setMasterError] = useState("");
//   const [modelsByBrand, setModelsByBrand] = useState({});
//   const [modelsLoading, setModelsLoading] = useState({});
//   const [masterOpenFor, setMasterOpenFor] = useState(null);
//   const [expanded, setExpanded] = useState({});

//   const detailCache = useRef({});
//   const modelsRef = useRef({});
//   modelsRef.current = modelsByBrand;

//   /* ---------------- AC master data ---------------- */

//   const loadBrands = useCallback(async () => {
//     setBrandsLoading(true);
//     setMasterError("");
//     try {
//       const list = await fetchBrands();
//       setBrands(list);
//       return list;
//     } catch (err) {
//       setMasterError(err.message);
//       return [];
//     } finally {
//       setBrandsLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadBrands();
//   }, [loadBrands]);

//   const ensureModels = useCallback(async (brandId, force = false) => {
//     if (!brandId) return [];
//     if (!force && modelsRef.current[brandId]) return modelsRef.current[brandId];
//     setModelsLoading((p) => ({ ...p, [brandId]: true }));
//     try {
//       const list = await fetchModelsForBrand(brandId);
//       setModelsByBrand((p) => ({ ...p, [brandId]: list }));
//       modelsRef.current = { ...modelsRef.current, [brandId]: list };
//       return list;
//     } catch (err) {
//       setMasterError(err.message);
//       return [];
//     } finally {
//       setModelsLoading((p) => ({ ...p, [brandId]: false }));
//     }
//   }, []);

//   /* ---------------- device list helpers ---------------- */

//   const update = useCallback((uid, patch) => {
//     setDevices((prev) =>
//       prev.map((d) => (d.uid === uid ? { ...d, ...patch } : d))
//     );
//   }, []);

//   const selectBrand = (uid, brandId) => {
//     update(uid, {
//       brandId,
//       master_model: "",
//       detail: null,
//       detailLoading: false,
//       capacity_ton: "",
//       specs: { ...EMPTY_SPECS },
//     });
//     ensureModels(brandId);
//   };

//   const selectModel = useCallback(async (uid, modelId) => {
//     const id = String(modelId || "");
//     if (!id) {
//       update(uid, {
//         master_model: "",
//         detail: null,
//         detailLoading: false,
//         capacity_ton: "",
//         specs: { ...EMPTY_SPECS },
//       });
//       return;
//     }
//     update(uid, { master_model: id, detailLoading: true, error: "" });
//     try {
//       const detail =
//         detailCache.current[id] ||
//         (detailCache.current[id] = await fetchModelDetail(id));
//       const mapped = specsFromDetail(detail);
//       setDevices((prev) =>
//         prev.map((d) =>
//           // ignore stale responses if the user changed the model meanwhile
//           d.uid === uid && d.master_model === id
//             ? {
//                 ...d,
//                 detail,
//                 detailLoading: false,
//                 specs: mapped.specs,
//                 capacity_ton:
//                   mapped.capacity_ton !== "" ? String(mapped.capacity_ton) : d.capacity_ton,
//               }
//             : d
//         )
//       );
//     } catch (err) {
//       delete detailCache.current[id];
//       setMasterError(err.message);
//       setDevices((prev) =>
//         prev.map((d) =>
//           d.uid === uid && d.master_model === id ? { ...d, detailLoading: false } : d
//         )
//       );
//     }
//   }, [update]);

//   /* ---------------- step 1: count ---------------- */

//   const startForms = (raw) => {
//     if (!sharedBranch) {
//       setCountError("Select a branch before choosing the number of ACs.");
//       return;
//     }
//     const n = Number(raw);
//     if (!Number.isInteger(n) || n < 1) {
//       return setCountError("Enter a whole number of at least 1.");
//     }
//     if (n > MAX_DEVICES) {
//       return setCountError(`You can add at most ${MAX_DEVICES} ACs at a time.`);
//     }
//     setCountError("");
//     setDevices((prev) => {
//       if (prev.length === n) return prev;
//       if (prev.length > n) return prev.slice(0, n);
//       return [
//         ...prev,
//         ...Array.from({ length: n - prev.length }, () => newDevice(sharedBranch)),
//       ];
//     });
//     setStep("forms");
//   };

//   const anyCreated = devices.some((d) => d.state === "created");

//   /* ---------------- master quick-add callbacks ---------------- */

//   const findExistingModel = async (brandName, modelNumber, capacity) => {
//     const brand = brands.find(
//       (b) => b.brand_name?.trim().toLowerCase() === brandName.trim().toLowerCase()
//     );
//     if (!brand) return null;
//     const models = await ensureModels(brand.id, true);
//     return (
//       models.find(
//         (m) =>
//           m.model_number?.trim().toLowerCase() === modelNumber.trim().toLowerCase() &&
//           sameCap(m, capacity)
//       ) || null
//     );
//   };

//   const handleMasterAdded = async (uid, { brand_name, model_number, capacity_ton }) => {
//     const list = await loadBrands();
//     const brand = list.find(
//       (b) => b.brand_name?.trim().toLowerCase() === brand_name.trim().toLowerCase()
//     );
//     if (brand) {
//       const models = await ensureModels(brand.id, true);
//       const model = models.find(
//         (m) =>
//           m.model_number?.trim().toLowerCase() === model_number.trim().toLowerCase() &&
//           sameCap(m, capacity_ton)
//       );
//       update(uid, { brandId: String(brand.id) });
//       if (model) await selectModel(uid, model.id);
//     }
//     // keep the success message visible briefly, then close the panel
//     window.setTimeout(() => setMasterOpenFor(null), 1200);
//   };

//   const handleMasterImported = async () => {
//     await loadBrands();
//     // refresh any brand whose models are already loaded so new rows show up
//     await Promise.all(Object.keys(modelsRef.current).map((id) => ensureModels(id, true)));
//   };

//   /* ---------------- validation + submit ---------------- */

//   const validate = (d, all) => {
//     if (!d.ac_id.trim()) return "AC ID is required.";
//     if (!d.device_name.trim()) return "Device name is required.";
//     if (!d.branch_id) return "Select a branch for this AC.";
//     if (!d.brandId) return "Select the AC brand.";
//     if (!d.master_model) return "Select the AC model.";
//     if (d.detailLoading) return "Model specifications are still loading.";
//     const cap = Number(d.capacity_ton);
//     if (d.capacity_ton === "" || !Number.isFinite(cap) || cap <= 0)
//       return "Capacity must be greater than 0 Ton.";
//     if (!d.installation_date) return "Installation date is required.";
//     if (d.last_maintenance_date && d.last_maintenance_date < d.installation_date)
//       return "Last maintenance date cannot be before the installation date.";
//     const dupId = all.some(
//       (o) => o.uid !== d.uid && o.ac_id.trim().toLowerCase() === d.ac_id.trim().toLowerCase()
//     );
//     if (dupId) return `AC ID "${d.ac_id.trim()}" is used by another form in this batch.`;
//     return "";
//   };

//   const buildPayload = (d) => {
//     const s = d.specs;
//     const payload = {
//       ac_id: d.ac_id.trim(),
//       device_name: d.device_name.trim(),
//       status: d.status,
//       branch: sharedBranch,
//       master_model: Number(d.master_model),
//       capacity_ton: Number(d.capacity_ton),
//       manufacturer: String(s.manufacturer || "").trim(),
//       model_number: String(s.model_number || "").trim(),
//       ac_type: s.ac_type,
//       compressor_technology: s.compressor_technology,
//       installation_date: d.installation_date,
//     };
//     [
//       "rated_cooling_capacity_w",
//       "rated_input_power_w",
//       "iseer_rating",
//       "bee_star_rating",
//       "bee_label_year",
//       "annual_energy_consumption_kwh",
//     ].forEach((k) => {
//       payload[k] = s[k] === "" || s[k] === null || s[k] === undefined ? null : Number(s[k]);
//     });
//     if (d.last_maintenance_date) payload.last_maintenance_date = d.last_maintenance_date;
//     return payload;
//   };

//   const errorFromResponse = (result, status) => {
//     let message = result?.message || result?.detail || `HTTP ${status}`;
//     if (result && typeof result === "object" && !result.message && !result.detail) {
//       const joined = Object.entries(result)
//         .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
//         .join(" | ");
//       if (joined) message = joined;
//     }
//     return message;
//   };

//   const handleSubmit = async (event) => {
//     event.preventDefault();
//     if (submitting) return;
//     setBanner(null);

//     const pending = devices.filter((d) => d.state !== "created");
//     let firstInvalid = null;
//     const errors = {};
//     pending.forEach((d) => {
//       const msg = validate(d, devices);
//       if (msg) {
//         errors[d.uid] = msg;
//         if (!firstInvalid) firstInvalid = d.uid;
//       }
//     });

//     setDevices((prev) =>
//       prev.map((d) =>
//         d.state === "created"
//           ? d
//           : { ...d, error: errors[d.uid] || "", state: errors[d.uid] ? "error" : "idle" }
//       )
//     );

//     if (firstInvalid) {
//       setBanner({
//         type: "error",
//         text: `Fix the highlighted ${Object.keys(errors).length === 1 ? "form" : "forms"} before creating.`,
//       });
//       document
//         .getElementById(`bdc-card-${firstInvalid}`)
//         ?.scrollIntoView({ behavior: "smooth", block: "center" });
//       return;
//     }

//     setSubmitting(true);
//     let created = devices.filter((d) => d.state === "created").length;
//     let failed = 0;

//     for (const d of pending) {
//       update(d.uid, { state: "saving", error: "" });
//       try {
//         const response = await fetch(CREATE_DEVICE_URL, {
//           method: "POST",
//           headers: jsonHeaders(),
//           body: JSON.stringify(buildPayload(d)),
//         });
//         const result = await response.json().catch(() => ({}));
//         if (!response.ok) throw new Error(errorFromResponse(result, response.status));
//         created += 1;
//         update(d.uid, { state: "created", error: "", password: "" });
//       } catch (err) {
//         failed += 1;
//         update(d.uid, { state: "error", error: err.message || "Unable to create device." });
//       }
//     }

//     setSubmitting(false);

//     if (failed === 0) {
//       onFinished(created);
//     } else {
//       setBanner({
//         type: "error",
//         text: `${created} created, ${failed} failed. Correct the failed forms and press Create again — created ACs are not re-submitted.`,
//       });
//     }
//   };

//   /* ---------------- render ---------------- */

//   const branchOptions = useMemo(
//     () =>
//       branches.map((b) => ({
//         id: b.id,
//         label: [b.customer_name, b.name, b.location_label].filter(Boolean).join(" — "),
//       })),
//     [branches]
//   );

//   if (step === "count") {
//     return (
//       <div className="admins-panel bdc-root">
//         <div className="admins-panel-header">
//           <FiCpu size={22} />
//           <div>
//             <h2>Add AC Devices</h2>
//             <p>Step 1 of 2 — choose how many ACs you want to add in one go.</p>
//           </div>
//         </div>

//         <div className="bdc-count-card">
//           <label className="bdc-count-label" htmlFor="bdc-branch">Select branch first *</label>
//           <select
//             id="bdc-branch"
//             value={sharedBranch}
//             disabled={branchesLoading}
//             onChange={(e) => setSharedBranch(e.target.value)}
//             style={{ width: "100%", marginBottom: 18 }}
//           >
//             <option value="">{branchesLoading ? "Loading branches…" : "Choose branch"}</option>
//             {branches.map((b) => (
//               <option key={b.id} value={String(b.id)}>
//                 {[b.customer_name, b.name, b.location_label].filter(Boolean).join(" — ")}
//               </option>
//             ))}
//           </select>
//           <label htmlFor="bdc-count" className="bdc-count-label">
//             How many ACs do you want to add?
//           </label>

//           <div className="bdc-chips" role="group" aria-label="Quick pick">
//             {Array.from({ length: MAX_DEVICES }, (_, i) => i + 1).map((n) => (
//               <button
//                 key={n}
//                 type="button"
//                 className={String(n) === String(countInput) ? "active" : ""}
//                 onClick={() => { setCountInput(String(n)); setCountError(""); }}
//               >
//                 {n}
//               </button>
//             ))}
//           </div>

//           <div className="bdc-count-row">
//             <input
//               id="bdc-count"
//               type="number"
//               inputMode="numeric"
//               min={1}
//               max={MAX_DEVICES}
//               step={1}
//               value={countInput}
//               onChange={(e) => { setCountInput(e.target.value); setCountError(""); }}
//               onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); startForms(countInput); } }}
//             />
//             <span className="bdc-hint">Maximum {MAX_DEVICES} at a time</span>
//           </div>

//           {countError && <div className="form-error">{countError}</div>}
//         </div>

//         <div className="panel-actions">
//           <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
//           <button type="button" className="btn-primary" onClick={() => startForms(countInput)}>
//             Continue
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const createdCount = devices.filter((d) => d.state === "created").length;
//   const pendingCount = devices.length - createdCount;

//   return (
//     <div className="admins-panel bdc-root">
//       <div className="admins-panel-header">
//         <FiCpu size={22} />
//         <div>
//           <h2>Add {devices.length} AC {devices.length === 1 ? "Device" : "Devices"}</h2>
//           <p>
//             Step 2 of 2 — fill one form per AC. Pick the brand and model and the
//             specifications are fetched from the AC Master database.
//           </p>
//         </div>
//       </div>

//       <form className="admins-form" onSubmit={handleSubmit} noValidate>
//         <div className="bdc-toolbar">
//           {!anyCreated && (
//             <button type="button" className="btn-secondary" onClick={() => setStep("count")} disabled={submitting}>
//               <FiChevronLeft /> Change number ({devices.length})
//             </button>
//           )}
//           <label className="bdc-shared-branch">
//             <span>Apply one branch to all ACs</span>
//             <select
//               value={sharedBranch}
//               disabled
//               aria-label="Branch selected before AC quantity"
//             >
//               <option value="">{branchesLoading ? "Loading branches…" : "No branch selected"}</option>
//               {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
//             </select>
//           </label>
//         </div>

//         {masterError && <div className="form-error">{masterError}</div>}
//         {banner && <div className={banner.type === "error" ? "form-error" : "bdc-alert ok"}>{banner.text}</div>}

//         <div className="bdc-sheet-wrap">
//           <table className="bdc-sheet">
//             <thead>
//               <tr>
//                 <th className="c-n">#</th>
//                 <th className="c-id">AC ID *</th>
//                 <th className="c-name">Device name *</th>
//                 <th className="c-branch">Branch *</th>
//                 <th className="c-brand">Brand *</th>
//                 <th className="c-model">Model *</th>
//                 <th className="c-cap">Capacity (Ton) *</th>
//                 <th className="c-date">Installed on *</th>
//                 <th className="c-status">Status</th>
//                 <th className="c-act" aria-label="Details" />
//               </tr>
//             </thead>
//             <tbody>
//               {devices.map((d, index) => {
//                 const locked = d.state === "created" || d.state === "saving";
//                 const models = modelsByBrand[d.brandId] || [];
//                 const brandName = brands.find((b) => String(b.id) === String(d.brandId))?.brand_name || "";
//                 const tech = d.detail?.technical_specs || {};
//                 const power = d.detail?.power_specs || {};
//                 const open = Boolean(expanded[d.uid]) || d.state === "error";

//                 return (
//                   <React.Fragment key={d.uid}>
//                     <tr id={`bdc-card-${d.uid}`} className={`bdc-row ${d.state}`}>
//                       <td className="c-n">{index + 1}</td>
//                       <td>
//                         <input value={d.ac_id} placeholder="AC-MH-PUN-001" disabled={locked}
//                           onChange={(e) => update(d.uid, { ac_id: e.target.value })} />
//                       </td>
//                       <td>
//                         <input value={d.device_name} placeholder="Pune Office AC 01" disabled={locked}
//                           onChange={(e) => update(d.uid, { device_name: e.target.value })} />
//                       </td>
//                       <td>
//                         <select value={sharedBranch} disabled aria-label="Branch selected for all AC devices">
//                           <option value="">{branchesLoading ? "Loading…" : "Select branch"}</option>
//                           {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
//                         </select>
//                       </td>
//                       <td>
//                         <select value={d.brandId} disabled={locked || brandsLoading}
//                           onChange={(e) => selectBrand(d.uid, e.target.value)}>
//                           <option value="">{brandsLoading ? "Loading…" : "Select brand"}</option>
//                           {brands.map((b) => <option key={b.id} value={b.id}>{b.brand_name}</option>)}
//                         </select>
//                       </td>
//                       <td>
//                         <select value={d.master_model} disabled={locked || !d.brandId || modelsLoading[d.brandId]}
//                           onChange={(e) => selectModel(d.uid, e.target.value)}>
//                           <option value="">
//                             {!d.brandId ? "Select brand first"
//                               : modelsLoading[d.brandId] ? "Loading…"
//                               : models.length ? "Select model" : "No models"}
//                           </option>
//                           {models.map((m) => (
//                             <option key={m.id} value={m.id}>
//                               {m.model_number}{modelCap(m) != null ? ` — ${Number(modelCap(m))} Ton` : ""}
//                             </option>
//                           ))}
//                         </select>
//                       </td>
//                       <td>
//                         <input type="number" min="0.1" step="0.1" value={d.capacity_ton} disabled={locked}
//                           placeholder={d.detailLoading ? "Fetching…" : "Auto"}
//                           onChange={(e) => update(d.uid, { capacity_ton: e.target.value })} />
//                       </td>
//                       <td>
//                         <input type="date" value={d.installation_date} disabled={locked}
//                           onChange={(e) => update(d.uid, { installation_date: e.target.value })} />
//                       </td>
//                       <td className="c-status">
//                         {d.state === "created" ? <span className="bdc-badge ok"><FiCheckCircle /> Created</span>
//                           : d.state === "saving" ? <span className="bdc-badge">Creating…</span>
//                           : d.state === "error" ? <span className="bdc-badge bad">Fix</span>
//                           : <span className="bdc-badge">Ready</span>}
//                       </td>
//                       <td className="c-act">
//                         <button type="button" className="bdc-icon-btn" aria-expanded={open}
//                           title={open ? "Hide details" : "Details: MQTT, specs, maintenance"}
//                           onClick={() => setExpanded((p) => ({ ...p, [d.uid]: !open }))}>
//                           {open ? <FiChevronUp /> : <FiChevronDown />}
//                         </button>
//                       </td>
//                     </tr>

//                     {open && (
//                       <tr className={`bdc-detail ${d.state}`}>
//                         <td colSpan={10}>
//                           <div className="bdc-detail-col" style={{ marginBottom: 14 }}>
//                             <h5>MQTT credentials</h5>
//                             {d.state === "created" && d.mqttCredentials ? (
//                               <>
//                                 <label>Client ID
//                                   <input readOnly value={d.mqttCredentials.client_id || ""} />
//                                 </label>
//                                 <label>Username
//                                   <input readOnly value={d.mqttCredentials.username || ""} />
//                                 </label>
//                                 <label>Password
//                                   <input readOnly value={d.mqttCredentials.password || ""} />
//                                 </label>
//                                 <p className="bdc-muted">Copy and store these credentials securely. They are returned only once after creation.</p>
//                               </>
//                             ) : (
//                               <p className="bdc-muted">Unique MQTT credentials will be generated automatically by the backend when this AC is created.</p>
//                             )}
//                           </div>
//                           <fieldset disabled={locked} className="bdc-detail-grid">
//                             <div className="bdc-detail-col">
//                               <h5>Other details</h5>
//                               <label>Device status
//                                 <select value={d.status} onChange={(e) => update(d.uid, { status: e.target.value })}>
//                                   <option value="OFF">OFF</option>
//                                   <option value="ON">ON</option>
//                                 </select>
//                               </label>
//                               <label>Last maintenance date
//                                 <input type="date" value={d.last_maintenance_date}
//                                   min={d.installation_date || undefined}
//                                   onChange={(e) => update(d.uid, { last_maintenance_date: e.target.value })} />
//                               </label>
//                               {!locked && (
//                                 <button type="button" className="bdc-link-btn"
//                                   onClick={() => setMasterOpenFor(masterOpenFor === d.uid ? null : d.uid)}>
//                                   <FiPlus /> Brand / model not listed? Add to AC Master
//                                 </button>
//                               )}
//                             </div>

//                             <div className="bdc-detail-col bdc-spec-col">
//                               <h5>Specifications (auto-fetched)</h5>
//                               {d.detailLoading ? (
//                                 <p className="bdc-muted">Fetching AC specifications…</p>
//                               ) : d.detail ? (
//                                 <dl className="bdc-spec-list">
//                                   <div><dt>Type</dt><dd>{fmt(d.detail.ac_type)}</dd></div>
//                                   <div><dt>Compressor</dt><dd>{fmt(d.specs.compressor_technology === "INVERTER" ? "Inverter" : d.specs.compressor_technology === "NON_INVERTER" ? "Non-inverter" : "")}</dd></div>
//                                   <div><dt>Cooling</dt><dd>{fmt(tech.cooling_capacity_w, "W")}</dd></div>
//                                   <div><dt>Input power</dt><dd>{fmt(power.rated_input_power_w, "W")}</dd></div>
//                                   <div><dt>Voltage</dt><dd>{fmt(power.rated_voltage_v, "V")}</dd></div>
//                                   <div><dt>Refrigerant</dt><dd>{fmt(tech.refrigerant)}</dd></div>
//                                   <div><dt>BEE stars</dt><dd>{fmt(d.specs.bee_star_rating)}</dd></div>
//                                   <div><dt>ISEER</dt><dd>{fmt(d.specs.iseer_rating)}</dd></div>
//                                   <div><dt>Label year</dt><dd>{fmt(d.specs.bee_label_year)}</dd></div>
//                                   <div><dt>Annual energy</dt><dd>{fmt(d.specs.annual_energy_consumption_kwh, "kWh")}</dd></div>
//                                 </dl>
//                               ) : (
//                                 <p className="bdc-muted">Select a brand and model to fetch specifications.</p>
//                               )}
//                             </div>
//                           </fieldset>

//                           {masterOpenFor === d.uid && (
//                             <AcMasterQuickAdd
//                               prefill={brandName ? { brand_name: brandName } : {}}
//                               brands={brands}
//                               findExistingModel={findExistingModel}
//                               onClose={() => setMasterOpenFor(null)}
//                               onAdded={(info) => handleMasterAdded(d.uid, info)}
//                               onImported={handleMasterImported}
//                             />
//                           )}

//                           {d.error && <div className="form-error bdc-card-error">{d.error}</div>}
//                         </td>
//                       </tr>
//                     )}
//                   </React.Fragment>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>

//         <div className="panel-actions">
//           <button type="button" className="btn-secondary" onClick={createdCount ? () => onFinished(createdCount) : onCancel} disabled={submitting}>
//             {createdCount ? "Back to devices" : "Cancel"}
//           </button>
//           <button type="submit" className="btn-primary" disabled={submitting || pendingCount === 0}>
//             {submitting
//               ? "Creating…"
//               : createdCount
//               ? `Create remaining ${pendingCount}`
//               : `Create ${devices.length} ${devices.length === 1 ? "Device" : "Devices"}`}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }
