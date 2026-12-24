// Shared helpers for the AC Master Database endpoints used by the
// "Add Device" flow (BulkDeviceCreator + AcMasterQuickAdd).

export const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  `http://${window.location.hostname}:8000/api`
).replace(/\/$/, "");

export const AC_MASTER_BRANDS_URL = `${API_BASE}/ac-master/brands/`;
export const AC_MASTER_MODELS_URL = `${API_BASE}/ac-master/models/`;
export const AC_MASTER_IMPORT_URL = `${API_BASE}/ac-master/import/`;

export const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  localStorage.getItem("access_token") ||
  localStorage.getItem("accessToken") ||
  "";

/** JSON headers (for JSON bodies). */
export const jsonHeaders = () => {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

/** Auth only (for multipart uploads — the browser sets the boundary). */
export const authOnlyHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const normalizeList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export async function readJson(response, fallback = "Request failed") {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    let message = data?.error || data?.detail || data?.message;
    if (!message && data && typeof data === "object") {
      message = Object.entries(data)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
        .join(" | ");
    }
    throw new Error(message || `${fallback} (${response.status})`);
  }
  return data;
}

export async function fetchBrands() {
  const res = await fetch(AC_MASTER_BRANDS_URL, {
    headers: jsonHeaders(),
    cache: "no-store",
  });
  return normalizeList(await readJson(res, "Unable to load AC brands"));
}

export async function fetchModelsForBrand(brandId) {
  const url = new URL(AC_MASTER_MODELS_URL);
  url.searchParams.set("brand_id", brandId);
  const res = await fetch(url.toString(), {
    headers: jsonHeaders(),
    cache: "no-store",
  });
  return normalizeList(await readJson(res, "Unable to load AC models"));
}

export async function fetchModelDetail(modelId) {
  const res = await fetch(`${AC_MASTER_MODELS_URL}${modelId}/`, {
    headers: jsonHeaders(),
    cache: "no-store",
  });
  return readJson(res, "Unable to load model specifications");
}

/** Upload a CSV/XLSX File to the AC Master importer. confirm=false → preview. */
export async function uploadMasterFile(file, confirm) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("confirm", String(confirm));
  const res = await fetch(AC_MASTER_IMPORT_URL, {
    method: "POST",
    headers: authOnlyHeaders(),
    body: formData,
  });
  return readJson(res, "Import failed");
}

/**
 * Turn a model's master-DB detail record into the device-form spec fields.
 * (Same mapping the single-device form used.)
 */
export function specsFromDetail(detail) {
  const technical = detail.technical_specs || {};
  const power = detail.power_specs || {};

  const latestLabel =
    [...(detail.label_history || [])].sort(
      (a, b) => Number(b.label_year || 0) - Number(a.label_year || 0)
    )[0] || {};

  const rawCompressor = String(
    technical.compressor_technology || ""
  ).toLowerCase();

  let compressor_technology = "";
  if (rawCompressor.includes("inverter")) {
    compressor_technology = rawCompressor.includes("non")
      ? "NON_INVERTER"
      : "INVERTER";
  } else if (detail.inverter_technology === true) {
    compressor_technology = "INVERTER";
  } else if (detail.inverter_technology === false) {
    compressor_technology = "NON_INVERTER";
  }

  return {
    capacity_ton: technical.capacity_ton ?? "",
    specs: {
      manufacturer: detail.brand_name || "",
      model_number: detail.model_number || "",
      ac_type: String(detail.ac_type || "")
        .toUpperCase()
        .replace(/\s+/g, "_"),
      compressor_technology,
      rated_cooling_capacity_w: technical.cooling_capacity_w ?? "",
      rated_input_power_w: power.rated_input_power_w ?? "",
      iseer_rating: latestLabel.iseer_rating ?? "",
      bee_star_rating: latestLabel.star_rating ?? "",
      bee_label_year: latestLabel.label_year ?? "",
      annual_energy_consumption_kwh:
        latestLabel.annual_energy_consumption_kwh ?? "",
    },
  };
}
