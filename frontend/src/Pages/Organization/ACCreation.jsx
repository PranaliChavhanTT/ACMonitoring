
// // // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // // import PageLoader from "../Layout/PageLoader";
// // // import {
// // //   FiCheckCircle,
// // //   FiCpu,
// // //   FiRefreshCw,
// // //   FiSearch,
// // //   FiUserPlus,
// // //   FiMapPin,
// // //   FiX,
// // //   FiEdit2,
// // //   FiTrash2,
// // // } from "react-icons/fi";
// // // import { useAuth } from "../Layout/AuthContext";
// // // import "./AdminCreation.css";

// // // const API_BASE = (
// // //   import.meta.env.VITE_API_BASE_URL ||
// // //   `http://${window.location.hostname}:8000/api`
// // // ).replace(/\/$/, "");

// // // const DEVICES_URL = `${API_BASE}/devices/`;
// // // const CREATE_DEVICE_URL = `${API_BASE}/devices/create/`;
// // // const ASSIGN_CUSTOMER_URL = `${API_BASE}/devices/assign/customer/`;
// // // const ASSIGN_BRANCH_URL = `${API_BASE}/devices/assign/branch/`;
// // // const RELAY_CONTROL_URL = `${API_BASE}/devices/relay/`;
// // // const TELEMETRY_URL = `${API_BASE}/ac-data/`;
// // // const CUSTOMERS_URL = `${API_BASE}/customers/`;
// // // const CLOUD_CUSTOMERS_URL = `${API_BASE}/cloud/customers/`;
// // // const BRANCHES_URL = `${API_BASE}/branches/`;
// // // const SITES_URL = `${API_BASE}/sites/`;
// // // const AC_MASTER_BRANDS_URL = `${API_BASE}/ac-master/brands/`;
// // // const AC_MASTER_MODELS_URL = `${API_BASE}/ac-master/models/`;

// // // const deviceDetailUrl = (deviceId, cloudOnly = false) =>
// // //   cloudOnly
// // //     ? `${API_BASE}/devices/cloud/${encodeURIComponent(deviceId)}/`
// // //     : `${API_BASE}/devices/${encodeURIComponent(deviceId)}/`;

// // // const branchesUrlFor = (customerId) => {
// // //   const url = new URL(BRANCHES_URL);
// // //   if (customerId) url.searchParams.set("customer", String(customerId));
// // //   return url.toString();
// // // };

// // // const getToken = () =>
// // //   localStorage.getItem("token") ||
// // //   localStorage.getItem("authToken") ||
// // //   localStorage.getItem("access_token") ||
// // //   localStorage.getItem("accessToken") ||
// // //   "";

// // // const authHeaders = () => {
// // //   const token = getToken();
// // //   return {
// // //     "Content-Type": "application/json",
// // //     ...(token ? { Authorization: `Bearer ${token}` } : {}),
// // //   };
// // // };

// // // const normalizeList = (response) =>
// // //   Array.isArray(response)
// // //     ? response
// // //     : Array.isArray(response?.data)
// // //     ? response.data
// // //     : Array.isArray(response?.results)
// // //     ? response.results
// // //     : [];

// // // const parseTelemetryValue = (record) => {
// // //   let value = record?.value ?? record?.telemetry ?? record?.data ?? record;
// // //   if (typeof value === "string") {
// // //     try { value = JSON.parse(value); } catch { return null; }
// // //   }
// // //   return value && typeof value === "object" ? value : null;
// // // };

// // // const asRelayBoolean = (value) => {
// // //   if (value === true || value === 1 || value === "1") return true;
// // //   if (value === false || value === 0 || value === "0") return false;
// // //   if (typeof value === "string") {
// // //     const normalized = value.trim().toLowerCase();
// // //     if (["on", "true", "active", "high"].includes(normalized)) return true;
// // //     if (["off", "false", "inactive", "low"].includes(normalized)) return false;
// // //   }
// // //   return null;
// // // };

// // // const getRelayValueFromDevice = (device) => {
// // //   const candidates = [
// // //     device?.relay_state, device?.relayState, device?.relay,
// // //     device?.telemetry?.relay, device?.telemetry?.relay_state,
// // //     device?.latest_telemetry?.relay, device?.latest_telemetry?.relay_state,
// // //   ];
// // //   for (const candidate of candidates) {
// // //     const parsed = asRelayBoolean(candidate);
// // //     if (parsed !== null) return parsed;
// // //   }
// // //   for (const source of [device?.value, device?.data]) {
// // //     const parsedSource = parseTelemetryValue({ value: source });
// // //     if (parsedSource) {
// // //       const parsed = asRelayBoolean(parsedSource.relay ?? parsedSource.relay_state);
// // //       if (parsed !== null) return parsed;
// // //     }
// // //   }
// // //   return null;
// // // };

// // // const collectTelemetryRecords = (payload) => {
// // //   if (Array.isArray(payload)) return payload;
// // //   if (!payload || typeof payload !== "object") return [];
// // //   for (const key of ["data", "results", "records", "telemetry", "items"]) {
// // //     if (Array.isArray(payload[key])) return payload[key];
// // //   }
// // //   if (payload.value !== undefined || payload.relay !== undefined) return [payload];
// // //   return [];
// // // };


// // // const customerLabel = (customer) =>
// // //   customer
// // //     ? customer.company ||
// // //       customer.title ||
// // //       customer.name ||
// // //       customer.code ||
// // //       `Customer #${customer.id}`
// // //     : "—";

// // // const emptyForm = {
// // //   ac_id: "",
// // //   device_name: "",
// // //   status: "OFF",
// // //   capacity_ton: "",
// // //   manufacturer: "",
// // //   model_number: "",
// // //   ac_type: "",
// // //   compressor_technology: "",
// // //   rated_cooling_capacity_w: "",
// // //   rated_input_power_w: "",
// // //   iseer_rating: "",
// // //   bee_star_rating: "",
// // //   bee_label_year: "",
// // //   annual_energy_consumption_kwh: "",
// // //   installation_date: "",
// // //   last_maintenance_date: "",
// // //   clientid: "",
// // //   username: "",
// // //   password: "",
// // //   master_model: "",
// // // };


// // // function ACCreation() {
// // //   const { user } = useAuth();
// // //   const canAssignCustomer = user?.role === "ORG_SUPER_ADMIN";

// // //   /* ---------- state ---------- */
// // //   const [view, setView] = useState("list");
// // //   const [devices, setDevices] = useState([]);
// // //   const [customers, setCustomers] = useState([]);
// // //   const [branches, setBranches] = useState([]);
// // //   const [creationBranchId, setCreationBranchId] = useState("");

// // //   const [form, setForm] = useState(emptyForm);
// // //   const [editingDevice, setEditingDevice] = useState(null); // null = create mode
// // //   const [search, setSearch] = useState("");
// // //   const [branchHierarchyPopup, setBranchHierarchyPopup] = useState(null);

// // //   const [loading, setLoading] = useState(true);
// // //   const [customersLoading, setCustomersLoading] = useState(false);
// // //   const [saving, setSaving] = useState(false);
// // //   const [deletingKey, setDeletingKey] = useState(null); // row key while deleting
// // //   const [deleteCandidate, setDeleteCandidate] = useState(null);

// // //   const [error, setError] = useState("");
// // //   const [formError, setFormError] = useState("");

// // //   const [showCustomerModal, setShowCustomerModal] = useState(false);
// // //   const [showBranchModal, setShowBranchModal] = useState(false);
// // //   const [selectedDevice, setSelectedDevice] = useState(null);
// // //   const [customerSearch, setCustomerSearch] = useState("");
// // //   const [branchSearch, setBranchSearch] = useState("");
// // //   const [branchesLoading, setBranchesLoading] = useState(false);
// // //   const [assignmentBranch, setAssignmentBranch] = useState(null);
// // //   const [assignmentSites, setAssignmentSites] = useState([]);
// // //   const [assignmentBuildings, setAssignmentBuildings] = useState([]);
// // //   const [assignmentFloors, setAssignmentFloors] = useState([]);
// // //   const [assignmentRooms, setAssignmentRooms] = useState([]);
// // //   const [sitesLoading, setSitesLoading] = useState(false);
// // //   const [assignmentBuildingId, setAssignmentBuildingId] = useState("");
// // //   const [assignmentFloorId, setAssignmentFloorId] = useState("");
// // //   const [assignmentRoomId, setAssignmentRoomId] = useState("");
// // //   const [assigning, setAssigning] = useState(false);
// // //   const [assignmentError, setAssignmentError] = useState("");

// // //   const [relayLoading, setRelayLoading] = useState({});
// // //   const [relayErrors, setRelayErrors] = useState({});
// // //   const [toast, setToast] = useState(null);

// // //   // AC Master Database
// // //   const [acMasterBrands, setAcMasterBrands] = useState([]);
// // //   const [acMasterModels, setAcMasterModels] = useState([]);
// // //   const [acMasterBrandId, setAcMasterBrandId] = useState("");
// // //   const [acMasterDetail, setAcMasterDetail] = useState(null);

// // //   const [acMasterBrandsLoading, setAcMasterBrandsLoading] = useState(false);
// // //   const [acMasterModelsLoading, setAcMasterModelsLoading] = useState(false);
// // //   const [acMasterDetailLoading, setAcMasterDetailLoading] = useState(false);
// // //   const [acMasterError, setAcMasterError] = useState("");

// // //   const showToast = useCallback((message, type = "success") => {
// // //     setToast({ message, type });
// // //     window.clearTimeout(showToast.timer);
// // //     showToast.timer = window.setTimeout(() => setToast(null), 3500);
// // //   }, []);

// // //   /* =====================================================
// // //      FETCHERS
// // //   ===================================================== */

// // //   const fetchDevices = useCallback(async ({ silent = false } = {}) => {
// // //     try {
// // //       if (!silent) {
// // //         setLoading(true);
// // //         setError("");
// // //       }

// // //       const [devicesResponse, telemetryResponse] = await Promise.all([
// // //         fetch(DEVICES_URL, {
// // //           method: "GET",
// // //           headers: authHeaders(),
// // //           cache: "no-store",
// // //         }),
// // //         fetch(TELEMETRY_URL, {
// // //           method: "GET",
// // //           headers: authHeaders(),
// // //           cache: "no-store",
// // //         }).catch(() => null),
// // //       ]);

// // //       const deviceResult = await devicesResponse.json().catch(() => ({}));
// // //       if (!devicesResponse.ok) {
// // //         throw new Error(
// // //           deviceResult?.message || deviceResult?.detail || `HTTP ${devicesResponse.status}`
// // //         );
// // //       }

// // //       let telemetryRecords = [];
// // //       if (telemetryResponse?.ok) {
// // //         const telemetryPayload = await telemetryResponse.json().catch(() => ({}));
// // //         telemetryRecords = collectTelemetryRecords(telemetryPayload).map((record) => {
// // //           const value = parseTelemetryValue(record);
// // //           return { record, value };
// // //         }).filter((item) => item.value);
// // //       }

// // //       const telemetryByAcId = new Map();
// // //       const telemetryByDeviceId = new Map();
// // //       const statusByAcId = new Map();
// // //       const statusByDeviceId = new Map();

// // //       telemetryRecords.forEach(({ record, value }) => {
// // //         const acId = value.ac_id ?? record?.ac_id;
// // //         const deviceId = value.tpt_device_id ?? value.device_id ?? record?.device_id;
// // //         const relay = asRelayBoolean(value.relay ?? value.relay_state ?? value.relayState);
// // //         const deviceStatus = String(
// // //           value.device_status ?? value.status ??
// // //           record?.device_status ?? record?.status ?? ""
// // //         ).trim().toUpperCase();

// // //         if (relay !== null) {
// // //           if (acId != null) telemetryByAcId.set(String(acId), relay);
// // //           if (deviceId != null) telemetryByDeviceId.set(String(deviceId), relay);
// // //         }

// // //         if (["ONLINE", "OFFLINE"].includes(deviceStatus)) {
// // //           if (acId != null) statusByAcId.set(String(acId), deviceStatus);
// // //           if (deviceId != null) statusByDeviceId.set(String(deviceId), deviceStatus);
// // //         }
// // //       });

// // //       const normalizedDevices = normalizeList(deviceResult).map((device) => {
// // //         const telemetryRelay =
// // //           telemetryByAcId.get(String(device.ac_id)) ??
// // //           telemetryByDeviceId.get(
// // //             String(device.tpt_device_id ?? device.id)
// // //           );

// // //         const directRelay = getRelayValueFromDevice(device);
// // //         const telemetryStatus =
// // //           statusByAcId.get(String(device.ac_id)) ??
// // //           statusByDeviceId.get(String(device.tpt_device_id ?? device.id));
// // //         // Do not trust a cached device-list status when the telemetry request
// // //         // has no fresh status for this device.
// // //         const deviceStatus = telemetryStatus ?? "OFFLINE";

// // //         return {
// // //           ...device,
// // //           device_status: deviceStatus,

// // //           // Keep relay state independent from device connectivity.
// // //           // Prefer the latest relay value, otherwise retain the device's last known relay.
// // //           relay_state:
// // //             telemetryRelay !== undefined
// // //               ? telemetryRelay
// // //               : directRelay,
// // //         };
// // //       });
// // //       setDevices(normalizedDevices);
// // //     } catch (err) {
// // //       if (!silent) {
// // //         setError(err.message || "Unable to load AC devices.");
// // //       }
// // //     } finally {
// // //       if (!silent) {
// // //         setLoading(false);
// // //       }
// // //     }
// // //   }, []);

// // //   const fetchCustomers = useCallback(async () => {
// // //     try {
// // //       setCustomersLoading(true);

// // //       const response = await fetch(CUSTOMERS_URL, {
// // //         method: "GET",
// // //         headers: authHeaders(),
// // //         cache: "no-store",
// // //       });

// // //       const result = await response.json().catch(() => ({}));

// // //       if (!response.ok) {
// // //         throw new Error(
// // //           result?.message || result?.detail || `HTTP ${response.status}`
// // //         );
// // //       }

// // //       setCustomers(normalizeList(result));
// // //     } catch (err) {
// // //       console.error("Customer fetch error:", err);
// // //     } finally {
// // //       setCustomersLoading(false);
// // //     }
// // //   }, []);

// // //   const fetchBranches = useCallback(async (customerId) => {
// // //     try {
// // //       setBranchesLoading(true);
// // //       setAssignmentError("");
// // //       const response = await fetch(branchesUrlFor(customerId), {
// // //         method: "GET",
// // //         headers: authHeaders(),
// // //         cache: "no-store",
// // //       });
// // //       const result = await response.json().catch(() => ({}));
// // //       if (!response.ok) {
// // //         throw new Error(result?.message || result?.detail || result?.error || `HTTP ${response.status}`);
// // //       }
// // //       const rows = normalizeList(result).map((branch) => ({
// // //         ...branch,
// // //         id: branch?.id?.id || branch?.id,
// // //         name: branch?.name || branch?.title || branch?.label || "Unnamed branch",
// // //         customer_id: branch?.customer_id ?? branch?.customer,
// // //         customer_name: branch?.customer_name || "",
// // //         location_label: [
// // //           branch?.state_name, branch?.district_name, branch?.taluka_name,
// // //           branch?.city_name, branch?.zone_name, branch?.circle_name,
// // //           branch?.region_name, branch?.division_name,
// // //         ].filter(Boolean).join(" › "),
// // //       }));
// // //       setBranches(rows);
// // //     } catch (err) {
// // //       setBranches([]);
// // //       setAssignmentError(err.message || "Unable to load branches.");
// // //     } finally {
// // //       setBranchesLoading(false);
// // //     }
// // //   }, []);

// // //   const fetchAssignmentSites = useCallback(async (branchId) => {
// // //     if (!branchId) { setAssignmentSites([]); return; }
// // //     try {
// // //       setSitesLoading(true); setAssignmentError("");
// // //       const url = new URL(BRANCHES_URL);
// // //       url.searchParams.set("branch", String(branchId));
// // //       url.searchParams.set("is_active", "true");
// // //       const [siteResponse, buildingResponse, floorResponse] = await Promise.all([
// // //         fetch(url.toString(), { headers: authHeaders(), cache: "no-store" }),
// // //         fetch(`${API_BASE}/buildings/?branch=${encodeURIComponent(branchId)}`, { headers: authHeaders(), cache: "no-store" }),
// // //         fetch(`${API_BASE}/floors/?branch=${encodeURIComponent(branchId)}`, { headers: authHeaders(), cache: "no-store" }),
// // //       ]);
// // //       const [siteResult, buildingResult, floorResult] = await Promise.all([
// // //         siteResponse.json().catch(() => ({})),
// // //         buildingResponse.json().catch(() => ({})),
// // //         floorResponse.json().catch(() => ({})),
// // //       ]);
// // //       for (const [response, result] of [[siteResponse, siteResult], [buildingResponse, buildingResult], [floorResponse, floorResult]]) {
// // //         if (!response.ok) throw new Error(result?.message || result?.detail || result?.error || `HTTP ${response.status}`);
// // //       }
// // //       const sites = normalizeList(siteResult);
// // //       const buildings = normalizeList(buildingResult);
// // //       const floors = normalizeList(floorResult);
// // //       const roomResults = await Promise.all(floors.map((floor) =>
// // //         fetch(`${API_BASE}/rooms/?floor=${encodeURIComponent(floor.id)}`, { headers: authHeaders(), cache: "no-store" })
// // //           .then(async (response) => {
// // //             const result = await response.json().catch(() => ({}));
// // //             if (!response.ok) throw new Error(result?.detail || result?.message || `Unable to load rooms (${response.status})`);
// // //             return normalizeList(result);
// // //           })
// // //       ));
// // //       setAssignmentSites(sites);
// // //       setAssignmentBuildings(buildings);
// // //       setAssignmentFloors(floors);
// // //       setAssignmentRooms(roomResults.flat());
// // //     } catch (err) {
// // //       setAssignmentSites([]); setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
// // //       setAssignmentError(err.message || "Unable to load physical locations.");
// // //     } finally { setSitesLoading(false); }
// // //   }, []);

// // //   useEffect(() => {
// // //     fetchDevices();
// // //     fetchCustomers();
// // //   }, [fetchDevices, fetchCustomers]);

// // //   // Refresh device status independently
// // //   useEffect(() => {
// // //     const statusRefresh = window.setInterval(() => {
// // //       if (document.hidden) return;
// // //       fetchDevices({ silent: true });
// // //     }, 10000);

// // //     const onVisible = () => {
// // //       if (!document.hidden) {
// // //         fetchDevices({ silent: true });
// // //       }
// // //     };

// // //     document.addEventListener("visibilitychange", onVisible);

// // //     return () => {
// // //       window.clearInterval(statusRefresh);
// // //       document.removeEventListener("visibilitychange", onVisible);
// // //     };
// // //   }, [fetchDevices]);

// // //   // Load AC Master brands
// // //   useEffect(() => {
// // //     let cancelled = false;

// // //     const loadBrands = async () => {
// // //       try {
// // //         setAcMasterBrandsLoading(true);
// // //         setAcMasterError("");

// // //         const response = await fetch(AC_MASTER_BRANDS_URL, {
// // //           headers: authHeaders(),
// // //           cache: "no-store",
// // //         });

// // //         const result = await response.json().catch(() => []);

// // //         if (!response.ok) {
// // //           throw new Error(
// // //             result?.detail ||
// // //             result?.message ||
// // //             `Unable to load AC brands (${response.status})`
// // //           );
// // //         }

// // //         if (!cancelled) {
// // //           setAcMasterBrands(normalizeList(result));
// // //         }
// // //       } catch (error) {
// // //         if (!cancelled) {
// // //           setAcMasterError(error.message);
// // //         }
// // //       } finally {
// // //         if (!cancelled) {
// // //           setAcMasterBrandsLoading(false);
// // //         }
// // //       }
// // //     };

// // //     loadBrands();

// // //     return () => {
// // //       cancelled = true;
// // //     };
// // //   }, []);

// // //   // Load models whenever the selected brand changes
// // //   useEffect(() => {
// // //     let cancelled = false;

// // //     const loadModels = async () => {
// // //       if (!acMasterBrandId) {
// // //         setAcMasterModels([]);
// // //         return;
// // //       }

// // //       try {
// // //         setAcMasterModelsLoading(true);
// // //         setAcMasterError("");

// // //         const url = new URL(AC_MASTER_MODELS_URL);
// // //         url.searchParams.set("brand_id", acMasterBrandId);

// // //         const response = await fetch(url.toString(), {
// // //           headers: authHeaders(),
// // //           cache: "no-store",
// // //         });

// // //         const result = await response.json().catch(() => []);

// // //         if (!response.ok) {
// // //           throw new Error(
// // //             result?.detail ||
// // //             result?.message ||
// // //             `Unable to load AC models (${response.status})`
// // //           );
// // //         }

// // //         if (!cancelled) {
// // //           setAcMasterModels(normalizeList(result));
// // //         }
// // //       } catch (error) {
// // //         if (!cancelled) {
// // //           setAcMasterError(error.message);
// // //         }
// // //       } finally {
// // //         if (!cancelled) {
// // //           setAcMasterModelsLoading(false);
// // //         }
// // //       }
// // //     };

// // //     loadModels();

// // //     return () => {
// // //       cancelled = true;
// // //     };
// // //   }, [acMasterBrandId]);

// // //   // Load selected model specifications
// // //   useEffect(() => {
// // //     let cancelled = false;

// // //     const loadModelDetails = async () => {
// // //       if (!form.master_model) {
// // //         setAcMasterDetail(null);
// // //         return;
// // //       }

// // //       try {
// // //         setAcMasterDetailLoading(true);
// // //         setAcMasterError("");

// // //         const response = await fetch(
// // //           `${AC_MASTER_MODELS_URL}${form.master_model}/`,
// // //           {
// // //             headers: authHeaders(),
// // //             cache: "no-store",
// // //           }
// // //         );

// // //         const detail = await response.json().catch(() => ({}));

// // //         if (!response.ok) {
// // //           throw new Error(
// // //             detail?.error ||
// // //             detail?.detail ||
// // //             `Unable to load model specifications (${response.status})`
// // //           );
// // //         }

// // //         if (cancelled) return;

// // //         setAcMasterDetail(detail);
// // //         setAcMasterBrandId(String(detail.brand || ""));

// // //         const technical = detail.technical_specs || {};
// // //         const power = detail.power_specs || {};

// // //         const labelHistory = [...(detail.label_history || [])].sort(
// // //           (a, b) => Number(b.label_year || 0) - Number(a.label_year || 0)
// // //         );

// // //         const latestLabel = labelHistory[0] || {};

// // //         const rawCompressor = String(
// // //           technical.compressor_technology || ""
// // //         ).toLowerCase();

// // //         let compressorTechnology = "";

// // //         if (rawCompressor.includes("inverter")) {
// // //           compressorTechnology = rawCompressor.includes("non")
// // //             ? "NON_INVERTER"
// // //             : "INVERTER";
// // //         } else if (detail.inverter_technology === true) {
// // //           compressorTechnology = "INVERTER";
// // //         } else if (detail.inverter_technology === false) {
// // //           compressorTechnology = "NON_INVERTER";
// // //         }

// // //         const acType = String(detail.ac_type || "")
// // //           .toUpperCase()
// // //           .replace(/\s+/g, "_");

// // //         setForm((previous) => ({
// // //           ...previous,
// // //           master_model: String(detail.id),
// // //           manufacturer: detail.brand_name || "",
// // //           model_number: detail.model_number || "",
// // //           ac_type: acType,
// // //           compressor_technology: compressorTechnology,
// // //           capacity_ton: technical.capacity_ton ?? previous.capacity_ton,
// // //           rated_cooling_capacity_w: technical.cooling_capacity_w ?? "",
// // //           rated_input_power_w: power.rated_input_power_w ?? "",
// // //           iseer_rating: latestLabel.iseer_rating ?? "",
// // //           bee_star_rating: latestLabel.star_rating ?? "",
// // //           bee_label_year: latestLabel.label_year ?? "",
// // //           annual_energy_consumption_kwh:
// // //             latestLabel.annual_energy_consumption_kwh ?? "",
// // //         }));
// // //       } catch (error) {
// // //         if (!cancelled) {
// // //           setAcMasterError(error.message);
// // //         }
// // //       } finally {
// // //         if (!cancelled) {
// // //           setAcMasterDetailLoading(false);
// // //         }
// // //       }
// // //     };

// // //     loadModelDetails();

// // //     return () => {
// // //       cancelled = true;
// // //     };
// // //   }, [form.master_model]);



// // //   /* =====================================================
// // //      CREATE / EDIT DEVICE
// // //   ===================================================== */

// // //   const openCreate = () => {
// // //     setEditingDevice(null);
// // //     setForm(emptyForm);
// // //     setCreationBranchId("");
// // //     setFormError("");
// // //     setView("form");
// // //     // AC devices now attach directly to a branch; no Site is required.
// // //     fetchBranches("");
// // //   };

// // //   const openEdit = (device) => {
// // //     setEditingDevice(device);
// // //     setForm({
// // //       ac_id: device.ac_id || "",
// // //       device_name: device.device_name || "",
// // //       status: device.device_status ||
// // //         (["ON", "OFF"].includes(device.status) ? device.status : "OFF"),
// // //       capacity_ton:
// // //         device.capacity_ton === null || device.capacity_ton === undefined
// // //           ? ""
// // //           : String(device.capacity_ton),
// // //       manufacturer: device.manufacturer || "",
// // //       model_number: device.model_number || "",
// // //       ac_type: device.ac_type || "",
// // //       compressor_technology: device.compressor_technology || "",
// // //       rated_cooling_capacity_w: device.rated_cooling_capacity_w ?? "",
// // //       rated_input_power_w: device.rated_input_power_w ?? "",
// // //       iseer_rating: device.iseer_rating ?? "",
// // //       bee_star_rating: device.bee_star_rating ?? "",
// // //       bee_label_year: device.bee_label_year ?? "",
// // //       annual_energy_consumption_kwh: device.annual_energy_consumption_kwh ?? "",
// // //       installation_date: device.installation_date || "",
// // //       last_maintenance_date: device.last_maintenance_date || "",
// // //       clientid: device.clientid || "",
// // //       username: device.username || "",
// // //       password: "",

// // //       master_model: device.master_model
// // //         ? String(device.master_model)
// // //         : "",
// // //     });
// // //     setFormError("");
// // //     setView("form");
// // //   };

// // //   const backToList = () => {
// // //     setView("list");
// // //     setForm(emptyForm);
// // //     setEditingDevice(null);
// // //     setFormError("");
// // //   };

// // //   const handleSubmit = async (event) => {
// // //     event.preventDefault();
// // //     setFormError("");

// // //     if (!form.ac_id.trim()) return setFormError("AC ID is required.");
// // //     if (!form.device_name.trim())
// // //       return setFormError("Device name is required.");

// // //     if (!editingDevice && !creationBranchId) {
// // //       return setFormError("Select a branch before creating the device.");
// // //     }

// // //     const capacity = Number(form.capacity_ton);
// // //     if (
// // //       form.capacity_ton !== "" &&
// // //       (!Number.isFinite(capacity) || capacity <= 0)
// // //     ) {
// // //       return setFormError("Capacity must be greater than 0 Ton.");
// // //     }

// // //     if (
// // //       form.last_maintenance_date &&
// // //       form.installation_date &&
// // //       form.last_maintenance_date < form.installation_date
// // //     ) {
// // //       return setFormError(
// // //         "Last maintenance date cannot be before the installation date."
// // //       );
// // //     }

// // //     // MQTT credentials required only on create.
// // //     if (!editingDevice) {
// // //       if (!form.clientid.trim())
// // //         return setFormError("MQTT Client ID is required.");
// // //       if (!form.username.trim())
// // //         return setFormError("MQTT Username is required.");
// // //       if (!form.password)
// // //         return setFormError("MQTT Password is required.");
// // //     }

// // //     setSaving(true);

// // //     try {
// // //       const payload = {
// // //         ac_id: form.ac_id.trim(),
// // //         device_name: form.device_name.trim(),
// // //         status: form.status,
// // //         ...(!editingDevice ? { branch_id: creationBranchId } : {}),
// // //       };

// // //       payload.master_model = form.master_model
// // //         ? Number(form.master_model)
// // //         : null;

// // //       if (form.capacity_ton !== "")
// // //         payload.capacity_ton = capacity;

// // //       // AC comparison specifications are optional and remain local to ACDevice.
// // //       payload.manufacturer = form.manufacturer.trim();
// // //       payload.model_number = form.model_number.trim();
// // //       payload.ac_type = form.ac_type;
// // //       payload.compressor_technology = form.compressor_technology;

// // //       const optionalNumericFields = [
// // //         "rated_cooling_capacity_w",
// // //         "rated_input_power_w",
// // //         "iseer_rating",
// // //         "bee_star_rating",
// // //         "bee_label_year",
// // //         "annual_energy_consumption_kwh",
// // //       ];
// // //       optionalNumericFields.forEach((field) => {
// // //         payload[field] =
// // //           form[field] === "" ? null : Number(form[field]);
// // //       });

// // //       if (form.installation_date)
// // //         payload.installation_date = form.installation_date;
// // //       if (form.last_maintenance_date)
// // //         payload.last_maintenance_date = form.last_maintenance_date;
// // //       if (form.clientid.trim()) 
// // //         payload.clientid = form.clientid.trim();
// // //       if (form.username.trim()) 
// // //         payload.username = form.username.trim();
// // //       if (form.password) payload.password = form.password;

// // //       const isEdit = Boolean(editingDevice);
// // //       const isCloudOnly = Boolean(isEdit && !editingDevice?.local_device_id);
// // //       const deviceId = editingDevice?.local_device_id ||
// // //         editingDevice?.tpt_device_id || editingDevice?.id;

// // //       if (isEdit && !deviceId) {
// // //         throw new Error("Device ID is missing — cannot update.");
// // //       }

// // //       const url = isEdit
// // //         ? deviceDetailUrl(deviceId, isCloudOnly)
// // //         : CREATE_DEVICE_URL;
// // //       const method = isEdit ? "PATCH" : "POST";

// // //       const response = await fetch(url, {
// // //         method,
// // //         headers: authHeaders(),
// // //         body: JSON.stringify(payload),
// // //       });

// // //       const result = await response.json().catch(() => ({}));

// // //       if (!response.ok) {
// // //         let message =
// // //           result?.message || result?.detail || `HTTP ${response.status}`;

// // //         if (
// // //           typeof result === "object" &&
// // //           result !== null &&
// // //           !result.message &&
// // //           !result.detail
// // //         ) {
// // //           const errors = Object.entries(result)
// // //             .map(
// // //               ([key, value]) =>
// // //                 `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
// // //             )
// // //             .join(" | ");

// // //           if (errors) message = errors;
// // //         }

// // //         throw new Error(message);
// // //       }


// // //       await fetchDevices();
// // //       setView("list");
// // //       setForm(emptyForm);
// // //       setCreationBranchId("");
// // //       setEditingDevice(null);

// // //       showToast(
// // //         isEdit
// // //           ? "Device updated successfully."
// // //           : "Device created and assigned to the selected branch successfully.",
// // //         "success"
// // //       );
// // //     } catch (err) {
// // //       setFormError(err.message || "Unable to save device.");
// // //     } finally {
// // //       setSaving(false);
// // //     }
// // //   };

// // //   /* =====================================================
// // //      DELETE DEVICE
// // //   ===================================================== */

// // //   const handleDelete = async (device) => {
// // //     const isCloudOnly = !device.local_device_id;
// // //     const deviceId = device.local_device_id || device.tpt_device_id || device.id;

// // //     if (!deviceId) {
// // //       showToast("Device ID is missing — cannot delete.", "error");
// // //       return;
// // //     }

// // //     const key = device.id || device.ac_id;
// // //     setDeletingKey(key);

// // //     try {
// // //       const response = await fetch(deviceDetailUrl(deviceId, isCloudOnly), {
// // //         method: "DELETE",
// // //         headers: authHeaders(),
// // //       });

// // //       // 204 No Content is the norm; anything 2xx is fine.
// // //       if (!response.ok) {
// // //         const result = await response.json().catch(() => ({}));
// // //         throw new Error(
// // //           result?.message ||
// // //             result?.detail ||
// // //             result?.error ||
// // //             `HTTP ${response.status}`
// // //         );
// // //       }

// // //       await fetchDevices();
// // //       showToast("Device deleted successfully.", "success");
// // //     } catch (err) {
// // //       showToast(err.message || "Unable to delete device.", "error");
// // //     } finally {
// // //       setDeletingKey(null);
// // //     }
// // //   };


// // //   const fetchCustomersForAssignment = useCallback(async () => {
// // //     try {
// // //       setCustomersLoading(true);

// // //       const response = await fetch(CLOUD_CUSTOMERS_URL, {
// // //         method: "GET",
// // //         headers: authHeaders(),
// // //         cache: "no-store",
// // //       });

// // //       const result = await response.json().catch(() => ({}));

// // //       if (!response.ok) {
// // //         throw new Error(
// // //           result?.message || result?.detail || `HTTP ${response.status}`
// // //         );
// // //       }

// // //       setCustomers(normalizeList(result));
// // //     } catch (err) {
// // //       setAssignmentError(err.message || "Unable to load customers.");
// // //     } finally {
// // //       setCustomersLoading(false);
// // //     }
// // //   }, []);

// // //   const assignCustomer = async (customer) => {
// // //     if (!selectedDevice) return;

// // //     const customerId =
// // //       customer?.tpt_customer_id ||
// // //       customer?.cloud_customer_id ||
// // //       customer?.cloud_id ||
// // //       customer?.id?.id ||
// // //       customer?.id;
// // //     const localCustomerId = Object.prototype.hasOwnProperty.call(customer || {}, "local_id")
// // //       ? customer.local_id
// // //       : (customer?.local_customer_id ?? customer?.id?.id ?? customer?.id);
// // //     const deviceId = selectedDevice?.tpt_device_id || selectedDevice?.id;
// // //     const localDeviceId = selectedDevice?.local_device_id || selectedDevice?.id;

// // //     if (!customerId) return setAssignmentError("Customer ID is missing.");
// // //     if (!localCustomerId) return setAssignmentError("This 3TP customer is not linked to a local customer record. Create or synchronize the customer first.");
// // //     if (!deviceId || !localDeviceId) return setAssignmentError("Device ID is missing.");

// // //     setAssigning(true);
// // //     setAssignmentError("");

// // //     try {
// // //       const response = await fetch(ASSIGN_CUSTOMER_URL, {
// // //         method: "POST",
// // //         headers: authHeaders(),
// // //         body: JSON.stringify({
// // //           customer_id: customerId,
// // //           tpt_customer_id: customer?.tpt_customer_id || customer?.cloud_customer_id || customer?.cloud_id || "",
// // //           local_customer_id: localCustomerId,
// // //           device_id: deviceId,
// // //           tpt_device_id: selectedDevice?.tpt_device_id || "",
// // //           local_device_id: localDeviceId,
// // //         }),
// // //       });

// // //       const result = await response.json().catch(() => ({}));

// // //       if (!response.ok) {
// // //         throw new Error(
// // //           result?.message ||
// // //             result?.error ||
// // //             result?.detail ||
// // //             `HTTP ${response.status}`
// // //         );
// // //       }

// // //       const wasReassign = Boolean(selectedDevice?.customer_id);

// // //       setShowCustomerModal(false);
// // //       setSelectedDevice(null);
// // //       setCustomerSearch("");

// // //       await fetchDevices();
// // //       showToast(
// // //         result?.data?.sync_error
// // //           ? `Device ${wasReassign ? "reassigned" : "assigned"} to customer locally. Cloud sync needs attention: ${result.data.sync_error}`
// // //           : `Device ${wasReassign ? "reassigned" : "assigned"} to customer successfully.`,
// // //         result?.data?.sync_error ? "warning" : "success"
// // //       );
// // //     } catch (err) {
// // //       setAssignmentError(err.message || "Unable to assign device to customer.");
// // //       showToast(err.message || "Unable to assign device to customer.", "error");
// // //     } finally {
// // //       setAssigning(false);
// // //     }
// // //   };

// // //   // const assignSite = async (site) => {
// // //   //   if (!selectedDevice) return;
// // //   //   const localDeviceId = selectedDevice?.local_device_id || selectedDevice?.id;
// // //   //   const deviceId = selectedDevice?.tpt_device_id || selectedDevice?.id;
// // //   //   // if (!site?.id) return setAssignmentError("Select a valid physical location.");
// // //   //   if (!site.floor) return setAssignmentError("Floor is mandatory. Select a Site linked to a Floor.");
// // //   //   if (!localDeviceId || !deviceId) return setAssignmentError("Device ID is missing.");
// // //   //   setAssigning(true); setAssignmentError("");
// // //   //   try {
// // //   //     const response = await fetch(`${API_BASE}/devices/assign/site/`, {
// // //   //       method: "POST", headers: authHeaders(),
// // //   //       body: JSON.stringify({ site_id: site.id, local_device_id: localDeviceId, device_id: deviceId, tpt_device_id: selectedDevice?.tpt_device_id || "" }),
// // //   //     });
// // //   //     const result = await response.json().catch(() => ({}));
// // //   //     if (!response.ok) throw new Error(result?.message || result?.error || result?.detail || `HTTP ${response.status}`);
// // //   //     const wasReassign = Boolean(selectedDevice?.branch_id || selectedDevice?.branch_name || selectedDevice?.site_id);
// // //   //     setShowBranchModal(false); setSelectedDevice(null); setAssignmentBranch(null); setAssignmentSites([]);
// // //   //     setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
// // //   //     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId(""); setBranchSearch("");
// // //   //     await fetchDevices();
// // //   //     const syncError = result?.data?.sync_error || "";
// // //   //     showToast(syncError ? `Device ${wasReassign ? "reassigned" : "assigned"} locally. 3TP sync needs attention: ${syncError}` : `Device ${wasReassign ? "reassigned" : "assigned"} to ${site.room_name || site.floor_name || site.name} successfully.`, syncError ? "warning" : "success");
// // //   //   } catch (err) {
// // //   //     setAssignmentError(err.message || "Unable to assign device to the selected location.");
// // //   //     showToast(err.message || "Unable to assign device to the selected location.", "error");
// // //   //   } finally { setAssigning(false); }
// // //   // };

// // //   const assignSite = async () => {
// // //     if (!selectedDevice) return;

// // //     if (!assignmentBranch?.id) {
// // //       setAssignmentError("Please select a branch.");
// // //       return;
// // //     }

// // //     if (!assignmentFloorId) {
// // //       setAssignmentError("Floor is mandatory. Please select a floor.");
// // //       return;
// // //     }

// // //     if (assignmentBuildings.length > 0 && !assignmentBuildingId) {
// // //       setAssignmentError("Please select a building.");
// // //       return;
// // //     }

// // //     const selectedFloorRooms = assignmentRooms.filter(
// // //       (room) => String(room.floor) === String(assignmentFloorId)
// // //     );

// // //     if (selectedFloorRooms.length > 0 && !assignmentRoomId) {
// // //       setAssignmentError("Please select a room.");
// // //       return;
// // //     }

// // //     const localDeviceId =
// // //       selectedDevice?.local_device_id || selectedDevice?.id;

// // //     const deviceId =
// // //       selectedDevice?.tpt_device_id || selectedDevice?.id;

// // //     if (!localDeviceId || !deviceId) {
// // //       setAssignmentError("Device ID is missing.");
// // //       return;
// // //     }

// // //     const payload = {
// // //       branch_id: assignmentBranch.id,
// // //       building_id: assignmentBuildingId || null,
// // //       floor_id: assignmentFloorId,
// // //       room_id: assignmentRoomId || null,
// // //       local_device_id: localDeviceId,
// // //       device_id: deviceId,
// // //       tpt_device_id: selectedDevice?.tpt_device_id || "",
// // //     };

// // //     setAssigning(true);
// // //     setAssignmentError("");

// // //     try {
// // //       const response = await fetch(ASSIGN_BRANCH_URL, {
// // //         method: "POST",
// // //         headers: authHeaders(),
// // //         body: JSON.stringify(payload),
// // //       });

// // //       const result = await response.json().catch(() => ({}));

// // //       if (!response.ok) {
// // //         throw new Error(
// // //           result?.message ||
// // //           result?.error ||
// // //           result?.detail ||
// // //           `HTTP ${response.status}`
// // //         );
// // //       }

// // //       const wasReassign = Boolean(
// // //         selectedDevice?.branch_id || selectedDevice?.branch_name
// // //       );

// // //       const locationName =
// // //         assignmentRooms.find(
// // //           (room) => String(room.id) === String(assignmentRoomId)
// // //         )?.name ||
// // //         assignmentFloors.find(
// // //           (floor) => String(floor.id) === String(assignmentFloorId)
// // //         )?.name ||
// // //         assignmentBranch.name;

// // //       setShowBranchModal(false);
// // //       setSelectedDevice(null);
// // //       setAssignmentBranch(null);
// // //       setAssignmentSites([]);
// // //       setAssignmentBuildings([]);
// // //       setAssignmentFloors([]);
// // //       setAssignmentRooms([]);
// // //       setAssignmentBuildingId("");
// // //       setAssignmentFloorId("");
// // //       setAssignmentRoomId("");
// // //       setBranchSearch("");

// // //       await fetchDevices();

// // //       const syncError = result?.data?.sync_error || "";

// // //       showToast(
// // //         syncError
// // //           ? `Device ${wasReassign ? "reassigned" : "assigned"} locally. 3TP sync needs attention: ${syncError}`
// // //           : `Device ${wasReassign ? "reassigned" : "assigned"} to ${locationName} successfully.`,
// // //         syncError ? "warning" : "success"
// // //       );

// // //     } catch (err) {
// // //       setAssignmentError(
// // //         err.message || "Unable to assign device to the selected location."
// // //       );

// // //       showToast(
// // //         err.message || "Unable to assign device to the selected location.",
// // //         "error"
// // //       );
// // //     } finally {
// // //       setAssigning(false);
// // //     }
// // //   };

// // //   const chooseAssignmentBranch = async (branch) => {
// // //     setAssignmentBranch(branch); setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
// // //     await fetchAssignmentSites(branch.id);
// // //   };

// // //   const openCustomerAssignment = async (device) => {
// // //     setSelectedDevice(device);
// // //     setAssignmentError("");
// // //     setCustomerSearch("");
// // //     setShowCustomerModal(true);

// // //     if (!customers.length) await fetchCustomersForAssignment();
// // //   };

// // //   const openBranchAssignment = async (device) => {
// // //     setSelectedDevice(device);
// // //     setAssignmentError("");
// // //     setBranchSearch(""); setAssignmentBranch(null); setAssignmentSites([]);
// // //     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
// // //     setShowBranchModal(true);
// // //     await fetchBranches(device.customer_id);
// // //   };

// // //   const closeCustomerModal = () => {
// // //     setShowCustomerModal(false);
// // //     setSelectedDevice(null);
// // //     setCustomerSearch("");
// // //     setAssignmentError("");
// // //   };

// // //   const closeBranchModal = () => {
// // //     setShowBranchModal(false);
// // //     setSelectedDevice(null);
// // //     setBranchSearch(""); setAssignmentBranch(null); setAssignmentSites([]);
// // //     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
// // //     setAssignmentError("");
// // //   };

// // //   /* =====================================================
// // //      RELAY CONTROL
// // //   ===================================================== */

// // //   const handleRelayControl = async (device, turnOn) => {
// // //     const key = device.id || device.ac_id;
// // //     const deviceId = device.tpt_device_id;

// // //     if (String(device.device_status || "").toUpperCase() !== "ONLINE") {
// // //       setRelayErrors((prev) => ({
// // //         ...prev,
// // //         [key]: "Relay control is disabled because the device is offline.",
// // //       }));
// // //       return;
// // //     }

// // //     const actualRelayState = getRelayValueFromDevice(device) ?? device.relay_state;

// // //     if (actualRelayState === null || actualRelayState === undefined) {
// // //       setRelayErrors((prev) => ({
// // //         ...prev,
// // //         [key]: "Relay state is unknown. Refresh telemetry before controlling this device.",
// // //       }));
// // //       return;
// // //     }
// // //     if (actualRelayState === turnOn) {
// // //       setRelayErrors((prev) => ({ ...prev, [key]: "" }));
// // //       return;
// // //     }
// // //     if (!deviceId) {
// // //       setRelayErrors((prev) => ({ ...prev, [key]: "3TP device ID is missing." }));
// // //       return;
// // //     }

// // //     setRelayLoading((prev) => ({ ...prev, [key]: true }));
// // //     setRelayErrors((prev) => ({ ...prev, [key]: "" }));

// // //     try {
// // //       const response = await fetch(RELAY_CONTROL_URL, {
// // //         method: "POST",
// // //         headers: authHeaders(),
// // //         body: JSON.stringify({
// // //           device_id: deviceId,
// // //           method: "Relay",
// // //           params: turnOn ? 1 : 0,
// // //         }),
// // //       });
// // //       const result = await response.json().catch(() => ({}));
// // //       if (!response.ok) {
// // //         throw new Error(result.message || result.detail || `HTTP ${response.status}`);
// // //       }

// // //       // RPC acceptance is not proof the physical relay changed. Refresh from
// // //       // telemetry; the switch only reflects relay_state from telemetry.
// // //       await fetchDevices();
// // //       showToast(`Relay ${turnOn ? "ON" : "OFF"} command sent. Waiting for device telemetry to confirm.`, "success");
// // //     } catch (err) {
// // //       setRelayErrors((prev) => ({
// // //         ...prev,
// // //         [key]: err.message || "Relay command failed.",
// // //       }));
// // //       showToast(err.message || "Relay command failed.", "error");
// // //     } finally {
// // //       setRelayLoading((prev) => ({ ...prev, [key]: false }));
// // //     }
// // //   };

// // //   /* =====================================================
// // //      FILTERS
// // //   ===================================================== */

// // //   const filteredDevices = useMemo(() => {
// // //     const query = search.trim().toLowerCase();
// // //     if (!query) return devices;

// // //     return devices.filter((device) =>
// // //       [
// // //         device.ac_id,
// // //         device.device_name,
// // //         device.label,
// // //         device.status,
// // //         device.customer_name,
// // //         device.site_name,
// // //         device.site_code,
// // //         device.branch_name,
// // //         device.building_name,
// // //         device.floor_name,
// // //         device.room_name,
// // //         device.state_name,
// // //         device.district_name,
// // //         device.zone_name,
// // //         device.circle_name,
// // //         device.tpt_device_id,
// // //       ]
// // //         .filter(Boolean)
// // //         .some((value) => String(value).toLowerCase().includes(query))
// // //     );
// // //   }, [devices, search]);

// // //   const filteredCustomers = useMemo(() => {
// // //     const query = customerSearch.trim().toLowerCase();
// // //     if (!query) return customers;

// // //     return customers.filter((customer) =>
// // //       [customer.company, customer.name, customer.code, customer.id]
// // //         .filter(Boolean)
// // //         .some((value) => String(value).toLowerCase().includes(query))
// // //     );
// // //   }, [customers, customerSearch]);

// // //   const filteredBranches = useMemo(() => {
// // //     const query = branchSearch.trim().toLowerCase();
// // //     if (!query) return branches;
// // //     return branches.filter((branch) => [
// // //       branch.name, branch.code, branch.customer_name, branch.location_label,
// // //       branch.city_name, branch.taluka_name, branch.division_name, branch.id,
// // //     ].filter(Boolean).some((value) => String(value).toLowerCase().includes(query)));
// // //   }, [branches, branchSearch]);



// // //   /* =====================================================
// // //      INLINE ACTION BUTTON STYLES
// // //   ===================================================== */

// // //   const iconBtnStyle = {
// // //     display: "inline-flex",
// // //     alignItems: "center",
// // //     justifyContent: "center",
// // //     width: 30,
// // //     height: 30,
// // //     padding: 0,
// // //     borderRadius: 6,
// // //     border: "1px solid #e5e7eb",
// // //     background: "#fff",
// // //     cursor: "pointer",
// // //     marginLeft: 6,
// // //     transition: "background .15s, border-color .15s",
// // //   };

// // //   const editBtnStyle = { ...iconBtnStyle, color: "#2563eb" };
// // //   const deleteBtnStyle = { ...iconBtnStyle, color: "#dc2626" };
// // //   const smallEditBtnStyle = {
// // //     ...iconBtnStyle,
// // //     width: 24,
// // //     height: 24,
// // //     marginLeft: 8,
// // //     borderColor: "transparent",
// // //     background: "transparent",
// // //   };

// // //   return (
// // //     <div className="admins-page">
// // //       {toast && (
// // //         <div
// // //           className={`admins-toast ${toast.type === "success" ? "admins-toast-success" : "admins-toast-error"}`}
// // //           role={toast.type === "error" ? "alert" : "status"}
// // //           aria-live={toast.type === "error" ? "assertive" : "polite"}
// // //         >
// // //           <span className="admins-toast-icon" aria-hidden="true">
// // //             {toast.type === "error" ? "✕" : toast.type === "warning" ? "⚠" : "✓"}
// // //           </span>
// // //           <span>{toast.message}</span>
// // //           <button
// // //             type="button"
// // //             aria-label="Dismiss notification"
// // //             onClick={() => setToast(null)}
// // //             style={{
// // //               marginLeft: 6,
// // //               padding: 0,
// // //               border: 0,
// // //               background: "transparent",
// // //               color: "inherit",
// // //               fontSize: 20,
// // //               lineHeight: 1,
// // //               cursor: "pointer",
// // //             }}
// // //           >
// // //             ×
// // //           </button>
// // //         </div>
// // //       )}
// // //       <ol className="admins-stepper">
// // //         <li className={view === "list" ? "active" : "done"}>
// // //           <button type="button" className="step-btn" onClick={backToList}>
// // //             <span className="step-num">1</span>
// // //             Devices
// // //           </button>
// // //         </li>

// // //         <li className={view === "form" ? "active" : ""}>
// // //           <button
// // //             type="button"
// // //             className="step-btn"
// // //             onClick={() => (editingDevice ? null : openCreate())}
// // //           >
// // //             <span className="step-num">2</span>
// // //             {editingDevice ? "Edit Device" : "Add Device"}
// // //           </button>
// // //         </li>
// // //       </ol>

// // //       {/* DEVICE LIST VIEW */}

// // //       {view === "list" ? (
// // //         <>
// // //           <div className="admins-header">
// // //             <div>
// // //               <h1>AC Devices</h1>
// // //               <p>
// // //                 Create devices independently and assign customer or branch
// // //                 separately.
// // //               </p>
// // //             </div>
// // //           </div>

// // //           <div className="admins-toolbar">
// // //             <div style={{ position: "relative", flex: 1 }}>
// // //               {/* <FiSearch
// // //                 style={{
// // //                   position: "absolute",
// // //                   left: 12,
// // //                   top: 12,
// // //                   color: "#9ca3af",
// // //                 }}
// // //               /> */}

// // //               <input
// // //                 className="admins-search"
// // //                 style={{ width: "100%" }}
// // //                 placeholder="Search by AC ID, device, customer or branch..."
// // //                 value={search}
// // //                 onChange={(event) => setSearch(event.target.value)}
// // //               />
// // //             </div>

// // //             <span className="admins-count">
// // //               {filteredDevices.length} of {devices.length} devices
// // //             </span>

// // //             <button
// // //               type="button"
// // //               className="btn-secondary"
// // //               onClick={() => {
// // //                 fetchDevices();
// // //                 fetchCustomers();
// // //               }}
// // //             >
// // //               <FiRefreshCw />
// // //               Refresh
// // //             </button>
// // //           </div>

// // //           {error && <div className="admins-error">{error}</div>}

// // //           <div className="admins-table-card">
// // //              {loading ? (
// // //                 <PageLoader card text="Loading AC devices…" />
// // //               ) : filteredDevices.length === 0 ? (
// // //                 <div className="admins-empty">
// // //                   No AC devices found.
// // //                 </div>
// // //               ) : (
// // //               <table
// // //                 className="admins-table"
// // //                 style={{ tableLayout: "fixed", width: "100%" }}
// // //               >
                
// // //               <colgroup>
// // //                 <col style={{ width: "10%" }} />
// // //                 <col style={{ width: "10%" }} />
// // //                 <col style={{ width: "9%" }} />
// // //                 <col style={{ width: "10%" }} />
// // //                 {canAssignCustomer ? (
// // //                   <col style={{ width: "12%" }} />
// // //                 ) : null}
// // //                 <col style={{ width: "12%" }} />
// // //                 {canAssignCustomer ? <col style={{ width: "10%" }} /> : null}
// // //                 <col style={{ width: canAssignCustomer ? "14%" : "20%" }} />
// // //                 {canAssignCustomer ? (
// // //                   <col style={{ width: "10%" }} />
// // //                 ) : null}
// // //               </colgroup>

// // //                 <thead>
// // //                   <tr>
// // //                     <th>AC ID</th>
// // //                     <th>Device</th>
// // //                     <th>Capacity (Ton)</th>
// // //                     <th>Maintenance Date</th>
// // //                     {canAssignCustomer && <th>Customer</th> }
// // //                     <th>Branch</th>
// // //                     {canAssignCustomer && <th>Device Status</th>}
// // //                     <th>Actions</th>
// // //                     {canAssignCustomer && <th>Relay Control</th> }
// // //                   </tr>
// // //                 </thead>

// // //                 <tbody>
// // //                   {filteredDevices.map((device) => {
// // //                     const key = device.id || device.ac_id;

// // //                     const customer =
// // //                       device.customer_name ||
// // //                       (device.customer_id
// // //                         ? `Customer #${device.customer_id}`
// // //                         : null);

// // //                     const branchLabel =
// // //                       device.branch_name ||
// // //                       device.branch?.name ||
// // //                       (device.branch_id ? `Branch #${device.branch_id}` : null);

// // //                     const relationName = (directValue, relationValue) => {
// // //                       if (directValue !== null && directValue !== undefined && String(directValue).trim()) {
// // //                         return String(directValue).trim();
// // //                       }
// // //                       if (relationValue && typeof relationValue === "object") {
// // //                         return relationValue.name || relationValue.label || relationValue.code || "";
// // //                       }
// // //                       return "";
// // //                     };
// // //                     const physicalHierarchy = [
// // //                       { label: "Building", value: relationName(device.building_name, device.building) },
// // //                       { label: "Floor", value: relationName(device.floor_name, device.floor) },
// // //                       { label: "Room", value: relationName(device.room_name, device.room) },
// // //                     ].filter((item) => item.value);

// // //                     const hasCustomer = Boolean(customer);
// // //                     const hasBranch = Boolean(branchLabel);
// // //                     const isDeleting = deletingKey === key;

// // //                     return (
// // //                       <tr key={key}>
// // //                         <td><strong>{device.ac_id}</strong></td>
// // //                         <td>{device.device_name || "-"}</td>
// // //                         <td>{device.capacity_ton || "-"}</td>
// // //                         <td>{device.last_maintenance_date || "-"}</td>

// // //                         {/* ---------- CUSTOMER ---------- */}
// // //                         {canAssignCustomer && (
// // //                           <td>
// // //                             {hasCustomer ? (
// // //                               <strong>{customer}</strong>
// // //                             ) : (
// // //                               <span className="assignment-unassigned">Unassigned</span>
// // //                             )}
// // //                           </td>
// // //                         )}

// // //                         {/* ---------- BRANCH ---------- */}
// // //                         <td>
// // //                           {hasBranch ? (
// // //                             <div
// // //                               style={{ display: "inline-block", position: "relative" }}
// // //                               onMouseEnter={(event) => {
// // //                                 const rect = event.currentTarget.getBoundingClientRect();
// // //                                 const popupWidth = 280;
// // //                                 const left = Math.max(12, Math.min(rect.left, window.innerWidth - popupWidth - 12));
// // //                                 const estimatedHeight = 190;
// // //                                 const top = rect.bottom + estimatedHeight < window.innerHeight - 12
// // //                                   ? rect.bottom + 8
// // //                                   : Math.max(12, rect.top - estimatedHeight - 8);
// // //                                 setBranchHierarchyPopup({ key, left, top, branchLabel, levels: physicalHierarchy });
// // //                               }}
// // //                               onMouseLeave={() => setBranchHierarchyPopup(null)}
// // //                               onFocus={(event) => {
// // //                                 const rect = event.currentTarget.getBoundingClientRect();
// // //                                 setBranchHierarchyPopup({
// // //                                   key,
// // //                                   left: Math.max(12, Math.min(rect.left, window.innerWidth - 292)),
// // //                                   top: Math.min(rect.bottom + 8, window.innerHeight - 210),
// // //                                   branchLabel,
// // //                                   levels: physicalHierarchy,
// // //                                 });
// // //                               }}
// // //                               onBlur={() => setBranchHierarchyPopup(null)}
// // //                             >
// // //                               <strong
// // //                                 tabIndex={0}
// // //                                 aria-label={`${branchLabel}. Hover or focus to view physical hierarchy`}
// // //                                 style={{ cursor: "pointer", borderBottom: "1px dashed #7b8794" }}
// // //                               >
// // //                                 {branchLabel}
// // //                               </strong>
// // //                               {branchHierarchyPopup?.key === key && (
// // //                                 <div
// // //                                   role="tooltip"
// // //                                   style={{
// // //                                     position: "fixed",
// // //                                     zIndex: 10000,
// // //                                     top: branchHierarchyPopup.top,
// // //                                     left: branchHierarchyPopup.left,
// // //                                     width: 280,
// // //                                     boxSizing: "border-box",
// // //                                     padding: "14px 16px",
// // //                                     background: "#ffffff",
// // //                                     border: "1px solid #dbe3ee",
// // //                                     borderRadius: 10,
// // //                                     boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
// // //                                     color: "#243247",
// // //                                     pointerEvents: "auto",
// // //                                   }}
// // //                                 >
// // //                                   <div style={{ fontSize: 12, color: "#7b8794", fontWeight: 700, marginBottom: 3, textTransform: "uppercase", letterSpacing: ".04em" }}>
// // //                                     Physical hierarchy
// // //                                   </div>
// // //                                   <div style={{ fontWeight: 700, marginBottom: 3, fontSize: 12 }}>{branchHierarchyPopup.branchLabel}</div>
// // //                                   {branchHierarchyPopup.levels.length ? (
// // //                                     <div style={{ display: "grid" }}>
// // //                                       {branchHierarchyPopup.levels.map((item) => (
// // //                                         <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 9, paddingLeft: 5 }}>
// // //                                           <span style={{ color: "#94a3b8" }}></span>
// // //                                           <span style={{ color: "#64748b", minWidth: 68, fontSize: 12 }}>{item.label}</span>
// // //                                           <strong style={{ fontSize: 13, overflowWrap: "anywhere" }}>{item.value}</strong>
// // //                                         </div>
// // //                                       ))}
// // //                                     </div>
// // //                                   ) : (
// // //                                     <div style={{ color: "#94a3b8", fontSize: 13 }}>No building, floor, or room assigned.</div>
// // //                                   )}
// // //                                 </div>
// // //                               )}
// // //                             </div>
// // //                           ) : (
// // //                             <span className="assignment-unassigned">Unassigned</span>
// // //                           )}
// // //                         </td>

// // //                         {canAssignCustomer && (
// // //                           <td>
// // //                             <span
// // //                               className={
// // //                                 device.device_status === "ONLINE"
// // //                                   ? "status-active"
// // //                                   : "status-inactive"
// // //                               }
// // //                             >
// // //                               ● {device.device_status || "OFFLINE"}
// // //                             </span>
// // //                           </td>
// // //                         )}

// // //                         {/* ---------- RELAY + EDIT + DELETE ---------- */}
// // //                         <td>
// // //                           <div
// // //                             className="relay-control"
// // //                             style={{
// // //                               display: "flex",
// // //                               alignItems: "center",
// // //                               flexWrap: "wrap",
// // //                               gap: 6,
// // //                             }}
// // //                           >
// // //                             {canAssignCustomer && (
// // //                               <button
// // //                                 type="button"
// // //                                 title={hasCustomer ? "Change customer" : "Assign customer"}
// // //                                 aria-label={hasCustomer ? "Change customer" : "Assign customer"}
// // //                                 style={editBtnStyle}
// // //                                 onClick={() => openCustomerAssignment(device)}
// // //                                 disabled={isDeleting}
// // //                               >
// // //                                 <FiUserPlus size={16} />
// // //                               </button>
// // //                             )}

// // //                             {/* Assign or change branch */}
// // //                             <button
// // //                               type="button"
// // //                               title={hasBranch ? "Change branch" : "Assign branch"}
// // //                               aria-label={hasBranch ? "Change branch" : "Assign branch"}
// // //                               style={{ ...editBtnStyle, color: "#16a34a" }}
// // //                               onClick={() => openBranchAssignment(device)}
// // //                               disabled={isDeleting}
// // //                             >
// // //                               <FiMapPin size={16} />
// // //                             </button>

// // //                             {/* EDIT */}
// // //                             <button
// // //                               type="button"
// // //                               title="Edit device"
// // //                               aria-label="Edit device"
// // //                               style={editBtnStyle}
// // //                               onClick={() => openEdit(device)}
// // //                               disabled={isDeleting}
// // //                             >
// // //                               <FiEdit2 size={15} />
// // //                             </button>

// // //                             {/* DELETE */}
// // //                             <button
// // //                               type="button"
// // //                               title="Delete device"
// // //                               aria-label="Delete device"
// // //                               style={{
// // //                                 ...deleteBtnStyle,
// // //                                 opacity: isDeleting ? 0.5 : 1,
// // //                               }}
// // //                               onClick={() => setDeleteCandidate(device)}
// // //                               disabled={isDeleting}
// // //                             >
// // //                               <FiTrash2 size={15} />
// // //                             </button>
// // //                           </div>
// // //                         </td>

// // //                         {canAssignCustomer && (
// // //                           <td>
// // //                             <div className="relay-control">
// // //                               <label className="relay-switch" title={
// // //                                 device.device_status !== "ONLINE"
// // //                                   ? "Device is offline. Relay control is disabled."
// // //                                   : device.relay_state === null || device.relay_state === undefined
// // //                                     ? "Relay state unavailable from telemetry"
// // //                                     : `Relay is ${device.relay_state ? "ON" : "OFF"}`
// // //                               }>
// // //                                 <input
// // //                                   type="checkbox"
// // //                                   checked={device.relay_state === true}
// // //                                   disabled={
// // //                                     device.device_status !== "ONLINE" ||
// // //                                     !!relayLoading[key] ||
// // //                                     device.relay_state === null ||
// // //                                     device.relay_state === undefined
// // //                                   }
// // //                                   onChange={(event) => handleRelayControl(device, event.target.checked)}
// // //                                 />
// // //                                 <span className="relay-slider" />
// // //                               </label>
// // //                               <span className={`relay-status ${device.relay_state === true ? "on" : "off"}`}>
// // //                                 {/* {relayLoading[key]
// // //                                   ? "Sending..."
// // //                                   : device.relay_state === null || device.relay_state === undefined
// // //                                   ? "Unknown"
// // //                                   : device.relay_state ? "ON" : "OFF"} */}
// // //                               </span>
// // //                             </div>
// // //                             {relayErrors[key] && (
// // //                               <div className="relay-error">{relayErrors[key]}</div>
// // //                             )}
// // //                           </td>
// // //                         )}
// // //                       </tr>
// // //                     );
// // //                   })}
// // //                 </tbody>
// // //               </table>
// // //             )}
// // //           </div>
// // //         </>
// // //       ) : (
// // //         <div className="admins-panel">
// // //           <div className="admins-panel-header">
// // //             <FiCpu size={22} />
// // //             <div>
// // //               <h2>{editingDevice ? "Edit AC Device" : "Add AC Device"}</h2>
// // //               <p>
// // //                 {editingDevice
// // //                   ? `Updating ${editingDevice.ac_id}. Leave MQTT password blank to keep the current one.`
// // //                   : "Create the device independently, or select a branch to link it directly to the hierarchy."}
// // //               </p>
// // //             </div>
// // //           </div>

// // //           <form className="admins-form" onSubmit={handleSubmit}>
// // //             <div className="form-grid">
// // //               <label>
// // //                 AC ID *
// // //                 <input
// // //                   value={form.ac_id}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       ac_id: event.target.value,
// // //                     }))
// // //                   }
// // //                   placeholder="AC-MH-PUN-001"
// // //                   required
// // //                 />
// // //               </label>

// // //               <label>
// // //                 Device Name *
// // //                 <input
// // //                   value={form.device_name}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       device_name: event.target.value,
// // //                     }))
// // //                   }
// // //                   placeholder="Pune Office AC 01"
// // //                   required
// // //                 />
// // //               </label>

// // //               {!editingDevice && (
// // //                 <label>
// // //                   Assign to Branch *
// // //                   <select
// // //                     className="branch-select"
// // //                     value={creationBranchId}
// // //                     onChange={(event) => setCreationBranchId(event.target.value)}
// // //                     disabled={branchesLoading || saving}
// // //                   >
// // //                     <option value="">{branchesLoading ? "Loading branches..." : "Select a branch"}</option>
// // //                     {branches.map((branch) => (
// // //                       <option key={branch.id} value={branch.id}>
// // //                         {[branch.customer_name, branch.name, branch.location_label].filter(Boolean).join(" — ")}
// // //                       </option>
// // //                     ))}
// // //                   </select>
// // //                   {/* <small>Required: the device will be linked to this branch immediately and will appear in the matching geographical or zonal filters.</small> */}
// // //                 </label>
// // //               )}

// // //               <label>
// // //                 Status *
// // //                 <select
// // //                   value={form.status}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       status: event.target.value,
// // //                     }))
// // //                   }
// // //                 >
// // //                   <option value="OFF">OFF</option>
// // //                   <option value="ON">ON</option>
// // //                 </select>
// // //               </label>

// // //               <label>
// // //                 Capacity (Ton) *
// // //                 <input
// // //                   type="number"
// // //                   min="0.1"
// // //                   step="0.1"
// // //                   value={form.capacity_ton}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       capacity_ton: event.target.value,
// // //                     }))
// // //                   }
// // //                   placeholder="1.5"
// // //                   required
// // //                 />
// // //               </label>

// // //               <label>
// // //                 Installation Date *
// // //                 <input
// // //                   type="date"
// // //                   value={form.installation_date}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       installation_date: event.target.value,
// // //                     }))
// // //                   }
// // //                   required
// // //                 />
// // //               </label>

// // //               <label>
// // //                 Last Maintenance Date
// // //                 <input
// // //                   type="date"
// // //                   value={form.last_maintenance_date}
// // //                   min={form.installation_date || undefined}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       last_maintenance_date: event.target.value,
// // //                     }))
// // //                   }
// // //                 />
// // //               </label>
// // //             </div>

// // //             <details className="ac-comparison-section">
// // //               {/* AC MASTER DATABASE SELECTION */}
// // //               <div className="ac-master-picker">

// // //                 <div className="ac-master-picker-header">
// // //                   <div>
// // //                     <h3>AC Master Database</h3>
// // //                     <p>
// // //                       Select the manufacturer and model to automatically
// // //                       retrieve AC specifications.
// // //                     </p>
// // //                   </div>

// // //                   <span className="ac-master-status">
// // //                     Master Data
// // //                   </span>
// // //                 </div>

// // //                 {acMasterError && (
// // //                   <div className="ac-master-error">
// // //                     {acMasterError}
// // //                   </div>
// // //                 )}

// // //                 <div className="ac-master-picker-grid">

// // //                   <label>
// // //                     AC Brand

// // //                     <select
// // //                       value={acMasterBrandId}
// // //                       disabled={acMasterBrandsLoading || saving}
// // //                       onChange={(event) => {
// // //                         const brandId = event.target.value;

// // //                         setAcMasterBrandId(brandId);
// // //                         setAcMasterModels([]);
// // //                         setAcMasterDetail(null);

// // //                         setForm((previous) => ({
// // //                           ...previous,
// // //                           master_model: "",
// // //                           manufacturer: "",
// // //                           model_number: "",
// // //                           ac_type: "",
// // //                           compressor_technology: "",
// // //                           rated_cooling_capacity_w: "",
// // //                           rated_input_power_w: "",
// // //                           iseer_rating: "",
// // //                           bee_star_rating: "",
// // //                           bee_label_year: "",
// // //                           annual_energy_consumption_kwh: "",
// // //                         }));
// // //                       }}
// // //                     >
// // //                       <option value="">
// // //                         {acMasterBrandsLoading
// // //                           ? "Loading brands..."
// // //                           : "Select AC Brand"}
// // //                       </option>

// // //                       {acMasterBrands.map((brand) => (
// // //                         <option key={brand.id} value={brand.id}>
// // //                           {brand.brand_name}
// // //                         </option>
// // //                       ))}
// // //                     </select>
// // //                   </label>

// // //                   <label>
// // //                     AC Model

// // //                     <select
// // //                       value={form.master_model}
// // //                       disabled={
// // //                         !acMasterBrandId ||
// // //                         acMasterModelsLoading ||
// // //                         saving
// // //                       }
// // //                       onChange={(event) => {
// // //                         setForm((previous) => ({
// // //                           ...previous,
// // //                           master_model: event.target.value,
// // //                         }));
// // //                       }}
// // //                     >
// // //                       <option value="">
// // //                         {!acMasterBrandId
// // //                           ? "Select brand first"
// // //                           : acMasterModelsLoading
// // //                           ? "Loading models..."
// // //                           : "Select AC Model"}
// // //                       </option>

// // //                       {acMasterModels.map((model) => (
// // //                         <option key={model.id} value={model.id}>
// // //                           {model.model_number}
// // //                           {model.model_name
// // //                             ? ` — ${model.model_name}`
// // //                             : ""}
// // //                         </option>
// // //                       ))}
// // //                     </select>
// // //                   </label>

// // //                 </div>

// // //                 {acMasterDetailLoading && (
// // //                   <p className="ac-master-loading">
// // //                     Fetching AC specifications...
// // //                   </p>
// // //                 )}

// // //                 {acMasterDetail && !acMasterDetailLoading && (
// // //                   <div className="ac-master-detail">

// // //                     <h4>
// // //                       <span>✓</span> Model Specifications Retrieved
// // //                     </h4>

// // //                     <div className="ac-master-detail-grid">

// // //                       <div>
// // //                         <small>Brand</small>
// // //                         <strong>{acMasterDetail.brand_name || "-"}</strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>Model Number</small>
// // //                         <strong>{acMasterDetail.model_number || "-"}</strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>AC Type</small>
// // //                         <strong>{acMasterDetail.ac_type || "-"}</strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>Capacity</small>
// // //                         <strong>
// // //                           {acMasterDetail.technical_specs?.capacity_ton ?? "-"} Ton
// // //                         </strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>Cooling Capacity</small>
// // //                         <strong>
// // //                           {acMasterDetail.technical_specs?.cooling_capacity_w ?? "-"} W
// // //                         </strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>Refrigerant</small>
// // //                         <strong>
// // //                           {acMasterDetail.technical_specs?.refrigerant || "-"}
// // //                         </strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>Rated Input Power</small>
// // //                         <strong>
// // //                           {acMasterDetail.power_specs?.rated_input_power_w ?? "-"} W
// // //                         </strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>Rated Voltage</small>
// // //                         <strong>
// // //                           {acMasterDetail.power_specs?.rated_voltage_v ?? "-"} V
// // //                         </strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>Operating Current</small>
// // //                         <strong>
// // //                           {acMasterDetail.technical_specs?.operating_current_a ?? "-"} A
// // //                         </strong>
// // //                       </div>

// // //                       <div>
// // //                         <small>Compressor</small>
// // //                         <strong>
// // //                           {acMasterDetail.technical_specs?.compressor_type || "-"}
// // //                         </strong>
// // //                       </div>

// // //                     </div>
// // //                   </div>
// // //                 )}

// // //               </div>
// // //               <summary>
// // //                 <span>
// // //                   <strong>AC Comparison Specifications</strong>
// // //                   <small>Optional product details used for comparing similar AC units</small>
// // //                 </span>
// // //                 <span className="ac-comparison-badge">Optional</span>
// // //               </summary>

// // //               <div className="form-grid ac-comparison-grid">
// // //                 <label>
// // //                   Manufacturer / Brand
// // //                   <input
// // //                     type="text"
// // //                     value={form.manufacturer}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, manufacturer: event.target.value }))}
// // //                     placeholder="e.g. Daikin, LG, Voltas"
// // //                     maxLength={120}
// // //                   />
// // //                 </label>

// // //                 <label>
// // //                   Model Number
// // //                   <input
// // //                     type="text"
// // //                     value={form.model_number}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, model_number: event.target.value }))}
// // //                     placeholder="e.g. FTKM50"
// // //                     maxLength={120}
// // //                   />
// // //                 </label>

// // //                 <label>
// // //                   AC Type
// // //                   <select
// // //                     value={form.ac_type}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, ac_type: event.target.value }))}
// // //                   >
// // //                     <option value="">Select AC type</option>
// // //                     <option value="SPLIT">Split</option>
// // //                     <option value="WINDOW">Window</option>
// // //                     <option value="CASSETTE">Cassette</option>
// // //                     <option value="DUCTABLE">Ductable</option>
// // //                     <option value="PORTABLE">Portable</option>
// // //                     <option value="CENTRAL">Central</option>
// // //                     <option value="OTHER">Other</option>
// // //                   </select>
// // //                 </label>

// // //                 <label>
// // //                   Compressor Technology
// // //                   <select
// // //                     value={form.compressor_technology}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, compressor_technology: event.target.value }))}
// // //                   >
// // //                     <option value="">Select technology</option>
// // //                     <option value="INVERTER">Inverter</option>
// // //                     <option value="NON_INVERTER">Non-inverter</option>
// // //                   </select>
// // //                 </label>

// // //                 <label>
// // //                   Rated Cooling Capacity (W)
// // //                   <input
// // //                     type="number"
// // //                     min="0"
// // //                     step="any"
// // //                     value={form.rated_cooling_capacity_w}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, rated_cooling_capacity_w: event.target.value }))}
// // //                     placeholder="e.g. 5000"
// // //                   />
// // //                 </label>

// // //                 <label>
// // //                   Rated Input Power (W)
// // //                   <input
// // //                     type="number"
// // //                     min="0"
// // //                     step="any"
// // //                     value={form.rated_input_power_w}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, rated_input_power_w: event.target.value }))}
// // //                     placeholder="e.g. 1500"
// // //                   />
// // //                 </label>

// // //                 <label>
// // //                   ISEER Rating
// // //                   <input
// // //                     type="number"
// // //                     min="0"
// // //                     step="0.01"
// // //                     value={form.iseer_rating}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, iseer_rating: event.target.value }))}
// // //                     placeholder="e.g. 4.5"
// // //                   />
// // //                 </label>

// // //                 <div className="bee-rating-field" role="group" aria-labelledby="bee-rating-label">
// // //                   <span id="bee-rating-label" className="bee-rating-label">BEE Star Rating</span>
// // //                   <div className="bee-star-picker" role="radiogroup" aria-label="BEE star rating">
// // //                     {[1, 2, 3, 4, 5].map((rating) => {
// // //                       const selectedRating = Number(form.bee_star_rating) || 0;
// // //                       const isSelected = selectedRating === rating;
// // //                       const isFilled = rating <= selectedRating;
// // //                       return (
// // //                         <button
// // //                           key={rating}
// // //                           type="button"
// // //                           className={`bee-star-button${isFilled ? " is-filled" : ""}`}
// // //                           role="radio"
// // //                           aria-checked={isSelected}
// // //                           aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
// // //                           title={`${rating} ${rating === 1 ? "star" : "stars"}`}
// // //                           onClick={() => setForm((previous) => ({ ...previous, bee_star_rating: String(rating) }))}
// // //                         >
// // //                           {isFilled ? "★" : "☆"}
// // //                         </button>
// // //                       );
// // //                     })}
// // //                   </div>
// // //                   <small className="bee-rating-hint">
// // //                     {form.bee_star_rating
// // //                       ? `${form.bee_star_rating} out of 5 stars selected`
// // //                       : "Click a star to select the BEE rating."}
// // //                   </small>
// // //                 </div>

// // //                 <label>
// // //                   BEE Label Validity Year
// // //                   <input
// // //                     type="number"
// // //                     min="2000"
// // //                     max="2100"
// // //                     step="1"
// // //                     value={form.bee_label_year}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, bee_label_year: event.target.value }))}
// // //                     placeholder="e.g. 2026"
// // //                   />
// // //                 </label>

// // //                 <label>
// // //                   Annual Energy Consumption (kWh)
// // //                   <input
// // //                     type="number"
// // //                     min="0"
// // //                     step="any"
// // //                     value={form.annual_energy_consumption_kwh}
// // //                     onChange={(event) => setForm((previous) => ({ ...previous, annual_energy_consumption_kwh: event.target.value }))}
// // //                     placeholder="e.g. 840"
// // //                   />
// // //                 </label>
// // //               </div>
// // //             </details>

// // //             <div className="assign-card" style={{ marginTop: 20 }}>
// // //               <div className="admins-panel-header">
// // //                 <FiCheckCircle />
// // //                 <div>
// // //                   <p>
// // //                     {editingDevice
// // //                       ? "Customer and Site assignments are edited from the device list."
// // //                       : "This operation only creates the device. Customer and Site are assigned separately from the device list."}
// // //                   </p>
// // //                 </div>
// // //               </div>
// // //             </div>

// // //             {/* ---- MQTT Credentials ---- */}
// // //             <div className="admins-panel-header" style={{ marginTop: 20 }}>
// // //               <div>
// // //                 <p>MQTT Credentials</p>
// // //               </div>
// // //             </div>

// // //             <div className="form-grid">
// // //               <label>
// // //                 MQTT Client ID {editingDevice ? "" : "*"}
// // //                 <input
// // //                   type="text"
// // //                   value={form.clientid}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       clientid: event.target.value,
// // //                     }))
// // //                   }
// // //                   placeholder="AC-MH-PUN-001"
// // //                   autoComplete="off"
// // //                   required={!editingDevice}
// // //                 />
// // //               </label>

// // //               <label>
// // //                 MQTT Username {editingDevice ? "" : "*"}
// // //                 <input
// // //                   type="text"
// // //                   value={form.username}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       username: event.target.value,
// // //                     }))
// // //                   }
// // //                   placeholder="Enter MQTT username"
// // //                   autoComplete="off"
// // //                   required={!editingDevice}
// // //                 />
// // //               </label>

// // //               <label>
// // //                 MQTT Password{" "}
// // //                 {editingDevice ? "(leave blank to keep)" : "*"}
// // //                 <input
// // //                   type="password"
// // //                   value={form.password}
// // //                   onChange={(event) =>
// // //                     setForm((previous) => ({
// // //                       ...previous,
// // //                       password: event.target.value,
// // //                     }))
// // //                   }
// // //                   placeholder={
// // //                     editingDevice
// // //                       ? "Leave blank to keep current password"
// // //                       : "Enter MQTT password"
// // //                   }
// // //                   autoComplete="new-password"
// // //                   required={!editingDevice}
// // //                 />
// // //               </label>
// // //             </div>

// // //             {formError && <div className="form-error">{formError}</div>}

// // //             <div className="panel-actions">
// // //               <button
// // //                 type="button"
// // //                 className="btn-secondary"
// // //                 onClick={backToList}
// // //                 disabled={saving}
// // //               >
// // //                 Cancel
// // //               </button>

// // //               <button
// // //                 type="submit"
// // //                 className="btn-primary"
// // //                 disabled={saving}
// // //               >
// // //                 {saving
// // //                   ? editingDevice
// // //                     ? "Updating..."
// // //                     : "Creating..."
// // //                   : editingDevice
// // //                   ? "Update Device"
// // //                   : "Create Device"}
// // //               </button>
// // //             </div>
// // //           </form>
// // //         </div>
// // //       )}

      
// // //       {/* DELETE CONFIRMATION MODAL */}
// // //       {deleteCandidate && (
// // //         <div
// // //           className="admins-modal-overlay"
// // //           onClick={() => {
// // //             if (!deletingKey) setDeleteCandidate(null);
// // //           }}
// // //         >
// // //           <div
// // //             className="admins-modal"
// // //             role="alertdialog"
// // //             aria-modal="true"
// // //             aria-labelledby="delete-device-title"
// // //             aria-describedby="delete-device-description"
// // //             onClick={(event) => event.stopPropagation()}
// // //           >
// // //             <div className="admins-modal-header">
// // //               <FiTrash2 size={20} color="#dc2626" />
// // //               <h3 id="delete-device-title">Delete AC device?</h3>
// // //             </div>

// // //             <div className="admins-modal-body">
// // //               <p>
// // //                 Are you sure you want to delete{" "}
// // //                 <strong>{deleteCandidate.ac_id}</strong>
// // //                 {deleteCandidate.device_name
// // //                   ? ` (${deleteCandidate.device_name})`
// // //                   : ""}
// // //                 ?
// // //               </p>
// // //               <p className="admins-modal-warning">
// // //                 This action cannot be undone.
// // //               </p>
// // //             </div>

// // //             <div className="admins-modal-actions">
// // //               <button
// // //                 type="button"
// // //                 className="btn-secondary"
// // //                 onClick={() => setDeleteCandidate(null)}
// // //                 disabled={Boolean(deletingKey)}
// // //               >
// // //                 Cancel
// // //               </button>
// // //               <button
// // //                 type="button"
// // //                 className="btn-danger"
// // //                 onClick={async () => {
// // //                   const device = deleteCandidate;
// // //                   if (!device) return;
// // //                   await handleDelete(device);
// // //                   setDeleteCandidate(null);
// // //                 }}
// // //                 disabled={Boolean(deletingKey)}
// // //               >
// // //                 {deletingKey ? "Deleting..." : "Delete device"}
// // //               </button>
// // //             </div>
// // //           </div>
// // //         </div>
// // //       )}

// // //       {/* CUSTOMER ASSIGNMENT MODAL */}
// // //       {showCustomerModal && selectedDevice && (
// // //         <div className="assignment-modal-overlay" onClick={closeCustomerModal}>
// // //           <div
// // //             className="assignment-modal"
// // //             onClick={(event) => event.stopPropagation()}
// // //           >
// // //             <div
// // //               className="admins-panel-header"
// // //               style={{ justifyContent: "space-between" }}
// // //             >
// // //               <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
// // //                 <FiUserPlus />
// // //                 <div>
// // //                   <h2>
// // //                     {selectedDevice.customer_id
// // //                       ? "Change Customer"
// // //                       : "Assign Customer"}
// // //                   </h2>
// // //                   <p>
// // //                     Device: <strong>{selectedDevice.ac_id}</strong>
// // //                   </p>
// // //                 </div>
// // //               </div>

// // //               <button
// // //                 type="button"
// // //                 className="btn-secondary"
// // //                 onClick={closeCustomerModal}
// // //               >
// // //                 <FiX />
// // //               </button>
// // //             </div>

// // //             <div className="assign-card" style={{ marginTop: 18 }}>
// // //               <div className="assign-row">
// // //                 <span className="assign-label">AC ID</span>
// // //                 <span className="assign-value">{selectedDevice.ac_id}</span>
// // //               </div>

// // //               <div className="assign-row">
// // //                 <span className="assign-label">Device</span>
// // //                 <span className="assign-value">
// // //                   {selectedDevice.device_name || "—"}
// // //                 </span>
// // //               </div>

// // //               <div className="assign-row">
// // //                 <span className="assign-label">Customer</span>
// // //                 <span className="assign-value">
// // //                   {selectedDevice.customer_name || "Not assigned"}
// // //                 </span>
// // //               </div>

// // //               <div className="assign-row">
// // //                 <span className="assign-label">Branch</span>
// // //                 <span className="assign-value">
// // //                   {selectedDevice.branch_name || "Not assigned"}
// // //                 </span>
// // //               </div>
// // //             </div>

// // //             <div style={{ marginTop: 20 }}>
// // //               <label>
// // //                 Search Customer
// // //                 <input
// // //                   value={customerSearch}
// // //                   onChange={(event) => setCustomerSearch(event.target.value)}
// // //                   placeholder="Search customer..."
// // //                 />
// // //               </label>

// // //               <div
// // //                 style={{ marginTop: 12, maxHeight: 260, overflowY: "auto" }}
// // //               >
// // //                 {customersLoading ? (
// // //                   <div className="admins-loading">Loading customers...</div>
// // //                 ) : filteredCustomers.length === 0 ? (
// // //                   <div className="admins-empty">No customers found.</div>
// // //                 ) : (
// // //                   filteredCustomers.map((customer) => (
// // //                     <button
// // //                       key={
// // //                         customer.tpt_customer_id ||
// // //                         customer.cloud_customer_id ||
// // //                         customer.id?.id ||
// // //                         customerLabel(customer)
// // //                       }
// // //                       type="button"
// // //                       className="btn-secondary"
// // //                       style={{
// // //                         width: "100%",
// // //                         justifyContent: "space-between",
// // //                         marginBottom: 8,
// // //                       }}
// // //                       onClick={() => assignCustomer(customer)}
// // //                       disabled={assigning || (Object.prototype.hasOwnProperty.call(customer || {}, "local_id") && !customer.local_id)}
// // //                       title={Object.prototype.hasOwnProperty.call(customer || {}, "local_id") && !customer.local_id ? "This customer has no local record yet" : "Assign device to customer"}
// // //                     >
// // //                       <span>{customerLabel(customer)}</span>
// // //                       <FiUserPlus />
// // //                     </button>
// // //                   ))
// // //                 )}
// // //               </div>
// // //             </div>

// // //             {assignmentError && (
// // //               <div className="form-error" style={{ marginTop: 15 }}>
// // //                 {assignmentError}
// // //               </div>
// // //             )}

// // //             <div className="panel-actions">
// // //               <button
// // //                 type="button"
// // //                 className="btn-secondary"
// // //                 onClick={closeCustomerModal}
// // //                 disabled={assigning}
// // //               >
// // //                 Cancel
// // //               </button>
// // //             </div>
// // //           </div>
// // //         </div>
// // //       )}

// // //       {/* PHYSICAL LOCATION ASSIGNMENT MODAL */}
// // //       {showBranchModal && selectedDevice && (
// // //         <div className="assignment-modal-overlay" onClick={closeBranchModal}>
// // //           <div className="assignment-modal" onClick={(event) => event.stopPropagation()}>
// // //             <div className="admins-panel-header" style={{ justifyContent: "space-between" }}>
// // //               <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
// // //                 <FiMapPin />
// // //                 <div>
// // //                   <h2>{selectedDevice.branch_id || selectedDevice.branch_name ? "Change Device Location" : "Assign Device Location"}</h2>
// // //                   <p>Device: <strong>{selectedDevice.ac_id}</strong></p>
// // //                 </div>
// // //               </div>
// // //               <button type="button" className="btn-secondary" onClick={closeBranchModal}>
// // //                 <FiX />
// // //               </button>
// // //             </div>

// // //             <div className="assign-card" style={{ marginTop: 18 }}>
// // //               <div className="assign-row">
// // //                 <span className="assign-label">AC ID</span>
// // //                 <span className="assign-value">{selectedDevice.ac_id}</span>
// // //               </div>
// // //               <div className="assign-row">
// // //                 <span className="assign-label">Device</span>
// // //                 <span className="assign-value">{selectedDevice.device_name || "—"}</span>
// // //               </div>
// // //               <div className="assign-row">
// // //                 <span className="assign-label">Customer</span>
// // //                 <span className="assign-value">{selectedDevice.customer_name || "Not assigned (will follow selected branch customer)"}</span>
// // //               </div>
// // //               <div className="assign-row">
// // //                 <span className="assign-label">Current Location</span>
// // //                 <span className="assign-value">{[selectedDevice.branch_name, selectedDevice.building_name, selectedDevice.floor_name, selectedDevice.room_name].filter(Boolean).join(" › ") || "Not assigned"}</span>
// // //               </div>
// // //             </div>

// // //             <div style={{ marginTop: 20 }}>
// // //               {!assignmentBranch ? (
// // //                 <>
// // //                   <label>Search Branch
// // //                     <input value={branchSearch} onChange={(event) => setBranchSearch(event.target.value)} placeholder="Search branch, code, or location..." />
// // //                   </label>
// // //                   <div className="site-assignment-list">
// // //                     {branchesLoading ? <div className="admins-loading">Loading branches...</div> : filteredBranches.length === 0 ? <div className="admins-empty">No accessible branches found.</div> : filteredBranches.map((branch) => (
// // //                       <button key={branch.id} type="button" className="site-assignment-item" onClick={() => chooseAssignmentBranch(branch)} disabled={assigning}>
// // //                         <div className="site-assignment-info"><strong>{branch.name}</strong><small>{[branch.customer_name, branch.location_label].filter(Boolean).join(" · ") || branch.code || "Branch"}</small>{branch.code && <small>Code: {branch.code}</small>}</div>
// // //                         <div className="site-assignment-action">Select <FiMapPin /></div>
// // //                       </button>
// // //                     ))}
// // //                   </div>
// // //                 </>
// // //               ) : (
// // //                 <>
// // //                   <div className="assign-row" style={{ marginBottom: 14 }}>
// // //                     <span className="assign-label">Selected Branch</span>
// // //                     <span className="assign-value">{assignmentBranch.name}</span>
// // //                     <button type="button" className="btn-secondary" 
// // //                       onClick={() => { 
// // //                         setAssignmentBranch(null); 
// // //                         setAssignmentSites([]);
// // //                         setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
// // //                         setAssignmentBuildingId(""); 
// // //                         setAssignmentFloorId(""); 
// // //                         setAssignmentRoomId(""); 
// // //                       }} 
// // //                       disabled={assigning}>Change</button>
// // //                   </div>
// // //                   {sitesLoading 
// // //                     ? <div className="admins-loading">Loading physical locations...</div> 
// // //                     : assignmentBuildings.length === 0 && assignmentFloors.length === 0 ? 
// // //                     (
// // //                       <div className="admins-empty">
// // //                         No Buildings or Floors found for this branch.
// // //                         Please configure the physical hierarchy in Locations first.
// // //                       </div>
// // //                     ) : (() => {
// // //                       // Physical dropdowns are loaded from their own database APIs, not inferred from Sites.
// // //                       const hasBuilding = assignmentBuildings.length > 0;
// // //                       const buildings = assignmentBuildings;
// // //                       const floors = assignmentFloors.filter((floor) =>
// // //                         !hasBuilding || String(floor.building || "") === assignmentBuildingId
// // //                       );
// // //                       const rooms = assignmentRooms.filter((room) =>
// // //                         String(room.floor || "") === assignmentFloorId
// // //                       );
// // //                       const hasRoom = rooms.length > 0;
                      

// // //                       return <div style={{ display: "grid", gap: 14 }}>
                      
// // //                       {hasBuilding && 
// // //                         <label>Building 
// // //                             <span style={{ color: "#dc2626" }}>*</span>
// // //                             <select value={assignmentBuildingId} 
// // //                               onChange={(event) => { 
// // //                                 setAssignmentBuildingId(event.target.value); 
// // //                                 setAssignmentFloorId(""); 
// // //                                 setAssignmentRoomId(""); }}
// // //                               >
// // //                                 <option value="">Select Building</option>
// // //                                 {buildings.map((item) => 
// // //                                   <option key={item.id} value={item.id}>
// // //                                     {item.name}
// // //                                   </option>
// // //                                 )}
// // //                             </select>
// // //                         </label>
// // //                       }

// // //                       <label>Floor 
// // //                         <span style={{ color: "#dc2626" }}>*</span>
// // //                         <select 
// // //                           value={assignmentFloorId} 
// // //                           onChange={(event) => { 
// // //                             setAssignmentFloorId(event.target.value); 
// // //                             setAssignmentRoomId(""); 
// // //                           }} 
// // //                           disabled={hasBuilding && !assignmentBuildingId}>
// // //                             <option value="">Select Floor (mandatory)</option>
// // //                             {floors.map((item) => 
// // //                               <option key={item.id} value={item.id}>
// // //                                 {item.name}
// // //                               </option>
// // //                             )}
// // //                         </select>
// // //                       </label>
                      
// // //                       {hasRoom && 
// // //                         <label>Room 
// // //                           <span style={{ color: "#dc2626" }}>*</span>
// // //                           <select value={assignmentRoomId} 
// // //                             onChange={(event) => setAssignmentRoomId(event.target.value)} 
// // //                             disabled={!assignmentFloorId}
// // //                           >
// // //                             <option value="">Select Room</option>
// // //                             {rooms.map((item) => 
// // //                               <option key={item.id} value={item.id}>
// // //                                 {item.name}
// // //                               </option>
// // //                             )}
// // //                           </select>
// // //                         </label>
// // //                       }
// // //                       <button
// // //                         type="button"
// // //                         className="btn-primary"
// // //                         onClick={assignSite}
// // //                         disabled={
// // //                           assigning ||
// // //                           !assignmentFloorId ||
// // //                           (assignmentBuildings.length > 0 && !assignmentBuildingId) ||
// // //                           (
// // //                             assignmentRooms.some(
// // //                               (room) => String(room.floor) === String(assignmentFloorId)
// // //                             ) && !assignmentRoomId
// // //                           )
// // //                         }
// // //                       >
// // //                         {assigning
// // //                           ? "Assigning..."
// // //                           : `Assign Device to ${
// // //                               assignmentRoomId ? "Room" : "Floor"
// // //                             }`}
// // //                       </button>
// // //                       {/* {!targetSite && assignmentFloorId && (!hasRoom || assignmentRoomId) && 
// // //                         <small className="form-error">No matching Site record exists for this physical location. Create its Site record before assigning the device.</small>
// // //                       } */}
// // //                       </div>;
// // //                     })()
// // //                   }
// // //                 </>
// // //               )}
// // //             </div>

// // //             {assignmentError && <div className="form-error" style={{ marginTop: 15 }}>{assignmentError}</div>}
// // //             <div className="panel-actions">
// // //               <button type="button" className="btn-secondary" onClick={closeBranchModal} disabled={assigning}>Cancel</button>
// // //             </div>
// // //           </div>
// // //         </div>
// // //       )}

// // //     </div>
// // //   );
// // // }

// // // export default ACCreation;


// // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // import PageLoader from "../Layout/PageLoader";
// // import {
// //   FiCheckCircle,
// //   FiCpu,
// //   FiRefreshCw,
// //   FiSearch,
// //   FiUserPlus,
// //   FiMapPin,
// //   FiX,
// //   FiEdit2,
// //   FiTrash2,
// // } from "react-icons/fi";
// // import { useAuth } from "../Layout/AuthContext";
// // import "./AdminCreation.css";
// // import AddDevicesWizard from "./AddDevicesWizard";

// // const API_BASE = (
// //   import.meta.env.VITE_API_BASE_URL ||
// //   `http://${window.location.hostname}:8000/api`
// // ).replace(/\/$/, "");

// // const DEVICES_URL = `${API_BASE}/devices/`;
// // const CREATE_DEVICE_URL = `${API_BASE}/devices/create/`;
// // const ASSIGN_CUSTOMER_URL = `${API_BASE}/devices/assign/customer/`;
// // const ASSIGN_BRANCH_URL = `${API_BASE}/devices/assign/branch/`;
// // const RELAY_CONTROL_URL = `${API_BASE}/devices/relay/`;
// // const TELEMETRY_URL = `${API_BASE}/ac-data/`;
// // const CUSTOMERS_URL = `${API_BASE}/customers/`;
// // const CLOUD_CUSTOMERS_URL = `${API_BASE}/cloud/customers/`;
// // const BRANCHES_URL = `${API_BASE}/branches/`;
// // const SITES_URL = `${API_BASE}/sites/`;
// // const AC_MASTER_BRANDS_URL = `${API_BASE}/ac-master/brands/`;
// // const AC_MASTER_MODELS_URL = `${API_BASE}/ac-master/models/`;

// // const deviceDetailUrl = (deviceId, cloudOnly = false) =>
// //   cloudOnly
// //     ? `${API_BASE}/devices/cloud/${encodeURIComponent(deviceId)}/`
// //     : `${API_BASE}/devices/${encodeURIComponent(deviceId)}/`;

// // const branchesUrlFor = (customerId) => {
// //   const url = new URL(BRANCHES_URL);
// //   if (customerId) url.searchParams.set("customer", String(customerId));
// //   return url.toString();
// // };

// // const getToken = () =>
// //   localStorage.getItem("token") ||
// //   localStorage.getItem("authToken") ||
// //   localStorage.getItem("access_token") ||
// //   localStorage.getItem("accessToken") ||
// //   "";

// // const authHeaders = () => {
// //   const token = getToken();
// //   return {
// //     "Content-Type": "application/json",
// //     ...(token ? { Authorization: `Bearer ${token}` } : {}),
// //   };
// // };

// // const normalizeList = (response) =>
// //   Array.isArray(response)
// //     ? response
// //     : Array.isArray(response?.data)
// //     ? response.data
// //     : Array.isArray(response?.results)
// //     ? response.results
// //     : [];

// // const parseTelemetryValue = (record) => {
// //   let value = record?.value ?? record?.telemetry ?? record?.data ?? record;
// //   if (typeof value === "string") {
// //     try { value = JSON.parse(value); } catch { return null; }
// //   }
// //   return value && typeof value === "object" ? value : null;
// // };

// // const asRelayBoolean = (value) => {
// //   if (value === true || value === 1 || value === "1") return true;
// //   if (value === false || value === 0 || value === "0") return false;
// //   if (typeof value === "string") {
// //     const normalized = value.trim().toLowerCase();
// //     if (["on", "true", "active", "high"].includes(normalized)) return true;
// //     if (["off", "false", "inactive", "low"].includes(normalized)) return false;
// //   }
// //   return null;
// // };

// // const getRelayValueFromDevice = (device) => {
// //   const candidates = [
// //     device?.relay_state, device?.relayState, device?.relay,
// //     device?.telemetry?.relay, device?.telemetry?.relay_state,
// //     device?.latest_telemetry?.relay, device?.latest_telemetry?.relay_state,
// //   ];
// //   for (const candidate of candidates) {
// //     const parsed = asRelayBoolean(candidate);
// //     if (parsed !== null) return parsed;
// //   }
// //   for (const source of [device?.value, device?.data]) {
// //     const parsedSource = parseTelemetryValue({ value: source });
// //     if (parsedSource) {
// //       const parsed = asRelayBoolean(parsedSource.relay ?? parsedSource.relay_state);
// //       if (parsed !== null) return parsed;
// //     }
// //   }
// //   return null;
// // };

// // const collectTelemetryRecords = (payload) => {
// //   if (Array.isArray(payload)) return payload;
// //   if (!payload || typeof payload !== "object") return [];
// //   for (const key of ["data", "results", "records", "telemetry", "items"]) {
// //     if (Array.isArray(payload[key])) return payload[key];
// //   }
// //   if (payload.value !== undefined || payload.relay !== undefined) return [payload];
// //   return [];
// // };


// // const customerLabel = (customer) =>
// //   customer
// //     ? customer.company ||
// //       customer.title ||
// //       customer.name ||
// //       customer.code ||
// //       `Customer #${customer.id}`
// //     : "—";

// // const emptyForm = {
// //   ac_id: "",
// //   device_name: "",
// //   status: "OFF",
// //   capacity_ton: "",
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
// //   installation_date: "",
// //   last_maintenance_date: "",
// //   clientid: "",
// //   username: "",
// //   password: "",
// //   master_model: "",
// // };


// // function ACCreation() {
// //   const { user } = useAuth();
// //   const canAssignCustomer = user?.role === "ORG_SUPER_ADMIN";

// //   /* ---------- state ---------- */
// //   const [view, setView] = useState("list");
// //   const [devices, setDevices] = useState([]);
// //   const [customers, setCustomers] = useState([]);
// //   const [branches, setBranches] = useState([]);
// //   const [creationBranchId, setCreationBranchId] = useState("");

// //   const [form, setForm] = useState(emptyForm);
// //   const [editingDevice, setEditingDevice] = useState(null); // null = create mode
// //   const [search, setSearch] = useState("");
// //   const [branchHierarchyPopup, setBranchHierarchyPopup] = useState(null);

// //   const [loading, setLoading] = useState(true);
// //   const [customersLoading, setCustomersLoading] = useState(false);
// //   const [saving, setSaving] = useState(false);
// //   const [deletingKey, setDeletingKey] = useState(null); // row key while deleting
// //   const [deleteCandidate, setDeleteCandidate] = useState(null);

// //   const [error, setError] = useState("");
// //   const [formError, setFormError] = useState("");

// //   const [showCustomerModal, setShowCustomerModal] = useState(false);
// //   const [showBranchModal, setShowBranchModal] = useState(false);
// //   const [selectedDevice, setSelectedDevice] = useState(null);
// //   const [customerSearch, setCustomerSearch] = useState("");
// //   const [branchSearch, setBranchSearch] = useState("");
// //   const [branchesLoading, setBranchesLoading] = useState(false);
// //   const [assignmentBranch, setAssignmentBranch] = useState(null);
// //   const [assignmentSites, setAssignmentSites] = useState([]);
// //   const [assignmentBuildings, setAssignmentBuildings] = useState([]);
// //   const [assignmentFloors, setAssignmentFloors] = useState([]);
// //   const [assignmentRooms, setAssignmentRooms] = useState([]);
// //   const [sitesLoading, setSitesLoading] = useState(false);
// //   const [assignmentBuildingId, setAssignmentBuildingId] = useState("");
// //   const [assignmentFloorId, setAssignmentFloorId] = useState("");
// //   const [assignmentRoomId, setAssignmentRoomId] = useState("");
// //   const [assigning, setAssigning] = useState(false);
// //   const [assignmentError, setAssignmentError] = useState("");

// //   const [relayLoading, setRelayLoading] = useState({});
// //   const [relayErrors, setRelayErrors] = useState({});
// //   const [toast, setToast] = useState(null);

// //   // AC Master Database
// //   const [acMasterBrands, setAcMasterBrands] = useState([]);
// //   const [acMasterModels, setAcMasterModels] = useState([]);
// //   const [acMasterBrandId, setAcMasterBrandId] = useState("");
// //   const [acMasterDetail, setAcMasterDetail] = useState(null);

// //   const [acMasterBrandsLoading, setAcMasterBrandsLoading] = useState(false);
// //   const [acMasterModelsLoading, setAcMasterModelsLoading] = useState(false);
// //   const [acMasterDetailLoading, setAcMasterDetailLoading] = useState(false);
// //   const [acMasterError, setAcMasterError] = useState("");

// //   const showToast = useCallback((message, type = "success") => {
// //     setToast({ message, type });
// //     window.clearTimeout(showToast.timer);
// //     showToast.timer = window.setTimeout(() => setToast(null), 3500);
// //   }, []);

// //   /* =====================================================
// //      FETCHERS
// //   ===================================================== */

// //   const fetchDevices = useCallback(async ({ silent = false } = {}) => {
// //     try {
// //       if (!silent) {
// //         setLoading(true);
// //         setError("");
// //       }

// //       const [devicesResponse, telemetryResponse] = await Promise.all([
// //         fetch(DEVICES_URL, {
// //           method: "GET",
// //           headers: authHeaders(),
// //           cache: "no-store",
// //         }),
// //         fetch(TELEMETRY_URL, {
// //           method: "GET",
// //           headers: authHeaders(),
// //           cache: "no-store",
// //         }).catch(() => null),
// //       ]);

// //       const deviceResult = await devicesResponse.json().catch(() => ({}));
// //       if (!devicesResponse.ok) {
// //         throw new Error(
// //           deviceResult?.message || deviceResult?.detail || `HTTP ${devicesResponse.status}`
// //         );
// //       }

// //       let telemetryRecords = [];
// //       if (telemetryResponse?.ok) {
// //         const telemetryPayload = await telemetryResponse.json().catch(() => ({}));
// //         telemetryRecords = collectTelemetryRecords(telemetryPayload).map((record) => {
// //           const value = parseTelemetryValue(record);
// //           return { record, value };
// //         }).filter((item) => item.value);
// //       }

// //       const telemetryByAcId = new Map();
// //       const telemetryByDeviceId = new Map();
// //       const statusByAcId = new Map();
// //       const statusByDeviceId = new Map();

// //       telemetryRecords.forEach(({ record, value }) => {
// //         const acId = value.ac_id ?? record?.ac_id;
// //         const deviceId = value.tpt_device_id ?? value.device_id ?? record?.device_id;
// //         const relay = asRelayBoolean(value.relay ?? value.relay_state ?? value.relayState);
// //         const deviceStatus = String(
// //           value.device_status ?? value.status ??
// //           record?.device_status ?? record?.status ?? ""
// //         ).trim().toUpperCase();

// //         if (relay !== null) {
// //           if (acId != null) telemetryByAcId.set(String(acId), relay);
// //           if (deviceId != null) telemetryByDeviceId.set(String(deviceId), relay);
// //         }

// //         if (["ONLINE", "OFFLINE"].includes(deviceStatus)) {
// //           if (acId != null) statusByAcId.set(String(acId), deviceStatus);
// //           if (deviceId != null) statusByDeviceId.set(String(deviceId), deviceStatus);
// //         }
// //       });

// //       const normalizedDevices = normalizeList(deviceResult).map((device) => {
// //         const telemetryRelay =
// //           telemetryByAcId.get(String(device.ac_id)) ??
// //           telemetryByDeviceId.get(
// //             String(device.tpt_device_id ?? device.id)
// //           );

// //         const directRelay = getRelayValueFromDevice(device);
// //         const telemetryStatus =
// //           statusByAcId.get(String(device.ac_id)) ??
// //           statusByDeviceId.get(String(device.tpt_device_id ?? device.id));
// //         // Do not trust a cached device-list status when the telemetry request
// //         // has no fresh status for this device.
// //         const deviceStatus = telemetryStatus ?? "OFFLINE";

// //         return {
// //           ...device,
// //           device_status: deviceStatus,

// //           // Keep relay state independent from device connectivity.
// //           // Prefer the latest relay value, otherwise retain the device's last known relay.
// //           relay_state:
// //             telemetryRelay !== undefined
// //               ? telemetryRelay
// //               : directRelay,
// //         };
// //       });
// //       setDevices(normalizedDevices);
// //     } catch (err) {
// //       if (!silent) {
// //         setError(err.message || "Unable to load AC devices.");
// //       }
// //     } finally {
// //       if (!silent) {
// //         setLoading(false);
// //       }
// //     }
// //   }, []);

// //   const fetchCustomers = useCallback(async () => {
// //     try {
// //       setCustomersLoading(true);

// //       const response = await fetch(CUSTOMERS_URL, {
// //         method: "GET",
// //         headers: authHeaders(),
// //         cache: "no-store",
// //       });

// //       const result = await response.json().catch(() => ({}));

// //       if (!response.ok) {
// //         throw new Error(
// //           result?.message || result?.detail || `HTTP ${response.status}`
// //         );
// //       }

// //       setCustomers(normalizeList(result));
// //     } catch (err) {
// //       console.error("Customer fetch error:", err);
// //     } finally {
// //       setCustomersLoading(false);
// //     }
// //   }, []);

// //   const fetchBranches = useCallback(async (customerId) => {
// //     try {
// //       setBranchesLoading(true);
// //       setAssignmentError("");
// //       const response = await fetch(branchesUrlFor(customerId), {
// //         method: "GET",
// //         headers: authHeaders(),
// //         cache: "no-store",
// //       });
// //       const result = await response.json().catch(() => ({}));
// //       if (!response.ok) {
// //         throw new Error(result?.message || result?.detail || result?.error || `HTTP ${response.status}`);
// //       }
// //       const rows = normalizeList(result).map((branch) => ({
// //         ...branch,
// //         id: branch?.id?.id || branch?.id,
// //         name: branch?.name || branch?.title || branch?.label || "Unnamed branch",
// //         customer_id: branch?.customer_id ?? branch?.customer,
// //         customer_name: branch?.customer_name || "",
// //         location_label: [
// //           branch?.state_name, branch?.district_name, branch?.taluka_name,
// //           branch?.city_name, branch?.zone_name, branch?.circle_name,
// //           branch?.region_name, branch?.division_name,
// //         ].filter(Boolean).join(" › "),
// //       }));
// //       setBranches(rows);
// //     } catch (err) {
// //       setBranches([]);
// //       setAssignmentError(err.message || "Unable to load branches.");
// //     } finally {
// //       setBranchesLoading(false);
// //     }
// //   }, []);

// //   const fetchAssignmentSites = useCallback(async (branchId) => {
// //     if (!branchId) { setAssignmentSites([]); return; }
// //     try {
// //       setSitesLoading(true); setAssignmentError("");
// //       const url = new URL(BRANCHES_URL);
// //       url.searchParams.set("branch", String(branchId));
// //       url.searchParams.set("is_active", "true");
// //       const [siteResponse, buildingResponse, floorResponse] = await Promise.all([
// //         fetch(url.toString(), { headers: authHeaders(), cache: "no-store" }),
// //         fetch(`${API_BASE}/buildings/?branch=${encodeURIComponent(branchId)}`, { headers: authHeaders(), cache: "no-store" }),
// //         fetch(`${API_BASE}/floors/?branch=${encodeURIComponent(branchId)}`, { headers: authHeaders(), cache: "no-store" }),
// //       ]);
// //       const [siteResult, buildingResult, floorResult] = await Promise.all([
// //         siteResponse.json().catch(() => ({})),
// //         buildingResponse.json().catch(() => ({})),
// //         floorResponse.json().catch(() => ({})),
// //       ]);
// //       for (const [response, result] of [[siteResponse, siteResult], [buildingResponse, buildingResult], [floorResponse, floorResult]]) {
// //         if (!response.ok) throw new Error(result?.message || result?.detail || result?.error || `HTTP ${response.status}`);
// //       }
// //       const sites = normalizeList(siteResult);
// //       const buildings = normalizeList(buildingResult);
// //       const floors = normalizeList(floorResult);
// //       const roomResults = await Promise.all(floors.map((floor) =>
// //         fetch(`${API_BASE}/rooms/?floor=${encodeURIComponent(floor.id)}`, { headers: authHeaders(), cache: "no-store" })
// //           .then(async (response) => {
// //             const result = await response.json().catch(() => ({}));
// //             if (!response.ok) throw new Error(result?.detail || result?.message || `Unable to load rooms (${response.status})`);
// //             return normalizeList(result);
// //           })
// //       ));
// //       setAssignmentSites(sites);
// //       setAssignmentBuildings(buildings);
// //       setAssignmentFloors(floors);
// //       setAssignmentRooms(roomResults.flat());
// //     } catch (err) {
// //       setAssignmentSites([]); setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
// //       setAssignmentError(err.message || "Unable to load physical locations.");
// //     } finally { setSitesLoading(false); }
// //   }, []);

// //   useEffect(() => {
// //     fetchDevices();
// //     fetchCustomers();
// //   }, [fetchDevices, fetchCustomers]);

// //   // Refresh device status independently
// //   useEffect(() => {
// //     const statusRefresh = window.setInterval(() => {
// //       if (document.hidden) return;
// //       fetchDevices({ silent: true });
// //     }, 10000);

// //     const onVisible = () => {
// //       if (!document.hidden) {
// //         fetchDevices({ silent: true });
// //       }
// //     };

// //     document.addEventListener("visibilitychange", onVisible);

// //     return () => {
// //       window.clearInterval(statusRefresh);
// //       document.removeEventListener("visibilitychange", onVisible);
// //     };
// //   }, [fetchDevices]);

// //   // Load AC Master brands
// //   useEffect(() => {
// //     let cancelled = false;

// //     const loadBrands = async () => {
// //       try {
// //         setAcMasterBrandsLoading(true);
// //         setAcMasterError("");

// //         const response = await fetch(AC_MASTER_BRANDS_URL, {
// //           headers: authHeaders(),
// //           cache: "no-store",
// //         });

// //         const result = await response.json().catch(() => []);

// //         if (!response.ok) {
// //           throw new Error(
// //             result?.detail ||
// //             result?.message ||
// //             `Unable to load AC brands (${response.status})`
// //           );
// //         }

// //         if (!cancelled) {
// //           setAcMasterBrands(normalizeList(result));
// //         }
// //       } catch (error) {
// //         if (!cancelled) {
// //           setAcMasterError(error.message);
// //         }
// //       } finally {
// //         if (!cancelled) {
// //           setAcMasterBrandsLoading(false);
// //         }
// //       }
// //     };

// //     loadBrands();

// //     return () => {
// //       cancelled = true;
// //     };
// //   }, []);

// //   // Load models whenever the selected brand changes
// //   useEffect(() => {
// //     let cancelled = false;

// //     const loadModels = async () => {
// //       if (!acMasterBrandId) {
// //         setAcMasterModels([]);
// //         return;
// //       }

// //       try {
// //         setAcMasterModelsLoading(true);
// //         setAcMasterError("");

// //         const url = new URL(AC_MASTER_MODELS_URL);
// //         url.searchParams.set("brand_id", acMasterBrandId);

// //         const response = await fetch(url.toString(), {
// //           headers: authHeaders(),
// //           cache: "no-store",
// //         });

// //         const result = await response.json().catch(() => []);

// //         if (!response.ok) {
// //           throw new Error(
// //             result?.detail ||
// //             result?.message ||
// //             `Unable to load AC models (${response.status})`
// //           );
// //         }

// //         if (!cancelled) {
// //           setAcMasterModels(normalizeList(result));
// //         }
// //       } catch (error) {
// //         if (!cancelled) {
// //           setAcMasterError(error.message);
// //         }
// //       } finally {
// //         if (!cancelled) {
// //           setAcMasterModelsLoading(false);
// //         }
// //       }
// //     };

// //     loadModels();

// //     return () => {
// //       cancelled = true;
// //     };
// //   }, [acMasterBrandId]);

// //   // Load selected model specifications
// //   useEffect(() => {
// //     let cancelled = false;

// //     const loadModelDetails = async () => {
// //       if (!form.master_model) {
// //         setAcMasterDetail(null);
// //         return;
// //       }

// //       try {
// //         setAcMasterDetailLoading(true);
// //         setAcMasterError("");

// //         const response = await fetch(
// //           `${AC_MASTER_MODELS_URL}${form.master_model}/`,
// //           {
// //             headers: authHeaders(),
// //             cache: "no-store",
// //           }
// //         );

// //         const detail = await response.json().catch(() => ({}));

// //         if (!response.ok) {
// //           throw new Error(
// //             detail?.error ||
// //             detail?.detail ||
// //             `Unable to load model specifications (${response.status})`
// //           );
// //         }

// //         if (cancelled) return;

// //         setAcMasterDetail(detail);
// //         setAcMasterBrandId(String(detail.brand || ""));

// //         const technical = detail.technical_specs || {};
// //         const power = detail.power_specs || {};

// //         const labelHistory = [...(detail.label_history || [])].sort(
// //           (a, b) => Number(b.label_year || 0) - Number(a.label_year || 0)
// //         );

// //         const latestLabel = labelHistory[0] || {};

// //         const rawCompressor = String(
// //           technical.compressor_technology || ""
// //         ).toLowerCase();

// //         let compressorTechnology = "";

// //         if (rawCompressor.includes("inverter")) {
// //           compressorTechnology = rawCompressor.includes("non")
// //             ? "NON_INVERTER"
// //             : "INVERTER";
// //         } else if (detail.inverter_technology === true) {
// //           compressorTechnology = "INVERTER";
// //         } else if (detail.inverter_technology === false) {
// //           compressorTechnology = "NON_INVERTER";
// //         }

// //         const acType = String(detail.ac_type || "")
// //           .toUpperCase()
// //           .replace(/\s+/g, "_");

// //         setForm((previous) => ({
// //           ...previous,
// //           master_model: String(detail.id),
// //           manufacturer: detail.brand_name || "",
// //           model_number: detail.model_number || "",
// //           ac_type: acType,
// //           compressor_technology: compressorTechnology,
// //           capacity_ton: technical.capacity_ton ?? previous.capacity_ton,
// //           rated_cooling_capacity_w: technical.cooling_capacity_w ?? "",
// //           rated_input_power_w: power.rated_input_power_w ?? "",
// //           iseer_rating: latestLabel.iseer_rating ?? "",
// //           bee_star_rating: latestLabel.star_rating ?? "",
// //           bee_label_year: latestLabel.label_year ?? "",
// //           annual_energy_consumption_kwh:
// //             latestLabel.annual_energy_consumption_kwh ?? "",
// //         }));
// //       } catch (error) {
// //         if (!cancelled) {
// //           setAcMasterError(error.message);
// //         }
// //       } finally {
// //         if (!cancelled) {
// //           setAcMasterDetailLoading(false);
// //         }
// //       }
// //     };

// //     loadModelDetails();

// //     return () => {
// //       cancelled = true;
// //     };
// //   }, [form.master_model]);



// //   /* =====================================================
// //      CREATE / EDIT DEVICE
// //   ===================================================== */

// //   const openCreate = () => {
// //     setEditingDevice(null);
// //     setForm(emptyForm);
// //     setCreationBranchId("");
// //     setFormError("");
// //     setView("form");
// //     // AC devices now attach directly to a branch; no Site is required.
// //     fetchBranches("");
// //   };

// //   const openEdit = (device) => {
// //     setEditingDevice(device);
// //     setForm({
// //       ac_id: device.ac_id || "",
// //       device_name: device.device_name || "",
// //       status: device.device_status ||
// //         (["ON", "OFF"].includes(device.status) ? device.status : "OFF"),
// //       capacity_ton:
// //         device.capacity_ton === null || device.capacity_ton === undefined
// //           ? ""
// //           : String(device.capacity_ton),
// //       manufacturer: device.manufacturer || "",
// //       model_number: device.model_number || "",
// //       ac_type: device.ac_type || "",
// //       compressor_technology: device.compressor_technology || "",
// //       rated_cooling_capacity_w: device.rated_cooling_capacity_w ?? "",
// //       rated_input_power_w: device.rated_input_power_w ?? "",
// //       iseer_rating: device.iseer_rating ?? "",
// //       bee_star_rating: device.bee_star_rating ?? "",
// //       bee_label_year: device.bee_label_year ?? "",
// //       annual_energy_consumption_kwh: device.annual_energy_consumption_kwh ?? "",
// //       installation_date: device.installation_date || "",
// //       last_maintenance_date: device.last_maintenance_date || "",
// //       clientid: device.clientid || "",
// //       username: device.username || "",
// //       password: "",

// //       master_model: device.master_model
// //         ? String(device.master_model)
// //         : "",
// //     });
// //     setFormError("");
// //     setView("form");
// //   };

// //   const backToList = () => {
// //     setView("list");
// //     setForm(emptyForm);
// //     setEditingDevice(null);
// //     setFormError("");
// //   };

// //   const handleSubmit = async (event) => {
// //     event.preventDefault();
// //     setFormError("");

// //     if (!form.ac_id.trim()) return setFormError("AC ID is required.");
// //     if (!form.device_name.trim())
// //       return setFormError("Device name is required.");

// //     if (!editingDevice && !creationBranchId) {
// //       return setFormError("Select a branch before creating the device.");
// //     }

// //     const capacity = Number(form.capacity_ton);
// //     if (
// //       form.capacity_ton !== "" &&
// //       (!Number.isFinite(capacity) || capacity <= 0)
// //     ) {
// //       return setFormError("Capacity must be greater than 0 Ton.");
// //     }

// //     if (
// //       form.last_maintenance_date &&
// //       form.installation_date &&
// //       form.last_maintenance_date < form.installation_date
// //     ) {
// //       return setFormError(
// //         "Last maintenance date cannot be before the installation date."
// //       );
// //     }

// //     // MQTT credentials required only on create.
// //     if (!editingDevice) {
// //       if (!form.clientid.trim())
// //         return setFormError("MQTT Client ID is required.");
// //       if (!form.username.trim())
// //         return setFormError("MQTT Username is required.");
// //       if (!form.password)
// //         return setFormError("MQTT Password is required.");
// //     }

// //     setSaving(true);

// //     try {
// //       const payload = {
// //         ac_id: form.ac_id.trim(),
// //         device_name: form.device_name.trim(),
// //         status: form.status,
// //         ...(!editingDevice ? { branch_id: creationBranchId } : {}),
// //       };

// //       payload.master_model = form.master_model
// //         ? Number(form.master_model)
// //         : null;

// //       if (form.capacity_ton !== "")
// //         payload.capacity_ton = capacity;

// //       // AC comparison specifications are optional and remain local to ACDevice.
// //       payload.manufacturer = form.manufacturer.trim();
// //       payload.model_number = form.model_number.trim();
// //       payload.ac_type = form.ac_type;
// //       payload.compressor_technology = form.compressor_technology;

// //       const optionalNumericFields = [
// //         "rated_cooling_capacity_w",
// //         "rated_input_power_w",
// //         "iseer_rating",
// //         "bee_star_rating",
// //         "bee_label_year",
// //         "annual_energy_consumption_kwh",
// //       ];
// //       optionalNumericFields.forEach((field) => {
// //         payload[field] =
// //           form[field] === "" ? null : Number(form[field]);
// //       });

// //       if (form.installation_date)
// //         payload.installation_date = form.installation_date;
// //       if (form.last_maintenance_date)
// //         payload.last_maintenance_date = form.last_maintenance_date;
// //       if (form.clientid.trim()) 
// //         payload.clientid = form.clientid.trim();
// //       if (form.username.trim()) 
// //         payload.username = form.username.trim();
// //       if (form.password) payload.password = form.password;

// //       const isEdit = Boolean(editingDevice);
// //       const isCloudOnly = Boolean(isEdit && !editingDevice?.local_device_id);
// //       const deviceId = editingDevice?.local_device_id ||
// //         editingDevice?.tpt_device_id || editingDevice?.id;

// //       if (isEdit && !deviceId) {
// //         throw new Error("Device ID is missing — cannot update.");
// //       }

// //       const url = isEdit
// //         ? deviceDetailUrl(deviceId, isCloudOnly)
// //         : CREATE_DEVICE_URL;
// //       const method = isEdit ? "PATCH" : "POST";

// //       const response = await fetch(url, {
// //         method,
// //         headers: authHeaders(),
// //         body: JSON.stringify(payload),
// //       });

// //       const result = await response.json().catch(() => ({}));

// //       if (!response.ok) {
// //         let message =
// //           result?.message || result?.detail || `HTTP ${response.status}`;

// //         if (
// //           typeof result === "object" &&
// //           result !== null &&
// //           !result.message &&
// //           !result.detail
// //         ) {
// //           const errors = Object.entries(result)
// //             .map(
// //               ([key, value]) =>
// //                 `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
// //             )
// //             .join(" | ");

// //           if (errors) message = errors;
// //         }

// //         throw new Error(message);
// //       }


// //       await fetchDevices();
// //       setView("list");
// //       setForm(emptyForm);
// //       setCreationBranchId("");
// //       setEditingDevice(null);

// //       showToast(
// //         isEdit
// //           ? "Device updated successfully."
// //           : "Device created and assigned to the selected branch successfully.",
// //         "success"
// //       );
// //     } catch (err) {
// //       setFormError(err.message || "Unable to save device.");
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   /* =====================================================
// //      DELETE DEVICE
// //   ===================================================== */

// //   const handleDelete = async (device) => {
// //     const isCloudOnly = !device.local_device_id;
// //     const deviceId = device.local_device_id || device.tpt_device_id || device.id;

// //     if (!deviceId) {
// //       showToast("Device ID is missing — cannot delete.", "error");
// //       return;
// //     }

// //     const key = device.id || device.ac_id;
// //     setDeletingKey(key);

// //     try {
// //       const response = await fetch(deviceDetailUrl(deviceId, isCloudOnly), {
// //         method: "DELETE",
// //         headers: authHeaders(),
// //       });

// //       // 204 No Content is the norm; anything 2xx is fine.
// //       if (!response.ok) {
// //         const result = await response.json().catch(() => ({}));
// //         throw new Error(
// //           result?.message ||
// //             result?.detail ||
// //             result?.error ||
// //             `HTTP ${response.status}`
// //         );
// //       }

// //       await fetchDevices();
// //       showToast("Device deleted successfully.", "success");
// //     } catch (err) {
// //       showToast(err.message || "Unable to delete device.", "error");
// //     } finally {
// //       setDeletingKey(null);
// //     }
// //   };


// //   const fetchCustomersForAssignment = useCallback(async () => {
// //     try {
// //       setCustomersLoading(true);

// //       const response = await fetch(CLOUD_CUSTOMERS_URL, {
// //         method: "GET",
// //         headers: authHeaders(),
// //         cache: "no-store",
// //       });

// //       const result = await response.json().catch(() => ({}));

// //       if (!response.ok) {
// //         throw new Error(
// //           result?.message || result?.detail || `HTTP ${response.status}`
// //         );
// //       }

// //       setCustomers(normalizeList(result));
// //     } catch (err) {
// //       setAssignmentError(err.message || "Unable to load customers.");
// //     } finally {
// //       setCustomersLoading(false);
// //     }
// //   }, []);

// //   const assignCustomer = async (customer) => {
// //     if (!selectedDevice) return;

// //     const customerId =
// //       customer?.tpt_customer_id ||
// //       customer?.cloud_customer_id ||
// //       customer?.cloud_id ||
// //       customer?.id?.id ||
// //       customer?.id;
// //     const localCustomerId = Object.prototype.hasOwnProperty.call(customer || {}, "local_id")
// //       ? customer.local_id
// //       : (customer?.local_customer_id ?? customer?.id?.id ?? customer?.id);
// //     const deviceId = selectedDevice?.tpt_device_id || selectedDevice?.id;
// //     const localDeviceId = selectedDevice?.local_device_id || selectedDevice?.id;

// //     if (!customerId) return setAssignmentError("Customer ID is missing.");
// //     if (!localCustomerId) return setAssignmentError("This 3TP customer is not linked to a local customer record. Create or synchronize the customer first.");
// //     if (!deviceId || !localDeviceId) return setAssignmentError("Device ID is missing.");

// //     setAssigning(true);
// //     setAssignmentError("");

// //     try {
// //       const response = await fetch(ASSIGN_CUSTOMER_URL, {
// //         method: "POST",
// //         headers: authHeaders(),
// //         body: JSON.stringify({
// //           customer_id: customerId,
// //           tpt_customer_id: customer?.tpt_customer_id || customer?.cloud_customer_id || customer?.cloud_id || "",
// //           local_customer_id: localCustomerId,
// //           device_id: deviceId,
// //           tpt_device_id: selectedDevice?.tpt_device_id || "",
// //           local_device_id: localDeviceId,
// //         }),
// //       });

// //       const result = await response.json().catch(() => ({}));

// //       if (!response.ok) {
// //         throw new Error(
// //           result?.message ||
// //             result?.error ||
// //             result?.detail ||
// //             `HTTP ${response.status}`
// //         );
// //       }

// //       const wasReassign = Boolean(selectedDevice?.customer_id);

// //       setShowCustomerModal(false);
// //       setSelectedDevice(null);
// //       setCustomerSearch("");

// //       await fetchDevices();
// //       showToast(
// //         result?.data?.sync_error
// //           ? `Device ${wasReassign ? "reassigned" : "assigned"} to customer locally. Cloud sync needs attention: ${result.data.sync_error}`
// //           : `Device ${wasReassign ? "reassigned" : "assigned"} to customer successfully.`,
// //         result?.data?.sync_error ? "warning" : "success"
// //       );
// //     } catch (err) {
// //       setAssignmentError(err.message || "Unable to assign device to customer.");
// //       showToast(err.message || "Unable to assign device to customer.", "error");
// //     } finally {
// //       setAssigning(false);
// //     }
// //   };

// //   // const assignSite = async (site) => {
// //   //   if (!selectedDevice) return;
// //   //   const localDeviceId = selectedDevice?.local_device_id || selectedDevice?.id;
// //   //   const deviceId = selectedDevice?.tpt_device_id || selectedDevice?.id;
// //   //   // if (!site?.id) return setAssignmentError("Select a valid physical location.");
// //   //   if (!site.floor) return setAssignmentError("Floor is mandatory. Select a Site linked to a Floor.");
// //   //   if (!localDeviceId || !deviceId) return setAssignmentError("Device ID is missing.");
// //   //   setAssigning(true); setAssignmentError("");
// //   //   try {
// //   //     const response = await fetch(`${API_BASE}/devices/assign/site/`, {
// //   //       method: "POST", headers: authHeaders(),
// //   //       body: JSON.stringify({ site_id: site.id, local_device_id: localDeviceId, device_id: deviceId, tpt_device_id: selectedDevice?.tpt_device_id || "" }),
// //   //     });
// //   //     const result = await response.json().catch(() => ({}));
// //   //     if (!response.ok) throw new Error(result?.message || result?.error || result?.detail || `HTTP ${response.status}`);
// //   //     const wasReassign = Boolean(selectedDevice?.branch_id || selectedDevice?.branch_name || selectedDevice?.site_id);
// //   //     setShowBranchModal(false); setSelectedDevice(null); setAssignmentBranch(null); setAssignmentSites([]);
// //   //     setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
// //   //     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId(""); setBranchSearch("");
// //   //     await fetchDevices();
// //   //     const syncError = result?.data?.sync_error || "";
// //   //     showToast(syncError ? `Device ${wasReassign ? "reassigned" : "assigned"} locally. 3TP sync needs attention: ${syncError}` : `Device ${wasReassign ? "reassigned" : "assigned"} to ${site.room_name || site.floor_name || site.name} successfully.`, syncError ? "warning" : "success");
// //   //   } catch (err) {
// //   //     setAssignmentError(err.message || "Unable to assign device to the selected location.");
// //   //     showToast(err.message || "Unable to assign device to the selected location.", "error");
// //   //   } finally { setAssigning(false); }
// //   // };

// //   const assignSite = async () => {
// //     if (!selectedDevice) return;

// //     if (!assignmentBranch?.id) {
// //       setAssignmentError("Please select a branch.");
// //       return;
// //     }

// //     if (!assignmentFloorId) {
// //       setAssignmentError("Floor is mandatory. Please select a floor.");
// //       return;
// //     }

// //     if (assignmentBuildings.length > 0 && !assignmentBuildingId) {
// //       setAssignmentError("Please select a building.");
// //       return;
// //     }

// //     const selectedFloorRooms = assignmentRooms.filter(
// //       (room) => String(room.floor) === String(assignmentFloorId)
// //     );

// //     if (selectedFloorRooms.length > 0 && !assignmentRoomId) {
// //       setAssignmentError("Please select a room.");
// //       return;
// //     }

// //     const localDeviceId =
// //       selectedDevice?.local_device_id || selectedDevice?.id;

// //     const deviceId =
// //       selectedDevice?.tpt_device_id || selectedDevice?.id;

// //     if (!localDeviceId || !deviceId) {
// //       setAssignmentError("Device ID is missing.");
// //       return;
// //     }

// //     const payload = {
// //       branch_id: assignmentBranch.id,
// //       building_id: assignmentBuildingId || null,
// //       floor_id: assignmentFloorId,
// //       room_id: assignmentRoomId || null,
// //       local_device_id: localDeviceId,
// //       device_id: deviceId,
// //       tpt_device_id: selectedDevice?.tpt_device_id || "",
// //     };

// //     setAssigning(true);
// //     setAssignmentError("");

// //     try {
// //       const response = await fetch(ASSIGN_BRANCH_URL, {
// //         method: "POST",
// //         headers: authHeaders(),
// //         body: JSON.stringify(payload),
// //       });

// //       const result = await response.json().catch(() => ({}));

// //       if (!response.ok) {
// //         throw new Error(
// //           result?.message ||
// //           result?.error ||
// //           result?.detail ||
// //           `HTTP ${response.status}`
// //         );
// //       }

// //       const wasReassign = Boolean(
// //         selectedDevice?.branch_id || selectedDevice?.branch_name
// //       );

// //       const locationName =
// //         assignmentRooms.find(
// //           (room) => String(room.id) === String(assignmentRoomId)
// //         )?.name ||
// //         assignmentFloors.find(
// //           (floor) => String(floor.id) === String(assignmentFloorId)
// //         )?.name ||
// //         assignmentBranch.name;

// //       setShowBranchModal(false);
// //       setSelectedDevice(null);
// //       setAssignmentBranch(null);
// //       setAssignmentSites([]);
// //       setAssignmentBuildings([]);
// //       setAssignmentFloors([]);
// //       setAssignmentRooms([]);
// //       setAssignmentBuildingId("");
// //       setAssignmentFloorId("");
// //       setAssignmentRoomId("");
// //       setBranchSearch("");

// //       await fetchDevices();

// //       const syncError = result?.data?.sync_error || "";

// //       showToast(
// //         syncError
// //           ? `Device ${wasReassign ? "reassigned" : "assigned"} locally. 3TP sync needs attention: ${syncError}`
// //           : `Device ${wasReassign ? "reassigned" : "assigned"} to ${locationName} successfully.`,
// //         syncError ? "warning" : "success"
// //       );

// //     } catch (err) {
// //       setAssignmentError(
// //         err.message || "Unable to assign device to the selected location."
// //       );

// //       showToast(
// //         err.message || "Unable to assign device to the selected location.",
// //         "error"
// //       );
// //     } finally {
// //       setAssigning(false);
// //     }
// //   };

// //   const chooseAssignmentBranch = async (branch) => {
// //     setAssignmentBranch(branch); setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
// //     await fetchAssignmentSites(branch.id);
// //   };

// //   const openCustomerAssignment = async (device) => {
// //     setSelectedDevice(device);
// //     setAssignmentError("");
// //     setCustomerSearch("");
// //     setShowCustomerModal(true);

// //     if (!customers.length) await fetchCustomersForAssignment();
// //   };

// //   const openBranchAssignment = async (device) => {
// //     setSelectedDevice(device);
// //     setAssignmentError("");
// //     setBranchSearch(""); setAssignmentBranch(null); setAssignmentSites([]);
// //     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
// //     setShowBranchModal(true);
// //     await fetchBranches(device.customer_id);
// //   };

// //   const closeCustomerModal = () => {
// //     setShowCustomerModal(false);
// //     setSelectedDevice(null);
// //     setCustomerSearch("");
// //     setAssignmentError("");
// //   };

// //   const closeBranchModal = () => {
// //     setShowBranchModal(false);
// //     setSelectedDevice(null);
// //     setBranchSearch(""); setAssignmentBranch(null); setAssignmentSites([]);
// //     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
// //     setAssignmentError("");
// //   };

// //   /* =====================================================
// //      RELAY CONTROL
// //   ===================================================== */

// //   const handleRelayControl = async (device, turnOn) => {
// //     const key = device.id || device.ac_id;
// //     const deviceId = device.tpt_device_id;

// //     if (String(device.device_status || "").toUpperCase() !== "ONLINE") {
// //       setRelayErrors((prev) => ({
// //         ...prev,
// //         [key]: "Relay control is disabled because the device is offline.",
// //       }));
// //       return;
// //     }

// //     const actualRelayState = getRelayValueFromDevice(device) ?? device.relay_state;

// //     if (actualRelayState === null || actualRelayState === undefined) {
// //       setRelayErrors((prev) => ({
// //         ...prev,
// //         [key]: "Relay state is unknown. Refresh telemetry before controlling this device.",
// //       }));
// //       return;
// //     }
// //     if (actualRelayState === turnOn) {
// //       setRelayErrors((prev) => ({ ...prev, [key]: "" }));
// //       return;
// //     }
// //     if (!deviceId) {
// //       setRelayErrors((prev) => ({ ...prev, [key]: "3TP device ID is missing." }));
// //       return;
// //     }

// //     setRelayLoading((prev) => ({ ...prev, [key]: true }));
// //     setRelayErrors((prev) => ({ ...prev, [key]: "" }));

// //     try {
// //       const response = await fetch(RELAY_CONTROL_URL, {
// //         method: "POST",
// //         headers: authHeaders(),
// //         body: JSON.stringify({
// //           device_id: deviceId,
// //           method: "Relay",
// //           params: turnOn ? 1 : 0,
// //         }),
// //       });
// //       const result = await response.json().catch(() => ({}));
// //       if (!response.ok) {
// //         throw new Error(result.message || result.detail || `HTTP ${response.status}`);
// //       }

// //       // RPC acceptance is not proof the physical relay changed. Refresh from
// //       // telemetry; the switch only reflects relay_state from telemetry.
// //       await fetchDevices();
// //       showToast(`Relay ${turnOn ? "ON" : "OFF"} command sent. Waiting for device telemetry to confirm.`, "success");
// //     } catch (err) {
// //       setRelayErrors((prev) => ({
// //         ...prev,
// //         [key]: err.message || "Relay command failed.",
// //       }));
// //       showToast(err.message || "Relay command failed.", "error");
// //     } finally {
// //       setRelayLoading((prev) => ({ ...prev, [key]: false }));
// //     }
// //   };

// //   /* =====================================================
// //      FILTERS
// //   ===================================================== */

// //   const filteredDevices = useMemo(() => {
// //     const query = search.trim().toLowerCase();
// //     if (!query) return devices;

// //     return devices.filter((device) =>
// //       [
// //         device.ac_id,
// //         device.device_name,
// //         device.label,
// //         device.status,
// //         device.customer_name,
// //         device.site_name,
// //         device.site_code,
// //         device.branch_name,
// //         device.building_name,
// //         device.floor_name,
// //         device.room_name,
// //         device.state_name,
// //         device.district_name,
// //         device.zone_name,
// //         device.circle_name,
// //         device.tpt_device_id,
// //       ]
// //         .filter(Boolean)
// //         .some((value) => String(value).toLowerCase().includes(query))
// //     );
// //   }, [devices, search]);

// //   const filteredCustomers = useMemo(() => {
// //     const query = customerSearch.trim().toLowerCase();
// //     if (!query) return customers;

// //     return customers.filter((customer) =>
// //       [customer.company, customer.name, customer.code, customer.id]
// //         .filter(Boolean)
// //         .some((value) => String(value).toLowerCase().includes(query))
// //     );
// //   }, [customers, customerSearch]);

// //   const filteredBranches = useMemo(() => {
// //     const query = branchSearch.trim().toLowerCase();
// //     if (!query) return branches;
// //     return branches.filter((branch) => [
// //       branch.name, branch.code, branch.customer_name, branch.location_label,
// //       branch.city_name, branch.taluka_name, branch.division_name, branch.id,
// //     ].filter(Boolean).some((value) => String(value).toLowerCase().includes(query)));
// //   }, [branches, branchSearch]);



// //   /* =====================================================
// //      INLINE ACTION BUTTON STYLES
// //   ===================================================== */

// //   const iconBtnStyle = {
// //     display: "inline-flex",
// //     alignItems: "center",
// //     justifyContent: "center",
// //     width: 30,
// //     height: 30,
// //     padding: 0,
// //     borderRadius: 6,
// //     border: "1px solid #e5e7eb",
// //     background: "#fff",
// //     cursor: "pointer",
// //     marginLeft: 6,
// //     transition: "background .15s, border-color .15s",
// //   };

// //   const editBtnStyle = { ...iconBtnStyle, color: "#2563eb" };
// //   const deleteBtnStyle = { ...iconBtnStyle, color: "#dc2626" };
// //   const smallEditBtnStyle = {
// //     ...iconBtnStyle,
// //     width: 24,
// //     height: 24,
// //     marginLeft: 8,
// //     borderColor: "transparent",
// //     background: "transparent",
// //   };

// //   return (
// //     <div className="admins-page">
// //       {toast && (
// //         <div
// //           className={`admins-toast ${toast.type === "success" ? "admins-toast-success" : "admins-toast-error"}`}
// //           role={toast.type === "error" ? "alert" : "status"}
// //           aria-live={toast.type === "error" ? "assertive" : "polite"}
// //         >
// //           <span className="admins-toast-icon" aria-hidden="true">
// //             {toast.type === "error" ? "✕" : toast.type === "warning" ? "⚠" : "✓"}
// //           </span>
// //           <span>{toast.message}</span>
// //           <button
// //             type="button"
// //             aria-label="Dismiss notification"
// //             onClick={() => setToast(null)}
// //             style={{
// //               marginLeft: 6,
// //               padding: 0,
// //               border: 0,
// //               background: "transparent",
// //               color: "inherit",
// //               fontSize: 20,
// //               lineHeight: 1,
// //               cursor: "pointer",
// //             }}
// //           >
// //             ×
// //           </button>
// //         </div>
// //       )}
// //       <ol className="admins-stepper">
// //         <li className={view === "list" ? "active" : "done"}>
// //           <button type="button" className="step-btn" onClick={backToList}>
// //             <span className="step-num">1</span>
// //             Devices
// //           </button>
// //         </li>

// //         <li className={view === "form" ? "active" : ""}>
// //           <button
// //             type="button"
// //             className="step-btn"
// //             onClick={() => (editingDevice ? null : openCreate())}
// //           >
// //             <span className="step-num">2</span>
// //             {editingDevice ? "Edit Device" : "Add Device"}
// //           </button>
// //         </li>
// //       </ol>

// //       {/* DEVICE LIST VIEW */}

// //       {view === "list" ? (
// //         <>
// //           <div className="admins-header">
// //             <div>
// //               <h1>AC Devices</h1>
// //               <p>
// //                 Create one or more AC devices and assign them to a branch.
// //               </p>
// //             </div>
// //           </div>

// //           <div className="admins-toolbar">
// //             <div style={{ position: "relative", flex: 1 }}>
// //               {/* <FiSearch
// //                 style={{
// //                   position: "absolute",
// //                   left: 12,
// //                   top: 12,
// //                   color: "#9ca3af",
// //                 }}
// //               /> */}

// //               <input
// //                 className="admins-search"
// //                 style={{ width: "100%" }}
// //                 placeholder="Search by AC ID, device, customer or branch..."
// //                 value={search}
// //                 onChange={(event) => setSearch(event.target.value)}
// //               />
// //             </div>

// //             <span className="admins-count">
// //               {filteredDevices.length} of {devices.length} devices
// //             </span>

// //             <button
// //               type="button"
// //               className="btn-secondary"
// //               onClick={() => {
// //                 fetchDevices();
// //                 fetchCustomers();
// //               }}
// //             >
// //               <FiRefreshCw />
// //               Refresh
// //             </button>
// //           </div>

// //           {error && <div className="admins-error">{error}</div>}

// //           <div className="admins-table-card">
// //              {loading ? (
// //                 <PageLoader card text="Loading AC devices…" />
// //               ) : filteredDevices.length === 0 ? (
// //                 <div className="admins-empty">
// //                   No AC devices found.
// //                 </div>
// //               ) : (
// //               <table
// //                 className="admins-table"
// //                 style={{ tableLayout: "fixed", width: "100%" }}
// //               >
                
// //               <colgroup>
// //                 <col style={{ width: "10%" }} />
// //                 <col style={{ width: "10%" }} />
// //                 <col style={{ width: "9%" }} />
// //                 <col style={{ width: "10%" }} />
// //                 {canAssignCustomer ? (
// //                   <col style={{ width: "12%" }} />
// //                 ) : null}
// //                 <col style={{ width: "12%" }} />
// //                 {canAssignCustomer ? <col style={{ width: "10%" }} /> : null}
// //                 <col style={{ width: canAssignCustomer ? "14%" : "20%" }} />
// //                 {canAssignCustomer ? (
// //                   <col style={{ width: "10%" }} />
// //                 ) : null}
// //               </colgroup>

// //                 <thead>
// //                   <tr>
// //                     <th>AC ID</th>
// //                     <th>Device</th>
// //                     <th>Capacity (Ton)</th>
// //                     <th>Maintenance Date</th>
// //                     {canAssignCustomer && <th>Customer</th> }
// //                     <th>Branch</th>
// //                     {canAssignCustomer && <th>Device Status</th>}
// //                     <th>Actions</th>
// //                     {canAssignCustomer && <th>Relay Control</th> }
// //                   </tr>
// //                 </thead>

// //                 <tbody>
// //                   {filteredDevices.map((device) => {
// //                     const key = device.id || device.ac_id;

// //                     const customer =
// //                       device.customer_name ||
// //                       (device.customer_id
// //                         ? `Customer #${device.customer_id}`
// //                         : null);

// //                     const branchLabel =
// //                       device.branch_name ||
// //                       device.branch?.name ||
// //                       (device.branch_id ? `Branch #${device.branch_id}` : null);

// //                     const relationName = (directValue, relationValue) => {
// //                       if (directValue !== null && directValue !== undefined && String(directValue).trim()) {
// //                         return String(directValue).trim();
// //                       }
// //                       if (relationValue && typeof relationValue === "object") {
// //                         return relationValue.name || relationValue.label || relationValue.code || "";
// //                       }
// //                       return "";
// //                     };
// //                     const physicalHierarchy = [
// //                       { label: "Building", value: relationName(device.building_name, device.building) },
// //                       { label: "Floor", value: relationName(device.floor_name, device.floor) },
// //                       { label: "Room", value: relationName(device.room_name, device.room) },
// //                     ].filter((item) => item.value);

// //                     const hasCustomer = Boolean(customer);
// //                     const hasBranch = Boolean(branchLabel);
// //                     const isDeleting = deletingKey === key;

// //                     return (
// //                       <tr key={key}>
// //                         <td><strong>{device.ac_id}</strong></td>
// //                         <td>{device.device_name || "-"}</td>
// //                         <td>{device.capacity_ton || "-"}</td>
// //                         <td>{device.last_maintenance_date || "-"}</td>

// //                         {/* ---------- CUSTOMER ---------- */}
// //                         {canAssignCustomer && (
// //                           <td>
// //                             {hasCustomer ? (
// //                               <strong>{customer}</strong>
// //                             ) : (
// //                               <span className="assignment-unassigned">Unassigned</span>
// //                             )}
// //                           </td>
// //                         )}

// //                         {/* ---------- BRANCH ---------- */}
// //                         <td>
// //                           {hasBranch ? (
// //                             <div
// //                               style={{ display: "inline-block", position: "relative" }}
// //                               onMouseEnter={(event) => {
// //                                 const rect = event.currentTarget.getBoundingClientRect();
// //                                 const popupWidth = 280;
// //                                 const left = Math.max(12, Math.min(rect.left, window.innerWidth - popupWidth - 12));
// //                                 const estimatedHeight = 190;
// //                                 const top = rect.bottom + estimatedHeight < window.innerHeight - 12
// //                                   ? rect.bottom + 8
// //                                   : Math.max(12, rect.top - estimatedHeight - 8);
// //                                 setBranchHierarchyPopup({ key, left, top, branchLabel, levels: physicalHierarchy });
// //                               }}
// //                               onMouseLeave={() => setBranchHierarchyPopup(null)}
// //                               onFocus={(event) => {
// //                                 const rect = event.currentTarget.getBoundingClientRect();
// //                                 setBranchHierarchyPopup({
// //                                   key,
// //                                   left: Math.max(12, Math.min(rect.left, window.innerWidth - 292)),
// //                                   top: Math.min(rect.bottom + 8, window.innerHeight - 210),
// //                                   branchLabel,
// //                                   levels: physicalHierarchy,
// //                                 });
// //                               }}
// //                               onBlur={() => setBranchHierarchyPopup(null)}
// //                             >
// //                               <strong
// //                                 tabIndex={0}
// //                                 aria-label={`${branchLabel}. Hover or focus to view physical hierarchy`}
// //                                 style={{ cursor: "pointer", borderBottom: "1px dashed #7b8794" }}
// //                               >
// //                                 {branchLabel}
// //                               </strong>
// //                               {branchHierarchyPopup?.key === key && (
// //                                 <div
// //                                   role="tooltip"
// //                                   style={{
// //                                     position: "fixed",
// //                                     zIndex: 10000,
// //                                     top: branchHierarchyPopup.top,
// //                                     left: branchHierarchyPopup.left,
// //                                     width: 280,
// //                                     boxSizing: "border-box",
// //                                     padding: "14px 16px",
// //                                     background: "#ffffff",
// //                                     border: "1px solid #dbe3ee",
// //                                     borderRadius: 10,
// //                                     boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
// //                                     color: "#243247",
// //                                     pointerEvents: "auto",
// //                                   }}
// //                                 >
// //                                   <div style={{ fontSize: 12, color: "#7b8794", fontWeight: 700, marginBottom: 3, textTransform: "uppercase", letterSpacing: ".04em" }}>
// //                                     Physical hierarchy
// //                                   </div>
// //                                   <div style={{ fontWeight: 700, marginBottom: 3, fontSize: 12 }}>{branchHierarchyPopup.branchLabel}</div>
// //                                   {branchHierarchyPopup.levels.length ? (
// //                                     <div style={{ display: "grid" }}>
// //                                       {branchHierarchyPopup.levels.map((item) => (
// //                                         <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 9, paddingLeft: 5 }}>
// //                                           <span style={{ color: "#94a3b8" }}></span>
// //                                           <span style={{ color: "#64748b", minWidth: 68, fontSize: 12 }}>{item.label}</span>
// //                                           <strong style={{ fontSize: 13, overflowWrap: "anywhere" }}>{item.value}</strong>
// //                                         </div>
// //                                       ))}
// //                                     </div>
// //                                   ) : (
// //                                     <div style={{ color: "#94a3b8", fontSize: 13 }}>No building, floor, or room assigned.</div>
// //                                   )}
// //                                 </div>
// //                               )}
// //                             </div>
// //                           ) : (
// //                             <span className="assignment-unassigned">Unassigned</span>
// //                           )}
// //                         </td>

// //                         {canAssignCustomer && (
// //                           <td>
// //                             <span
// //                               className={
// //                                 device.device_status === "ONLINE"
// //                                   ? "status-active"
// //                                   : "status-inactive"
// //                               }
// //                             >
// //                               ● {device.device_status || "OFFLINE"}
// //                             </span>
// //                           </td>
// //                         )}

// //                         {/* ---------- RELAY + EDIT + DELETE ---------- */}
// //                         <td>
// //                           <div
// //                             className="relay-control"
// //                             style={{
// //                               display: "flex",
// //                               alignItems: "center",
// //                               flexWrap: "wrap",
// //                               gap: 6,
// //                             }}
// //                           >
// //                             {canAssignCustomer && (
// //                               <button
// //                                 type="button"
// //                                 title={hasCustomer ? "Change customer" : "Assign customer"}
// //                                 aria-label={hasCustomer ? "Change customer" : "Assign customer"}
// //                                 style={editBtnStyle}
// //                                 onClick={() => openCustomerAssignment(device)}
// //                                 disabled={isDeleting}
// //                               >
// //                                 <FiUserPlus size={16} />
// //                               </button>
// //                             )}

// //                             {/* Assign or change branch */}
// //                             <button
// //                               type="button"
// //                               title={hasBranch ? "Change branch" : "Assign branch"}
// //                               aria-label={hasBranch ? "Change branch" : "Assign branch"}
// //                               style={{ ...editBtnStyle, color: "#16a34a" }}
// //                               onClick={() => openBranchAssignment(device)}
// //                               disabled={isDeleting}
// //                             >
// //                               <FiMapPin size={16} />
// //                             </button>

// //                             {/* EDIT */}
// //                             <button
// //                               type="button"
// //                               title="Edit device"
// //                               aria-label="Edit device"
// //                               style={editBtnStyle}
// //                               onClick={() => openEdit(device)}
// //                               disabled={isDeleting}
// //                             >
// //                               <FiEdit2 size={15} />
// //                             </button>

// //                             {/* DELETE */}
// //                             <button
// //                               type="button"
// //                               title="Delete device"
// //                               aria-label="Delete device"
// //                               style={{
// //                                 ...deleteBtnStyle,
// //                                 opacity: isDeleting ? 0.5 : 1,
// //                               }}
// //                               onClick={() => setDeleteCandidate(device)}
// //                               disabled={isDeleting}
// //                             >
// //                               <FiTrash2 size={15} />
// //                             </button>
// //                           </div>
// //                         </td>

// //                         {canAssignCustomer && (
// //                           <td>
// //                             <div className="relay-control">
// //                               <label className="relay-switch" title={
// //                                 device.device_status !== "ONLINE"
// //                                   ? "Device is offline. Relay control is disabled."
// //                                   : device.relay_state === null || device.relay_state === undefined
// //                                     ? "Relay state unavailable from telemetry"
// //                                     : `Relay is ${device.relay_state ? "ON" : "OFF"}`
// //                               }>
// //                                 <input
// //                                   type="checkbox"
// //                                   checked={device.relay_state === true}
// //                                   disabled={
// //                                     device.device_status !== "ONLINE" ||
// //                                     !!relayLoading[key] ||
// //                                     device.relay_state === null ||
// //                                     device.relay_state === undefined
// //                                   }
// //                                   onChange={(event) => handleRelayControl(device, event.target.checked)}
// //                                 />
// //                                 <span className="relay-slider" />
// //                               </label>
// //                               <span className={`relay-status ${device.relay_state === true ? "on" : "off"}`}>
// //                                 {/* {relayLoading[key]
// //                                   ? "Sending..."
// //                                   : device.relay_state === null || device.relay_state === undefined
// //                                   ? "Unknown"
// //                                   : device.relay_state ? "ON" : "OFF"} */}
// //                               </span>
// //                             </div>
// //                             {relayErrors[key] && (
// //                               <div className="relay-error">{relayErrors[key]}</div>
// //                             )}
// //                           </td>
// //                         )}
// //                       </tr>
// //                     );
// //                   })}
// //                 </tbody>
// //               </table>
// //             )}
// //           </div>
// //         </>
// //       ) : editingDevice ? (
// //         <div className="admins-panel">
// //           <div className="admins-panel-header">
// //             <FiCpu size={22} />
// //             <div>
// //               <h2>{editingDevice ? "Edit AC Device" : "Add AC Device"}</h2>
// //               <p>
// //                 {editingDevice
// //                   ? `Updating ${editingDevice.ac_id}. Leave MQTT password blank to keep the current one.`
// //                   : "Create the device independently, or select a branch to link it directly to the hierarchy."}
// //               </p>
// //             </div>
// //           </div>

// //           <form className="admins-form" onSubmit={handleSubmit}>
// //             <div className="form-grid">
// //               <label>
// //                 AC ID *
// //                 <input
// //                   value={form.ac_id}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       ac_id: event.target.value,
// //                     }))
// //                   }
// //                   placeholder="AC-MH-PUN-001"
// //                   required
// //                 />
// //               </label>

// //               <label>
// //                 Device Name *
// //                 <input
// //                   value={form.device_name}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       device_name: event.target.value,
// //                     }))
// //                   }
// //                   placeholder="Pune Office AC 01"
// //                   required
// //                 />
// //               </label>

// //               {!editingDevice && (
// //                 <label>
// //                   Assign to Branch *
// //                   <select
// //                     className="branch-select"
// //                     value={creationBranchId}
// //                     onChange={(event) => setCreationBranchId(event.target.value)}
// //                     disabled={branchesLoading || saving}
// //                   >
// //                     <option value="">{branchesLoading ? "Loading branches..." : "Select a branch"}</option>
// //                     {branches.map((branch) => (
// //                       <option key={branch.id} value={branch.id}>
// //                         {[branch.customer_name, branch.name, branch.location_label].filter(Boolean).join(" — ")}
// //                       </option>
// //                     ))}
// //                   </select>
// //                   {/* <small>Required: the device will be linked to this branch immediately and will appear in the matching geographical or zonal filters.</small> */}
// //                 </label>
// //               )}

// //               <label>
// //                 Status *
// //                 <select
// //                   value={form.status}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       status: event.target.value,
// //                     }))
// //                   }
// //                 >
// //                   <option value="OFF">OFF</option>
// //                   <option value="ON">ON</option>
// //                 </select>
// //               </label>

// //               <label>
// //                 Capacity (Ton) *
// //                 <input
// //                   type="number"
// //                   min="0.1"
// //                   step="0.1"
// //                   value={form.capacity_ton}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       capacity_ton: event.target.value,
// //                     }))
// //                   }
// //                   placeholder="1.5"
// //                   required
// //                 />
// //               </label>

// //               <label>
// //                 Installation Date *
// //                 <input
// //                   type="date"
// //                   value={form.installation_date}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       installation_date: event.target.value,
// //                     }))
// //                   }
// //                   required
// //                 />
// //               </label>

// //               <label>
// //                 Last Maintenance Date
// //                 <input
// //                   type="date"
// //                   value={form.last_maintenance_date}
// //                   min={form.installation_date || undefined}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       last_maintenance_date: event.target.value,
// //                     }))
// //                   }
// //                 />
// //               </label>
// //             </div>

// //             <details className="ac-comparison-section">
// //               {/* AC MASTER DATABASE SELECTION */}
// //               <div className="ac-master-picker">

// //                 <div className="ac-master-picker-header">
// //                   <div>
// //                     <h3>AC Master Database</h3>
// //                     <p>
// //                       Select the manufacturer and model to automatically
// //                       retrieve AC specifications.
// //                     </p>
// //                   </div>

// //                   <span className="ac-master-status">
// //                     Master Data
// //                   </span>
// //                 </div>

// //                 {acMasterError && (
// //                   <div className="ac-master-error">
// //                     {acMasterError}
// //                   </div>
// //                 )}

// //                 <div className="ac-master-picker-grid">

// //                   <label>
// //                     AC Brand

// //                     <select
// //                       value={acMasterBrandId}
// //                       disabled={acMasterBrandsLoading || saving}
// //                       onChange={(event) => {
// //                         const brandId = event.target.value;

// //                         setAcMasterBrandId(brandId);
// //                         setAcMasterModels([]);
// //                         setAcMasterDetail(null);

// //                         setForm((previous) => ({
// //                           ...previous,
// //                           master_model: "",
// //                           manufacturer: "",
// //                           model_number: "",
// //                           ac_type: "",
// //                           compressor_technology: "",
// //                           rated_cooling_capacity_w: "",
// //                           rated_input_power_w: "",
// //                           iseer_rating: "",
// //                           bee_star_rating: "",
// //                           bee_label_year: "",
// //                           annual_energy_consumption_kwh: "",
// //                         }));
// //                       }}
// //                     >
// //                       <option value="">
// //                         {acMasterBrandsLoading
// //                           ? "Loading brands..."
// //                           : "Select AC Brand"}
// //                       </option>

// //                       {acMasterBrands.map((brand) => (
// //                         <option key={brand.id} value={brand.id}>
// //                           {brand.brand_name}
// //                         </option>
// //                       ))}
// //                     </select>
// //                   </label>

// //                   <label>
// //                     AC Model

// //                     <select
// //                       value={form.master_model}
// //                       disabled={
// //                         !acMasterBrandId ||
// //                         acMasterModelsLoading ||
// //                         saving
// //                       }
// //                       onChange={(event) => {
// //                         setForm((previous) => ({
// //                           ...previous,
// //                           master_model: event.target.value,
// //                         }));
// //                       }}
// //                     >
// //                       <option value="">
// //                         {!acMasterBrandId
// //                           ? "Select brand first"
// //                           : acMasterModelsLoading
// //                           ? "Loading models..."
// //                           : "Select AC Model"}
// //                       </option>

// //                       {acMasterModels.map((model) => (
// //                         <option key={model.id} value={model.id}>
// //                           {model.model_number}
// //                           {model.model_name
// //                             ? ` — ${model.model_name}`
// //                             : ""}
// //                         </option>
// //                       ))}
// //                     </select>
// //                   </label>

// //                 </div>

// //                 {acMasterDetailLoading && (
// //                   <p className="ac-master-loading">
// //                     Fetching AC specifications...
// //                   </p>
// //                 )}

// //                 {acMasterDetail && !acMasterDetailLoading && (
// //                   <div className="ac-master-detail">

// //                     <h4>
// //                       <span>✓</span> Model Specifications Retrieved
// //                     </h4>

// //                     <div className="ac-master-detail-grid">

// //                       <div>
// //                         <small>Brand</small>
// //                         <strong>{acMasterDetail.brand_name || "-"}</strong>
// //                       </div>

// //                       <div>
// //                         <small>Model Number</small>
// //                         <strong>{acMasterDetail.model_number || "-"}</strong>
// //                       </div>

// //                       <div>
// //                         <small>AC Type</small>
// //                         <strong>{acMasterDetail.ac_type || "-"}</strong>
// //                       </div>

// //                       <div>
// //                         <small>Capacity</small>
// //                         <strong>
// //                           {acMasterDetail.technical_specs?.capacity_ton ?? "-"} Ton
// //                         </strong>
// //                       </div>

// //                       <div>
// //                         <small>Cooling Capacity</small>
// //                         <strong>
// //                           {acMasterDetail.technical_specs?.cooling_capacity_w ?? "-"} W
// //                         </strong>
// //                       </div>

// //                       <div>
// //                         <small>Refrigerant</small>
// //                         <strong>
// //                           {acMasterDetail.technical_specs?.refrigerant || "-"}
// //                         </strong>
// //                       </div>

// //                       <div>
// //                         <small>Rated Input Power</small>
// //                         <strong>
// //                           {acMasterDetail.power_specs?.rated_input_power_w ?? "-"} W
// //                         </strong>
// //                       </div>

// //                       <div>
// //                         <small>Rated Voltage</small>
// //                         <strong>
// //                           {acMasterDetail.power_specs?.rated_voltage_v ?? "-"} V
// //                         </strong>
// //                       </div>

// //                       <div>
// //                         <small>Operating Current</small>
// //                         <strong>
// //                           {acMasterDetail.technical_specs?.operating_current_a ?? "-"} A
// //                         </strong>
// //                       </div>

// //                       <div>
// //                         <small>Compressor</small>
// //                         <strong>
// //                           {acMasterDetail.technical_specs?.compressor_type || "-"}
// //                         </strong>
// //                       </div>

// //                     </div>
// //                   </div>
// //                 )}

// //               </div>
// //               <summary>
// //                 <span>
// //                   <strong>AC Comparison Specifications</strong>
// //                   <small>Optional product details used for comparing similar AC units</small>
// //                 </span>
// //                 <span className="ac-comparison-badge">Optional</span>
// //               </summary>

// //               <div className="form-grid ac-comparison-grid">
// //                 <label>
// //                   Manufacturer / Brand
// //                   <input
// //                     type="text"
// //                     value={form.manufacturer}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, manufacturer: event.target.value }))}
// //                     placeholder="e.g. Daikin, LG, Voltas"
// //                     maxLength={120}
// //                   />
// //                 </label>

// //                 <label>
// //                   Model Number
// //                   <input
// //                     type="text"
// //                     value={form.model_number}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, model_number: event.target.value }))}
// //                     placeholder="e.g. FTKM50"
// //                     maxLength={120}
// //                   />
// //                 </label>

// //                 <label>
// //                   AC Type
// //                   <select
// //                     value={form.ac_type}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, ac_type: event.target.value }))}
// //                   >
// //                     <option value="">Select AC type</option>
// //                     <option value="SPLIT">Split</option>
// //                     <option value="WINDOW">Window</option>
// //                     <option value="CASSETTE">Cassette</option>
// //                     <option value="DUCTABLE">Ductable</option>
// //                     <option value="PORTABLE">Portable</option>
// //                     <option value="CENTRAL">Central</option>
// //                     <option value="OTHER">Other</option>
// //                   </select>
// //                 </label>

// //                 <label>
// //                   Compressor Technology
// //                   <select
// //                     value={form.compressor_technology}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, compressor_technology: event.target.value }))}
// //                   >
// //                     <option value="">Select technology</option>
// //                     <option value="INVERTER">Inverter</option>
// //                     <option value="NON_INVERTER">Non-inverter</option>
// //                   </select>
// //                 </label>

// //                 <label>
// //                   Rated Cooling Capacity (W)
// //                   <input
// //                     type="number"
// //                     min="0"
// //                     step="any"
// //                     value={form.rated_cooling_capacity_w}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, rated_cooling_capacity_w: event.target.value }))}
// //                     placeholder="e.g. 5000"
// //                   />
// //                 </label>

// //                 <label>
// //                   Rated Input Power (W)
// //                   <input
// //                     type="number"
// //                     min="0"
// //                     step="any"
// //                     value={form.rated_input_power_w}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, rated_input_power_w: event.target.value }))}
// //                     placeholder="e.g. 1500"
// //                   />
// //                 </label>

// //                 <label>
// //                   ISEER Rating
// //                   <input
// //                     type="number"
// //                     min="0"
// //                     step="0.01"
// //                     value={form.iseer_rating}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, iseer_rating: event.target.value }))}
// //                     placeholder="e.g. 4.5"
// //                   />
// //                 </label>

// //                 <div className="bee-rating-field" role="group" aria-labelledby="bee-rating-label">
// //                   <span id="bee-rating-label" className="bee-rating-label">BEE Star Rating</span>
// //                   <div className="bee-star-picker" role="radiogroup" aria-label="BEE star rating">
// //                     {[1, 2, 3, 4, 5].map((rating) => {
// //                       const selectedRating = Number(form.bee_star_rating) || 0;
// //                       const isSelected = selectedRating === rating;
// //                       const isFilled = rating <= selectedRating;
// //                       return (
// //                         <button
// //                           key={rating}
// //                           type="button"
// //                           className={`bee-star-button${isFilled ? " is-filled" : ""}`}
// //                           role="radio"
// //                           aria-checked={isSelected}
// //                           aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
// //                           title={`${rating} ${rating === 1 ? "star" : "stars"}`}
// //                           onClick={() => setForm((previous) => ({ ...previous, bee_star_rating: String(rating) }))}
// //                         >
// //                           {isFilled ? "★" : "☆"}
// //                         </button>
// //                       );
// //                     })}
// //                   </div>
// //                   <small className="bee-rating-hint">
// //                     {form.bee_star_rating
// //                       ? `${form.bee_star_rating} out of 5 stars selected`
// //                       : "Click a star to select the BEE rating."}
// //                   </small>
// //                 </div>

// //                 <label>
// //                   BEE Label Validity Year
// //                   <input
// //                     type="number"
// //                     min="2000"
// //                     max="2100"
// //                     step="1"
// //                     value={form.bee_label_year}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, bee_label_year: event.target.value }))}
// //                     placeholder="e.g. 2026"
// //                   />
// //                 </label>

// //                 <label>
// //                   Annual Energy Consumption (kWh)
// //                   <input
// //                     type="number"
// //                     min="0"
// //                     step="any"
// //                     value={form.annual_energy_consumption_kwh}
// //                     onChange={(event) => setForm((previous) => ({ ...previous, annual_energy_consumption_kwh: event.target.value }))}
// //                     placeholder="e.g. 840"
// //                   />
// //                 </label>
// //               </div>
// //             </details>

// //             <div className="assign-card" style={{ marginTop: 20 }}>
// //               <div className="admins-panel-header">
// //                 <FiCheckCircle />
// //                 <div>
// //                   <p>
// //                     {editingDevice
// //                       ? "Customer and Site assignments are edited from the device list."
// //                       : "This operation only creates the device. Customer and Site are assigned separately from the device list."}
// //                   </p>
// //                 </div>
// //               </div>
// //             </div>

// //             {/* ---- MQTT Credentials ---- */}
// //             <div className="admins-panel-header" style={{ marginTop: 20 }}>
// //               <div>
// //                 <p>MQTT Credentials</p>
// //               </div>
// //             </div>

// //             <div className="form-grid">
// //               <label>
// //                 MQTT Client ID {editingDevice ? "" : "*"}
// //                 <input
// //                   type="text"
// //                   value={form.clientid}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       clientid: event.target.value,
// //                     }))
// //                   }
// //                   placeholder="AC-MH-PUN-001"
// //                   autoComplete="off"
// //                   required={!editingDevice}
// //                 />
// //               </label>

// //               <label>
// //                 MQTT Username {editingDevice ? "" : "*"}
// //                 <input
// //                   type="text"
// //                   value={form.username}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       username: event.target.value,
// //                     }))
// //                   }
// //                   placeholder="Enter MQTT username"
// //                   autoComplete="off"
// //                   required={!editingDevice}
// //                 />
// //               </label>

// //               <label>
// //                 MQTT Password{" "}
// //                 {editingDevice ? "(leave blank to keep)" : "*"}
// //                 <input
// //                   type="password"
// //                   value={form.password}
// //                   onChange={(event) =>
// //                     setForm((previous) => ({
// //                       ...previous,
// //                       password: event.target.value,
// //                     }))
// //                   }
// //                   placeholder={
// //                     editingDevice
// //                       ? "Leave blank to keep current password"
// //                       : "Enter MQTT password"
// //                   }
// //                   autoComplete="new-password"
// //                   required={!editingDevice}
// //                 />
// //               </label>
// //             </div>

// //             {formError && <div className="form-error">{formError}</div>}

// //             <div className="panel-actions">
// //               <button
// //                 type="button"
// //                 className="btn-secondary"
// //                 onClick={backToList}
// //                 disabled={saving}
// //               >
// //                 Cancel
// //               </button>

// //               <button
// //                 type="submit"
// //                 className="btn-primary"
// //                 disabled={saving}
// //               >
// //                 {saving
// //                   ? editingDevice
// //                     ? "Updating..."
// //                     : "Creating..."
// //                   : editingDevice
// //                   ? "Update Device"
// //                   : "Create Device"}
// //               </button>
// //             </div>
// //           </form>
// //         </div>
// //       ) : (
// //         <AddDevicesWizard
// //           branches={branches}
// //           branchesLoading={branchesLoading}
// //           onCancel={backToList}
// //           onComplete={({ partial, created, total }) => {
// //             fetchDevices();
// //             setView("list");
// //             showToast(
// //               partial
// //                 ? `${created} of ${total} AC devices created. Review the device list for successful creations.`
// //                 : `${created} AC device(s) created and assigned to the selected branch.`,
// //               partial ? "warning" : "success"
// //             );
// //           }}
// //         />
// //       )}

// //       {/* DELETE CONFIRMATION MODAL */}
// //       {deleteCandidate && (
// //         <div
// //           className="admins-modal-overlay"
// //           onClick={() => {
// //             if (!deletingKey) setDeleteCandidate(null);
// //           }}
// //         >
// //           <div
// //             className="admins-modal"
// //             role="alertdialog"
// //             aria-modal="true"
// //             aria-labelledby="delete-device-title"
// //             aria-describedby="delete-device-description"
// //             onClick={(event) => event.stopPropagation()}
// //           >
// //             <div className="admins-modal-header">
// //               <FiTrash2 size={20} color="#dc2626" />
// //               <h3 id="delete-device-title">Delete AC device?</h3>
// //             </div>

// //             <div className="admins-modal-body">
// //               <p>
// //                 Are you sure you want to delete{" "}
// //                 <strong>{deleteCandidate.ac_id}</strong>
// //                 {deleteCandidate.device_name
// //                   ? ` (${deleteCandidate.device_name})`
// //                   : ""}
// //                 ?
// //               </p>
// //               <p className="admins-modal-warning">
// //                 This action cannot be undone.
// //               </p>
// //             </div>

// //             <div className="admins-modal-actions">
// //               <button
// //                 type="button"
// //                 className="btn-secondary"
// //                 onClick={() => setDeleteCandidate(null)}
// //                 disabled={Boolean(deletingKey)}
// //               >
// //                 Cancel
// //               </button>
// //               <button
// //                 type="button"
// //                 className="btn-danger"
// //                 onClick={async () => {
// //                   const device = deleteCandidate;
// //                   if (!device) return;
// //                   await handleDelete(device);
// //                   setDeleteCandidate(null);
// //                 }}
// //                 disabled={Boolean(deletingKey)}
// //               >
// //                 {deletingKey ? "Deleting..." : "Delete device"}
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {/* CUSTOMER ASSIGNMENT MODAL */}
// //       {showCustomerModal && selectedDevice && (
// //         <div className="assignment-modal-overlay" onClick={closeCustomerModal}>
// //           <div
// //             className="assignment-modal"
// //             onClick={(event) => event.stopPropagation()}
// //           >
// //             <div
// //               className="admins-panel-header"
// //               style={{ justifyContent: "space-between" }}
// //             >
// //               <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
// //                 <FiUserPlus />
// //                 <div>
// //                   <h2>
// //                     {selectedDevice.customer_id
// //                       ? "Change Customer"
// //                       : "Assign Customer"}
// //                   </h2>
// //                   <p>
// //                     Device: <strong>{selectedDevice.ac_id}</strong>
// //                   </p>
// //                 </div>
// //               </div>

// //               <button
// //                 type="button"
// //                 className="btn-secondary"
// //                 onClick={closeCustomerModal}
// //               >
// //                 <FiX />
// //               </button>
// //             </div>

// //             <div className="assign-card" style={{ marginTop: 18 }}>
// //               <div className="assign-row">
// //                 <span className="assign-label">AC ID</span>
// //                 <span className="assign-value">{selectedDevice.ac_id}</span>
// //               </div>

// //               <div className="assign-row">
// //                 <span className="assign-label">Device</span>
// //                 <span className="assign-value">
// //                   {selectedDevice.device_name || "—"}
// //                 </span>
// //               </div>

// //               <div className="assign-row">
// //                 <span className="assign-label">Customer</span>
// //                 <span className="assign-value">
// //                   {selectedDevice.customer_name || "Not assigned"}
// //                 </span>
// //               </div>

// //               <div className="assign-row">
// //                 <span className="assign-label">Branch</span>
// //                 <span className="assign-value">
// //                   {selectedDevice.branch_name || "Not assigned"}
// //                 </span>
// //               </div>
// //             </div>

// //             <div style={{ marginTop: 20 }}>
// //               <label>
// //                 Search Customer
// //                 <input
// //                   value={customerSearch}
// //                   onChange={(event) => setCustomerSearch(event.target.value)}
// //                   placeholder="Search customer..."
// //                 />
// //               </label>

// //               <div
// //                 style={{ marginTop: 12, maxHeight: 260, overflowY: "auto" }}
// //               >
// //                 {customersLoading ? (
// //                   <div className="admins-loading">Loading customers...</div>
// //                 ) : filteredCustomers.length === 0 ? (
// //                   <div className="admins-empty">No customers found.</div>
// //                 ) : (
// //                   filteredCustomers.map((customer) => (
// //                     <button
// //                       key={
// //                         customer.tpt_customer_id ||
// //                         customer.cloud_customer_id ||
// //                         customer.id?.id ||
// //                         customerLabel(customer)
// //                       }
// //                       type="button"
// //                       className="btn-secondary"
// //                       style={{
// //                         width: "100%",
// //                         justifyContent: "space-between",
// //                         marginBottom: 8,
// //                       }}
// //                       onClick={() => assignCustomer(customer)}
// //                       disabled={assigning || (Object.prototype.hasOwnProperty.call(customer || {}, "local_id") && !customer.local_id)}
// //                       title={Object.prototype.hasOwnProperty.call(customer || {}, "local_id") && !customer.local_id ? "This customer has no local record yet" : "Assign device to customer"}
// //                     >
// //                       <span>{customerLabel(customer)}</span>
// //                       <FiUserPlus />
// //                     </button>
// //                   ))
// //                 )}
// //               </div>
// //             </div>

// //             {assignmentError && (
// //               <div className="form-error" style={{ marginTop: 15 }}>
// //                 {assignmentError}
// //               </div>
// //             )}

// //             <div className="panel-actions">
// //               <button
// //                 type="button"
// //                 className="btn-secondary"
// //                 onClick={closeCustomerModal}
// //                 disabled={assigning}
// //               >
// //                 Cancel
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {/* PHYSICAL LOCATION ASSIGNMENT MODAL */}
// //       {showBranchModal && selectedDevice && (
// //         <div className="assignment-modal-overlay" onClick={closeBranchModal}>
// //           <div className="assignment-modal" onClick={(event) => event.stopPropagation()}>
// //             <div className="admins-panel-header" style={{ justifyContent: "space-between" }}>
// //               <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
// //                 <FiMapPin />
// //                 <div>
// //                   <h2>{selectedDevice.branch_id || selectedDevice.branch_name ? "Change Device Location" : "Assign Device Location"}</h2>
// //                   <p>Device: <strong>{selectedDevice.ac_id}</strong></p>
// //                 </div>
// //               </div>
// //               <button type="button" className="btn-secondary" onClick={closeBranchModal}>
// //                 <FiX />
// //               </button>
// //             </div>

// //             <div className="assign-card" style={{ marginTop: 18 }}>
// //               <div className="assign-row">
// //                 <span className="assign-label">AC ID</span>
// //                 <span className="assign-value">{selectedDevice.ac_id}</span>
// //               </div>
// //               <div className="assign-row">
// //                 <span className="assign-label">Device</span>
// //                 <span className="assign-value">{selectedDevice.device_name || "—"}</span>
// //               </div>
// //               <div className="assign-row">
// //                 <span className="assign-label">Customer</span>
// //                 <span className="assign-value">{selectedDevice.customer_name || "Not assigned (will follow selected branch customer)"}</span>
// //               </div>
// //               <div className="assign-row">
// //                 <span className="assign-label">Current Location</span>
// //                 <span className="assign-value">{[selectedDevice.branch_name, selectedDevice.building_name, selectedDevice.floor_name, selectedDevice.room_name].filter(Boolean).join(" › ") || "Not assigned"}</span>
// //               </div>
// //             </div>

// //             <div style={{ marginTop: 20 }}>
// //               {!assignmentBranch ? (
// //                 <>
// //                   <label>Search Branch
// //                     <input value={branchSearch} onChange={(event) => setBranchSearch(event.target.value)} placeholder="Search branch, code, or location..." />
// //                   </label>
// //                   <div className="site-assignment-list">
// //                     {branchesLoading ? <div className="admins-loading">Loading branches...</div> : filteredBranches.length === 0 ? <div className="admins-empty">No accessible branches found.</div> : filteredBranches.map((branch) => (
// //                       <button key={branch.id} type="button" className="site-assignment-item" onClick={() => chooseAssignmentBranch(branch)} disabled={assigning}>
// //                         <div className="site-assignment-info"><strong>{branch.name}</strong><small>{[branch.customer_name, branch.location_label].filter(Boolean).join(" · ") || branch.code || "Branch"}</small>{branch.code && <small>Code: {branch.code}</small>}</div>
// //                         <div className="site-assignment-action">Select <FiMapPin /></div>
// //                       </button>
// //                     ))}
// //                   </div>
// //                 </>
// //               ) : (
// //                 <>
// //                   <div className="assign-row" style={{ marginBottom: 14 }}>
// //                     <span className="assign-label">Selected Branch</span>
// //                     <span className="assign-value">{assignmentBranch.name}</span>
// //                     <button type="button" className="btn-secondary" 
// //                       onClick={() => { 
// //                         setAssignmentBranch(null); 
// //                         setAssignmentSites([]);
// //                         setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
// //                         setAssignmentBuildingId(""); 
// //                         setAssignmentFloorId(""); 
// //                         setAssignmentRoomId(""); 
// //                       }} 
// //                       disabled={assigning}>Change</button>
// //                   </div>
// //                   {sitesLoading 
// //                     ? <div className="admins-loading">Loading physical locations...</div> 
// //                     : assignmentBuildings.length === 0 && assignmentFloors.length === 0 ? 
// //                     (
// //                       <div className="admins-empty">
// //                         No Buildings or Floors found for this branch.
// //                         Please configure the physical hierarchy in Locations first.
// //                       </div>
// //                     ) : (() => {
// //                       // Physical dropdowns are loaded from their own database APIs, not inferred from Sites.
// //                       const hasBuilding = assignmentBuildings.length > 0;
// //                       const buildings = assignmentBuildings;
// //                       const floors = assignmentFloors.filter((floor) =>
// //                         !hasBuilding || String(floor.building || "") === assignmentBuildingId
// //                       );
// //                       const rooms = assignmentRooms.filter((room) =>
// //                         String(room.floor || "") === assignmentFloorId
// //                       );
// //                       const hasRoom = rooms.length > 0;
                      

// //                       return <div style={{ display: "grid", gap: 14 }}>
                      
// //                       {hasBuilding && 
// //                         <label>Building 
// //                             <span style={{ color: "#dc2626" }}>*</span>
// //                             <select value={assignmentBuildingId} 
// //                               onChange={(event) => { 
// //                                 setAssignmentBuildingId(event.target.value); 
// //                                 setAssignmentFloorId(""); 
// //                                 setAssignmentRoomId(""); }}
// //                               >
// //                                 <option value="">Select Building</option>
// //                                 {buildings.map((item) => 
// //                                   <option key={item.id} value={item.id}>
// //                                     {item.name}
// //                                   </option>
// //                                 )}
// //                             </select>
// //                         </label>
// //                       }

// //                       <label>Floor 
// //                         <span style={{ color: "#dc2626" }}>*</span>
// //                         <select 
// //                           value={assignmentFloorId} 
// //                           onChange={(event) => { 
// //                             setAssignmentFloorId(event.target.value); 
// //                             setAssignmentRoomId(""); 
// //                           }} 
// //                           disabled={hasBuilding && !assignmentBuildingId}>
// //                             <option value="">Select Floor (mandatory)</option>
// //                             {floors.map((item) => 
// //                               <option key={item.id} value={item.id}>
// //                                 {item.name}
// //                               </option>
// //                             )}
// //                         </select>
// //                       </label>
                      
// //                       {hasRoom && 
// //                         <label>Room 
// //                           <span style={{ color: "#dc2626" }}>*</span>
// //                           <select value={assignmentRoomId} 
// //                             onChange={(event) => setAssignmentRoomId(event.target.value)} 
// //                             disabled={!assignmentFloorId}
// //                           >
// //                             <option value="">Select Room</option>
// //                             {rooms.map((item) => 
// //                               <option key={item.id} value={item.id}>
// //                                 {item.name}
// //                               </option>
// //                             )}
// //                           </select>
// //                         </label>
// //                       }
// //                       <button
// //                         type="button"
// //                         className="btn-primary"
// //                         onClick={assignSite}
// //                         disabled={
// //                           assigning ||
// //                           !assignmentFloorId ||
// //                           (assignmentBuildings.length > 0 && !assignmentBuildingId) ||
// //                           (
// //                             assignmentRooms.some(
// //                               (room) => String(room.floor) === String(assignmentFloorId)
// //                             ) && !assignmentRoomId
// //                           )
// //                         }
// //                       >
// //                         {assigning
// //                           ? "Assigning..."
// //                           : `Assign Device to ${
// //                               assignmentRoomId ? "Room" : "Floor"
// //                             }`}
// //                       </button>
// //                       {/* {!targetSite && assignmentFloorId && (!hasRoom || assignmentRoomId) && 
// //                         <small className="form-error">No matching Site record exists for this physical location. Create its Site record before assigning the device.</small>
// //                       } */}
// //                       </div>;
// //                     })()
// //                   }
// //                 </>
// //               )}
// //             </div>

// //             {assignmentError && <div className="form-error" style={{ marginTop: 15 }}>{assignmentError}</div>}
// //             <div className="panel-actions">
// //               <button type="button" className="btn-secondary" onClick={closeBranchModal} disabled={assigning}>Cancel</button>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //     </div>
// //   );
// // }

// // export default ACCreation;



// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import PageLoader from "../Layout/PageLoader";
// import {
//   FiCheckCircle,
//   FiCpu,
//   FiRefreshCw,
//   FiSearch,
//   FiUserPlus,
//   FiMapPin,
//   FiX,
//   FiEdit2,
//   FiTrash2,
// } from "react-icons/fi";
// import { useAuth } from "../Layout/AuthContext";
// import BulkDeviceCreator from "./BulkDeviceCreator";
// import "./AdminCreation.css";

// const API_BASE = (
//   import.meta.env.VITE_API_BASE_URL ||
//   `http://${window.location.hostname}:8000/api`
// ).replace(/\/$/, "");

// const DEVICES_URL = `${API_BASE}/devices/`;
// const CREATE_DEVICE_URL = `${API_BASE}/devices/create/`;
// const ASSIGN_CUSTOMER_URL = `${API_BASE}/devices/assign/customer/`;
// const ASSIGN_BRANCH_URL = `${API_BASE}/devices/assign/branch/`;
// const RELAY_CONTROL_URL = `${API_BASE}/devices/relay/`;
// const TELEMETRY_URL = `${API_BASE}/ac-data/`;
// const CUSTOMERS_URL = `${API_BASE}/customers/`;
// const CLOUD_CUSTOMERS_URL = `${API_BASE}/cloud/customers/`;
// const BRANCHES_URL = `${API_BASE}/branches/`;
// const SITES_URL = `${API_BASE}/sites/`;
// const AC_MASTER_BRANDS_URL = `${API_BASE}/ac-master/brands/`;
// const AC_MASTER_MODELS_URL = `${API_BASE}/ac-master/models/`;

// const deviceDetailUrl = (deviceId, cloudOnly = false) =>
//   cloudOnly
//     ? `${API_BASE}/devices/cloud/${encodeURIComponent(deviceId)}/`
//     : `${API_BASE}/devices/${encodeURIComponent(deviceId)}/`;

// const branchesUrlFor = (customerId) => {
//   const url = new URL(BRANCHES_URL);
//   if (customerId) url.searchParams.set("customer", String(customerId));
//   return url.toString();
// };

// const getToken = () =>
//   localStorage.getItem("token") ||
//   localStorage.getItem("authToken") ||
//   localStorage.getItem("access_token") ||
//   localStorage.getItem("accessToken") ||
//   "";

// const authHeaders = () => {
//   const token = getToken();
//   return {
//     "Content-Type": "application/json",
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };
// };

// const normalizeList = (response) =>
//   Array.isArray(response)
//     ? response
//     : Array.isArray(response?.data)
//     ? response.data
//     : Array.isArray(response?.results)
//     ? response.results
//     : [];

// const parseTelemetryValue = (record) => {
//   let value = record?.value ?? record?.telemetry ?? record?.data ?? record;
//   if (typeof value === "string") {
//     try { value = JSON.parse(value); } catch { return null; }
//   }
//   return value && typeof value === "object" ? value : null;
// };

// const asRelayBoolean = (value) => {
//   if (value === true || value === 1 || value === "1") return true;
//   if (value === false || value === 0 || value === "0") return false;
//   if (typeof value === "string") {
//     const normalized = value.trim().toLowerCase();
//     if (["on", "true", "active", "high"].includes(normalized)) return true;
//     if (["off", "false", "inactive", "low"].includes(normalized)) return false;
//   }
//   return null;
// };

// const getRelayValueFromDevice = (device) => {
//   const candidates = [
//     device?.relay_state, device?.relayState, device?.relay,
//     device?.telemetry?.relay, device?.telemetry?.relay_state,
//     device?.latest_telemetry?.relay, device?.latest_telemetry?.relay_state,
//   ];
//   for (const candidate of candidates) {
//     const parsed = asRelayBoolean(candidate);
//     if (parsed !== null) return parsed;
//   }
//   for (const source of [device?.value, device?.data]) {
//     const parsedSource = parseTelemetryValue({ value: source });
//     if (parsedSource) {
//       const parsed = asRelayBoolean(parsedSource.relay ?? parsedSource.relay_state);
//       if (parsed !== null) return parsed;
//     }
//   }
//   return null;
// };

// const collectTelemetryRecords = (payload) => {
//   if (Array.isArray(payload)) return payload;
//   if (!payload || typeof payload !== "object") return [];
//   for (const key of ["data", "results", "records", "telemetry", "items"]) {
//     if (Array.isArray(payload[key])) return payload[key];
//   }
//   if (payload.value !== undefined || payload.relay !== undefined) return [payload];
//   return [];
// };


// const customerLabel = (customer) =>
//   customer
//     ? customer.company ||
//       customer.title ||
//       customer.name ||
//       customer.code ||
//       `Customer #${customer.id}`
//     : "—";

// const emptyForm = {
//   ac_id: "",
//   device_name: "",
//   status: "OFF",
//   capacity_ton: "",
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
//   installation_date: "",
//   last_maintenance_date: "",
//   clientid: "",
//   username: "",
//   password: "",
//   master_model: "",
// };


// function ACCreation() {
//   const { user } = useAuth();
//   const canAssignCustomer = user?.role === "ORG_SUPER_ADMIN";

//   /* ---------- state ---------- */
//   const [view, setView] = useState("list");
//   const [devices, setDevices] = useState([]);
//   const [customers, setCustomers] = useState([]);
//   const [branches, setBranches] = useState([]);
//   const [creationBranchId, setCreationBranchId] = useState("");

//   const [form, setForm] = useState(emptyForm);
//   const [editingDevice, setEditingDevice] = useState(null); // null = create mode
//   const [search, setSearch] = useState("");
//   const [branchHierarchyPopup, setBranchHierarchyPopup] = useState(null);

//   const [loading, setLoading] = useState(true);
//   const [customersLoading, setCustomersLoading] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [deletingKey, setDeletingKey] = useState(null); // row key while deleting
//   const [deleteCandidate, setDeleteCandidate] = useState(null);

//   const [error, setError] = useState("");
//   const [formError, setFormError] = useState("");

//   const [showCustomerModal, setShowCustomerModal] = useState(false);
//   const [showBranchModal, setShowBranchModal] = useState(false);
//   const [selectedDevice, setSelectedDevice] = useState(null);
//   const [customerSearch, setCustomerSearch] = useState("");
//   const [branchSearch, setBranchSearch] = useState("");
//   const [branchesLoading, setBranchesLoading] = useState(false);
//   const [assignmentBranch, setAssignmentBranch] = useState(null);
//   const [assignmentSites, setAssignmentSites] = useState([]);
//   const [assignmentBuildings, setAssignmentBuildings] = useState([]);
//   const [assignmentFloors, setAssignmentFloors] = useState([]);
//   const [assignmentRooms, setAssignmentRooms] = useState([]);
//   const [sitesLoading, setSitesLoading] = useState(false);
//   const [assignmentBuildingId, setAssignmentBuildingId] = useState("");
//   const [assignmentFloorId, setAssignmentFloorId] = useState("");
//   const [assignmentRoomId, setAssignmentRoomId] = useState("");
//   const [assigning, setAssigning] = useState(false);
//   const [assignmentError, setAssignmentError] = useState("");

//   const [relayLoading, setRelayLoading] = useState({});
//   const [relayErrors, setRelayErrors] = useState({});
//   const [toast, setToast] = useState(null);

//   // AC Master Database
//   const [acMasterBrands, setAcMasterBrands] = useState([]);
//   const [acMasterModels, setAcMasterModels] = useState([]);
//   const [acMasterBrandId, setAcMasterBrandId] = useState("");
//   const [acMasterDetail, setAcMasterDetail] = useState(null);

//   const [acMasterBrandsLoading, setAcMasterBrandsLoading] = useState(false);
//   const [acMasterModelsLoading, setAcMasterModelsLoading] = useState(false);
//   const [acMasterDetailLoading, setAcMasterDetailLoading] = useState(false);
//   const [acMasterError, setAcMasterError] = useState("");

//   const showToast = useCallback((message, type = "success") => {
//     setToast({ message, type });
//     window.clearTimeout(showToast.timer);
//     showToast.timer = window.setTimeout(() => setToast(null), 3500);
//   }, []);

//   /* =====================================================
//      FETCHERS
//   ===================================================== */

//   const fetchDevices = useCallback(async ({ silent = false } = {}) => {
//     try {
//       if (!silent) {
//         setLoading(true);
//         setError("");
//       }

//       const [devicesResponse, telemetryResponse] = await Promise.all([
//         fetch(DEVICES_URL, {
//           method: "GET",
//           headers: authHeaders(),
//           cache: "no-store",
//         }),
//         fetch(TELEMETRY_URL, {
//           method: "GET",
//           headers: authHeaders(),
//           cache: "no-store",
//         }).catch(() => null),
//       ]);

//       const deviceResult = await devicesResponse.json().catch(() => ({}));
//       if (!devicesResponse.ok) {
//         throw new Error(
//           deviceResult?.message || deviceResult?.detail || `HTTP ${devicesResponse.status}`
//         );
//       }

//       let telemetryRecords = [];
//       if (telemetryResponse?.ok) {
//         const telemetryPayload = await telemetryResponse.json().catch(() => ({}));
//         telemetryRecords = collectTelemetryRecords(telemetryPayload).map((record) => {
//           const value = parseTelemetryValue(record);
//           return { record, value };
//         }).filter((item) => item.value);
//       }

//       const telemetryByAcId = new Map();
//       const telemetryByDeviceId = new Map();
//       const statusByAcId = new Map();
//       const statusByDeviceId = new Map();

//       telemetryRecords.forEach(({ record, value }) => {
//         const acId = value.ac_id ?? record?.ac_id;
//         const deviceId = value.tpt_device_id ?? value.device_id ?? record?.device_id;
//         const relay = asRelayBoolean(value.relay ?? value.relay_state ?? value.relayState);
//         const deviceStatus = String(
//           value.device_status ?? value.status ??
//           record?.device_status ?? record?.status ?? ""
//         ).trim().toUpperCase();

//         if (relay !== null) {
//           if (acId != null) telemetryByAcId.set(String(acId), relay);
//           if (deviceId != null) telemetryByDeviceId.set(String(deviceId), relay);
//         }

//         if (["ONLINE", "OFFLINE"].includes(deviceStatus)) {
//           if (acId != null) statusByAcId.set(String(acId), deviceStatus);
//           if (deviceId != null) statusByDeviceId.set(String(deviceId), deviceStatus);
//         }
//       });

//       const normalizedDevices = normalizeList(deviceResult).map((device) => {
//         const telemetryRelay =
//           telemetryByAcId.get(String(device.ac_id)) ??
//           telemetryByDeviceId.get(
//             String(device.tpt_device_id ?? device.id)
//           );

//         const directRelay = getRelayValueFromDevice(device);
//         const telemetryStatus =
//           statusByAcId.get(String(device.ac_id)) ??
//           statusByDeviceId.get(String(device.tpt_device_id ?? device.id));
//         // Do not trust a cached device-list status when the telemetry request
//         // has no fresh status for this device.
//         const deviceStatus = telemetryStatus ?? "OFFLINE";

//         return {
//           ...device,
//           device_status: deviceStatus,

//           // Keep relay state independent from device connectivity.
//           // Prefer the latest relay value, otherwise retain the device's last known relay.
//           relay_state:
//             telemetryRelay !== undefined
//               ? telemetryRelay
//               : directRelay,
//         };
//       });
//       setDevices(normalizedDevices);
//     } catch (err) {
//       if (!silent) {
//         setError(err.message || "Unable to load AC devices.");
//       }
//     } finally {
//       if (!silent) {
//         setLoading(false);
//       }
//     }
//   }, []);

//   const fetchCustomers = useCallback(async () => {
//     try {
//       setCustomersLoading(true);

//       const response = await fetch(CUSTOMERS_URL, {
//         method: "GET",
//         headers: authHeaders(),
//         cache: "no-store",
//       });

//       const result = await response.json().catch(() => ({}));

//       if (!response.ok) {
//         throw new Error(
//           result?.message || result?.detail || `HTTP ${response.status}`
//         );
//       }

//       setCustomers(normalizeList(result));
//     } catch (err) {
//       console.error("Customer fetch error:", err);
//     } finally {
//       setCustomersLoading(false);
//     }
//   }, []);

//   const fetchBranches = useCallback(async (customerId) => {
//     try {
//       setBranchesLoading(true);
//       setAssignmentError("");
//       const response = await fetch(branchesUrlFor(customerId), {
//         method: "GET",
//         headers: authHeaders(),
//         cache: "no-store",
//       });
//       const result = await response.json().catch(() => ({}));
//       if (!response.ok) {
//         throw new Error(result?.message || result?.detail || result?.error || `HTTP ${response.status}`);
//       }
//       const rows = normalizeList(result).map((branch) => ({
//         ...branch,
//         id: branch?.id?.id || branch?.id,
//         name: branch?.name || branch?.title || branch?.label || "Unnamed branch",
//         customer_id: branch?.customer_id ?? branch?.customer,
//         customer_name: branch?.customer_name || "",
//         location_label: [
//           branch?.state_name, branch?.district_name, branch?.taluka_name,
//           branch?.city_name, branch?.zone_name, branch?.circle_name,
//           branch?.region_name, branch?.division_name,
//         ].filter(Boolean).join(" › "),
//       }));
//       setBranches(rows);
//     } catch (err) {
//       setBranches([]);
//       setAssignmentError(err.message || "Unable to load branches.");
//     } finally {
//       setBranchesLoading(false);
//     }
//   }, []);

//   const fetchAssignmentSites = useCallback(async (branchId) => {
//     if (!branchId) { setAssignmentSites([]); return; }
//     try {
//       setSitesLoading(true); setAssignmentError("");
//       const url = new URL(BRANCHES_URL);
//       url.searchParams.set("branch", String(branchId));
//       url.searchParams.set("is_active", "true");
//       const [siteResponse, buildingResponse, floorResponse] = await Promise.all([
//         fetch(url.toString(), { headers: authHeaders(), cache: "no-store" }),
//         fetch(`${API_BASE}/buildings/?branch=${encodeURIComponent(branchId)}`, { headers: authHeaders(), cache: "no-store" }),
//         fetch(`${API_BASE}/floors/?branch=${encodeURIComponent(branchId)}`, { headers: authHeaders(), cache: "no-store" }),
//       ]);
//       const [siteResult, buildingResult, floorResult] = await Promise.all([
//         siteResponse.json().catch(() => ({})),
//         buildingResponse.json().catch(() => ({})),
//         floorResponse.json().catch(() => ({})),
//       ]);
//       for (const [response, result] of [[siteResponse, siteResult], [buildingResponse, buildingResult], [floorResponse, floorResult]]) {
//         if (!response.ok) throw new Error(result?.message || result?.detail || result?.error || `HTTP ${response.status}`);
//       }
//       const sites = normalizeList(siteResult);
//       const buildings = normalizeList(buildingResult);
//       const floors = normalizeList(floorResult);
//       const roomResults = await Promise.all(floors.map((floor) =>
//         fetch(`${API_BASE}/rooms/?floor=${encodeURIComponent(floor.id)}`, { headers: authHeaders(), cache: "no-store" })
//           .then(async (response) => {
//             const result = await response.json().catch(() => ({}));
//             if (!response.ok) throw new Error(result?.detail || result?.message || `Unable to load rooms (${response.status})`);
//             return normalizeList(result);
//           })
//       ));
//       setAssignmentSites(sites);
//       setAssignmentBuildings(buildings);
//       setAssignmentFloors(floors);
//       setAssignmentRooms(roomResults.flat());
//     } catch (err) {
//       setAssignmentSites([]); setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
//       setAssignmentError(err.message || "Unable to load physical locations.");
//     } finally { setSitesLoading(false); }
//   }, []);

//   useEffect(() => {
//     fetchDevices();
//     fetchCustomers();
//   }, [fetchDevices, fetchCustomers]);

//   // Refresh device status independently
//   useEffect(() => {
//     const statusRefresh = window.setInterval(() => {
//       if (document.hidden) return;
//       fetchDevices({ silent: true });
//     }, 10000);

//     const onVisible = () => {
//       if (!document.hidden) {
//         fetchDevices({ silent: true });
//       }
//     };

//     document.addEventListener("visibilitychange", onVisible);

//     return () => {
//       window.clearInterval(statusRefresh);
//       document.removeEventListener("visibilitychange", onVisible);
//     };
//   }, [fetchDevices]);

//   // Load AC Master brands
//   useEffect(() => {
//     let cancelled = false;

//     const loadBrands = async () => {
//       try {
//         setAcMasterBrandsLoading(true);
//         setAcMasterError("");

//         const response = await fetch(AC_MASTER_BRANDS_URL, {
//           headers: authHeaders(),
//           cache: "no-store",
//         });

//         const result = await response.json().catch(() => []);

//         if (!response.ok) {
//           throw new Error(
//             result?.detail ||
//             result?.message ||
//             `Unable to load AC brands (${response.status})`
//           );
//         }

//         if (!cancelled) {
//           setAcMasterBrands(normalizeList(result));
//         }
//       } catch (error) {
//         if (!cancelled) {
//           setAcMasterError(error.message);
//         }
//       } finally {
//         if (!cancelled) {
//           setAcMasterBrandsLoading(false);
//         }
//       }
//     };

//     loadBrands();

//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   // Load models whenever the selected brand changes
//   useEffect(() => {
//     let cancelled = false;

//     const loadModels = async () => {
//       if (!acMasterBrandId) {
//         setAcMasterModels([]);
//         return;
//       }

//       try {
//         setAcMasterModelsLoading(true);
//         setAcMasterError("");

//         const url = new URL(AC_MASTER_MODELS_URL);
//         url.searchParams.set("brand_id", acMasterBrandId);

//         const response = await fetch(url.toString(), {
//           headers: authHeaders(),
//           cache: "no-store",
//         });

//         const result = await response.json().catch(() => []);

//         if (!response.ok) {
//           throw new Error(
//             result?.detail ||
//             result?.message ||
//             `Unable to load AC models (${response.status})`
//           );
//         }

//         if (!cancelled) {
//           setAcMasterModels(normalizeList(result));
//         }
//       } catch (error) {
//         if (!cancelled) {
//           setAcMasterError(error.message);
//         }
//       } finally {
//         if (!cancelled) {
//           setAcMasterModelsLoading(false);
//         }
//       }
//     };

//     loadModels();

//     return () => {
//       cancelled = true;
//     };
//   }, [acMasterBrandId]);

//   // Load selected model specifications
//   useEffect(() => {
//     let cancelled = false;

//     const loadModelDetails = async () => {
//       if (!form.master_model) {
//         setAcMasterDetail(null);
//         return;
//       }

//       try {
//         setAcMasterDetailLoading(true);
//         setAcMasterError("");

//         const response = await fetch(
//           `${AC_MASTER_MODELS_URL}${form.master_model}/`,
//           {
//             headers: authHeaders(),
//             cache: "no-store",
//           }
//         );

//         const detail = await response.json().catch(() => ({}));

//         if (!response.ok) {
//           throw new Error(
//             detail?.error ||
//             detail?.detail ||
//             `Unable to load model specifications (${response.status})`
//           );
//         }

//         if (cancelled) return;

//         setAcMasterDetail(detail);
//         setAcMasterBrandId(String(detail.brand || ""));

//         const technical = detail.technical_specs || {};
//         const power = detail.power_specs || {};

//         const labelHistory = [...(detail.label_history || [])].sort(
//           (a, b) => Number(b.label_year || 0) - Number(a.label_year || 0)
//         );

//         const latestLabel = labelHistory[0] || {};

//         const rawCompressor = String(
//           technical.compressor_technology || ""
//         ).toLowerCase();

//         let compressorTechnology = "";

//         if (rawCompressor.includes("inverter")) {
//           compressorTechnology = rawCompressor.includes("non")
//             ? "NON_INVERTER"
//             : "INVERTER";
//         } else if (detail.inverter_technology === true) {
//           compressorTechnology = "INVERTER";
//         } else if (detail.inverter_technology === false) {
//           compressorTechnology = "NON_INVERTER";
//         }

//         const acType = String(detail.ac_type || "")
//           .toUpperCase()
//           .replace(/\s+/g, "_");

//         setForm((previous) => ({
//           ...previous,
//           master_model: String(detail.id),
//           manufacturer: detail.brand_name || "",
//           model_number: detail.model_number || "",
//           ac_type: acType,
//           compressor_technology: compressorTechnology,
//           capacity_ton: technical.capacity_ton ?? previous.capacity_ton,
//           rated_cooling_capacity_w: technical.cooling_capacity_w ?? "",
//           rated_input_power_w: power.rated_input_power_w ?? "",
//           iseer_rating: latestLabel.iseer_rating ?? "",
//           bee_star_rating: latestLabel.star_rating ?? "",
//           bee_label_year: latestLabel.label_year ?? "",
//           annual_energy_consumption_kwh:
//             latestLabel.annual_energy_consumption_kwh ?? "",
//         }));
//       } catch (error) {
//         if (!cancelled) {
//           setAcMasterError(error.message);
//         }
//       } finally {
//         if (!cancelled) {
//           setAcMasterDetailLoading(false);
//         }
//       }
//     };

//     loadModelDetails();

//     return () => {
//       cancelled = true;
//     };
//   }, [form.master_model]);



//   /* =====================================================
//      CREATE / EDIT DEVICE
//   ===================================================== */

//   const openCreate = () => {
//     setEditingDevice(null);
//     setForm(emptyForm);
//     setCreationBranchId("");
//     setFormError("");
//     // New devices go through the multi-device flow (count → N forms).
//     // Editing an existing device still uses the single "form" view.
//     setView("bulk");
//     // AC devices now attach directly to a branch; no Site is required.
//     fetchBranches("");
//   };

//   const openEdit = (device) => {
//     setEditingDevice(device);
//     setForm({
//       ac_id: device.ac_id || "",
//       device_name: device.device_name || "",
//       status: device.device_status ||
//         (["ON", "OFF"].includes(device.status) ? device.status : "OFF"),
//       capacity_ton:
//         device.capacity_ton === null || device.capacity_ton === undefined
//           ? ""
//           : String(device.capacity_ton),
//       manufacturer: device.manufacturer || "",
//       model_number: device.model_number || "",
//       ac_type: device.ac_type || "",
//       compressor_technology: device.compressor_technology || "",
//       rated_cooling_capacity_w: device.rated_cooling_capacity_w ?? "",
//       rated_input_power_w: device.rated_input_power_w ?? "",
//       iseer_rating: device.iseer_rating ?? "",
//       bee_star_rating: device.bee_star_rating ?? "",
//       bee_label_year: device.bee_label_year ?? "",
//       annual_energy_consumption_kwh: device.annual_energy_consumption_kwh ?? "",
//       installation_date: device.installation_date || "",
//       last_maintenance_date: device.last_maintenance_date || "",
//       clientid: device.clientid || "",
//       username: device.username || "",
//       password: "",

//       master_model: device.master_model
//         ? String(device.master_model)
//         : "",
//     });
//     setFormError("");
//     setView("form");
//   };

//   const backToList = () => {
//     setView("list");
//     setForm(emptyForm);
//     setEditingDevice(null);
//     setFormError("");
//   };

//   const handleSubmit = async (event) => {
//     event.preventDefault();
//     setFormError("");

//     if (!form.ac_id.trim()) return setFormError("AC ID is required.");
//     if (!form.device_name.trim())
//       return setFormError("Device name is required.");

//     if (!editingDevice && !creationBranchId) {
//       return setFormError("Select a branch before creating the device.");
//     }

//     const capacity = Number(form.capacity_ton);
//     if (
//       form.capacity_ton !== "" &&
//       (!Number.isFinite(capacity) || capacity <= 0)
//     ) {
//       return setFormError("Capacity must be greater than 0 Ton.");
//     }

//     if (
//       form.last_maintenance_date &&
//       form.installation_date &&
//       form.last_maintenance_date < form.installation_date
//     ) {
//       return setFormError(
//         "Last maintenance date cannot be before the installation date."
//       );
//     }

//     // MQTT credentials required only on create.
//     if (!editingDevice) {
//       if (!form.clientid.trim())
//         return setFormError("MQTT Client ID is required.");
//       if (!form.username.trim())
//         return setFormError("MQTT Username is required.");
//       if (!form.password)
//         return setFormError("MQTT Password is required.");
//     }

//     setSaving(true);

//     try {
//       const payload = {
//         ac_id: form.ac_id.trim(),
//         device_name: form.device_name.trim(),
//         status: form.status,
//         ...(!editingDevice ? { branch_id: creationBranchId } : {}),
//       };

//       payload.master_model = form.master_model
//         ? Number(form.master_model)
//         : null;

//       if (form.capacity_ton !== "")
//         payload.capacity_ton = capacity;

//       // AC comparison specifications are optional and remain local to ACDevice.
//       payload.manufacturer = form.manufacturer.trim();
//       payload.model_number = form.model_number.trim();
//       payload.ac_type = form.ac_type;
//       payload.compressor_technology = form.compressor_technology;

//       const optionalNumericFields = [
//         "rated_cooling_capacity_w",
//         "rated_input_power_w",
//         "iseer_rating",
//         "bee_star_rating",
//         "bee_label_year",
//         "annual_energy_consumption_kwh",
//       ];
//       optionalNumericFields.forEach((field) => {
//         payload[field] =
//           form[field] === "" ? null : Number(form[field]);
//       });

//       if (form.installation_date)
//         payload.installation_date = form.installation_date;
//       if (form.last_maintenance_date)
//         payload.last_maintenance_date = form.last_maintenance_date;
//       if (form.clientid.trim()) 
//         payload.clientid = form.clientid.trim();
//       if (form.username.trim()) 
//         payload.username = form.username.trim();
//       if (form.password) payload.password = form.password;

//       const isEdit = Boolean(editingDevice);
//       const isCloudOnly = Boolean(isEdit && !editingDevice?.local_device_id);
//       const deviceId = editingDevice?.local_device_id ||
//         editingDevice?.tpt_device_id || editingDevice?.id;

//       if (isEdit && !deviceId) {
//         throw new Error("Device ID is missing — cannot update.");
//       }

//       const url = isEdit
//         ? deviceDetailUrl(deviceId, isCloudOnly)
//         : CREATE_DEVICE_URL;
//       const method = isEdit ? "PATCH" : "POST";

//       const response = await fetch(url, {
//         method,
//         headers: authHeaders(),
//         body: JSON.stringify(payload),
//       });

//       const result = await response.json().catch(() => ({}));

//       if (!response.ok) {
//         let message =
//           result?.message || result?.detail || `HTTP ${response.status}`;

//         if (
//           typeof result === "object" &&
//           result !== null &&
//           !result.message &&
//           !result.detail
//         ) {
//           const errors = Object.entries(result)
//             .map(
//               ([key, value]) =>
//                 `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
//             )
//             .join(" | ");

//           if (errors) message = errors;
//         }

//         throw new Error(message);
//       }


//       await fetchDevices();
//       setView("list");
//       setForm(emptyForm);
//       setCreationBranchId("");
//       setEditingDevice(null);

//       showToast(
//         isEdit
//           ? "Device updated successfully."
//           : "Device created and assigned to the selected branch successfully.",
//         "success"
//       );
//     } catch (err) {
//       setFormError(err.message || "Unable to save device.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   /* =====================================================
//      DELETE DEVICE
//   ===================================================== */

//   const handleDelete = async (device) => {
//     const isCloudOnly = !device.local_device_id;
//     const deviceId = device.local_device_id || device.tpt_device_id || device.id;

//     if (!deviceId) {
//       showToast("Device ID is missing — cannot delete.", "error");
//       return;
//     }

//     const key = device.id || device.ac_id;
//     setDeletingKey(key);

//     try {
//       const response = await fetch(deviceDetailUrl(deviceId, isCloudOnly), {
//         method: "DELETE",
//         headers: authHeaders(),
//       });

//       // 204 No Content is the norm; anything 2xx is fine.
//       if (!response.ok) {
//         const result = await response.json().catch(() => ({}));
//         throw new Error(
//           result?.message ||
//             result?.detail ||
//             result?.error ||
//             `HTTP ${response.status}`
//         );
//       }

//       await fetchDevices();
//       showToast("Device deleted successfully.", "success");
//     } catch (err) {
//       showToast(err.message || "Unable to delete device.", "error");
//     } finally {
//       setDeletingKey(null);
//     }
//   };


//   const fetchCustomersForAssignment = useCallback(async () => {
//     try {
//       setCustomersLoading(true);

//       const response = await fetch(CLOUD_CUSTOMERS_URL, {
//         method: "GET",
//         headers: authHeaders(),
//         cache: "no-store",
//       });

//       const result = await response.json().catch(() => ({}));

//       if (!response.ok) {
//         throw new Error(
//           result?.message || result?.detail || `HTTP ${response.status}`
//         );
//       }

//       setCustomers(normalizeList(result));
//     } catch (err) {
//       setAssignmentError(err.message || "Unable to load customers.");
//     } finally {
//       setCustomersLoading(false);
//     }
//   }, []);

//   const assignCustomer = async (customer) => {
//     if (!selectedDevice) return;

//     const customerId =
//       customer?.tpt_customer_id ||
//       customer?.cloud_customer_id ||
//       customer?.cloud_id ||
//       customer?.id?.id ||
//       customer?.id;
//     const localCustomerId = Object.prototype.hasOwnProperty.call(customer || {}, "local_id")
//       ? customer.local_id
//       : (customer?.local_customer_id ?? customer?.id?.id ?? customer?.id);
//     const deviceId = selectedDevice?.tpt_device_id || selectedDevice?.id;
//     const localDeviceId = selectedDevice?.local_device_id || selectedDevice?.id;

//     if (!customerId) return setAssignmentError("Customer ID is missing.");
//     if (!localCustomerId) return setAssignmentError("This 3TP customer is not linked to a local customer record. Create or synchronize the customer first.");
//     if (!deviceId || !localDeviceId) return setAssignmentError("Device ID is missing.");

//     setAssigning(true);
//     setAssignmentError("");

//     try {
//       const response = await fetch(ASSIGN_CUSTOMER_URL, {
//         method: "POST",
//         headers: authHeaders(),
//         body: JSON.stringify({
//           customer_id: customerId,
//           tpt_customer_id: customer?.tpt_customer_id || customer?.cloud_customer_id || customer?.cloud_id || "",
//           local_customer_id: localCustomerId,
//           device_id: deviceId,
//           tpt_device_id: selectedDevice?.tpt_device_id || "",
//           local_device_id: localDeviceId,
//         }),
//       });

//       const result = await response.json().catch(() => ({}));

//       if (!response.ok) {
//         throw new Error(
//           result?.message ||
//             result?.error ||
//             result?.detail ||
//             `HTTP ${response.status}`
//         );
//       }

//       const wasReassign = Boolean(selectedDevice?.customer_id);

//       setShowCustomerModal(false);
//       setSelectedDevice(null);
//       setCustomerSearch("");

//       await fetchDevices();
//       showToast(
//         result?.data?.sync_error
//           ? `Device ${wasReassign ? "reassigned" : "assigned"} to customer locally. Cloud sync needs attention: ${result.data.sync_error}`
//           : `Device ${wasReassign ? "reassigned" : "assigned"} to customer successfully.`,
//         result?.data?.sync_error ? "warning" : "success"
//       );
//     } catch (err) {
//       setAssignmentError(err.message || "Unable to assign device to customer.");
//       showToast(err.message || "Unable to assign device to customer.", "error");
//     } finally {
//       setAssigning(false);
//     }
//   };

//   // const assignSite = async (site) => {
//   //   if (!selectedDevice) return;
//   //   const localDeviceId = selectedDevice?.local_device_id || selectedDevice?.id;
//   //   const deviceId = selectedDevice?.tpt_device_id || selectedDevice?.id;
//   //   // if (!site?.id) return setAssignmentError("Select a valid physical location.");
//   //   if (!site.floor) return setAssignmentError("Floor is mandatory. Select a Site linked to a Floor.");
//   //   if (!localDeviceId || !deviceId) return setAssignmentError("Device ID is missing.");
//   //   setAssigning(true); setAssignmentError("");
//   //   try {
//   //     const response = await fetch(`${API_BASE}/devices/assign/site/`, {
//   //       method: "POST", headers: authHeaders(),
//   //       body: JSON.stringify({ site_id: site.id, local_device_id: localDeviceId, device_id: deviceId, tpt_device_id: selectedDevice?.tpt_device_id || "" }),
//   //     });
//   //     const result = await response.json().catch(() => ({}));
//   //     if (!response.ok) throw new Error(result?.message || result?.error || result?.detail || `HTTP ${response.status}`);
//   //     const wasReassign = Boolean(selectedDevice?.branch_id || selectedDevice?.branch_name || selectedDevice?.site_id);
//   //     setShowBranchModal(false); setSelectedDevice(null); setAssignmentBranch(null); setAssignmentSites([]);
//   //     setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
//   //     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId(""); setBranchSearch("");
//   //     await fetchDevices();
//   //     const syncError = result?.data?.sync_error || "";
//   //     showToast(syncError ? `Device ${wasReassign ? "reassigned" : "assigned"} locally. 3TP sync needs attention: ${syncError}` : `Device ${wasReassign ? "reassigned" : "assigned"} to ${site.room_name || site.floor_name || site.name} successfully.`, syncError ? "warning" : "success");
//   //   } catch (err) {
//   //     setAssignmentError(err.message || "Unable to assign device to the selected location.");
//   //     showToast(err.message || "Unable to assign device to the selected location.", "error");
//   //   } finally { setAssigning(false); }
//   // };

//   const assignSite = async () => {
//     if (!selectedDevice) return;

//     if (!assignmentBranch?.id) {
//       setAssignmentError("Please select a branch.");
//       return;
//     }

//     if (!assignmentFloorId) {
//       setAssignmentError("Floor is mandatory. Please select a floor.");
//       return;
//     }

//     if (assignmentBuildings.length > 0 && !assignmentBuildingId) {
//       setAssignmentError("Please select a building.");
//       return;
//     }

//     const selectedFloorRooms = assignmentRooms.filter(
//       (room) => String(room.floor) === String(assignmentFloorId)
//     );

//     if (selectedFloorRooms.length > 0 && !assignmentRoomId) {
//       setAssignmentError("Please select a room.");
//       return;
//     }

//     const localDeviceId =
//       selectedDevice?.local_device_id || selectedDevice?.id;

//     const deviceId =
//       selectedDevice?.tpt_device_id || selectedDevice?.id;

//     if (!localDeviceId || !deviceId) {
//       setAssignmentError("Device ID is missing.");
//       return;
//     }

//     const payload = {
//       branch_id: assignmentBranch.id,
//       building_id: assignmentBuildingId || null,
//       floor_id: assignmentFloorId,
//       room_id: assignmentRoomId || null,
//       local_device_id: localDeviceId,
//       device_id: deviceId,
//       tpt_device_id: selectedDevice?.tpt_device_id || "",
//     };

//     setAssigning(true);
//     setAssignmentError("");

//     try {
//       const response = await fetch(ASSIGN_BRANCH_URL, {
//         method: "POST",
//         headers: authHeaders(),
//         body: JSON.stringify(payload),
//       });

//       const result = await response.json().catch(() => ({}));

//       if (!response.ok) {
//         throw new Error(
//           result?.message ||
//           result?.error ||
//           result?.detail ||
//           `HTTP ${response.status}`
//         );
//       }

//       const wasReassign = Boolean(
//         selectedDevice?.branch_id || selectedDevice?.branch_name
//       );

//       const locationName =
//         assignmentRooms.find(
//           (room) => String(room.id) === String(assignmentRoomId)
//         )?.name ||
//         assignmentFloors.find(
//           (floor) => String(floor.id) === String(assignmentFloorId)
//         )?.name ||
//         assignmentBranch.name;

//       setShowBranchModal(false);
//       setSelectedDevice(null);
//       setAssignmentBranch(null);
//       setAssignmentSites([]);
//       setAssignmentBuildings([]);
//       setAssignmentFloors([]);
//       setAssignmentRooms([]);
//       setAssignmentBuildingId("");
//       setAssignmentFloorId("");
//       setAssignmentRoomId("");
//       setBranchSearch("");

//       await fetchDevices();

//       const syncError = result?.data?.sync_error || "";

//       showToast(
//         syncError
//           ? `Device ${wasReassign ? "reassigned" : "assigned"} locally. 3TP sync needs attention: ${syncError}`
//           : `Device ${wasReassign ? "reassigned" : "assigned"} to ${locationName} successfully.`,
//         syncError ? "warning" : "success"
//       );

//     } catch (err) {
//       setAssignmentError(
//         err.message || "Unable to assign device to the selected location."
//       );

//       showToast(
//         err.message || "Unable to assign device to the selected location.",
//         "error"
//       );
//     } finally {
//       setAssigning(false);
//     }
//   };

//   const chooseAssignmentBranch = async (branch) => {
//     setAssignmentBranch(branch); setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
//     await fetchAssignmentSites(branch.id);
//   };

//   const openCustomerAssignment = async (device) => {
//     setSelectedDevice(device);
//     setAssignmentError("");
//     setCustomerSearch("");
//     setShowCustomerModal(true);

//     if (!customers.length) await fetchCustomersForAssignment();
//   };

//   const openBranchAssignment = async (device) => {
//     setSelectedDevice(device);
//     setAssignmentError("");
//     setBranchSearch(""); setAssignmentBranch(null); setAssignmentSites([]);
//     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
//     setShowBranchModal(true);
//     await fetchBranches(device.customer_id);
//   };

//   const closeCustomerModal = () => {
//     setShowCustomerModal(false);
//     setSelectedDevice(null);
//     setCustomerSearch("");
//     setAssignmentError("");
//   };

//   const closeBranchModal = () => {
//     setShowBranchModal(false);
//     setSelectedDevice(null);
//     setBranchSearch(""); setAssignmentBranch(null); setAssignmentSites([]);
//     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
//     setAssignmentError("");
//   };

//   /* =====================================================
//      RELAY CONTROL
//   ===================================================== */

//   const handleRelayControl = async (device, turnOn) => {
//     const key = device.id || device.ac_id;
//     const deviceId = device.tpt_device_id;

//     if (String(device.device_status || "").toUpperCase() !== "ONLINE") {
//       setRelayErrors((prev) => ({
//         ...prev,
//         [key]: "Relay control is disabled because the device is offline.",
//       }));
//       return;
//     }

//     const actualRelayState = getRelayValueFromDevice(device) ?? device.relay_state;

//     if (actualRelayState === null || actualRelayState === undefined) {
//       setRelayErrors((prev) => ({
//         ...prev,
//         [key]: "Relay state is unknown. Refresh telemetry before controlling this device.",
//       }));
//       return;
//     }
//     if (actualRelayState === turnOn) {
//       setRelayErrors((prev) => ({ ...prev, [key]: "" }));
//       return;
//     }
//     if (!deviceId) {
//       setRelayErrors((prev) => ({ ...prev, [key]: "3TP device ID is missing." }));
//       return;
//     }

//     setRelayLoading((prev) => ({ ...prev, [key]: true }));
//     setRelayErrors((prev) => ({ ...prev, [key]: "" }));

//     try {
//       const response = await fetch(RELAY_CONTROL_URL, {
//         method: "POST",
//         headers: authHeaders(),
//         body: JSON.stringify({
//           device_id: deviceId,
//           method: "Relay",
//           params: turnOn ? 1 : 0,
//         }),
//       });
//       const result = await response.json().catch(() => ({}));
//       if (!response.ok) {
//         throw new Error(result.message || result.detail || `HTTP ${response.status}`);
//       }

//       // RPC acceptance is not proof the physical relay changed. Refresh from
//       // telemetry; the switch only reflects relay_state from telemetry.
//       await fetchDevices();
//       showToast(`Relay ${turnOn ? "ON" : "OFF"} command sent. Waiting for device telemetry to confirm.`, "success");
//     } catch (err) {
//       setRelayErrors((prev) => ({
//         ...prev,
//         [key]: err.message || "Relay command failed.",
//       }));
//       showToast(err.message || "Relay command failed.", "error");
//     } finally {
//       setRelayLoading((prev) => ({ ...prev, [key]: false }));
//     }
//   };

//   /* =====================================================
//      FILTERS
//   ===================================================== */

//   const filteredDevices = useMemo(() => {
//     const query = search.trim().toLowerCase();
//     if (!query) return devices;

//     return devices.filter((device) =>
//       [
//         device.ac_id,
//         device.device_name,
//         device.label,
//         device.status,
//         device.customer_name,
//         device.site_name,
//         device.site_code,
//         device.branch_name,
//         device.building_name,
//         device.floor_name,
//         device.room_name,
//         device.state_name,
//         device.district_name,
//         device.zone_name,
//         device.circle_name,
//         device.tpt_device_id,
//       ]
//         .filter(Boolean)
//         .some((value) => String(value).toLowerCase().includes(query))
//     );
//   }, [devices, search]);

//   const filteredCustomers = useMemo(() => {
//     const query = customerSearch.trim().toLowerCase();
//     if (!query) return customers;

//     return customers.filter((customer) =>
//       [customer.company, customer.name, customer.code, customer.id]
//         .filter(Boolean)
//         .some((value) => String(value).toLowerCase().includes(query))
//     );
//   }, [customers, customerSearch]);

//   const filteredBranches = useMemo(() => {
//     const query = branchSearch.trim().toLowerCase();
//     if (!query) return branches;
//     return branches.filter((branch) => [
//       branch.name, branch.code, branch.customer_name, branch.location_label,
//       branch.city_name, branch.taluka_name, branch.division_name, branch.id,
//     ].filter(Boolean).some((value) => String(value).toLowerCase().includes(query)));
//   }, [branches, branchSearch]);



//   /* =====================================================
//      INLINE ACTION BUTTON STYLES
//   ===================================================== */

//   const iconBtnStyle = {
//     display: "inline-flex",
//     alignItems: "center",
//     justifyContent: "center",
//     width: 30,
//     height: 30,
//     padding: 0,
//     borderRadius: 6,
//     border: "1px solid #e5e7eb",
//     background: "#fff",
//     cursor: "pointer",
//     marginLeft: 6,
//     transition: "background .15s, border-color .15s",
//   };

//   const editBtnStyle = { ...iconBtnStyle, color: "#2563eb" };
//   const deleteBtnStyle = { ...iconBtnStyle, color: "#dc2626" };
//   const smallEditBtnStyle = {
//     ...iconBtnStyle,
//     width: 24,
//     height: 24,
//     marginLeft: 8,
//     borderColor: "transparent",
//     background: "transparent",
//   };

//   return (
//     <div className="admins-page">
//       {toast && (
//         <div
//           className={`admins-toast ${toast.type === "success" ? "admins-toast-success" : "admins-toast-error"}`}
//           role={toast.type === "error" ? "alert" : "status"}
//           aria-live={toast.type === "error" ? "assertive" : "polite"}
//         >
//           <span className="admins-toast-icon" aria-hidden="true">
//             {toast.type === "error" ? "✕" : toast.type === "warning" ? "⚠" : "✓"}
//           </span>
//           <span>{toast.message}</span>
//           <button
//             type="button"
//             aria-label="Dismiss notification"
//             onClick={() => setToast(null)}
//             style={{
//               marginLeft: 6,
//               padding: 0,
//               border: 0,
//               background: "transparent",
//               color: "inherit",
//               fontSize: 20,
//               lineHeight: 1,
//               cursor: "pointer",
//             }}
//           >
//             ×
//           </button>
//         </div>
//       )}
//       <ol className="admins-stepper">
//         <li className={view === "list" ? "active" : "done"}>
//           <button type="button" className="step-btn" onClick={backToList}>
//             <span className="step-num">1</span>
//             Devices
//           </button>
//         </li>

//         <li className={view === "form" || view === "bulk" ? "active" : ""}>
//           <button
//             type="button"
//             className="step-btn"
//             onClick={() => (editingDevice ? null : openCreate())}
//           >
//             <span className="step-num">2</span>
//             {editingDevice ? "Edit Device" : "Add Device"}
//           </button>
//         </li>
//       </ol>

//       {/* DEVICE LIST VIEW */}

//       {view === "list" ? (
//         <>
//           <div className="admins-header">
//             <div>
//               <h1>AC Devices</h1>
//               <p>
//                 Create devices independently and assign customer or branch
//                 separately.
//               </p>
//             </div>
//           </div>

//           <div className="admins-toolbar">
//             <div style={{ position: "relative", flex: 1 }}>
//               {/* <FiSearch
//                 style={{
//                   position: "absolute",
//                   left: 12,
//                   top: 12,
//                   color: "#9ca3af",
//                 }}
//               /> */}

//               <input
//                 className="admins-search"
//                 style={{ width: "100%" }}
//                 placeholder="Search by AC ID, device, customer or branch..."
//                 value={search}
//                 onChange={(event) => setSearch(event.target.value)}
//               />
//             </div>

//             <span className="admins-count">
//               {filteredDevices.length} of {devices.length} devices
//             </span>

//             <button
//               type="button"
//               className="btn-secondary"
//               onClick={() => {
//                 fetchDevices();
//                 fetchCustomers();
//               }}
//             >
//               <FiRefreshCw />
//               Refresh
//             </button>
//           </div>

//           {error && <div className="admins-error">{error}</div>}

//           <div className="admins-table-card">
//              {loading ? (
//                 <PageLoader card text="Loading AC devices…" />
//               ) : filteredDevices.length === 0 ? (
//                 <div className="admins-empty">
//                   No AC devices found.
//                 </div>
//               ) : (
//               <table
//                 className="admins-table"
//                 style={{ tableLayout: "fixed", width: "100%" }}
//               >
                
//               <colgroup>
//                 <col style={{ width: "10%" }} />
//                 <col style={{ width: "10%" }} />
//                 <col style={{ width: "9%" }} />
//                 <col style={{ width: "10%" }} />
//                 {canAssignCustomer ? (
//                   <col style={{ width: "12%" }} />
//                 ) : null}
//                 <col style={{ width: "12%" }} />
//                 {canAssignCustomer ? <col style={{ width: "10%" }} /> : null}
//                 <col style={{ width: canAssignCustomer ? "14%" : "20%" }} />
//                 {canAssignCustomer ? (
//                   <col style={{ width: "10%" }} />
//                 ) : null}
//               </colgroup>

//                 <thead>
//                   <tr>
//                     <th>AC ID</th>
//                     <th>Device</th>
//                     <th>Capacity (Ton)</th>
//                     <th>Maintenance Date</th>
//                     {canAssignCustomer && <th>Customer</th> }
//                     <th>Branch</th>
//                     {canAssignCustomer && <th>Device Status</th>}
//                     <th>Actions</th>
//                     {canAssignCustomer && <th>Relay Control</th> }
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {filteredDevices.map((device) => {
//                     const key = device.id || device.ac_id;

//                     const customer =
//                       device.customer_name ||
//                       (device.customer_id
//                         ? `Customer #${device.customer_id}`
//                         : null);

//                     const branchLabel =
//                       device.branch_name ||
//                       device.branch?.name ||
//                       (device.branch_id ? `Branch #${device.branch_id}` : null);

//                     const relationName = (directValue, relationValue) => {
//                       if (directValue !== null && directValue !== undefined && String(directValue).trim()) {
//                         return String(directValue).trim();
//                       }
//                       if (relationValue && typeof relationValue === "object") {
//                         return relationValue.name || relationValue.label || relationValue.code || "";
//                       }
//                       return "";
//                     };
//                     const physicalHierarchy = [
//                       { label: "Building", value: relationName(device.building_name, device.building) },
//                       { label: "Floor", value: relationName(device.floor_name, device.floor) },
//                       { label: "Room", value: relationName(device.room_name, device.room) },
//                     ].filter((item) => item.value);

//                     const hasCustomer = Boolean(customer);
//                     const hasBranch = Boolean(branchLabel);
//                     const isDeleting = deletingKey === key;

//                     return (
//                       <tr key={key}>
//                         <td><strong>{device.ac_id}</strong></td>
//                         <td>{device.device_name || "-"}</td>
//                         <td>{device.capacity_ton || "-"}</td>
//                         <td>{device.last_maintenance_date || "-"}</td>

//                         {/* ---------- CUSTOMER ---------- */}
//                         {canAssignCustomer && (
//                           <td>
//                             {hasCustomer ? (
//                               <strong>{customer}</strong>
//                             ) : (
//                               <span className="assignment-unassigned">Unassigned</span>
//                             )}
//                           </td>
//                         )}

//                         {/* ---------- BRANCH ---------- */}
//                         <td>
//                           {hasBranch ? (
//                             <div
//                               style={{ display: "inline-block", position: "relative" }}
//                               onMouseEnter={(event) => {
//                                 const rect = event.currentTarget.getBoundingClientRect();
//                                 const popupWidth = 280;
//                                 const left = Math.max(12, Math.min(rect.left, window.innerWidth - popupWidth - 12));
//                                 const estimatedHeight = 190;
//                                 const top = rect.bottom + estimatedHeight < window.innerHeight - 12
//                                   ? rect.bottom + 8
//                                   : Math.max(12, rect.top - estimatedHeight - 8);
//                                 setBranchHierarchyPopup({ key, left, top, branchLabel, levels: physicalHierarchy });
//                               }}
//                               onMouseLeave={() => setBranchHierarchyPopup(null)}
//                               onFocus={(event) => {
//                                 const rect = event.currentTarget.getBoundingClientRect();
//                                 setBranchHierarchyPopup({
//                                   key,
//                                   left: Math.max(12, Math.min(rect.left, window.innerWidth - 292)),
//                                   top: Math.min(rect.bottom + 8, window.innerHeight - 210),
//                                   branchLabel,
//                                   levels: physicalHierarchy,
//                                 });
//                               }}
//                               onBlur={() => setBranchHierarchyPopup(null)}
//                             >
//                               <strong
//                                 tabIndex={0}
//                                 aria-label={`${branchLabel}. Hover or focus to view physical hierarchy`}
//                                 style={{ cursor: "pointer", borderBottom: "1px dashed #7b8794" }}
//                               >
//                                 {branchLabel}
//                               </strong>
//                               {branchHierarchyPopup?.key === key && (
//                                 <div
//                                   role="tooltip"
//                                   style={{
//                                     position: "fixed",
//                                     zIndex: 10000,
//                                     top: branchHierarchyPopup.top,
//                                     left: branchHierarchyPopup.left,
//                                     width: 280,
//                                     boxSizing: "border-box",
//                                     padding: "14px 16px",
//                                     background: "#ffffff",
//                                     border: "1px solid #dbe3ee",
//                                     borderRadius: 10,
//                                     boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
//                                     color: "#243247",
//                                     pointerEvents: "auto",
//                                   }}
//                                 >
//                                   <div style={{ fontSize: 12, color: "#7b8794", fontWeight: 700, marginBottom: 3, textTransform: "uppercase", letterSpacing: ".04em" }}>
//                                     Physical hierarchy
//                                   </div>
//                                   <div style={{ fontWeight: 700, marginBottom: 3, fontSize: 12 }}>{branchHierarchyPopup.branchLabel}</div>
//                                   {branchHierarchyPopup.levels.length ? (
//                                     <div style={{ display: "grid" }}>
//                                       {branchHierarchyPopup.levels.map((item) => (
//                                         <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 9, paddingLeft: 5 }}>
//                                           <span style={{ color: "#94a3b8" }}></span>
//                                           <span style={{ color: "#64748b", minWidth: 68, fontSize: 12 }}>{item.label}</span>
//                                           <strong style={{ fontSize: 13, overflowWrap: "anywhere" }}>{item.value}</strong>
//                                         </div>
//                                       ))}
//                                     </div>
//                                   ) : (
//                                     <div style={{ color: "#94a3b8", fontSize: 13 }}>No building, floor, or room assigned.</div>
//                                   )}
//                                 </div>
//                               )}
//                             </div>
//                           ) : (
//                             <span className="assignment-unassigned">Unassigned</span>
//                           )}
//                         </td>

//                         {canAssignCustomer && (
//                           <td>
//                             <span
//                               className={
//                                 device.device_status === "ONLINE"
//                                   ? "status-active"
//                                   : "status-inactive"
//                               }
//                             >
//                               ● {device.device_status || "OFFLINE"}
//                             </span>
//                           </td>
//                         )}

//                         {/* ---------- RELAY + EDIT + DELETE ---------- */}
//                         <td>
//                           <div
//                             className="relay-control"
//                             style={{
//                               display: "flex",
//                               alignItems: "center",
//                               flexWrap: "wrap",
//                               gap: 6,
//                             }}
//                           >
//                             {canAssignCustomer && (
//                               <button
//                                 type="button"
//                                 title={hasCustomer ? "Change customer" : "Assign customer"}
//                                 aria-label={hasCustomer ? "Change customer" : "Assign customer"}
//                                 style={editBtnStyle}
//                                 onClick={() => openCustomerAssignment(device)}
//                                 disabled={isDeleting}
//                               >
//                                 <FiUserPlus size={16} />
//                               </button>
//                             )}

//                             {/* Assign or change branch */}
//                             <button
//                               type="button"
//                               title={hasBranch ? "Change branch" : "Assign branch"}
//                               aria-label={hasBranch ? "Change branch" : "Assign branch"}
//                               style={{ ...editBtnStyle, color: "#16a34a" }}
//                               onClick={() => openBranchAssignment(device)}
//                               disabled={isDeleting}
//                             >
//                               <FiMapPin size={16} />
//                             </button>

//                             {/* EDIT */}
//                             <button
//                               type="button"
//                               title="Edit device"
//                               aria-label="Edit device"
//                               style={editBtnStyle}
//                               onClick={() => openEdit(device)}
//                               disabled={isDeleting}
//                             >
//                               <FiEdit2 size={15} />
//                             </button>

//                             {/* DELETE */}
//                             <button
//                               type="button"
//                               title="Delete device"
//                               aria-label="Delete device"
//                               style={{
//                                 ...deleteBtnStyle,
//                                 opacity: isDeleting ? 0.5 : 1,
//                               }}
//                               onClick={() => setDeleteCandidate(device)}
//                               disabled={isDeleting}
//                             >
//                               <FiTrash2 size={15} />
//                             </button>
//                           </div>
//                         </td>

//                         {canAssignCustomer && (
//                           <td>
//                             <div className="relay-control">
//                               <label className="relay-switch" title={
//                                 device.device_status !== "ONLINE"
//                                   ? "Device is offline. Relay control is disabled."
//                                   : device.relay_state === null || device.relay_state === undefined
//                                     ? "Relay state unavailable from telemetry"
//                                     : `Relay is ${device.relay_state ? "ON" : "OFF"}`
//                               }>
//                                 <input
//                                   type="checkbox"
//                                   checked={device.relay_state === true}
//                                   disabled={
//                                     device.device_status !== "ONLINE" ||
//                                     !!relayLoading[key] ||
//                                     device.relay_state === null ||
//                                     device.relay_state === undefined
//                                   }
//                                   onChange={(event) => handleRelayControl(device, event.target.checked)}
//                                 />
//                                 <span className="relay-slider" />
//                               </label>
//                               <span className={`relay-status ${device.relay_state === true ? "on" : "off"}`}>
//                                 {/* {relayLoading[key]
//                                   ? "Sending..."
//                                   : device.relay_state === null || device.relay_state === undefined
//                                   ? "Unknown"
//                                   : device.relay_state ? "ON" : "OFF"} */}
//                               </span>
//                             </div>
//                             {relayErrors[key] && (
//                               <div className="relay-error">{relayErrors[key]}</div>
//                             )}
//                           </td>
//                         )}
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             )}
//           </div>
//         </>
//       ) : view === "bulk" ? (
//         <BulkDeviceCreator
//           branches={branches}
//           branchesLoading={branchesLoading}
//           onCancel={backToList}
//           onFinished={async (createdCount) => {
//             await fetchDevices();
//             backToList();
//             if (createdCount > 0) {
//               showToast(
//                 `${createdCount} AC device${createdCount === 1 ? "" : "s"} created and assigned to the selected branch${createdCount === 1 ? "" : "es"} successfully.`,
//                 "success"
//               );
//             }
//           }}
//         />
//       ) : (
//         <div className="admins-panel">
//           <div className="admins-panel-header">
//             <FiCpu size={22} />
//             <div>
//               <h2>{editingDevice ? "Edit AC Device" : "Add AC Device"}</h2>
//               <p>
//                 {editingDevice
//                   ? `Updating ${editingDevice.ac_id}. Leave MQTT password blank to keep the current one.`
//                   : "Create the device independently, or select a branch to link it directly to the hierarchy."}
//               </p>
//             </div>
//           </div>

//           <form className="admins-form" onSubmit={handleSubmit}>
//             <div className="form-grid">
//               <label>
//                 AC ID *
//                 <input
//                   value={form.ac_id}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       ac_id: event.target.value,
//                     }))
//                   }
//                   placeholder="AC-MH-PUN-001"
//                   required
//                 />
//               </label>

//               <label>
//                 Device Name *
//                 <input
//                   value={form.device_name}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       device_name: event.target.value,
//                     }))
//                   }
//                   placeholder="Pune Office AC 01"
//                   required
//                 />
//               </label>

//               {!editingDevice && (
//                 <label>
//                   Assign to Branch *
//                   <select
//                     className="branch-select"
//                     value={creationBranchId}
//                     onChange={(event) => setCreationBranchId(event.target.value)}
//                     disabled={branchesLoading || saving}
//                   >
//                     <option value="">{branchesLoading ? "Loading branches..." : "Select a branch"}</option>
//                     {branches.map((branch) => (
//                       <option key={branch.id} value={branch.id}>
//                         {[branch.customer_name, branch.name, branch.location_label].filter(Boolean).join(" — ")}
//                       </option>
//                     ))}
//                   </select>
//                   {/* <small>Required: the device will be linked to this branch immediately and will appear in the matching geographical or zonal filters.</small> */}
//                 </label>
//               )}

//               <label>
//                 Status *
//                 <select
//                   value={form.status}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       status: event.target.value,
//                     }))
//                   }
//                 >
//                   <option value="OFF">OFF</option>
//                   <option value="ON">ON</option>
//                 </select>
//               </label>

//               <label>
//                 Capacity (Ton) *
//                 <input
//                   type="number"
//                   min="0.1"
//                   step="0.1"
//                   value={form.capacity_ton}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       capacity_ton: event.target.value,
//                     }))
//                   }
//                   placeholder="1.5"
//                   required
//                 />
//               </label>

//               <label>
//                 Installation Date *
//                 <input
//                   type="date"
//                   value={form.installation_date}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       installation_date: event.target.value,
//                     }))
//                   }
//                   required
//                 />
//               </label>

//               <label>
//                 Last Maintenance Date
//                 <input
//                   type="date"
//                   value={form.last_maintenance_date}
//                   min={form.installation_date || undefined}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       last_maintenance_date: event.target.value,
//                     }))
//                   }
//                 />
//               </label>
//             </div>

//             <details className="ac-comparison-section">
//               {/* AC MASTER DATABASE SELECTION */}
//               <div className="ac-master-picker">

//                 <div className="ac-master-picker-header">
//                   <div>
//                     <h3>AC Master Database</h3>
//                     <p>
//                       Select the manufacturer and model to automatically
//                       retrieve AC specifications.
//                     </p>
//                   </div>

//                   <span className="ac-master-status">
//                     Master Data
//                   </span>
//                 </div>

//                 {acMasterError && (
//                   <div className="ac-master-error">
//                     {acMasterError}
//                   </div>
//                 )}

//                 <div className="ac-master-picker-grid">

//                   <label>
//                     AC Brand

//                     <select
//                       value={acMasterBrandId}
//                       disabled={acMasterBrandsLoading || saving}
//                       onChange={(event) => {
//                         const brandId = event.target.value;

//                         setAcMasterBrandId(brandId);
//                         setAcMasterModels([]);
//                         setAcMasterDetail(null);

//                         setForm((previous) => ({
//                           ...previous,
//                           master_model: "",
//                           manufacturer: "",
//                           model_number: "",
//                           ac_type: "",
//                           compressor_technology: "",
//                           rated_cooling_capacity_w: "",
//                           rated_input_power_w: "",
//                           iseer_rating: "",
//                           bee_star_rating: "",
//                           bee_label_year: "",
//                           annual_energy_consumption_kwh: "",
//                         }));
//                       }}
//                     >
//                       <option value="">
//                         {acMasterBrandsLoading
//                           ? "Loading brands..."
//                           : "Select AC Brand"}
//                       </option>

//                       {acMasterBrands.map((brand) => (
//                         <option key={brand.id} value={brand.id}>
//                           {brand.brand_name}
//                         </option>
//                       ))}
//                     </select>
//                   </label>

//                   <label>
//                     AC Model

//                     <select
//                       value={form.master_model}
//                       disabled={
//                         !acMasterBrandId ||
//                         acMasterModelsLoading ||
//                         saving
//                       }
//                       onChange={(event) => {
//                         setForm((previous) => ({
//                           ...previous,
//                           master_model: event.target.value,
//                         }));
//                       }}
//                     >
//                       <option value="">
//                         {!acMasterBrandId
//                           ? "Select brand first"
//                           : acMasterModelsLoading
//                           ? "Loading models..."
//                           : "Select AC Model"}
//                       </option>

//                       {acMasterModels.map((model) => (
//                         <option key={model.id} value={model.id}>
//                           {model.model_number}
//                           {model.model_name
//                             ? ` — ${model.model_name}`
//                             : ""}
//                         </option>
//                       ))}
//                     </select>
//                   </label>

//                 </div>

//                 {acMasterDetailLoading && (
//                   <p className="ac-master-loading">
//                     Fetching AC specifications...
//                   </p>
//                 )}

//                 {acMasterDetail && !acMasterDetailLoading && (
//                   <div className="ac-master-detail">

//                     <h4>
//                       <span>✓</span> Model Specifications Retrieved
//                     </h4>

//                     <div className="ac-master-detail-grid">

//                       <div>
//                         <small>Brand</small>
//                         <strong>{acMasterDetail.brand_name || "-"}</strong>
//                       </div>

//                       <div>
//                         <small>Model Number</small>
//                         <strong>{acMasterDetail.model_number || "-"}</strong>
//                       </div>

//                       <div>
//                         <small>AC Type</small>
//                         <strong>{acMasterDetail.ac_type || "-"}</strong>
//                       </div>

//                       <div>
//                         <small>Capacity</small>
//                         <strong>
//                           {acMasterDetail.technical_specs?.capacity_ton ?? "-"} Ton
//                         </strong>
//                       </div>

//                       <div>
//                         <small>Cooling Capacity</small>
//                         <strong>
//                           {acMasterDetail.technical_specs?.cooling_capacity_w ?? "-"} W
//                         </strong>
//                       </div>

//                       <div>
//                         <small>Refrigerant</small>
//                         <strong>
//                           {acMasterDetail.technical_specs?.refrigerant || "-"}
//                         </strong>
//                       </div>

//                       <div>
//                         <small>Rated Input Power</small>
//                         <strong>
//                           {acMasterDetail.power_specs?.rated_input_power_w ?? "-"} W
//                         </strong>
//                       </div>

//                       <div>
//                         <small>Rated Voltage</small>
//                         <strong>
//                           {acMasterDetail.power_specs?.rated_voltage_v ?? "-"} V
//                         </strong>
//                       </div>

//                       <div>
//                         <small>Operating Current</small>
//                         <strong>
//                           {acMasterDetail.technical_specs?.operating_current_a ?? "-"} A
//                         </strong>
//                       </div>

//                       <div>
//                         <small>Compressor</small>
//                         <strong>
//                           {acMasterDetail.technical_specs?.compressor_type || "-"}
//                         </strong>
//                       </div>

//                     </div>
//                   </div>
//                 )}

//               </div>
//               <summary>
//                 <span>
//                   <strong>AC Comparison Specifications</strong>
//                   <small>Optional product details used for comparing similar AC units</small>
//                 </span>
//                 <span className="ac-comparison-badge">Optional</span>
//               </summary>

//               <div className="form-grid ac-comparison-grid">
//                 <label>
//                   Manufacturer / Brand
//                   <input
//                     type="text"
//                     value={form.manufacturer}
//                     onChange={(event) => setForm((previous) => ({ ...previous, manufacturer: event.target.value }))}
//                     placeholder="e.g. Daikin, LG, Voltas"
//                     maxLength={120}
//                   />
//                 </label>

//                 <label>
//                   Model Number
//                   <input
//                     type="text"
//                     value={form.model_number}
//                     onChange={(event) => setForm((previous) => ({ ...previous, model_number: event.target.value }))}
//                     placeholder="e.g. FTKM50"
//                     maxLength={120}
//                   />
//                 </label>

//                 <label>
//                   AC Type
//                   <select
//                     value={form.ac_type}
//                     onChange={(event) => setForm((previous) => ({ ...previous, ac_type: event.target.value }))}
//                   >
//                     <option value="">Select AC type</option>
//                     <option value="SPLIT">Split</option>
//                     <option value="WINDOW">Window</option>
//                     <option value="CASSETTE">Cassette</option>
//                     <option value="DUCTABLE">Ductable</option>
//                     <option value="PORTABLE">Portable</option>
//                     <option value="CENTRAL">Central</option>
//                     <option value="OTHER">Other</option>
//                   </select>
//                 </label>

//                 <label>
//                   Compressor Technology
//                   <select
//                     value={form.compressor_technology}
//                     onChange={(event) => setForm((previous) => ({ ...previous, compressor_technology: event.target.value }))}
//                   >
//                     <option value="">Select technology</option>
//                     <option value="INVERTER">Inverter</option>
//                     <option value="NON_INVERTER">Non-inverter</option>
//                   </select>
//                 </label>

//                 <label>
//                   Rated Cooling Capacity (W)
//                   <input
//                     type="number"
//                     min="0"
//                     step="any"
//                     value={form.rated_cooling_capacity_w}
//                     onChange={(event) => setForm((previous) => ({ ...previous, rated_cooling_capacity_w: event.target.value }))}
//                     placeholder="e.g. 5000"
//                   />
//                 </label>

//                 <label>
//                   Rated Input Power (W)
//                   <input
//                     type="number"
//                     min="0"
//                     step="any"
//                     value={form.rated_input_power_w}
//                     onChange={(event) => setForm((previous) => ({ ...previous, rated_input_power_w: event.target.value }))}
//                     placeholder="e.g. 1500"
//                   />
//                 </label>

//                 <label>
//                   ISEER Rating
//                   <input
//                     type="number"
//                     min="0"
//                     step="0.01"
//                     value={form.iseer_rating}
//                     onChange={(event) => setForm((previous) => ({ ...previous, iseer_rating: event.target.value }))}
//                     placeholder="e.g. 4.5"
//                   />
//                 </label>

//                 <div className="bee-rating-field" role="group" aria-labelledby="bee-rating-label">
//                   <span id="bee-rating-label" className="bee-rating-label">BEE Star Rating</span>
//                   <div className="bee-star-picker" role="radiogroup" aria-label="BEE star rating">
//                     {[1, 2, 3, 4, 5].map((rating) => {
//                       const selectedRating = Number(form.bee_star_rating) || 0;
//                       const isSelected = selectedRating === rating;
//                       const isFilled = rating <= selectedRating;
//                       return (
//                         <button
//                           key={rating}
//                           type="button"
//                           className={`bee-star-button${isFilled ? " is-filled" : ""}`}
//                           role="radio"
//                           aria-checked={isSelected}
//                           aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
//                           title={`${rating} ${rating === 1 ? "star" : "stars"}`}
//                           onClick={() => setForm((previous) => ({ ...previous, bee_star_rating: String(rating) }))}
//                         >
//                           {isFilled ? "★" : "☆"}
//                         </button>
//                       );
//                     })}
//                   </div>
//                   <small className="bee-rating-hint">
//                     {form.bee_star_rating
//                       ? `${form.bee_star_rating} out of 5 stars selected`
//                       : "Click a star to select the BEE rating."}
//                   </small>
//                 </div>

//                 <label>
//                   BEE Label Validity Year
//                   <input
//                     type="number"
//                     min="2000"
//                     max="2100"
//                     step="1"
//                     value={form.bee_label_year}
//                     onChange={(event) => setForm((previous) => ({ ...previous, bee_label_year: event.target.value }))}
//                     placeholder="e.g. 2026"
//                   />
//                 </label>

//                 <label>
//                   Annual Energy Consumption (kWh)
//                   <input
//                     type="number"
//                     min="0"
//                     step="any"
//                     value={form.annual_energy_consumption_kwh}
//                     onChange={(event) => setForm((previous) => ({ ...previous, annual_energy_consumption_kwh: event.target.value }))}
//                     placeholder="e.g. 840"
//                   />
//                 </label>
//               </div>
//             </details>

//             <div className="assign-card" style={{ marginTop: 20 }}>
//               <div className="admins-panel-header">
//                 <FiCheckCircle />
//                 <div>
//                   <p>
//                     {editingDevice
//                       ? "Customer and Site assignments are edited from the device list."
//                       : "This operation only creates the device. Customer and Site are assigned separately from the device list."}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* ---- MQTT Credentials ---- */}
//             <div className="admins-panel-header" style={{ marginTop: 20 }}>
//               <div>
//                 <p>MQTT Credentials</p>
//               </div>
//             </div>

//             <div className="form-grid">
//               <label>
//                 MQTT Client ID {editingDevice ? "" : "*"}
//                 <input
//                   type="text"
//                   value={form.clientid}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       clientid: event.target.value,
//                     }))
//                   }
//                   placeholder="AC-MH-PUN-001"
//                   autoComplete="off"
//                   required={!editingDevice}
//                 />
//               </label>

//               <label>
//                 MQTT Username {editingDevice ? "" : "*"}
//                 <input
//                   type="text"
//                   value={form.username}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       username: event.target.value,
//                     }))
//                   }
//                   placeholder="Enter MQTT username"
//                   autoComplete="off"
//                   required={!editingDevice}
//                 />
//               </label>

//               <label>
//                 MQTT Password{" "}
//                 {editingDevice ? "(leave blank to keep)" : "*"}
//                 <input
//                   type="password"
//                   value={form.password}
//                   onChange={(event) =>
//                     setForm((previous) => ({
//                       ...previous,
//                       password: event.target.value,
//                     }))
//                   }
//                   placeholder={
//                     editingDevice
//                       ? "Leave blank to keep current password"
//                       : "Enter MQTT password"
//                   }
//                   autoComplete="new-password"
//                   required={!editingDevice}
//                 />
//               </label>
//             </div>

//             {formError && <div className="form-error">{formError}</div>}

//             <div className="panel-actions">
//               <button
//                 type="button"
//                 className="btn-secondary"
//                 onClick={backToList}
//                 disabled={saving}
//               >
//                 Cancel
//               </button>

//               <button
//                 type="submit"
//                 className="btn-primary"
//                 disabled={saving}
//               >
//                 {saving
//                   ? editingDevice
//                     ? "Updating..."
//                     : "Creating..."
//                   : editingDevice
//                   ? "Update Device"
//                   : "Create Device"}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}

      
//       {/* DELETE CONFIRMATION MODAL */}
//       {deleteCandidate && (
//         <div
//           className="admins-modal-overlay"
//           onClick={() => {
//             if (!deletingKey) setDeleteCandidate(null);
//           }}
//         >
//           <div
//             className="admins-modal"
//             role="alertdialog"
//             aria-modal="true"
//             aria-labelledby="delete-device-title"
//             aria-describedby="delete-device-description"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <div className="admins-modal-header">
//               <FiTrash2 size={20} color="#dc2626" />
//               <h3 id="delete-device-title">Delete AC device?</h3>
//             </div>

//             <div className="admins-modal-body">
//               <p>
//                 Are you sure you want to delete{" "}
//                 <strong>{deleteCandidate.ac_id}</strong>
//                 {deleteCandidate.device_name
//                   ? ` (${deleteCandidate.device_name})`
//                   : ""}
//                 ?
//               </p>
//               <p className="admins-modal-warning">
//                 This action cannot be undone.
//               </p>
//             </div>

//             <div className="admins-modal-actions">
//               <button
//                 type="button"
//                 className="btn-secondary"
//                 onClick={() => setDeleteCandidate(null)}
//                 disabled={Boolean(deletingKey)}
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 className="btn-danger"
//                 onClick={async () => {
//                   const device = deleteCandidate;
//                   if (!device) return;
//                   await handleDelete(device);
//                   setDeleteCandidate(null);
//                 }}
//                 disabled={Boolean(deletingKey)}
//               >
//                 {deletingKey ? "Deleting..." : "Delete device"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* CUSTOMER ASSIGNMENT MODAL */}
//       {showCustomerModal && selectedDevice && (
//         <div className="assignment-modal-overlay" onClick={closeCustomerModal}>
//           <div
//             className="assignment-modal"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <div
//               className="admins-panel-header"
//               style={{ justifyContent: "space-between" }}
//             >
//               <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
//                 <FiUserPlus />
//                 <div>
//                   <h2>
//                     {selectedDevice.customer_id
//                       ? "Change Customer"
//                       : "Assign Customer"}
//                   </h2>
//                   <p>
//                     Device: <strong>{selectedDevice.ac_id}</strong>
//                   </p>
//                 </div>
//               </div>

//               <button
//                 type="button"
//                 className="btn-secondary"
//                 onClick={closeCustomerModal}
//               >
//                 <FiX />
//               </button>
//             </div>

//             <div className="assign-card" style={{ marginTop: 18 }}>
//               <div className="assign-row">
//                 <span className="assign-label">AC ID</span>
//                 <span className="assign-value">{selectedDevice.ac_id}</span>
//               </div>

//               <div className="assign-row">
//                 <span className="assign-label">Device</span>
//                 <span className="assign-value">
//                   {selectedDevice.device_name || "—"}
//                 </span>
//               </div>

//               <div className="assign-row">
//                 <span className="assign-label">Customer</span>
//                 <span className="assign-value">
//                   {selectedDevice.customer_name || "Not assigned"}
//                 </span>
//               </div>

//               <div className="assign-row">
//                 <span className="assign-label">Branch</span>
//                 <span className="assign-value">
//                   {selectedDevice.branch_name || "Not assigned"}
//                 </span>
//               </div>
//             </div>

//             <div style={{ marginTop: 20 }}>
//               <label>
//                 Search Customer
//                 <input
//                   value={customerSearch}
//                   onChange={(event) => setCustomerSearch(event.target.value)}
//                   placeholder="Search customer..."
//                 />
//               </label>

//               <div
//                 style={{ marginTop: 12, maxHeight: 260, overflowY: "auto" }}
//               >
//                 {customersLoading ? (
//                   <div className="admins-loading">Loading customers...</div>
//                 ) : filteredCustomers.length === 0 ? (
//                   <div className="admins-empty">No customers found.</div>
//                 ) : (
//                   filteredCustomers.map((customer) => (
//                     <button
//                       key={
//                         customer.tpt_customer_id ||
//                         customer.cloud_customer_id ||
//                         customer.id?.id ||
//                         customerLabel(customer)
//                       }
//                       type="button"
//                       className="btn-secondary"
//                       style={{
//                         width: "100%",
//                         justifyContent: "space-between",
//                         marginBottom: 8,
//                       }}
//                       onClick={() => assignCustomer(customer)}
//                       disabled={assigning || (Object.prototype.hasOwnProperty.call(customer || {}, "local_id") && !customer.local_id)}
//                       title={Object.prototype.hasOwnProperty.call(customer || {}, "local_id") && !customer.local_id ? "This customer has no local record yet" : "Assign device to customer"}
//                     >
//                       <span>{customerLabel(customer)}</span>
//                       <FiUserPlus />
//                     </button>
//                   ))
//                 )}
//               </div>
//             </div>

//             {assignmentError && (
//               <div className="form-error" style={{ marginTop: 15 }}>
//                 {assignmentError}
//               </div>
//             )}

//             <div className="panel-actions">
//               <button
//                 type="button"
//                 className="btn-secondary"
//                 onClick={closeCustomerModal}
//                 disabled={assigning}
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* PHYSICAL LOCATION ASSIGNMENT MODAL */}
//       {showBranchModal && selectedDevice && (
//         <div className="assignment-modal-overlay" onClick={closeBranchModal}>
//           <div className="assignment-modal" onClick={(event) => event.stopPropagation()}>
//             <div className="admins-panel-header" style={{ justifyContent: "space-between" }}>
//               <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
//                 <FiMapPin />
//                 <div>
//                   <h2>{selectedDevice.branch_id || selectedDevice.branch_name ? "Change Device Location" : "Assign Device Location"}</h2>
//                   <p>Device: <strong>{selectedDevice.ac_id}</strong></p>
//                 </div>
//               </div>
//               <button type="button" className="btn-secondary" onClick={closeBranchModal}>
//                 <FiX />
//               </button>
//             </div>

//             <div className="assign-card" style={{ marginTop: 18 }}>
//               <div className="assign-row">
//                 <span className="assign-label">AC ID</span>
//                 <span className="assign-value">{selectedDevice.ac_id}</span>
//               </div>
//               <div className="assign-row">
//                 <span className="assign-label">Device</span>
//                 <span className="assign-value">{selectedDevice.device_name || "—"}</span>
//               </div>
//               <div className="assign-row">
//                 <span className="assign-label">Customer</span>
//                 <span className="assign-value">{selectedDevice.customer_name || "Not assigned (will follow selected branch customer)"}</span>
//               </div>
//               <div className="assign-row">
//                 <span className="assign-label">Current Location</span>
//                 <span className="assign-value">{[selectedDevice.branch_name, selectedDevice.building_name, selectedDevice.floor_name, selectedDevice.room_name].filter(Boolean).join(" › ") || "Not assigned"}</span>
//               </div>
//             </div>

//             <div style={{ marginTop: 20 }}>
//               {!assignmentBranch ? (
//                 <>
//                   <label>Search Branch
//                     <input value={branchSearch} onChange={(event) => setBranchSearch(event.target.value)} placeholder="Search branch, code, or location..." />
//                   </label>
//                   <div className="site-assignment-list">
//                     {branchesLoading ? <div className="admins-loading">Loading branches...</div> : filteredBranches.length === 0 ? <div className="admins-empty">No accessible branches found.</div> : filteredBranches.map((branch) => (
//                       <button key={branch.id} type="button" className="site-assignment-item" onClick={() => chooseAssignmentBranch(branch)} disabled={assigning}>
//                         <div className="site-assignment-info"><strong>{branch.name}</strong><small>{[branch.customer_name, branch.location_label].filter(Boolean).join(" · ") || branch.code || "Branch"}</small>{branch.code && <small>Code: {branch.code}</small>}</div>
//                         <div className="site-assignment-action">Select <FiMapPin /></div>
//                       </button>
//                     ))}
//                   </div>
//                 </>
//               ) : (
//                 <>
//                   <div className="assign-row" style={{ marginBottom: 14 }}>
//                     <span className="assign-label">Selected Branch</span>
//                     <span className="assign-value">{assignmentBranch.name}</span>
//                     <button type="button" className="btn-secondary" 
//                       onClick={() => { 
//                         setAssignmentBranch(null); 
//                         setAssignmentSites([]);
//                         setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
//                         setAssignmentBuildingId(""); 
//                         setAssignmentFloorId(""); 
//                         setAssignmentRoomId(""); 
//                       }} 
//                       disabled={assigning}>Change</button>
//                   </div>
//                   {sitesLoading 
//                     ? <div className="admins-loading">Loading physical locations...</div> 
//                     : assignmentBuildings.length === 0 && assignmentFloors.length === 0 ? 
//                     (
//                       <div className="admins-empty">
//                         No Buildings or Floors found for this branch.
//                         Please configure the physical hierarchy in Locations first.
//                       </div>
//                     ) : (() => {
//                       // Physical dropdowns are loaded from their own database APIs, not inferred from Sites.
//                       const hasBuilding = assignmentBuildings.length > 0;
//                       const buildings = assignmentBuildings;
//                       const floors = assignmentFloors.filter((floor) =>
//                         !hasBuilding || String(floor.building || "") === assignmentBuildingId
//                       );
//                       const rooms = assignmentRooms.filter((room) =>
//                         String(room.floor || "") === assignmentFloorId
//                       );
//                       const hasRoom = rooms.length > 0;
                      

//                       return <div style={{ display: "grid", gap: 14 }}>
                      
//                       {hasBuilding && 
//                         <label>Building 
//                             <span style={{ color: "#dc2626" }}>*</span>
//                             <select value={assignmentBuildingId} 
//                               onChange={(event) => { 
//                                 setAssignmentBuildingId(event.target.value); 
//                                 setAssignmentFloorId(""); 
//                                 setAssignmentRoomId(""); }}
//                               >
//                                 <option value="">Select Building</option>
//                                 {buildings.map((item) => 
//                                   <option key={item.id} value={item.id}>
//                                     {item.name}
//                                   </option>
//                                 )}
//                             </select>
//                         </label>
//                       }

//                       <label>Floor 
//                         <span style={{ color: "#dc2626" }}>*</span>
//                         <select 
//                           value={assignmentFloorId} 
//                           onChange={(event) => { 
//                             setAssignmentFloorId(event.target.value); 
//                             setAssignmentRoomId(""); 
//                           }} 
//                           disabled={hasBuilding && !assignmentBuildingId}>
//                             <option value="">Select Floor (mandatory)</option>
//                             {floors.map((item) => 
//                               <option key={item.id} value={item.id}>
//                                 {item.name}
//                               </option>
//                             )}
//                         </select>
//                       </label>
                      
//                       {hasRoom && 
//                         <label>Room 
//                           <span style={{ color: "#dc2626" }}>*</span>
//                           <select value={assignmentRoomId} 
//                             onChange={(event) => setAssignmentRoomId(event.target.value)} 
//                             disabled={!assignmentFloorId}
//                           >
//                             <option value="">Select Room</option>
//                             {rooms.map((item) => 
//                               <option key={item.id} value={item.id}>
//                                 {item.name}
//                               </option>
//                             )}
//                           </select>
//                         </label>
//                       }
//                       <button
//                         type="button"
//                         className="btn-primary"
//                         onClick={assignSite}
//                         disabled={
//                           assigning ||
//                           !assignmentFloorId ||
//                           (assignmentBuildings.length > 0 && !assignmentBuildingId) ||
//                           (
//                             assignmentRooms.some(
//                               (room) => String(room.floor) === String(assignmentFloorId)
//                             ) && !assignmentRoomId
//                           )
//                         }
//                       >
//                         {assigning
//                           ? "Assigning..."
//                           : `Assign Device to ${
//                               assignmentRoomId ? "Room" : "Floor"
//                             }`}
//                       </button>
//                       {/* {!targetSite && assignmentFloorId && (!hasRoom || assignmentRoomId) && 
//                         <small className="form-error">No matching Site record exists for this physical location. Create its Site record before assigning the device.</small>
//                       } */}
//                       </div>;
//                     })()
//                   }
//                 </>
//               )}
//             </div>

//             {assignmentError && <div className="form-error" style={{ marginTop: 15 }}>{assignmentError}</div>}
//             <div className="panel-actions">
//               <button type="button" className="btn-secondary" onClick={closeBranchModal} disabled={assigning}>Cancel</button>
//             </div>
//           </div>
//         </div>
//       )}

//     </div>
//   );
// }

// export default ACCreation;



import React, { useCallback, useEffect, useMemo, useState } from "react";
import PageLoader from "../Layout/PageLoader";
import {
  FiCheckCircle,
  FiCpu,
  FiRefreshCw,
  FiSearch,
  FiUserPlus,
  FiMapPin,
  FiX,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";
import { useAuth } from "../Layout/AuthContext";
import BulkDeviceCreator from "./BulkDeviceCreator";
import "./AdminCreation.css";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  `http://${window.location.hostname}:8000/api`
).replace(/\/$/, "");

const DEVICES_URL = `${API_BASE}/devices/`;
const CREATE_DEVICE_URL = `${API_BASE}/devices/create/`;
const ASSIGN_CUSTOMER_URL = `${API_BASE}/devices/assign/customer/`;
const ASSIGN_BRANCH_URL = `${API_BASE}/devices/assign/branch/`;
const RELAY_CONTROL_URL = `${API_BASE}/devices/relay/`;
const TELEMETRY_URL = `${API_BASE}/ac-data/`;
const CUSTOMERS_URL = `${API_BASE}/customers/`;
const CLOUD_CUSTOMERS_URL = `${API_BASE}/cloud/customers/`;
const BRANCHES_URL = `${API_BASE}/branches/`;
const SITES_URL = `${API_BASE}/sites/`;
const AC_MASTER_BRANDS_URL = `${API_BASE}/ac-master/brands/`;
const AC_MASTER_MODELS_URL = `${API_BASE}/ac-master/models/`;

const deviceDetailUrl = (deviceId, cloudOnly = false) =>
  cloudOnly
    ? `${API_BASE}/devices/cloud/${encodeURIComponent(deviceId)}/`
    : `${API_BASE}/devices/${encodeURIComponent(deviceId)}/`;

const branchesUrlFor = (customerId) => {
  const url = new URL(BRANCHES_URL);
  if (customerId) url.searchParams.set("customer", String(customerId));
  return url.toString();
};

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  localStorage.getItem("access_token") ||
  localStorage.getItem("accessToken") ||
  "";

const authHeaders = () => {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const normalizeList = (response) =>
  Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response?.results)
    ? response.results
    : [];

const parseTelemetryValue = (record) => {
  let value = record?.value ?? record?.telemetry ?? record?.data ?? record;
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { return null; }
  }
  return value && typeof value === "object" ? value : null;
};

const asRelayBoolean = (value) => {
  if (value === true || value === 1 || value === "1") return true;
  if (value === false || value === 0 || value === "0") return false;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["on", "true", "active", "high"].includes(normalized)) return true;
    if (["off", "false", "inactive", "low"].includes(normalized)) return false;
  }
  return null;
};

const getRelayValueFromDevice = (device) => {
  const candidates = [
    device?.relay_state, device?.relayState, device?.relay,
    device?.telemetry?.relay, device?.telemetry?.relay_state,
    device?.latest_telemetry?.relay, device?.latest_telemetry?.relay_state,
  ];
  for (const candidate of candidates) {
    const parsed = asRelayBoolean(candidate);
    if (parsed !== null) return parsed;
  }
  for (const source of [device?.value, device?.data]) {
    const parsedSource = parseTelemetryValue({ value: source });
    if (parsedSource) {
      const parsed = asRelayBoolean(parsedSource.relay ?? parsedSource.relay_state);
      if (parsed !== null) return parsed;
    }
  }
  return null;
};

const collectTelemetryRecords = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  for (const key of ["data", "results", "records", "telemetry", "items"]) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  if (payload.value !== undefined || payload.relay !== undefined) return [payload];
  return [];
};


const customerLabel = (customer) =>
  customer
    ? customer.company ||
      customer.title ||
      customer.name ||
      customer.code ||
      `Customer #${customer.id}`
    : "—";

const emptyForm = {
  ac_id: "",
  device_name: "",
  status: "OFF",
  capacity_ton: "",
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
  installation_date: "",
  last_maintenance_date: "",
  clientid: "",
  username: "",
  password: "",
  master_model: "",
};


function ACCreation() {
  const { user } = useAuth();
  const canAssignCustomer = user?.role === "ORG_SUPER_ADMIN";

  /* ---------- state ---------- */
  const [view, setView] = useState("list");
  const [devices, setDevices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [creationBranchId, setCreationBranchId] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [editingDevice, setEditingDevice] = useState(null); // null = create mode
  const [search, setSearch] = useState("");
  const [branchHierarchyPopup, setBranchHierarchyPopup] = useState(null);

  const [loading, setLoading] = useState(true);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingKey, setDeletingKey] = useState(null); // row key while deleting
  const [deleteCandidate, setDeleteCandidate] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [branchSearch, setBranchSearch] = useState("");
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [assignmentBranch, setAssignmentBranch] = useState(null);
  const [assignmentSites, setAssignmentSites] = useState([]);
  const [assignmentBuildings, setAssignmentBuildings] = useState([]);
  const [assignmentFloors, setAssignmentFloors] = useState([]);
  const [assignmentRooms, setAssignmentRooms] = useState([]);
  const [sitesLoading, setSitesLoading] = useState(false);
  const [assignmentBuildingId, setAssignmentBuildingId] = useState("");
  const [assignmentFloorId, setAssignmentFloorId] = useState("");
  const [assignmentRoomId, setAssignmentRoomId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");

  const [relayLoading, setRelayLoading] = useState({});
  const [relayErrors, setRelayErrors] = useState({});
  const [toast, setToast] = useState(null);

  // AC Master Database
  const [acMasterBrands, setAcMasterBrands] = useState([]);
  const [acMasterModels, setAcMasterModels] = useState([]);
  const [acMasterBrandId, setAcMasterBrandId] = useState("");
  const [acMasterDetail, setAcMasterDetail] = useState(null);

  const [acMasterBrandsLoading, setAcMasterBrandsLoading] = useState(false);
  const [acMasterModelsLoading, setAcMasterModelsLoading] = useState(false);
  const [acMasterDetailLoading, setAcMasterDetailLoading] = useState(false);
  const [acMasterError, setAcMasterError] = useState("");

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => setToast(null), 3500);
  }, []);

  /* =====================================================
     FETCHERS
  ===================================================== */

  const fetchDevices = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      const [devicesResponse, telemetryResponse] = await Promise.all([
        fetch(DEVICES_URL, {
          method: "GET",
          headers: authHeaders(),
          cache: "no-store",
        }),
        fetch(TELEMETRY_URL, {
          method: "GET",
          headers: authHeaders(),
          cache: "no-store",
        }).catch(() => null),
      ]);

      const deviceResult = await devicesResponse.json().catch(() => ({}));
      if (!devicesResponse.ok) {
        throw new Error(
          deviceResult?.message || deviceResult?.detail || `HTTP ${devicesResponse.status}`
        );
      }

      let telemetryRecords = [];
      if (telemetryResponse?.ok) {
        const telemetryPayload = await telemetryResponse.json().catch(() => ({}));
        telemetryRecords = collectTelemetryRecords(telemetryPayload).map((record) => {
          const value = parseTelemetryValue(record);
          return { record, value };
        }).filter((item) => item.value);
      }

      const telemetryByAcId = new Map();
      const telemetryByDeviceId = new Map();
      const statusByAcId = new Map();
      const statusByDeviceId = new Map();

      telemetryRecords.forEach(({ record, value }) => {
        const acId = value.ac_id ?? record?.ac_id;
        const deviceId = value.tpt_device_id ?? value.device_id ?? record?.device_id;
        const relay = asRelayBoolean(value.relay ?? value.relay_state ?? value.relayState);
        const deviceStatus = String(
          value.device_status ?? value.status ??
          record?.device_status ?? record?.status ?? ""
        ).trim().toUpperCase();

        if (relay !== null) {
          if (acId != null) telemetryByAcId.set(String(acId), relay);
          if (deviceId != null) telemetryByDeviceId.set(String(deviceId), relay);
        }

        if (["ONLINE", "OFFLINE"].includes(deviceStatus)) {
          if (acId != null) statusByAcId.set(String(acId), deviceStatus);
          if (deviceId != null) statusByDeviceId.set(String(deviceId), deviceStatus);
        }
      });

      const normalizedDevices = normalizeList(deviceResult).map((device) => {
        const telemetryRelay =
          telemetryByAcId.get(String(device.ac_id)) ??
          telemetryByDeviceId.get(
            String(device.tpt_device_id ?? device.id)
          );

        const directRelay = getRelayValueFromDevice(device);
        const telemetryStatus =
          statusByAcId.get(String(device.ac_id)) ??
          statusByDeviceId.get(String(device.tpt_device_id ?? device.id));
        // Do not trust a cached device-list status when the telemetry request
        // has no fresh status for this device.
        const deviceStatus = telemetryStatus ?? "OFFLINE";

        return {
          ...device,
          device_status: deviceStatus,

          // Keep relay state independent from device connectivity.
          // Prefer the latest relay value, otherwise retain the device's last known relay.
          relay_state:
            telemetryRelay !== undefined
              ? telemetryRelay
              : directRelay,
        };
      });
      setDevices(normalizedDevices);
    } catch (err) {
      if (!silent) {
        setError(err.message || "Unable to load AC devices.");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  const fetchCustomers = useCallback(async () => {
    try {
      setCustomersLoading(true);

      const response = await fetch(CUSTOMERS_URL, {
        method: "GET",
        headers: authHeaders(),
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result?.message || result?.detail || `HTTP ${response.status}`
        );
      }

      setCustomers(normalizeList(result));
    } catch (err) {
      console.error("Customer fetch error:", err);
    } finally {
      setCustomersLoading(false);
    }
  }, []);

  const fetchBranches = useCallback(async (customerId) => {
    try {
      setBranchesLoading(true);
      setAssignmentError("");
      const response = await fetch(branchesUrlFor(customerId), {
        method: "GET",
        headers: authHeaders(),
        cache: "no-store",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || result?.detail || result?.error || `HTTP ${response.status}`);
      }
      const rows = normalizeList(result).map((branch) => ({
        ...branch,
        id: branch?.id?.id || branch?.id,
        name: branch?.name || branch?.title || branch?.label || "Unnamed branch",
        customer_id: branch?.customer_id ?? branch?.customer,
        customer_name: branch?.customer_name || "",
        location_label: [
          branch?.state_name, branch?.district_name, branch?.taluka_name,
          branch?.city_name, branch?.zone_name, branch?.circle_name,
          branch?.region_name, branch?.division_name,
        ].filter(Boolean).join(" › "),
      }));
      setBranches(rows);
    } catch (err) {
      setBranches([]);
      setAssignmentError(err.message || "Unable to load branches.");
    } finally {
      setBranchesLoading(false);
    }
  }, []);

  const fetchAssignmentSites = useCallback(async (branchId) => {
    if (!branchId) { setAssignmentSites([]); return; }
    try {
      setSitesLoading(true); setAssignmentError("");
      const url = new URL(BRANCHES_URL);
      url.searchParams.set("branch", String(branchId));
      url.searchParams.set("is_active", "true");
      const [siteResponse, buildingResponse, floorResponse] = await Promise.all([
        fetch(url.toString(), { headers: authHeaders(), cache: "no-store" }),
        fetch(`${API_BASE}/buildings/?branch=${encodeURIComponent(branchId)}`, { headers: authHeaders(), cache: "no-store" }),
        fetch(`${API_BASE}/floors/?branch=${encodeURIComponent(branchId)}`, { headers: authHeaders(), cache: "no-store" }),
      ]);
      const [siteResult, buildingResult, floorResult] = await Promise.all([
        siteResponse.json().catch(() => ({})),
        buildingResponse.json().catch(() => ({})),
        floorResponse.json().catch(() => ({})),
      ]);
      for (const [response, result] of [[siteResponse, siteResult], [buildingResponse, buildingResult], [floorResponse, floorResult]]) {
        if (!response.ok) throw new Error(result?.message || result?.detail || result?.error || `HTTP ${response.status}`);
      }
      const sites = normalizeList(siteResult);
      const buildings = normalizeList(buildingResult);
      const floors = normalizeList(floorResult);
      const roomResults = await Promise.all(floors.map((floor) =>
        fetch(`${API_BASE}/rooms/?floor=${encodeURIComponent(floor.id)}`, { headers: authHeaders(), cache: "no-store" })
          .then(async (response) => {
            const result = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(result?.detail || result?.message || `Unable to load rooms (${response.status})`);
            return normalizeList(result);
          })
      ));
      setAssignmentSites(sites);
      setAssignmentBuildings(buildings);
      setAssignmentFloors(floors);
      setAssignmentRooms(roomResults.flat());
    } catch (err) {
      setAssignmentSites([]); setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
      setAssignmentError(err.message || "Unable to load physical locations.");
    } finally { setSitesLoading(false); }
  }, []);

  useEffect(() => {
    fetchDevices();
    fetchCustomers();
  }, [fetchDevices, fetchCustomers]);

  // Refresh device status independently
  useEffect(() => {
    const statusRefresh = window.setInterval(() => {
      if (document.hidden) return;
      fetchDevices({ silent: true });
    }, 10000);

    const onVisible = () => {
      if (!document.hidden) {
        fetchDevices({ silent: true });
      }
    };

    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(statusRefresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [fetchDevices]);

  // Load AC Master brands
  useEffect(() => {
    let cancelled = false;

    const loadBrands = async () => {
      try {
        setAcMasterBrandsLoading(true);
        setAcMasterError("");

        const response = await fetch(AC_MASTER_BRANDS_URL, {
          headers: authHeaders(),
          cache: "no-store",
        });

        const result = await response.json().catch(() => []);

        if (!response.ok) {
          throw new Error(
            result?.detail ||
            result?.message ||
            `Unable to load AC brands (${response.status})`
          );
        }

        if (!cancelled) {
          setAcMasterBrands(normalizeList(result));
        }
      } catch (error) {
        if (!cancelled) {
          setAcMasterError(error.message);
        }
      } finally {
        if (!cancelled) {
          setAcMasterBrandsLoading(false);
        }
      }
    };

    loadBrands();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load models whenever the selected brand changes
  useEffect(() => {
    let cancelled = false;

    const loadModels = async () => {
      if (!acMasterBrandId) {
        setAcMasterModels([]);
        return;
      }

      try {
        setAcMasterModelsLoading(true);
        setAcMasterError("");

        const url = new URL(AC_MASTER_MODELS_URL);
        url.searchParams.set("brand_id", acMasterBrandId);

        const response = await fetch(url.toString(), {
          headers: authHeaders(),
          cache: "no-store",
        });

        const result = await response.json().catch(() => []);

        if (!response.ok) {
          throw new Error(
            result?.detail ||
            result?.message ||
            `Unable to load AC models (${response.status})`
          );
        }

        if (!cancelled) {
          setAcMasterModels(normalizeList(result));
        }
      } catch (error) {
        if (!cancelled) {
          setAcMasterError(error.message);
        }
      } finally {
        if (!cancelled) {
          setAcMasterModelsLoading(false);
        }
      }
    };

    loadModels();

    return () => {
      cancelled = true;
    };
  }, [acMasterBrandId]);

  // Load selected model specifications
  useEffect(() => {
    let cancelled = false;

    const loadModelDetails = async () => {
      if (!form.master_model) {
        setAcMasterDetail(null);
        return;
      }

      try {
        setAcMasterDetailLoading(true);
        setAcMasterError("");

        const response = await fetch(
          `${AC_MASTER_MODELS_URL}${form.master_model}/`,
          {
            headers: authHeaders(),
            cache: "no-store",
          }
        );

        const detail = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            detail?.error ||
            detail?.detail ||
            `Unable to load model specifications (${response.status})`
          );
        }

        if (cancelled) return;

        setAcMasterDetail(detail);
        setAcMasterBrandId(String(detail.brand || ""));

        const technical = detail.technical_specs || {};
        const power = detail.power_specs || {};

        const labelHistory = [...(detail.label_history || [])].sort(
          (a, b) => Number(b.label_year || 0) - Number(a.label_year || 0)
        );

        const latestLabel = labelHistory[0] || {};

        const rawCompressor = String(
          technical.compressor_technology || ""
        ).toLowerCase();

        let compressorTechnology = "";

        if (rawCompressor.includes("inverter")) {
          compressorTechnology = rawCompressor.includes("non")
            ? "NON_INVERTER"
            : "INVERTER";
        } else if (detail.inverter_technology === true) {
          compressorTechnology = "INVERTER";
        } else if (detail.inverter_technology === false) {
          compressorTechnology = "NON_INVERTER";
        }

        const acType = String(detail.ac_type || "")
          .toUpperCase()
          .replace(/\s+/g, "_");

        setForm((previous) => ({
          ...previous,
          master_model: String(detail.id),
          manufacturer: detail.brand_name || "",
          model_number: detail.model_number || "",
          ac_type: acType,
          compressor_technology: compressorTechnology,
          capacity_ton: technical.capacity_ton ?? previous.capacity_ton,
          rated_cooling_capacity_w: technical.cooling_capacity_w ?? "",
          rated_input_power_w: power.rated_input_power_w ?? "",
          iseer_rating: latestLabel.iseer_rating ?? "",
          bee_star_rating: latestLabel.star_rating ?? "",
          bee_label_year: latestLabel.label_year ?? "",
          annual_energy_consumption_kwh:
            latestLabel.annual_energy_consumption_kwh ?? "",
        }));
      } catch (error) {
        if (!cancelled) {
          setAcMasterError(error.message);
        }
      } finally {
        if (!cancelled) {
          setAcMasterDetailLoading(false);
        }
      }
    };

    loadModelDetails();

    return () => {
      cancelled = true;
    };
  }, [form.master_model]);



  /* =====================================================
     CREATE / EDIT DEVICE
  ===================================================== */

  const openCreate = () => {
    setEditingDevice(null);
    setForm(emptyForm);
    setCreationBranchId("");
    setFormError("");
    // New devices go through the multi-device flow (count → N forms).
    // Editing an existing device still uses the single "form" view.
    setView("bulk");
    // AC devices now attach directly to a branch; no Site is required.
    fetchBranches("");
  };

  const openEdit = (device) => {
    setEditingDevice(device);
    setForm({
      ac_id: device.ac_id || "",
      device_name: device.device_name || "",
      status: device.device_status ||
        (["ON", "OFF"].includes(device.status) ? device.status : "OFF"),
      capacity_ton:
        device.capacity_ton === null || device.capacity_ton === undefined
          ? ""
          : String(device.capacity_ton),
      manufacturer: device.manufacturer || "",
      model_number: device.model_number || "",
      ac_type: device.ac_type || "",
      compressor_technology: device.compressor_technology || "",
      rated_cooling_capacity_w: device.rated_cooling_capacity_w ?? "",
      rated_input_power_w: device.rated_input_power_w ?? "",
      iseer_rating: device.iseer_rating ?? "",
      bee_star_rating: device.bee_star_rating ?? "",
      bee_label_year: device.bee_label_year ?? "",
      annual_energy_consumption_kwh: device.annual_energy_consumption_kwh ?? "",
      installation_date: device.installation_date || "",
      last_maintenance_date: device.last_maintenance_date || "",
      clientid: device.clientid || "",
      username: device.username || "",
      password: "",

      master_model: device.master_model
        ? String(device.master_model)
        : "",
    });
    setFormError("");
    setView("form");
  };

  const backToList = () => {
    setView("list");
    setForm(emptyForm);
    setEditingDevice(null);
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.ac_id.trim()) return setFormError("AC ID is required.");
    if (!form.device_name.trim())
      return setFormError("Device name is required.");

    if (!editingDevice && !creationBranchId) {
      return setFormError("Select a branch before creating the device.");
    }

    const capacity = Number(form.capacity_ton);
    if (
      form.capacity_ton !== "" &&
      (!Number.isFinite(capacity) || capacity <= 0)
    ) {
      return setFormError("Capacity must be greater than 0 Ton.");
    }

    if (
      form.last_maintenance_date &&
      form.installation_date &&
      form.last_maintenance_date < form.installation_date
    ) {
      return setFormError(
        "Last maintenance date cannot be before the installation date."
      );
    }

    // MQTT credentials required only on create.
    if (!editingDevice) {
      if (!form.clientid.trim())
        return setFormError("MQTT Client ID is required.");
      if (!form.username.trim())
        return setFormError("MQTT Username is required.");
      if (!form.password)
        return setFormError("MQTT Password is required.");
    }

    setSaving(true);

    try {
      const payload = {
        ac_id: form.ac_id.trim(),
        device_name: form.device_name.trim(),
        status: form.status,
        ...(!editingDevice ? { branch_id: creationBranchId } : {}),
      };

      payload.master_model = form.master_model
        ? Number(form.master_model)
        : null;

      if (form.capacity_ton !== "")
        payload.capacity_ton = capacity;

      // AC comparison specifications are optional and remain local to ACDevice.
      payload.manufacturer = form.manufacturer.trim();
      payload.model_number = form.model_number.trim();
      payload.ac_type = form.ac_type;
      payload.compressor_technology = form.compressor_technology;

      const optionalNumericFields = [
        "rated_cooling_capacity_w",
        "rated_input_power_w",
        "iseer_rating",
        "bee_star_rating",
        "bee_label_year",
        "annual_energy_consumption_kwh",
      ];
      optionalNumericFields.forEach((field) => {
        payload[field] =
          form[field] === "" ? null : Number(form[field]);
      });

      if (form.installation_date)
        payload.installation_date = form.installation_date;
      if (form.last_maintenance_date)
        payload.last_maintenance_date = form.last_maintenance_date;
      if (form.clientid.trim()) 
        payload.clientid = form.clientid.trim();
      if (form.username.trim()) 
        payload.username = form.username.trim();
      if (form.password) payload.password = form.password;

      const isEdit = Boolean(editingDevice);
      const isCloudOnly = Boolean(isEdit && !editingDevice?.local_device_id);
      const deviceId = editingDevice?.local_device_id ||
        editingDevice?.tpt_device_id || editingDevice?.id;

      if (isEdit && !deviceId) {
        throw new Error("Device ID is missing — cannot update.");
      }

      const url = isEdit
        ? deviceDetailUrl(deviceId, isCloudOnly)
        : CREATE_DEVICE_URL;
      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        let message =
          result?.message || result?.detail || `HTTP ${response.status}`;

        if (
          typeof result === "object" &&
          result !== null &&
          !result.message &&
          !result.detail
        ) {
          const errors = Object.entries(result)
            .map(
              ([key, value]) =>
                `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
            )
            .join(" | ");

          if (errors) message = errors;
        }

        throw new Error(message);
      }


      await fetchDevices();
      setView("list");
      setForm(emptyForm);
      setCreationBranchId("");
      setEditingDevice(null);

      showToast(
        isEdit
          ? "Device updated successfully."
          : "Device created and assigned to the selected branch successfully.",
        "success"
      );
    } catch (err) {
      setFormError(err.message || "Unable to save device.");
    } finally {
      setSaving(false);
    }
  };

  /* =====================================================
     DELETE DEVICE
  ===================================================== */

  const handleDelete = async (device) => {
    const isCloudOnly = !device.local_device_id;
    const deviceId = device.local_device_id || device.tpt_device_id || device.id;

    if (!deviceId) {
      showToast("Device ID is missing — cannot delete.", "error");
      return;
    }

    const key = device.id || device.ac_id;
    setDeletingKey(key);

    try {
      const response = await fetch(deviceDetailUrl(deviceId, isCloudOnly), {
        method: "DELETE",
        headers: authHeaders(),
      });

      // 204 No Content is the norm; anything 2xx is fine.
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(
          result?.message ||
            result?.detail ||
            result?.error ||
            `HTTP ${response.status}`
        );
      }

      await fetchDevices();
      showToast("Device deleted successfully.", "success");
    } catch (err) {
      showToast(err.message || "Unable to delete device.", "error");
    } finally {
      setDeletingKey(null);
    }
  };


  const fetchCustomersForAssignment = useCallback(async () => {
    try {
      setCustomersLoading(true);

      const response = await fetch(CLOUD_CUSTOMERS_URL, {
        method: "GET",
        headers: authHeaders(),
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result?.message || result?.detail || `HTTP ${response.status}`
        );
      }

      setCustomers(normalizeList(result));
    } catch (err) {
      setAssignmentError(err.message || "Unable to load customers.");
    } finally {
      setCustomersLoading(false);
    }
  }, []);

  const assignCustomer = async (customer) => {
    if (!selectedDevice) return;

    const customerId =
      customer?.tpt_customer_id ||
      customer?.cloud_customer_id ||
      customer?.cloud_id ||
      customer?.id?.id ||
      customer?.id;
    const localCustomerId = Object.prototype.hasOwnProperty.call(customer || {}, "local_id")
      ? customer.local_id
      : (customer?.local_customer_id ?? customer?.id?.id ?? customer?.id);
    const deviceId = selectedDevice?.tpt_device_id || selectedDevice?.id;
    const localDeviceId = selectedDevice?.local_device_id || selectedDevice?.id;

    if (!customerId) return setAssignmentError("Customer ID is missing.");
    if (!localCustomerId) return setAssignmentError("This 3TP customer is not linked to a local customer record. Create or synchronize the customer first.");
    if (!deviceId || !localDeviceId) return setAssignmentError("Device ID is missing.");

    setAssigning(true);
    setAssignmentError("");

    try {
      const response = await fetch(ASSIGN_CUSTOMER_URL, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          customer_id: customerId,
          tpt_customer_id: customer?.tpt_customer_id || customer?.cloud_customer_id || customer?.cloud_id || "",
          local_customer_id: localCustomerId,
          device_id: deviceId,
          tpt_device_id: selectedDevice?.tpt_device_id || "",
          local_device_id: localDeviceId,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.error ||
            result?.detail ||
            `HTTP ${response.status}`
        );
      }

      const wasReassign = Boolean(selectedDevice?.customer_id);

      setShowCustomerModal(false);
      setSelectedDevice(null);
      setCustomerSearch("");

      await fetchDevices();
      showToast(
        result?.data?.sync_error
          ? `Device ${wasReassign ? "reassigned" : "assigned"} to customer locally. Cloud sync needs attention: ${result.data.sync_error}`
          : `Device ${wasReassign ? "reassigned" : "assigned"} to customer successfully.`,
        result?.data?.sync_error ? "warning" : "success"
      );
    } catch (err) {
      setAssignmentError(err.message || "Unable to assign device to customer.");
      showToast(err.message || "Unable to assign device to customer.", "error");
    } finally {
      setAssigning(false);
    }
  };

  // const assignSite = async (site) => {
  //   if (!selectedDevice) return;
  //   const localDeviceId = selectedDevice?.local_device_id || selectedDevice?.id;
  //   const deviceId = selectedDevice?.tpt_device_id || selectedDevice?.id;
  //   // if (!site?.id) return setAssignmentError("Select a valid physical location.");
  //   if (!site.floor) return setAssignmentError("Floor is mandatory. Select a Site linked to a Floor.");
  //   if (!localDeviceId || !deviceId) return setAssignmentError("Device ID is missing.");
  //   setAssigning(true); setAssignmentError("");
  //   try {
  //     const response = await fetch(`${API_BASE}/devices/assign/site/`, {
  //       method: "POST", headers: authHeaders(),
  //       body: JSON.stringify({ site_id: site.id, local_device_id: localDeviceId, device_id: deviceId, tpt_device_id: selectedDevice?.tpt_device_id || "" }),
  //     });
  //     const result = await response.json().catch(() => ({}));
  //     if (!response.ok) throw new Error(result?.message || result?.error || result?.detail || `HTTP ${response.status}`);
  //     const wasReassign = Boolean(selectedDevice?.branch_id || selectedDevice?.branch_name || selectedDevice?.site_id);
  //     setShowBranchModal(false); setSelectedDevice(null); setAssignmentBranch(null); setAssignmentSites([]);
  //     setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
  //     setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId(""); setBranchSearch("");
  //     await fetchDevices();
  //     const syncError = result?.data?.sync_error || "";
  //     showToast(syncError ? `Device ${wasReassign ? "reassigned" : "assigned"} locally. 3TP sync needs attention: ${syncError}` : `Device ${wasReassign ? "reassigned" : "assigned"} to ${site.room_name || site.floor_name || site.name} successfully.`, syncError ? "warning" : "success");
  //   } catch (err) {
  //     setAssignmentError(err.message || "Unable to assign device to the selected location.");
  //     showToast(err.message || "Unable to assign device to the selected location.", "error");
  //   } finally { setAssigning(false); }
  // };

  const assignSite = async () => {
    if (!selectedDevice) return;

    if (!assignmentBranch?.id) {
      setAssignmentError("Please select a branch.");
      return;
    }

    if (!assignmentFloorId) {
      setAssignmentError("Floor is mandatory. Please select a floor.");
      return;
    }

    if (assignmentBuildings.length > 0 && !assignmentBuildingId) {
      setAssignmentError("Please select a building.");
      return;
    }

    const selectedFloorRooms = assignmentRooms.filter(
      (room) => String(room.floor) === String(assignmentFloorId)
    );

    if (selectedFloorRooms.length > 0 && !assignmentRoomId) {
      setAssignmentError("Please select a room.");
      return;
    }

    const localDeviceId =
      selectedDevice?.local_device_id || selectedDevice?.id;

    const deviceId =
      selectedDevice?.tpt_device_id || selectedDevice?.id;

    if (!localDeviceId || !deviceId) {
      setAssignmentError("Device ID is missing.");
      return;
    }

    const payload = {
      branch_id: assignmentBranch.id,
      building_id: assignmentBuildingId || null,
      floor_id: assignmentFloorId,
      room_id: assignmentRoomId || null,
      local_device_id: localDeviceId,
      device_id: deviceId,
      tpt_device_id: selectedDevice?.tpt_device_id || "",
    };

    setAssigning(true);
    setAssignmentError("");

    try {
      const response = await fetch(ASSIGN_BRANCH_URL, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result?.message ||
          result?.error ||
          result?.detail ||
          `HTTP ${response.status}`
        );
      }

      const wasReassign = Boolean(
        selectedDevice?.branch_id || selectedDevice?.branch_name
      );

      const locationName =
        assignmentRooms.find(
          (room) => String(room.id) === String(assignmentRoomId)
        )?.name ||
        assignmentFloors.find(
          (floor) => String(floor.id) === String(assignmentFloorId)
        )?.name ||
        assignmentBranch.name;

      setShowBranchModal(false);
      setSelectedDevice(null);
      setAssignmentBranch(null);
      setAssignmentSites([]);
      setAssignmentBuildings([]);
      setAssignmentFloors([]);
      setAssignmentRooms([]);
      setAssignmentBuildingId("");
      setAssignmentFloorId("");
      setAssignmentRoomId("");
      setBranchSearch("");

      await fetchDevices();

      const syncError = result?.data?.sync_error || "";

      showToast(
        syncError
          ? `Device ${wasReassign ? "reassigned" : "assigned"} locally. 3TP sync needs attention: ${syncError}`
          : `Device ${wasReassign ? "reassigned" : "assigned"} to ${locationName} successfully.`,
        syncError ? "warning" : "success"
      );

    } catch (err) {
      setAssignmentError(
        err.message || "Unable to assign device to the selected location."
      );

      showToast(
        err.message || "Unable to assign device to the selected location.",
        "error"
      );
    } finally {
      setAssigning(false);
    }
  };

  const chooseAssignmentBranch = async (branch) => {
    setAssignmentBranch(branch); setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
    await fetchAssignmentSites(branch.id);
  };

  const openCustomerAssignment = async (device) => {
    setSelectedDevice(device);
    setAssignmentError("");
    setCustomerSearch("");
    setShowCustomerModal(true);

    if (!customers.length) await fetchCustomersForAssignment();
  };

  const openBranchAssignment = async (device) => {
    setSelectedDevice(device);
    setAssignmentError("");
    setBranchSearch(""); setAssignmentBranch(null); setAssignmentSites([]);
    setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
    setShowBranchModal(true);
    await fetchBranches(device.customer_id);
  };

  const closeCustomerModal = () => {
    setShowCustomerModal(false);
    setSelectedDevice(null);
    setCustomerSearch("");
    setAssignmentError("");
  };

  const closeBranchModal = () => {
    setShowBranchModal(false);
    setSelectedDevice(null);
    setBranchSearch(""); setAssignmentBranch(null); setAssignmentSites([]);
    setAssignmentBuildingId(""); setAssignmentFloorId(""); setAssignmentRoomId("");
    setAssignmentError("");
  };

  /* =====================================================
     RELAY CONTROL
  ===================================================== */

  const handleRelayControl = async (device, turnOn) => {
    const key = device.id || device.ac_id;
    const deviceId = device.tpt_device_id;

    if (String(device.device_status || "").toUpperCase() !== "ONLINE") {
      setRelayErrors((prev) => ({
        ...prev,
        [key]: "Relay control is disabled because the device is offline.",
      }));
      return;
    }

    const actualRelayState = getRelayValueFromDevice(device) ?? device.relay_state;

    if (actualRelayState === null || actualRelayState === undefined) {
      setRelayErrors((prev) => ({
        ...prev,
        [key]: "Relay state is unknown. Refresh telemetry before controlling this device.",
      }));
      return;
    }
    if (actualRelayState === turnOn) {
      setRelayErrors((prev) => ({ ...prev, [key]: "" }));
      return;
    }
    if (!deviceId) {
      setRelayErrors((prev) => ({ ...prev, [key]: "3TP device ID is missing." }));
      return;
    }

    setRelayLoading((prev) => ({ ...prev, [key]: true }));
    setRelayErrors((prev) => ({ ...prev, [key]: "" }));

    try {
      const response = await fetch(RELAY_CONTROL_URL, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          device_id: deviceId,
          method: "Relay",
          params: turnOn ? 1 : 0,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || result.detail || `HTTP ${response.status}`);
      }

      // RPC acceptance is not proof the physical relay changed. Refresh from
      // telemetry; the switch only reflects relay_state from telemetry.
      await fetchDevices();
      showToast(`Relay ${turnOn ? "ON" : "OFF"} command sent. Waiting for device telemetry to confirm.`, "success");
    } catch (err) {
      setRelayErrors((prev) => ({
        ...prev,
        [key]: err.message || "Relay command failed.",
      }));
      showToast(err.message || "Relay command failed.", "error");
    } finally {
      setRelayLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  /* =====================================================
     FILTERS
  ===================================================== */

  const filteredDevices = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return devices;

    return devices.filter((device) =>
      [
        device.ac_id,
        device.device_name,
        device.label,
        device.status,
        device.customer_name,
        device.site_name,
        device.site_code,
        device.branch_name,
        device.building_name,
        device.floor_name,
        device.room_name,
        device.state_name,
        device.district_name,
        device.zone_name,
        device.circle_name,
        device.tpt_device_id,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [devices, search]);

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return customers;

    return customers.filter((customer) =>
      [customer.company, customer.name, customer.code, customer.id]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [customers, customerSearch]);

  const filteredBranches = useMemo(() => {
    const query = branchSearch.trim().toLowerCase();
    if (!query) return branches;
    return branches.filter((branch) => [
      branch.name, branch.code, branch.customer_name, branch.location_label,
      branch.city_name, branch.taluka_name, branch.division_name, branch.id,
    ].filter(Boolean).some((value) => String(value).toLowerCase().includes(query)));
  }, [branches, branchSearch]);



  /* =====================================================
     INLINE ACTION BUTTON STYLES
  ===================================================== */

  const iconBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 30,
    height: 30,
    padding: 0,
    borderRadius: 6,
    border: "1px solid #e5e7eb",
    background: "#fff",
    cursor: "pointer",
    marginLeft: 6,
    transition: "background .15s, border-color .15s",
  };

  const editBtnStyle = { ...iconBtnStyle, color: "#2563eb" };
  const deleteBtnStyle = { ...iconBtnStyle, color: "#dc2626" };
  const smallEditBtnStyle = {
    ...iconBtnStyle,
    width: 24,
    height: 24,
    marginLeft: 8,
    borderColor: "transparent",
    background: "transparent",
  };

  return (
    <div className="admins-page">
      {toast && (
        <div
          className={`admins-toast ${toast.type === "success" ? "admins-toast-success" : "admins-toast-error"}`}
          role={toast.type === "error" ? "alert" : "status"}
          aria-live={toast.type === "error" ? "assertive" : "polite"}
        >
          <span className="admins-toast-icon" aria-hidden="true">
            {toast.type === "error" ? "✕" : toast.type === "warning" ? "⚠" : "✓"}
          </span>
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            style={{
              marginLeft: 6,
              padding: 0,
              border: 0,
              background: "transparent",
              color: "inherit",
              fontSize: 20,
              lineHeight: 1,
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>
      )}
      <ol className="admins-stepper">
        <li className={view === "list" ? "active" : "done"}>
          <button type="button" className="step-btn" onClick={backToList}>
            <span className="step-num">1</span>
            AC's
          </button>
        </li>

        <li className={view === "form" || view === "bulk" ? "active" : ""}>
          <button
            type="button"
            className="step-btn"
            onClick={() => (editingDevice ? null : openCreate())}
          >
            <span className="step-num">2</span>
            {editingDevice ? "Edit AC's" : "Add AC's"}
          </button>
        </li>
      </ol>

      {/* DEVICE LIST VIEW */}

      {view === "list" ? (
        <>
          <div className="admins-header">
            <div>
              <h1>AC's</h1>
              <p>
                Create devices independently and assign customer or branch
                separately.
              </p>
            </div>
          </div>

          <div className="admins-toolbar">
            <div style={{ position: "relative", flex: 1 }}>
              {/* <FiSearch
                style={{
                  position: "absolute",
                  left: 12,
                  top: 12,
                  color: "#9ca3af",
                }}
              /> */}

              <input
                className="admins-search"
                style={{ width: "100%" }}
                placeholder="Search by AC ID, device, customer or branch..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <span className="admins-count">
              {filteredDevices.length} of {devices.length} devices
            </span>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                fetchDevices();
                fetchCustomers();
              }}
            >
              <FiRefreshCw />
              Refresh
            </button>
          </div>

          {error && <div className="admins-error">{error}</div>}

          <div className="admins-table-card">
             {loading ? (
                <PageLoader card text="Loading AC devices…" />
              ) : filteredDevices.length === 0 ? (
                <div className="admins-empty">
                  No AC devices found.
                </div>
              ) : (
              <table
                className="admins-table"
                style={{ tableLayout: "fixed", width: "100%" }}
              >
                
              <colgroup>
                <col style={{ width: "10%" }} />
                <col style={{ width: "10%" }} />
                <col style={{ width: "9%" }} />
                <col style={{ width: "10%" }} />
                {canAssignCustomer ? (
                  <col style={{ width: "12%" }} />
                ) : null}
                <col style={{ width: "12%" }} />
                {canAssignCustomer ? <col style={{ width: "10%" }} /> : null}
                <col style={{ width: canAssignCustomer ? "14%" : "20%" }} />
                {canAssignCustomer ? (
                  <col style={{ width: "10%" }} />
                ) : null}
              </colgroup>

                <thead>
                  <tr>
                    <th>AC ID</th>
                    <th>Device</th>
                    <th>Capacity (Ton)</th>
                    <th>Maintenance Date</th>
                    {canAssignCustomer && <th>Customer</th> }
                    <th>Branch</th>
                    {canAssignCustomer && <th>Device Status</th>}
                    <th>Actions</th>
                    {canAssignCustomer && <th>Relay Control</th> }
                  </tr>
                </thead>

                <tbody>
                  {filteredDevices.map((device) => {
                    const key = device.id || device.ac_id;

                    const customer =
                      device.customer_name ||
                      (device.customer_id
                        ? `Customer #${device.customer_id}`
                        : null);

                    const branchLabel =
                      device.branch_name ||
                      device.branch?.name ||
                      (device.branch_id ? `Branch #${device.branch_id}` : null);

                    const relationName = (directValue, relationValue) => {
                      if (directValue !== null && directValue !== undefined && String(directValue).trim()) {
                        return String(directValue).trim();
                      }
                      if (relationValue && typeof relationValue === "object") {
                        return relationValue.name || relationValue.label || relationValue.code || "";
                      }
                      return "";
                    };
                    const physicalHierarchy = [
                      { label: "Building", value: relationName(device.building_name, device.building) },
                      { label: "Floor", value: relationName(device.floor_name, device.floor) },
                      { label: "Room", value: relationName(device.room_name, device.room) },
                    ].filter((item) => item.value);

                    const hasCustomer = Boolean(customer);
                    const hasBranch = Boolean(branchLabel);
                    const isDeleting = deletingKey === key;

                    return (
                      <tr key={key}>
                        <td><strong>{device.ac_id}</strong></td>
                        <td>{device.device_name || "-"}</td>
                        <td>{device.capacity_ton || "-"}</td>
                        <td>{device.last_maintenance_date || "-"}</td>

                        {/* ---------- CUSTOMER ---------- */}
                        {canAssignCustomer && (
                          <td>
                            {hasCustomer ? (
                              <strong>{customer}</strong>
                            ) : (
                              <span className="assignment-unassigned">Unassigned</span>
                            )}
                          </td>
                        )}

                        {/* ---------- BRANCH ---------- */}
                        <td>
                          {hasBranch ? (
                            <div
                              style={{ display: "inline-block", position: "relative" }}
                              onMouseEnter={(event) => {
                                const rect = event.currentTarget.getBoundingClientRect();
                                const popupWidth = 280;
                                const left = Math.max(12, Math.min(rect.left, window.innerWidth - popupWidth - 12));
                                const estimatedHeight = 190;
                                const top = rect.bottom + estimatedHeight < window.innerHeight - 12
                                  ? rect.bottom + 8
                                  : Math.max(12, rect.top - estimatedHeight - 8);
                                setBranchHierarchyPopup({ key, left, top, branchLabel, levels: physicalHierarchy });
                              }}
                              onMouseLeave={() => setBranchHierarchyPopup(null)}
                              onFocus={(event) => {
                                const rect = event.currentTarget.getBoundingClientRect();
                                setBranchHierarchyPopup({
                                  key,
                                  left: Math.max(12, Math.min(rect.left, window.innerWidth - 292)),
                                  top: Math.min(rect.bottom + 8, window.innerHeight - 210),
                                  branchLabel,
                                  levels: physicalHierarchy,
                                });
                              }}
                              onBlur={() => setBranchHierarchyPopup(null)}
                            >
                              <strong
                                tabIndex={0}
                                aria-label={`${branchLabel}. Hover or focus to view physical hierarchy`}
                                style={{ cursor: "pointer", borderBottom: "1px dashed #7b8794" }}
                              >
                                {branchLabel}
                              </strong>
                              {branchHierarchyPopup?.key === key && (
                                <div
                                  role="tooltip"
                                  style={{
                                    position: "fixed",
                                    zIndex: 10000,
                                    top: branchHierarchyPopup.top,
                                    left: branchHierarchyPopup.left,
                                    width: 280,
                                    boxSizing: "border-box",
                                    padding: "14px 16px",
                                    background: "#ffffff",
                                    border: "1px solid #dbe3ee",
                                    borderRadius: 10,
                                    boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
                                    color: "#243247",
                                    pointerEvents: "auto",
                                  }}
                                >
                                  <div style={{ fontSize: 12, color: "#7b8794", fontWeight: 700, marginBottom: 3, textTransform: "uppercase", letterSpacing: ".04em" }}>
                                    Physical hierarchy
                                  </div>
                                  <div style={{ fontWeight: 700, marginBottom: 3, fontSize: 12 }}>{branchHierarchyPopup.branchLabel}</div>
                                  {branchHierarchyPopup.levels.length ? (
                                    <div style={{ display: "grid" }}>
                                      {branchHierarchyPopup.levels.map((item) => (
                                        <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 9, paddingLeft: 5 }}>
                                          <span style={{ color: "#94a3b8" }}></span>
                                          <span style={{ color: "#64748b", minWidth: 68, fontSize: 12 }}>{item.label}</span>
                                          <strong style={{ fontSize: 13, overflowWrap: "anywhere" }}>{item.value}</strong>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div style={{ color: "#94a3b8", fontSize: 13 }}>No building, floor, or room assigned.</div>
                                  )}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="assignment-unassigned">Unassigned</span>
                          )}
                        </td>

                        {canAssignCustomer && (
                          <td>
                            <span
                              className={
                                device.device_status === "ONLINE"
                                  ? "status-active"
                                  : "status-inactive"
                              }
                            >
                              ● {device.device_status || "OFFLINE"}
                            </span>
                          </td>
                        )}

                        {/* ---------- RELAY + EDIT + DELETE ---------- */}
                        <td>
                          <div
                            className="relay-control"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: 6,
                            }}
                          >
                            {canAssignCustomer && (
                              <button
                                type="button"
                                title={hasCustomer ? "Change customer" : "Assign customer"}
                                aria-label={hasCustomer ? "Change customer" : "Assign customer"}
                                style={editBtnStyle}
                                onClick={() => openCustomerAssignment(device)}
                                disabled={isDeleting}
                              >
                                <FiUserPlus size={16} />
                              </button>
                            )}

                            {/* Assign or change branch */}
                            <button
                              type="button"
                              title={hasBranch ? "Change branch" : "Assign branch"}
                              aria-label={hasBranch ? "Change branch" : "Assign branch"}
                              style={{ ...editBtnStyle, color: "#16a34a" }}
                              onClick={() => openBranchAssignment(device)}
                              disabled={isDeleting}
                            >
                              <FiMapPin size={16} />
                            </button>

                            {/* EDIT */}
                            <button
                              type="button"
                              title="Edit device"
                              aria-label="Edit device"
                              style={editBtnStyle}
                              onClick={() => openEdit(device)}
                              disabled={isDeleting}
                            >
                              <FiEdit2 size={15} />
                            </button>

                            {/* DELETE */}
                            <button
                              type="button"
                              title="Delete device"
                              aria-label="Delete device"
                              style={{
                                ...deleteBtnStyle,
                                opacity: isDeleting ? 0.5 : 1,
                              }}
                              onClick={() => setDeleteCandidate(device)}
                              disabled={isDeleting}
                            >
                              <FiTrash2 size={15} />
                            </button>
                          </div>
                        </td>

                        {canAssignCustomer && (
                          <td>
                            <div className="relay-control">
                              <label className="relay-switch" title={
                                device.device_status !== "ONLINE"
                                  ? "Device is offline. Relay control is disabled."
                                  : device.relay_state === null || device.relay_state === undefined
                                    ? "Relay state unavailable from telemetry"
                                    : `Relay is ${device.relay_state ? "ON" : "OFF"}`
                              }>
                                <input
                                  type="checkbox"
                                  checked={device.relay_state === true}
                                  disabled={
                                    device.device_status !== "ONLINE" ||
                                    !!relayLoading[key] ||
                                    device.relay_state === null ||
                                    device.relay_state === undefined
                                  }
                                  onChange={(event) => handleRelayControl(device, event.target.checked)}
                                />
                                <span className="relay-slider" />
                              </label>
                              <span className={`relay-status ${device.relay_state === true ? "on" : "off"}`}>
                                {/* {relayLoading[key]
                                  ? "Sending..."
                                  : device.relay_state === null || device.relay_state === undefined
                                  ? "Unknown"
                                  : device.relay_state ? "ON" : "OFF"} */}
                              </span>
                            </div>
                            {relayErrors[key] && (
                              <div className="relay-error">{relayErrors[key]}</div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : view === "bulk" ? (
        <BulkDeviceCreator
          branches={branches}
          branchesLoading={branchesLoading}
          onCancel={backToList}
          onFinished={async (createdCount) => {
            await fetchDevices();
            backToList();
            if (createdCount > 0) {
              showToast(
                `${createdCount} AC device${createdCount === 1 ? "" : "s"} created and assigned to the selected branch${createdCount === 1 ? "" : "es"} successfully.`,
                "success"
              );
            }
          }}
        />
      ) : (
        <div className="admins-panel">
          <div className="admins-panel-header">
            <FiCpu size={22} />
            <div>
              <h2>{editingDevice ? "Edit AC Device" : "Add AC Device"}</h2>
              <p>
                {editingDevice
                  ? `Updating ${editingDevice.ac_id}. Leave MQTT password blank to keep the current one.`
                  : "Create the device independently, or select a branch to link it directly to the hierarchy."}
              </p>
            </div>
          </div>

          <form className="admins-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                AC ID *
                <input
                  value={form.ac_id}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      ac_id: event.target.value,
                    }))
                  }
                  placeholder="AC-MH-PUN-001"
                  required
                />
              </label>

              <label>
                Device Name *
                <input
                  value={form.device_name}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      device_name: event.target.value,
                    }))
                  }
                  placeholder="Pune Office AC 01"
                  required
                />
              </label>

              {!editingDevice && (
                <label>
                  Assign to Branch *
                  <select
                    className="branch-select"
                    value={creationBranchId}
                    onChange={(event) => setCreationBranchId(event.target.value)}
                    disabled={branchesLoading || saving}
                  >
                    <option value="">{branchesLoading ? "Loading branches..." : "Select a branch"}</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {[branch.customer_name, branch.name, branch.location_label].filter(Boolean).join(" — ")}
                      </option>
                    ))}
                  </select>
                  {/* <small>Required: the device will be linked to this branch immediately and will appear in the matching geographical or zonal filters.</small> */}
                </label>
              )}

              <label>
                Status *
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      status: event.target.value,
                    }))
                  }
                >
                  <option value="OFF">OFF</option>
                  <option value="ON">ON</option>
                </select>
              </label>

              <label>
                Capacity (Ton) *
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={form.capacity_ton}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      capacity_ton: event.target.value,
                    }))
                  }
                  placeholder="1.5"
                  required
                />
              </label>

              <label>
                Installation Date *
                <input
                  type="date"
                  value={form.installation_date}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      installation_date: event.target.value,
                    }))
                  }
                  required
                />
              </label>

              <label>
                Last Maintenance Date
                <input
                  type="date"
                  value={form.last_maintenance_date}
                  min={form.installation_date || undefined}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      last_maintenance_date: event.target.value,
                    }))
                  }
                />
              </label>
            </div>

            <details className="ac-comparison-section">
              {/* AC MASTER DATABASE SELECTION */}
              <div className="ac-master-picker">

                <div className="ac-master-picker-header">
                  <div>
                    <h3>AC Master Database</h3>
                    <p>
                      Select the manufacturer and model to automatically
                      retrieve AC specifications.
                    </p>
                  </div>

                  <span className="ac-master-status">
                    Master Data
                  </span>
                </div>

                {acMasterError && (
                  <div className="ac-master-error">
                    {acMasterError}
                  </div>
                )}

                <div className="ac-master-picker-grid">

                  <label>
                    AC Brand

                    <select
                      value={acMasterBrandId}
                      disabled={acMasterBrandsLoading || saving}
                      onChange={(event) => {
                        const brandId = event.target.value;

                        setAcMasterBrandId(brandId);
                        setAcMasterModels([]);
                        setAcMasterDetail(null);

                        setForm((previous) => ({
                          ...previous,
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
                        }));
                      }}
                    >
                      <option value="">
                        {acMasterBrandsLoading
                          ? "Loading brands..."
                          : "Select AC Brand"}
                      </option>

                      {acMasterBrands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                          {brand.brand_name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    AC Model

                    <select
                      value={form.master_model}
                      disabled={
                        !acMasterBrandId ||
                        acMasterModelsLoading ||
                        saving
                      }
                      onChange={(event) => {
                        setForm((previous) => ({
                          ...previous,
                          master_model: event.target.value,
                        }));
                      }}
                    >
                      <option value="">
                        {!acMasterBrandId
                          ? "Select brand first"
                          : acMasterModelsLoading
                          ? "Loading models..."
                          : "Select AC Model"}
                      </option>

                      {acMasterModels.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.model_number}
                          {model.model_name
                            ? ` — ${model.model_name}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                </div>

                {acMasterDetailLoading && (
                  <p className="ac-master-loading">
                    Fetching AC specifications...
                  </p>
                )}

                {acMasterDetail && !acMasterDetailLoading && (
                  <div className="ac-master-detail">

                    <h4>
                      <span>✓</span> Model Specifications Retrieved
                    </h4>

                    <div className="ac-master-detail-grid">

                      <div>
                        <small>Brand</small>
                        <strong>{acMasterDetail.brand_name || "-"}</strong>
                      </div>

                      <div>
                        <small>Model Number</small>
                        <strong>{acMasterDetail.model_number || "-"}</strong>
                      </div>

                      <div>
                        <small>AC Type</small>
                        <strong>{acMasterDetail.ac_type || "-"}</strong>
                      </div>

                      <div>
                        <small>Capacity</small>
                        <strong>
                          {acMasterDetail.technical_specs?.capacity_ton ?? "-"} Ton
                        </strong>
                      </div>

                      <div>
                        <small>Cooling Capacity</small>
                        <strong>
                          {acMasterDetail.technical_specs?.cooling_capacity_w ?? "-"} W
                        </strong>
                      </div>

                      <div>
                        <small>Refrigerant</small>
                        <strong>
                          {acMasterDetail.technical_specs?.refrigerant || "-"}
                        </strong>
                      </div>

                      <div>
                        <small>Rated Input Power</small>
                        <strong>
                          {acMasterDetail.power_specs?.rated_input_power_w ?? "-"} W
                        </strong>
                      </div>

                      <div>
                        <small>Rated Voltage</small>
                        <strong>
                          {acMasterDetail.power_specs?.rated_voltage_v ?? "-"} V
                        </strong>
                      </div>

                      <div>
                        <small>Operating Current</small>
                        <strong>
                          {acMasterDetail.technical_specs?.operating_current_a ?? "-"} A
                        </strong>
                      </div>

                      <div>
                        <small>Compressor</small>
                        <strong>
                          {acMasterDetail.technical_specs?.compressor_type || "-"}
                        </strong>
                      </div>

                    </div>
                  </div>
                )}

              </div>
              <summary>
                <span>
                  <strong>AC Comparison Specifications</strong>
                  <small>Optional product details used for comparing similar AC units</small>
                </span>
                <span className="ac-comparison-badge">Optional</span>
              </summary>

              <div className="form-grid ac-comparison-grid">
                <label>
                  Manufacturer / Brand
                  <input
                    type="text"
                    value={form.manufacturer}
                    onChange={(event) => setForm((previous) => ({ ...previous, manufacturer: event.target.value }))}
                    placeholder="e.g. Daikin, LG, Voltas"
                    maxLength={120}
                  />
                </label>

                <label>
                  Model Number
                  <input
                    type="text"
                    value={form.model_number}
                    onChange={(event) => setForm((previous) => ({ ...previous, model_number: event.target.value }))}
                    placeholder="e.g. FTKM50"
                    maxLength={120}
                  />
                </label>

                <label>
                  AC Type
                  <select
                    value={form.ac_type}
                    onChange={(event) => setForm((previous) => ({ ...previous, ac_type: event.target.value }))}
                  >
                    <option value="">Select AC type</option>
                    <option value="SPLIT">Split</option>
                    <option value="WINDOW">Window</option>
                    <option value="CASSETTE">Cassette</option>
                    <option value="DUCTABLE">Ductable</option>
                    <option value="PORTABLE">Portable</option>
                    <option value="CENTRAL">Central</option>
                    <option value="OTHER">Other</option>
                  </select>
                </label>

                <label>
                  Compressor Technology
                  <select
                    value={form.compressor_technology}
                    onChange={(event) => setForm((previous) => ({ ...previous, compressor_technology: event.target.value }))}
                  >
                    <option value="">Select technology</option>
                    <option value="INVERTER">Inverter</option>
                    <option value="NON_INVERTER">Non-inverter</option>
                  </select>
                </label>

                <label>
                  Rated Cooling Capacity (W)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.rated_cooling_capacity_w}
                    onChange={(event) => setForm((previous) => ({ ...previous, rated_cooling_capacity_w: event.target.value }))}
                    placeholder="e.g. 5000"
                  />
                </label>

                <label>
                  Rated Input Power (W)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.rated_input_power_w}
                    onChange={(event) => setForm((previous) => ({ ...previous, rated_input_power_w: event.target.value }))}
                    placeholder="e.g. 1500"
                  />
                </label>

                <label>
                  ISEER Rating
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.iseer_rating}
                    onChange={(event) => setForm((previous) => ({ ...previous, iseer_rating: event.target.value }))}
                    placeholder="e.g. 4.5"
                  />
                </label>

                <div className="bee-rating-field" role="group" aria-labelledby="bee-rating-label">
                  <span id="bee-rating-label" className="bee-rating-label">BEE Star Rating</span>
                  <div className="bee-star-picker" role="radiogroup" aria-label="BEE star rating">
                    {[1, 2, 3, 4, 5].map((rating) => {
                      const selectedRating = Number(form.bee_star_rating) || 0;
                      const isSelected = selectedRating === rating;
                      const isFilled = rating <= selectedRating;
                      return (
                        <button
                          key={rating}
                          type="button"
                          className={`bee-star-button${isFilled ? " is-filled" : ""}`}
                          role="radio"
                          aria-checked={isSelected}
                          aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
                          title={`${rating} ${rating === 1 ? "star" : "stars"}`}
                          onClick={() => setForm((previous) => ({ ...previous, bee_star_rating: String(rating) }))}
                        >
                          {isFilled ? "★" : "☆"}
                        </button>
                      );
                    })}
                  </div>
                  <small className="bee-rating-hint">
                    {form.bee_star_rating
                      ? `${form.bee_star_rating} out of 5 stars selected`
                      : "Click a star to select the BEE rating."}
                  </small>
                </div>

                <label>
                  BEE Label Validity Year
                  <input
                    type="number"
                    min="2000"
                    max="2100"
                    step="1"
                    value={form.bee_label_year}
                    onChange={(event) => setForm((previous) => ({ ...previous, bee_label_year: event.target.value }))}
                    placeholder="e.g. 2026"
                  />
                </label>

                <label>
                  Annual Energy Consumption (kWh)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.annual_energy_consumption_kwh}
                    onChange={(event) => setForm((previous) => ({ ...previous, annual_energy_consumption_kwh: event.target.value }))}
                    placeholder="e.g. 840"
                  />
                </label>
              </div>
            </details>

            <div className="assign-card" style={{ marginTop: 20 }}>
              <div className="admins-panel-header">
                <FiCheckCircle />
                <div>
                  <p>
                    {editingDevice
                      ? "Customer and Site assignments are edited from the device list."
                      : "This operation only creates the device. Customer and Site are assigned separately from the device list."}
                  </p>
                </div>
              </div>
            </div>

            {/* ---- MQTT Credentials ---- */}
            <div className="admins-panel-header" style={{ marginTop: 20 }}>
              <div>
                <p>MQTT Credentials</p>
              </div>
            </div>

            <div className="form-grid">
              <label>
                MQTT Client ID {editingDevice ? "" : "*"}
                <input
                  type="text"
                  value={form.clientid}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      clientid: event.target.value,
                    }))
                  }
                  placeholder="AC-MH-PUN-001"
                  autoComplete="off"
                  required={!editingDevice}
                />
              </label>

              <label>
                MQTT Username {editingDevice ? "" : "*"}
                <input
                  type="text"
                  value={form.username}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      username: event.target.value,
                    }))
                  }
                  placeholder="Enter MQTT username"
                  autoComplete="off"
                  required={!editingDevice}
                />
              </label>

              <label>
                MQTT Password{" "}
                {editingDevice ? "(leave blank to keep)" : "*"}
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      password: event.target.value,
                    }))
                  }
                  placeholder={
                    editingDevice
                      ? "Leave blank to keep current password"
                      : "Enter MQTT password"
                  }
                  autoComplete="new-password"
                  required={!editingDevice}
                />
              </label>
            </div>

            {formError && <div className="form-error">{formError}</div>}

            <div className="panel-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={backToList}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn-primary"
                disabled={saving}
              >
                {saving
                  ? editingDevice
                    ? "Updating..."
                    : "Creating..."
                  : editingDevice
                  ? "Update Device"
                  : "Create Device"}
              </button>
            </div>
          </form>
        </div>
      )}

      
      {/* DELETE CONFIRMATION MODAL */}
      {deleteCandidate && (
        <div
          className="admins-modal-overlay"
          onClick={() => {
            if (!deletingKey) setDeleteCandidate(null);
          }}
        >
          <div
            className="admins-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-device-title"
            aria-describedby="delete-device-description"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admins-modal-header">
              <FiTrash2 size={20} color="#dc2626" />
              <h3 id="delete-device-title">Delete AC device?</h3>
            </div>

            <div className="admins-modal-body">
              <p>
                Are you sure you want to delete{" "}
                <strong>{deleteCandidate.ac_id}</strong>
                {deleteCandidate.device_name
                  ? ` (${deleteCandidate.device_name})`
                  : ""}
                ?
              </p>
              <p className="admins-modal-warning">
                This action cannot be undone.
              </p>
            </div>

            <div className="admins-modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteCandidate(null)}
                disabled={Boolean(deletingKey)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={async () => {
                  const device = deleteCandidate;
                  if (!device) return;
                  await handleDelete(device);
                  setDeleteCandidate(null);
                }}
                disabled={Boolean(deletingKey)}
              >
                {deletingKey ? "Deleting..." : "Delete device"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMER ASSIGNMENT MODAL */}
      {showCustomerModal && selectedDevice && (
        <div className="assignment-modal-overlay" onClick={closeCustomerModal}>
          <div
            className="assignment-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="admins-panel-header"
              style={{ justifyContent: "space-between" }}
            >
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <FiUserPlus />
                <div>
                  <h2>
                    {selectedDevice.customer_id
                      ? "Change Customer"
                      : "Assign Customer"}
                  </h2>
                  <p>
                    Device: <strong>{selectedDevice.ac_id}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn-secondary"
                onClick={closeCustomerModal}
              >
                <FiX />
              </button>
            </div>

            <div className="assign-card" style={{ marginTop: 18 }}>
              <div className="assign-row">
                <span className="assign-label">AC ID</span>
                <span className="assign-value">{selectedDevice.ac_id}</span>
              </div>

              <div className="assign-row">
                <span className="assign-label">Device</span>
                <span className="assign-value">
                  {selectedDevice.device_name || "—"}
                </span>
              </div>

              <div className="assign-row">
                <span className="assign-label">Customer</span>
                <span className="assign-value">
                  {selectedDevice.customer_name || "Not assigned"}
                </span>
              </div>

              <div className="assign-row">
                <span className="assign-label">Branch</span>
                <span className="assign-value">
                  {selectedDevice.branch_name || "Not assigned"}
                </span>
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <label>
                Search Customer
                <input
                  value={customerSearch}
                  onChange={(event) => setCustomerSearch(event.target.value)}
                  placeholder="Search customer..."
                />
              </label>

              <div
                style={{ marginTop: 12, maxHeight: 260, overflowY: "auto" }}
              >
                {customersLoading ? (
                  <div className="admins-loading">Loading customers...</div>
                ) : filteredCustomers.length === 0 ? (
                  <div className="admins-empty">No customers found.</div>
                ) : (
                  filteredCustomers.map((customer) => (
                    <button
                      key={
                        customer.tpt_customer_id ||
                        customer.cloud_customer_id ||
                        customer.id?.id ||
                        customerLabel(customer)
                      }
                      type="button"
                      className="btn-secondary"
                      style={{
                        width: "100%",
                        justifyContent: "space-between",
                        marginBottom: 8,
                      }}
                      onClick={() => assignCustomer(customer)}
                      disabled={assigning || (Object.prototype.hasOwnProperty.call(customer || {}, "local_id") && !customer.local_id)}
                      title={Object.prototype.hasOwnProperty.call(customer || {}, "local_id") && !customer.local_id ? "This customer has no local record yet" : "Assign device to customer"}
                    >
                      <span>{customerLabel(customer)}</span>
                      <FiUserPlus />
                    </button>
                  ))
                )}
              </div>
            </div>

            {assignmentError && (
              <div className="form-error" style={{ marginTop: 15 }}>
                {assignmentError}
              </div>
            )}

            <div className="panel-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={closeCustomerModal}
                disabled={assigning}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHYSICAL LOCATION ASSIGNMENT MODAL */}
      {showBranchModal && selectedDevice && (
        <div className="assignment-modal-overlay" onClick={closeBranchModal}>
          <div className="assignment-modal" onClick={(event) => event.stopPropagation()}>
            <div className="admins-panel-header" style={{ justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <FiMapPin />
                <div>
                  <h2>{selectedDevice.branch_id || selectedDevice.branch_name ? "Change Device Location" : "Assign Device Location"}</h2>
                  <p>Device: <strong>{selectedDevice.ac_id}</strong></p>
                </div>
              </div>
              <button type="button" className="btn-secondary" onClick={closeBranchModal}>
                <FiX />
              </button>
            </div>

            <div className="assign-card" style={{ marginTop: 18 }}>
              <div className="assign-row">
                <span className="assign-label">AC ID</span>
                <span className="assign-value">{selectedDevice.ac_id}</span>
              </div>
              <div className="assign-row">
                <span className="assign-label">Device</span>
                <span className="assign-value">{selectedDevice.device_name || "—"}</span>
              </div>
              <div className="assign-row">
                <span className="assign-label">Customer</span>
                <span className="assign-value">{selectedDevice.customer_name || "Not assigned (will follow selected branch customer)"}</span>
              </div>
              <div className="assign-row">
                <span className="assign-label">Current Location</span>
                <span className="assign-value">{[selectedDevice.branch_name, selectedDevice.building_name, selectedDevice.floor_name, selectedDevice.room_name].filter(Boolean).join(" › ") || "Not assigned"}</span>
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              {!assignmentBranch ? (
                <>
                  <label>Search Branch
                    <input value={branchSearch} onChange={(event) => setBranchSearch(event.target.value)} placeholder="Search branch, code, or location..." />
                  </label>
                  <div className="site-assignment-list">
                    {branchesLoading ? <div className="admins-loading">Loading branches...</div> : filteredBranches.length === 0 ? <div className="admins-empty">No accessible branches found.</div> : filteredBranches.map((branch) => (
                      <button key={branch.id} type="button" className="site-assignment-item" onClick={() => chooseAssignmentBranch(branch)} disabled={assigning}>
                        <div className="site-assignment-info"><strong>{branch.name}</strong><small>{[branch.customer_name, branch.location_label].filter(Boolean).join(" · ") || branch.code || "Branch"}</small>{branch.code && <small>Code: {branch.code}</small>}</div>
                        <div className="site-assignment-action">Select <FiMapPin /></div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="assign-row" style={{ marginBottom: 14 }}>
                    <span className="assign-label">Selected Branch</span>
                    <span className="assign-value">{assignmentBranch.name}</span>
                    <button type="button" className="btn-secondary" 
                      onClick={() => { 
                        setAssignmentBranch(null); 
                        setAssignmentSites([]);
                        setAssignmentBuildings([]); setAssignmentFloors([]); setAssignmentRooms([]);
                        setAssignmentBuildingId(""); 
                        setAssignmentFloorId(""); 
                        setAssignmentRoomId(""); 
                      }} 
                      disabled={assigning}>Change</button>
                  </div>
                  {sitesLoading 
                    ? <div className="admins-loading">Loading physical locations...</div> 
                    : assignmentBuildings.length === 0 && assignmentFloors.length === 0 ? 
                    (
                      <div className="admins-empty">
                        No Buildings or Floors found for this branch.
                        Please configure the physical hierarchy in Locations first.
                      </div>
                    ) : (() => {
                      // Physical dropdowns are loaded from their own database APIs, not inferred from Sites.
                      const hasBuilding = assignmentBuildings.length > 0;
                      const buildings = assignmentBuildings;
                      const floors = assignmentFloors.filter((floor) =>
                        !hasBuilding || String(floor.building || "") === assignmentBuildingId
                      );
                      const rooms = assignmentRooms.filter((room) =>
                        String(room.floor || "") === assignmentFloorId
                      );
                      const hasRoom = rooms.length > 0;
                      

                      return <div style={{ display: "grid", gap: 14 }}>
                      
                      {hasBuilding && 
                        <label>Building 
                            <span style={{ color: "#dc2626" }}>*</span>
                            <select value={assignmentBuildingId} 
                              onChange={(event) => { 
                                setAssignmentBuildingId(event.target.value); 
                                setAssignmentFloorId(""); 
                                setAssignmentRoomId(""); }}
                              >
                                <option value="">Select Building</option>
                                {buildings.map((item) => 
                                  <option key={item.id} value={item.id}>
                                    {item.name}
                                  </option>
                                )}
                            </select>
                        </label>
                      }

                      <label>Floor 
                        <span style={{ color: "#dc2626" }}>*</span>
                        <select 
                          value={assignmentFloorId} 
                          onChange={(event) => { 
                            setAssignmentFloorId(event.target.value); 
                            setAssignmentRoomId(""); 
                          }} 
                          disabled={hasBuilding && !assignmentBuildingId}>
                            <option value="">Select Floor (mandatory)</option>
                            {floors.map((item) => 
                              <option key={item.id} value={item.id}>
                                {item.name}
                              </option>
                            )}
                        </select>
                      </label>
                      
                      {hasRoom && 
                        <label>Room 
                          <span style={{ color: "#dc2626" }}>*</span>
                          <select value={assignmentRoomId} 
                            onChange={(event) => setAssignmentRoomId(event.target.value)} 
                            disabled={!assignmentFloorId}
                          >
                            <option value="">Select Room</option>
                            {rooms.map((item) => 
                              <option key={item.id} value={item.id}>
                                {item.name}
                              </option>
                            )}
                          </select>
                        </label>
                      }
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={assignSite}
                        disabled={
                          assigning ||
                          !assignmentFloorId ||
                          (assignmentBuildings.length > 0 && !assignmentBuildingId) ||
                          (
                            assignmentRooms.some(
                              (room) => String(room.floor) === String(assignmentFloorId)
                            ) && !assignmentRoomId
                          )
                        }
                      >
                        {assigning
                          ? "Assigning..."
                          : `Assign Device to ${
                              assignmentRoomId ? "Room" : "Floor"
                            }`}
                      </button>
                      {/* {!targetSite && assignmentFloorId && (!hasRoom || assignmentRoomId) && 
                        <small className="form-error">No matching Site record exists for this physical location. Create its Site record before assigning the device.</small>
                      } */}
                      </div>;
                    })()
                  }
                </>
              )}
            </div>

            {assignmentError && <div className="form-error" style={{ marginTop: 15 }}>{assignmentError}</div>}
            <div className="panel-actions">
              <button type="button" className="btn-secondary" onClick={closeBranchModal} disabled={assigning}>Cancel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default ACCreation;
