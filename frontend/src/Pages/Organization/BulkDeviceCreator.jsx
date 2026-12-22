
// import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { FiCpu, FiCheckCircle, FiPlus, FiChevronLeft, FiRefreshCw } from "react-icons/fi";
// import { RotateCcw, ChevronDown } from "lucide-react";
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
// const GENERATE_MQTT_URL = `${API_BASE}/devices/generate-mqtt-credentials/`;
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

// /**
//  * API responses can contain nested objects. Never interpolate an unknown
//  * object directly into a string or a React child.
//  */
// const safeText = (value, fallback = "") => {
//   if (value === null || value === undefined) return fallback;

//   if (
//     typeof value === "string" ||
//     typeof value === "number" ||
//     typeof value === "boolean"
//   ) {
//     return String(value);
//   }

//   if (Array.isArray(value)) {
//     return value
//       .map((item) => safeText(item, ""))
//       .filter(Boolean)
//       .join(", ") || fallback;
//   }

//   if (typeof value === "object") {
//     const keys = [
//       "name",
//       "label",
//       "value",
//       "capacity",
//       "capacity_ton",
//       "brand_name",
//       "model_number",
//       "model_name",
//       "branch_name",
//       "customer_name",
//       "title",
//     ];

//     for (const key of keys) {
//       try {
//         const candidate = value[key];
//         if (
//           candidate !== null &&
//           candidate !== undefined &&
//           candidate !== value
//         ) {
//           const result = safeText(candidate, "");
//           if (result) return result;
//         }
//       } catch {
//         // Ignore unusual getters and continue to the next known field.
//       }
//     }
//   }

//   return fallback;
// };

// const safeNumber = (value) => {
//   const normalized = safeText(value, "").trim();
//   if (!normalized) return null;

//   const number = Number(normalized);
//   return Number.isFinite(number) ? number : null;
// };

// const safeErrorMessage = (error, fallback = "Something went wrong.") => {
//   if (typeof error === "string" && error.trim()) return error.trim();

//   if (error && typeof error === "object") {
//     try {
//       const message = safeText(error.message, "");
//       if (message) return message;
//     } catch {
//       // Fall through to a safe fallback.
//     }

//     try {
//       const serialized = JSON.stringify(error);
//       if (serialized && serialized !== "{}") return serialized;
//     } catch {
//       // Circular or non-serializable error object.
//     }
//   }

//   return fallback;
// };

// const modelCapacity = (model) =>
//   safeNumber(
//     model?.capacity_ton ??
//       model?.technical_specs?.capacity_ton ??
//       model?.technical_specs?.capacity
//   );

// const formatValue = (value, unit = "") => {
//   const text = safeText(value, "");
//   return text ? `${text}${unit ? ` ${unit}` : ""}` : "—";
// };

// const newDevice = (branchId = "") => ({
//   uid: `dev-${++uidCounter}`,
//   ac_id: "",
//   device_name: "",
//   branch_id: safeText(branchId),
//   status: "OFF",
//   capacity_ton: "",
//   installation_date: "",
//   last_maintenance_date: "",
//   brandId: "",
//   master_model: "",
//   detail: null,
//   detailLoading: false,
//   specs: { ...EMPTY_SPECS },
//   clientid: "",
//   username: "",
//   password: "",
//   state: "idle", // idle | saving | created | error
//   error: "",
// });

// const clampCount = (value) => {
//   const number = Number(value);
//   if (!Number.isFinite(number)) return 1;
//   return Math.min(MAX_DEVICES, Math.max(1, Math.floor(number)));
// };

// function BranchTreeItem({
//   node,
//   selectedBranch,
//   onSelect,
// }) {
//   if (node.type === "branch") {
//     return (
//       <button
//         type="button"
//         className={
//           selectedBranch === node.id ? "selected" : ""
//         }
//         onClick={() => {
//           onSelect(node);
//           document.querySelectorAll(
//             ".bdc-custom-dropdown[open]"
//           ).forEach((dropdown) => {
//             dropdown.open = false;
//           });
//         }}
//       >
//         {node.customerName
//           ? `${node.customerName} — ${node.branchName}`
//           : node.branchName}
//       </button>
//     );
//   }

//   return (
//     <div className="bdc-tree-group">
//       <div className="bdc-tree-heading">
//         {node.name}
//       </div>

//       <div className="bdc-tree-children">
//         {node.children.map((child, index) => (
//           <BranchTreeItem
//             key={`${child.type}-${child.name || child.id}-${index}`}
//             node={child}
//             selectedBranch={selectedBranch}
//             onSelect={onSelect}
//           />
//         ))}
//       </div>
//     </div>
//   );
// }

// function PhysicalTreeItem({ node, onSelect, selectedValue }) {
//   if (node.type === "room" || node.type === "floor-option") {
//     return (
//       <button
//         type="button"
//         className={
//           selectedValue === node.value ? "selected" : ""
//         }
//         onClick={() => onSelect(node)}
//       >
//         {node.name}
//       </button>
//     );
//   }

//   return (
//     <div className="bdc-tree-group">
//       <div className="bdc-tree-heading">
//         {node.name}
//       </div>

//       <div className="bdc-tree-children">
//         {node.children.map((child, index) => (
//           <PhysicalTreeItem
//             key={`${child.type}-${child.value || child.name}-${index}`}
//             node={child}
//             selectedValue={selectedValue}
//             onSelect={onSelect}
//           />
//         ))}
//       </div>
//     </div>
//   );
// }

// function BulkDeviceCreator({
//   branches = [],
//   branchesLoading = false,
//   onCancel,
//   onFinished, // (createdCount) => void
// }) {
//   // const [step, setStep] = useState("count");
//   const [countInput, setCountInput] = useState("1");
//   const [countError, setCountError] = useState("");
//   // const [devices, setDevices] = useState([]);
//   const [devices, setDevices] = useState(() => [newDevice()]);
//   const [sharedBranch, setSharedBranch] = useState("");
//   const [sharedLocationValue, setSharedLocationValue] = useState("");
//   const [sharedLocation, setSharedLocation] = useState({
//     building_id: "",
//     floor_id: "",
//     room_id: "",
//   });
//   const [submitting, setSubmitting] = useState(false);
//   const [mqttGeneratingFor, setMqttGeneratingFor] = useState(null);
//   const [banner, setBanner] = useState(null);

//   const [brands, setBrands] = useState([]);
//   const [brandsLoading, setBrandsLoading] = useState(false);
//   const [masterError, setMasterError] = useState("");
//   const [modelsByBrand, setModelsByBrand] = useState({});
//   const [modelsLoading, setModelsLoading] = useState({});
//   const [masterOpenFor, setMasterOpenFor] = useState(null);

//   const [locationsByBranch, setLocationsByBranch] = useState({});
//   const [locationLoadingByBranch, setLocationLoadingByBranch] = useState({});
//   const [locationErrorByBranch, setLocationErrorByBranch] = useState({});

//   const locationCache = useRef({});
//   const locationRequests = useRef({});

//   const detailCache = useRef({});
//   const modelsRef = useRef({});
//   modelsRef.current = modelsByBrand;

//   const branchOptions = useMemo(() => {
//     const list = Array.isArray(branches) ? branches : [];

//     return list
//       .map((branch) => {
//         const id = safeText(branch?.id, "");
//         const branchName = safeText(
//           branch?.name ?? branch?.branch_name,
//           `Branch ${id}`
//         );

//         const customerName = safeText(branch?.customer_name, "");

//         const hierarchy = safeText(branch?.location_label, "")
//           .split(">")
//           .map((item) => item.trim())
//           .filter(Boolean);

//         return {
//           id,
//           branchName,
//           customerName,
//           hierarchy,
//           label: [
//             customerName,
//             branchName,
//           ].filter(Boolean).join(" — "),
//         };
//       })
//       .filter((branch) => branch.id);
//   }, [branches]);

//   const buildBranchTree = (branches) => {
//     const root = [];

//     branches.forEach((branch) => {
//       let current = root;

//       branch.hierarchy.forEach((level) => {
//         let node = current.find(
//           (item) => item.type === "group" && item.name === level
//         );

//         if (!node) {
//           node = {
//             type: "group",
//             name: level,
//             children: [],
//           };
//           current.push(node);
//         }

//         current = node.children;
//       });

//       current.push({
//         type: "branch",
//         ...branch,
//       });
//     });

//     return root;
//   };

//   const sharedLocationOptions = useMemo(() => {
//     const data = locationsByBranch[sharedBranch] || {
//       buildings: [],
//       floors: [],
//       rooms: [],
//     };

//     const options = [];

//     data.floors.forEach((floor) => {
//       const floorId = safeText(floor.id);
//       const buildingId = safeText(floor.building?.id ?? floor.building);

//       const building = data.buildings.find(
//         (item) => safeText(item.id) === buildingId
//       );

//       const buildingName = safeText(
//         building?.name ?? building?.building_name,
//         "Building"
//       );

//       const floorName = safeText(
//         floor.name ?? floor.floor_name,
//         `Floor ${floorId}`
//       );

//       const rooms = data.rooms.filter((room) => {
//         const roomFloorId = room.floor?.id ?? room.floor;
//         return String(roomFloorId) === floorId;
//       });

//       if (rooms.length) {
//         rooms.forEach((room) => {
//           const roomId = safeText(room.id);
//           const roomName = safeText(
//             room.name ?? room.room_name,
//             `Room ${roomId}`
//           );

//           options.push({
//             value: `room:${roomId}`,
//             building_id: buildingId,
//             floor_id: floorId,
//             room_id: roomId,
//             label: `${buildingName} → ${floorName} → ${roomName}`,
//           });
//         });
//       } else {
//         options.push({
//           value: `floor:${floorId}`,
//           building_id: buildingId,
//           floor_id: floorId,
//           room_id: "",
//           label: `${buildingName} → ${floorName}`,
//         });
//       }
//     });

//     return options;
//   }, [locationsByBranch, sharedBranch]);

//   const normalizeRows = (response) => {
//     if (Array.isArray(response)) return response;
//     if (Array.isArray(response?.data)) return response.data;
//     if (Array.isArray(response?.results)) return response.results;
//     return [];
//   };

//   const loadBranchLocations = useCallback(async (branchId) => {
//     const id = safeText(branchId);

//     if (!id) return null;

//     if (locationCache.current[id]) {
//       return locationCache.current[id];
//     }

//     if (locationRequests.current[id]) {
//       return locationRequests.current[id];
//     }

//     const request = (async () => {
//       setLocationLoadingByBranch((prev) => ({
//         ...prev,
//         [id]: true,
//       }));

//       setLocationErrorByBranch((prev) => ({
//         ...prev,
//         [id]: "",
//       }));

//       try {
//         const [buildingResponse, floorResponse] = await Promise.all([
//           fetch(
//             `${API_BASE}/buildings/?branch=${encodeURIComponent(id)}`,
//             { headers: jsonHeaders(), cache: "no-store" }
//           ),
//           fetch(
//             `${API_BASE}/floors/?branch=${encodeURIComponent(id)}`,
//             { headers: jsonHeaders(), cache: "no-store" }
//           ),
//         ]);

//         const [buildingResult, floorResult] = await Promise.all([
//           buildingResponse.json().catch(() => ({})),
//           floorResponse.json().catch(() => ({})),
//         ]);

//         if (!buildingResponse.ok) {
//           throw new Error(
//             buildingResult?.detail ||
//             buildingResult?.message ||
//             "Unable to load buildings."
//           );
//         }

//         if (!floorResponse.ok) {
//           throw new Error(
//             floorResult?.detail ||
//             floorResult?.message ||
//             "Unable to load floors."
//           );
//         }

//         const buildings = normalizeRows(buildingResult);
//         const floors = normalizeRows(floorResult);

//         const roomResponses = await Promise.all(
//           floors.map(async (floor) => {
//             const response = await fetch(
//               `${API_BASE}/rooms/?floor=${encodeURIComponent(floor.id)}`,
//               { headers: jsonHeaders(), cache: "no-store" }
//             );

//             const result = await response.json().catch(() => ({}));

//             if (!response.ok) {
//               throw new Error(
//                 result?.detail ||
//                 result?.message ||
//                 "Unable to load rooms."
//               );
//             }

//             return normalizeRows(result);
//           })
//         );

//         const locations = {
//           buildings,
//           floors,
//           rooms: roomResponses.flat(),
//         };

//         locationCache.current[id] = locations;

//         setLocationsByBranch((prev) => ({
//           ...prev,
//           [id]: locations,
//         }));

//         return locations;
//       } catch (error) {
//         const message = safeErrorMessage(
//           error,
//           "Unable to load physical locations."
//         );

//         setLocationErrorByBranch((prev) => ({
//           ...prev,
//           [id]: message,
//         }));

//         return null;
//       } finally {
//         setLocationLoadingByBranch((prev) => ({
//           ...prev,
//           [id]: false,
//         }));

//         delete locationRequests.current[id];
//       }
//     })();

//     locationRequests.current[id] = request;

//     return request;
//   }, []);

//   /* ---------------- AC master data ---------------- */

//   const loadBrands = useCallback(async () => {
//     setBrandsLoading(true);
//     setMasterError("");

//     try {
//       const result = await fetchBrands();
//       const list = Array.isArray(result) ? result : [];
//       setBrands(list);
//       return list;
//     } catch (error) {
//       setMasterError(safeErrorMessage(error, "Unable to load AC brands."));
//       return [];
//     } finally {
//       setBrandsLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadBrands();
//   }, [loadBrands]);

//   const ensureModels = useCallback(async (brandId, force = false) => {
//     const id = safeText(brandId, "");
//     if (!id) return [];

//     if (!force && Array.isArray(modelsRef.current[id])) {
//       return modelsRef.current[id];
//     }

//     setModelsLoading((previous) => ({ ...previous, [id]: true }));

//     try {
//       const result = await fetchModelsForBrand(id);
//       const list = Array.isArray(result) ? result : [];

//       modelsRef.current = { ...modelsRef.current, [id]: list };
//       setModelsByBrand((previous) => ({ ...previous, [id]: list }));

//       return list;
//     } catch (error) {
//       setMasterError(
//         safeErrorMessage(error, "Unable to load models for the selected brand.")
//       );
//       return [];
//     } finally {
//       setModelsLoading((previous) => ({ ...previous, [id]: false }));
//     }
//   }, []);

//   /* ---------------- device list helpers ---------------- */

//   const update = useCallback((uid, patch) => {
//     setDevices((previous) =>
//       previous.map((device) =>
//         device.uid === uid ? { ...device, ...patch } : device
//       )
//     );
//   }, []);

//   const selectBrand = (uid, brandId) => {
//     const id = safeText(brandId, "");

//     update(uid, {
//       brandId: id,
//       master_model: "",
//       detail: null,
//       detailLoading: false,
//       capacity_ton: "",
//       specs: { ...EMPTY_SPECS },
//       error: "",
//     });

//     if (id) ensureModels(id);
//   };

//   const selectModel = useCallback(
//     async (uid, modelId) => {
//       const id = safeText(modelId, "");

//       if (!id) {
//         update(uid, {
//           master_model: "",
//           detail: null,
//           detailLoading: false,
//           capacity_ton: "",
//           specs: { ...EMPTY_SPECS },
//           error: "",
//         });
//         return;
//       }

//       update(uid, {
//         master_model: id,
//         detail: null,
//         detailLoading: true,
//         error: "",
//       });

//       try {
//         let detail = detailCache.current[id];

//         if (!detail) {
//           detail = await fetchModelDetail(id);
//           detailCache.current[id] = detail;
//         }

//         const mapped = specsFromDetail(detail) || {};
//         const mappedSpecs =
//           mapped.specs && typeof mapped.specs === "object"
//             ? { ...EMPTY_SPECS, ...mapped.specs }
//             : { ...EMPTY_SPECS };

//         const mappedCapacity = safeNumber(mapped.capacity_ton);

//         setDevices((previous) =>
//           previous.map((device) => {
//             // Ignore an old request if the user selected another model meanwhile.
//             if (device.uid !== uid || device.master_model !== id) {
//               return device;
//             }

//             return {
//               ...device,
//               detail,
//               detailLoading: false,
//               specs: mappedSpecs,
//               capacity_ton:
//                 mappedCapacity !== null
//                   ? String(mappedCapacity)
//                   : device.capacity_ton,
//             };
//           })
//         );
//       } catch (error) {
//         delete detailCache.current[id];
//         const message = safeErrorMessage(
//           error,
//           "Unable to fetch specifications for this model."
//         );

//         setMasterError(message);
//         setDevices((previous) =>
//           previous.map((device) =>
//             device.uid === uid && device.master_model === id
//               ? { ...device, detailLoading: false, error: message }
//               : device
//           )
//         );
//       }
//     },
//     [update]
//   );

//   /* ---------------- step 1: branch + count ---------------- */

//   // const startForms = (rawCount) => {
//   //   const count = Number(rawCount);

//   //   if (!Number.isInteger(count) || count < 1) {
//   //     setCountError("Enter a whole number from 1 to 10.");
//   //     return;
//   //   }

//   //   if (count > MAX_DEVICES) {
//   //     setCountError(`You can add at most ${MAX_DEVICES} ACs at a time.`);
//   //     return;
//   //   }

//   //   setCountError("");
//   //   setDevices((previous) => {
//   //     const existing = previous.slice(0, count);
//   //     if (existing.length === count) {
//   //       return existing.map((device) =>
//   //         device.state === "created"
//   //           ? device
//   //           : { ...device }
//   //       );
//   //     }

//   //     return [
//   //       ...existing.map((device) =>
//   //         device.state === "created"
//   //           ? device
//   //           : { ...device }
//   //       ),
//   //       ...Array.from(
//   //         { length: count - existing.length },
//   //         () => newDevice(sharedBranch)
//   //       ),
//   //     ];
//   //   });

//   //   setStep("forms");
//   // };

//   const resizeDevices = (rawCount) => {
//     const count = Number(rawCount);

//     if (!Number.isInteger(count) || count < 1 || count > MAX_DEVICES) {
//       setCountError("Select between 1 and 10 ACs.");
//       return;
//     }

//     setCountError("");
//     setCountInput(String(count));

//     setDevices((previous) => {
//       const updated = previous.slice(0, count);

//       if (updated.length < count) {
//         updated.push(
//           ...Array.from(
//             { length: count - updated.length },
//             () => newDevice(sharedBranch)
//           )
//         );
//       }

//       return updated;
//     });
//   };

//   const anyCreated = devices.some((device) => device.state === "created");

//   /* ---------------- master quick-add callbacks ---------------- */

//   const findExistingModel = async (brandName, modelNumber) => {
//     const targetBrand = safeText(brandName).trim().toLowerCase();
//     const targetModel = safeText(modelNumber).trim().toLowerCase();

//     const brand = brands.find(
//       (item) =>
//         safeText(item?.brand_name).trim().toLowerCase() === targetBrand
//     );

//     if (!brand) return null;

//     const brandId = safeText(brand.id);
//     const models = await ensureModels(brandId, true);

//     return (
//       models.find(
//         (item) =>
//           safeText(item?.model_number).trim().toLowerCase() === targetModel
//       ) || null
//     );
//   };

//   const handleMasterAdded = async (uid, info = {}) => {
//     const brandName = safeText(info.brand_name).trim();
//     const modelNumber = safeText(info.model_number).trim();

//     const list = await loadBrands();
//     const brand = list.find(
//       (item) =>
//         safeText(item?.brand_name).trim().toLowerCase() ===
//         brandName.toLowerCase()
//     );

//     if (brand) {
//       const brandId = safeText(brand.id);
//       const models = await ensureModels(brandId, true);

//       const model = models.find(
//         (item) =>
//           safeText(item?.model_number).trim().toLowerCase() ===
//           modelNumber.toLowerCase()
//       );

//       update(uid, { brandId });

//       if (model) {
//         await selectModel(uid, model.id);
//       }
//     }

//     setMasterOpenFor(null);
//   };

//   const handleMasterImported = async () => {
//     await loadBrands();
//     const loadedBrandIds = Object.keys(modelsRef.current);
//     await Promise.all(
//       loadedBrandIds.map((brandId) => ensureModels(brandId, true))
//     );
//   };

//   /* ---------------- validation + submit ---------------- */

//   const validate = (device, allDevices) => {
//     const acId = safeText(device.ac_id).trim();
//     const deviceName = safeText(device.device_name).trim();
//     const clientId = safeText(device.clientid).trim();
//     const username = safeText(device.username).trim();
//     const password = safeText(device.password);

//     if (!acId) return "AC ID is required.";
//     if (!deviceName) return "Device name is required.";
//     if (!device.branch_id) return "Select a branch for this AC.";
    
//     const locationData = locationsByBranch[device.branch_id] || {
//       buildings: [],
//       floors: [],
//       rooms: [],
//     };

//     if (
//       locationData.buildings.length > 0 &&
//       !device.building_id
//     ) {
//       return "Select a building for this AC.";
//     }

//     if (!device.floor_id) return "Select a floor for this AC.";

//     const floorRooms = locationData.rooms.filter((room) => {
//       const roomFloorId = room.floor?.id ?? room.floor;
//       return String(roomFloorId) === String(device.floor_id);
//     });

//     if (floorRooms.length > 0 && !device.room_id) return "Select a room for this AC.";
    
//     if (!device.brandId) return "Select the AC brand.";
//     if (!device.master_model) return "Select the AC model.";
//     if (device.detailLoading) return "Model specifications are still loading.";

//     const capacity = safeNumber(device.capacity_ton);
//     if (capacity === null || capacity <= 0) {
//       return "Capacity must be greater than 0 Ton.";
//     }

//     if (!device.installation_date) return "Installation date is required.";

//     if (
//       device.last_maintenance_date &&
//       device.last_maintenance_date < device.installation_date
//     ) {
//       return "Last maintenance date cannot be before the installation date.";
//     }

//     if (!clientId) return "MQTT Client ID is required.";
//     if (!username) return "MQTT Username is required.";
//     if (!password) return "MQTT Password is required.";

//     const duplicateAcId = allDevices.some(
//       (other) =>
//         other.uid !== device.uid &&
//         safeText(other.ac_id).trim().toLowerCase() === acId.toLowerCase()
//     );

//     if (duplicateAcId) {
//       return `AC ID "${acId}" is used by another form in this batch.`;
//     }

//     const duplicateClientId = allDevices.some(
//       (other) =>
//         other.uid !== device.uid &&
//         safeText(other.clientid).trim() &&
//         safeText(other.clientid).trim() === clientId
//     );

//     if (duplicateClientId) {
//       return `MQTT Client ID "${clientId}" is used by another form in this batch.`;
//     }

//     return "";
//   };

  

//   const buildPayload = (device) => {
//     const specs =
//       device.specs && typeof device.specs === "object"
//         ? device.specs
//         : EMPTY_SPECS;

//     const payload = {
//       ac_id: safeText(device.ac_id).trim(),
//       device_name: safeText(device.device_name).trim(),
//       status: device.status,
//       branch_id: device.branch_id,
//       building_id: sharedLocation.building_id || null,
//       floor_id: sharedLocation.floor_id,
//       room_id: sharedLocation.room_id || null,
//       master_model: safeNumber(device.master_model),
//       capacity_ton: safeNumber(device.capacity_ton),
//       manufacturer: safeText(specs.manufacturer).trim(),
//       model_number: safeText(specs.model_number).trim(),
//       ac_type: safeText(specs.ac_type),
//       compressor_technology: safeText(specs.compressor_technology),
//       installation_date: device.installation_date,
//       clientid: safeText(device.clientid).trim(),
//       username: safeText(device.username).trim(),
//       password: safeText(device.password),
//     };

//     [
//       "rated_cooling_capacity_w",
//       "rated_input_power_w",
//       "iseer_rating",
//       "bee_star_rating",
//       "bee_label_year",
//       "annual_energy_consumption_kwh",
//     ].forEach((key) => {
//       const raw = specs[key];
//       payload[key] =
//         raw === "" || raw === null || raw === undefined
//           ? null
//           : safeNumber(raw);
//     });

//     if (device.last_maintenance_date) {
//       payload.last_maintenance_date = device.last_maintenance_date;
//     }

//     return payload;
//   };

//   const errorFromResponse = (result, status) => {
//     if (result && typeof result === "object") {
//       const directMessage = safeText(result.message, "");
//       const detailMessage = safeText(result.detail, "");

//       if (directMessage) return directMessage;
//       if (detailMessage) return detailMessage;

//       const entries = Object.entries(result)
//         .map(([key, value]) => {
//           const readable = safeText(value, "");
//           return readable ? `${key}: ${readable}` : "";
//         })
//         .filter(Boolean);

//       if (entries.length) return entries.join(" | ");
//     }

//     return `Request failed (HTTP ${status}).`;
//   };

//   const handleSubmit = async (event) => {
//     event.preventDefault();
//     if (submitting) return;

//     setBanner(null);

//     const pending = devices.filter((device) => device.state !== "created");
//     const errors = {};
//     let firstInvalid = null;

//     pending.forEach((device) => {
//       const message = validate(device, devices);
//       if (message) {
//         errors[device.uid] = message;
//         if (!firstInvalid) firstInvalid = device.uid;
//       }
//     });

//     setDevices((previous) =>
//       previous.map((device) =>
//         device.state === "created"
//           ? device
//           : {
//               ...device,
//               error: errors[device.uid] || "",
//               state: errors[device.uid] ? "error" : "idle",
//             }
//       )
//     );

//     if (firstInvalid) {
//       setBanner({
//         type: "error",
//         text: `Fix the highlighted ${
//           Object.keys(errors).length === 1 ? "form" : "forms"
//         } before creating.`,
//       });

//       document
//         .getElementById(`bdc-card-${firstInvalid}`)
//         ?.scrollIntoView({ behavior: "smooth", block: "center" });

//       return;
//     }

//     setSubmitting(true);
//     let created = devices.filter(
//       (device) => device.state === "created"
//     ).length;
//     let failed = 0;

//     for (const device of pending) {
//       update(device.uid, { state: "saving", error: "" });

//       try {
//         const response = await fetch(CREATE_DEVICE_URL, {
//           method: "POST",
//           headers: jsonHeaders(),
//           body: JSON.stringify(buildPayload(device)),
//         });

//         const result = await response.json().catch(() => ({}));

//         if (!response.ok) {
//           throw new Error(errorFromResponse(result, response.status));
//         }

//         created += 1;
//         update(device.uid, {
//           state: "created",
//           error: "",
//           password: "",
//         });
//       } catch (error) {
//         failed += 1;
//         update(device.uid, {
//           state: "error",
//           error: safeErrorMessage(
//             error,
//             "Unable to create this AC device."
//           ),
//         });
//       }
//     }

//     setSubmitting(false);

//     if (failed === 0) {
//       if (typeof onFinished === "function") onFinished(created);
//     } else {
//       setBanner({
//         type: "error",
//         text: `${created} created, ${failed} failed. Correct the failed forms and press Create again. Already-created ACs will not be submitted again.`,
//       });
//     }
//   };

//   /* ---------------- MQTT credential generation ---------------- */

//   const generateMqttCredential = async (deviceUid, field) => {
//     const generationKey = `${deviceUid}:${field}`;
//     setMqttGeneratingFor(generationKey);
//     setBanner(null);

//     try {
//       const response = await fetch(GENERATE_MQTT_URL, {
//         method: "POST",
//         headers: jsonHeaders(),
//         body: JSON.stringify({ field }),
//       });
//       const result = await response.json().catch(() => ({}));

//       if (!response.ok) {
//         throw new Error(errorFromResponse(result, response.status));
//       }

//       const value = safeText(result?.value).trim();
//       if (!value) {
//         throw new Error("The server returned an empty MQTT credential.");
//       }

//       update(deviceUid, { [field]: value });
//     } catch (error) {
//       setBanner({
//         type: "error",
//         text: safeErrorMessage(error, `Unable to generate MQTT ${field}.`),
//       });
//     } finally {
//       setMqttGeneratingFor(null);
//     }
//   };

//   /* ---------------- render ---------------- */
//   const createdCount = devices.filter(
//     (device) => device.state === "created"
//   ).length;
//   const pendingCount = devices.length - createdCount;

//   const branchTree = useMemo(
//     () => buildBranchTree(branchOptions),
//     [branchOptions]
//   );

//   const physicalLocationTree = useMemo(() => {
//     const data = locationsByBranch[sharedBranch] || {
//       buildings: [],
//       floors: [],
//       rooms: [],
//     };

//     return data.buildings.map((building) => {
//       const buildingId = safeText(building.id);

//       const buildingFloors = data.floors.filter((floor) => {
//         const floorBuildingId = floor.building?.id ?? floor.building;
//         return String(floorBuildingId) === buildingId;
//       });

//       return {
//         type: "building",
//         name: safeText(
//           building.name ?? building.building_name,
//           `Building ${buildingId}`
//         ),
//         children: buildingFloors.map((floor) => {
//           const floorId = safeText(floor.id);

//           const floorRooms = data.rooms.filter((room) => {
//             const roomFloorId = room.floor?.id ?? room.floor;
//             return String(roomFloorId) === floorId;
//           });

//           return {
//             type: "floor",
//             name: safeText(
//               floor.name ?? floor.floor_name,
//               `Floor ${floorId}`
//             ),
//             children: floorRooms.length
//               ? floorRooms.map((room) => ({
//                   type: "room",
//                   name: safeText(
//                     room.name ?? room.room_name,
//                     `Room ${room.id}`
//                   ),
//                   value: `room:${room.id}`,
//                   building_id: buildingId,
//                   floor_id: floorId,
//                   room_id: safeText(room.id),
//                 }))
//               : [{
//                   type: "floor-option",
//                   name: "Use this floor",
//                   value: `floor:${floorId}`,
//                   building_id: buildingId,
//                   floor_id: floorId,
//                   room_id: "",
//                 }],
//           };
//         }),
//       };
//     });
//   }, [locationsByBranch, sharedBranch]);

//   const physicalLocationDisabled =
//     !sharedBranch ||
//     Boolean(locationLoadingByBranch[sharedBranch]) ||
//     sharedLocationOptions.length === 0 ||
//     physicalLocationTree.length === 0;

//   return (
//     <div className="admins-panel bdc-root">
//       <div className="admins-panel-header">
//         <FiCpu size={22} />
//         <div>
//           <h2> Add {devices.length} AC{" "}
//             {devices.length === 1 ? "Device" : "Devices"}
//           </h2>
//           <p>
//             Select your branch and number of ACs. Complete all device
//             details below. AC specifications will automatically load
//             from the AC Master database.
//           </p>
//         </div>
//       </div>

//       <form className="admins-form" onSubmit={handleSubmit} noValidate>
//         <div className="bdc-selection-bar">

//           {/* ROW 1: AC COUNT */}
//           <div className="bdc-selection-count">

//             <div className="bdc-count-label">
//               How many ACs do you want to add?
//             </div>

//             <div className="bdc-count-controls">
//               <div className="bdc-chips" role="group" aria-label="Select AC count">
//                 {Array.from(
//                   { length: MAX_DEVICES },
//                   (_, index) => index + 1
//                 ).map((number) => (
//                   <button
//                     key={number}
//                     type="button"
//                     disabled={
//                       submitting ||
//                       devices.some((device) => device.state === "created")
//                     }
//                     className={String(number) === countInput ? "active" : ""}
//                     onClick={() => resizeDevices(number)}
//                   >
//                     {number}
//                   </button>
//                 ))}
//               </div>

//               <p className="bdc-hint">
//                 Selected: {devices.length} ACs (Maximum 10)
//               </p>
//             </div>

//             {countError && (
//               <div className="form-error">{countError}</div>
//             )}
//           </div>

//           {/* ROW 2: BRANCH DROPDOWN */}
//           <label className="bdc-shared-branch">
//             <span>Select Default Branch</span>

//             <details className="bdc-custom-dropdown">
//               <summary>
//                 <span className="bdc-selected-text">
//                   {branchOptions.find(
//                     (branch) => branch.id === sharedBranch
//                   )?.label || "Select a branch"}
//                 </span>
//                 <ChevronDown className="bdc-dropdown-arrow" size={18} />
//               </summary>

//               <div className="bdc-dropdown-menu">
//                 <div className="bdc-dropdown-options">
//                   <button
//                     type="button"
//                     className={!sharedBranch ? "selected" : ""}
//                     onClick={(event) => {
//                       setSharedBranch("");
//                       setSharedLocationValue("");
//                       setSharedLocation({
//                         building_id: "",
//                         floor_id: "",
//                         room_id: "",
//                       });

//                       setDevices((previous) =>
//                         previous.map((device) =>
//                           device.state === "created"
//                             ? device
//                             : {
//                                 ...device,
//                                 branch_id: "",
//                               }
//                         )
//                       );

//                       event.currentTarget.closest("details").open = false;
//                     }}
//                   >
//                     Select a branch
//                   </button>

//                   {branchTree.map((node, index) => (
//                     <BranchTreeItem
//                       key={`${node.type}-${node.name || node.id}-${index}`}
//                       node={node}
//                       selectedBranch={sharedBranch}
//                       onSelect={(branch) => {
//                         setSharedBranch(branch.id);
//                         setSharedLocationValue("");

//                         setSharedLocation({
//                           building_id: "",
//                           floor_id: "",
//                           room_id: "",
//                         });

//                         setDevices((previous) =>
//                           previous.map((device) =>
//                             device.state === "created"
//                               ? device
//                               : {
//                                   ...device,
//                                   branch_id: branch.id,
//                                 }
//                           )
//                         );

//                         loadBranchLocations(branch.id);
//                       }}
//                     />
//                   ))}
//                 </div>
//               </div>
//             </details>
//           </label>

//           {/* PHYSICAL LOCATION DROPDOWN */}
//           <label className="bdc-shared-branch">
//             <span>Select Building → Floor → Room</span>

//             <details
//               className={`bdc-custom-dropdown ${
//                 physicalLocationDisabled ? "is-disabled" : ""
//               }`}
//             >
//               <summary
//                 tabIndex={physicalLocationDisabled ? -1 : 0}
//                 aria-disabled={physicalLocationDisabled}
//                 onClick={(event) => {
//                   if (physicalLocationDisabled) {
//                     event.preventDefault();
//                   }
//                 }}
//               >
//                 <span className="bdc-selected-text">
//                   {!sharedBranch
//                     ? "Select branch first"
//                     : locationLoadingByBranch[sharedBranch]
//                     ? "Loading physical locations..."
//                     : sharedLocationOptions.length === 0
//                     ? "No physical hierarchy available"
//                     : sharedLocationOptions.find(
//                         (item) => item.value === sharedLocationValue
//                       )?.label || "Select physical location"}
//                 </span>

//                 <ChevronDown className="bdc-dropdown-arrow" size={18} />
//               </summary>

//               {!physicalLocationDisabled && (
//                 <div className="bdc-dropdown-menu">
//                   <div className="bdc-dropdown-options">
//                     {physicalLocationTree.map((node, index) => (
//                       <PhysicalTreeItem
//                         key={`${node.name}-${index}`}
//                         node={node}
//                         selectedValue={sharedLocationValue}
//                         onSelect={(selected) => {
//                           setSharedLocationValue(selected.value);

//                           setSharedLocation({
//                             building_id: selected.building_id,
//                             floor_id: selected.floor_id,
//                             room_id: selected.room_id || "",
//                           });

//                           document.querySelectorAll(
//                             ".bdc-custom-dropdown[open]"
//                           ).forEach((dropdown) => {
//                             dropdown.open = false;
//                           });
//                         }}
//                       />
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </details>
//           </label>
//         </div>

//         {/* 3. EXISTING ERROR MESSAGES */}
//         {masterError && (
//           <div className="form-error">{masterError}</div>
//         )}

//         {/* 4. EXISTING AC CREATION FORMS */}
//         {masterError && <div className="form-error">{masterError}</div>}

//         <div
//           className={`bdc-device-grid ${
//             devices.length > 1 ? "is-multiple" : "is-single"
//           }`}
//         >
//           {devices.map((device, index) => {
//             const locked =
//               device.state === "created" || device.state === "saving";
//             const models = modelsByBrand[device.brandId] || [];
//             const selectedBrand = brands.find(
//               (brand) =>
//                 safeText(brand?.id) === safeText(device.brandId)
//             );
//             const brandName = safeText(selectedBrand?.brand_name, "");
//             const technical = device.detail?.technical_specs || {};
//             const power = device.detail?.power_specs || {};

//             return (
//               <section
//                 key={device.uid}
//                 id={`bdc-card-${device.uid}`}
//                 className={`bdc-card ${device.state}`}
//               >
//                 <header className="bdc-card-head">
//                   <h3>
//                     AC {index + 1} <small>of {devices.length}</small>
//                   </h3>

//                   {device.state === "created" && (
//                     <span className="bdc-badge ok">
//                       <FiCheckCircle /> Created
//                     </span>
//                   )}
//                   {device.state === "saving" && (
//                     <span className="bdc-badge">Creating…</span>
//                   )}
                  
//                 </header>

//                 <fieldset disabled={locked} className="bdc-card-body">
//                   <div className="form-grid">
//                     <label>
//                       AC ID *
//                       <input
//                         value={device.ac_id}
//                         placeholder="AC-MH-PUN-001"
//                         onChange={(event) =>
//                           update(device.uid, { ac_id: event.target.value })
//                         }
//                       />
//                     </label>

//                     <label>
//                       Device Name *
//                       <input
//                         value={device.device_name}
//                         placeholder="Pune Office AC 01"
//                         onChange={(event) =>
//                           update(device.uid, {
//                             device_name: event.target.value,
//                           })
//                         }
//                       />
//                     </label>

//                     <label>
//                       Status *
//                       <select
//                         value={device.status}
//                         onChange={(event) =>
//                           update(device.uid, { status: event.target.value })
//                         }
//                       >
//                         <option value="OFF">OFF</option>
//                         <option value="ON">ON</option>
//                       </select>
//                     </label>

//                     <label>
//                       Installation Date *
//                       <input
//                         type="date"
//                         value={device.installation_date}
//                         onChange={(event) =>
//                           update(device.uid, {
//                             installation_date: event.target.value,
//                           })
//                         }
//                       />
//                     </label>

//                     <label>
//                       Last Maintenance Date
//                       <input
//                         type="date"
//                         value={device.last_maintenance_date}
//                         min={device.installation_date || undefined}
//                         onChange={(event) =>
//                           update(device.uid, {
//                             last_maintenance_date: event.target.value,
//                           })
//                         }
//                       />
//                     </label>
//                   </div>

//                   {/* Brand/model selection and AC Master specifications */}
//                   <div className="bdc-model-box">
//                     <div className="bdc-model-title">
//                       <strong>AC Brand &amp; Model</strong>
//                       <span>
//                         Remaining specifications are fetched automatically
//                       </span>
//                     </div>

//                     <div className="form-grid">
//                       <label>
//                         AC Brand *
//                         <select
//                           value={device.brandId}
//                           disabled={brandsLoading}
//                           onChange={(event) =>
//                             selectBrand(device.uid, event.target.value)
//                           }
//                         >
//                           <option value="">
//                             {brandsLoading
//                               ? "Loading brands…"
//                               : "Select AC Brand"}
//                           </option>
//                           {brands.map((brand) => {
//                             const brandId = safeText(brand?.id);
//                             const label = safeText(
//                               brand?.brand_name,
//                               "Unnamed brand"
//                             );

//                             return (
//                               <option key={brandId} value={brandId}>
//                                 {label}
//                               </option>
//                             );
//                           })}
//                         </select>
//                       </label>

//                       <label>
//                         AC Model *
//                         <select
//                           value={device.master_model}
//                           disabled={
//                             !device.brandId ||
//                             Boolean(modelsLoading[device.brandId])
//                           }
//                           onChange={(event) =>
//                             selectModel(device.uid, event.target.value)
//                           }
//                         >
//                           <option value="">
//                             {!sharedBranch
//                               ? "Select branch first"
//                               : !locationLoadingByBranch[sharedBranch] &&
//                                 sharedLocationOptions.length === 0
//                               ? "No physical hierarchy in this branch"
//                               : !device.brandId
//                               ? "Select brand first"
//                               : modelsLoading[device.brandId]
//                               ? "Loading models…"
//                               : models.length
//                               ? "Select AC Model"
//                               : "No models for this brand"}
//                           </option>

//                           {models.map((model) => {
//                             const modelId = safeText(model?.id);
//                             const modelNumber = safeText(
//                               model?.model_number,
//                               "Unnamed model"
//                             );
//                             const modelName = safeText(model?.model_name, "");

//                             return (
//                               <option key={modelId} value={modelId}>
//                                 {modelNumber}
//                                 {modelName ? ` — ${modelName}` : ""}
//                               </option>
//                             );
//                           })}
//                         </select>
//                       </label>

//                       <label>
//                         Capacity (Ton) *
//                         <input
//                           type="number"
//                           min="0.1"
//                           step="0.1"
//                           value={device.capacity_ton}
//                           placeholder="Auto-filled from model"
//                           onChange={(event) =>
//                             update(device.uid, {
//                               capacity_ton: event.target.value,
//                             })
//                           }
//                         />
//                       </label>
//                     </div>

//                     {!locked && (
//                       <button
//                         type="button"
//                         className="bdc-link-btn"
//                         onClick={() =>
//                           setMasterOpenFor(
//                             masterOpenFor === device.uid ? null : device.uid
//                           )
//                         }
//                       >
//                         <FiPlus /> Need another brand or model? Add / import it
//                         to the AC Master
//                       </button>
//                     )}

//                     {device.detailLoading && (
//                       <p className="bdc-muted">
//                         Fetching AC specifications…
//                       </p>
//                     )}

//                     {device.detail && !device.detailLoading && (
//                       <div className="bdc-spec">
//                         <h4>
//                           <span>✓</span> Specifications retrieved
//                         </h4>

//                         <div className="bdc-spec-grid">
//                           <div>
//                             <small>Brand</small>
//                             <strong>
//                               {formatValue(device.detail.brand_name)}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>Model</small>
//                             <strong>
//                               {formatValue(device.detail.model_number)}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>AC Type</small>
//                             <strong>
//                               {formatValue(device.detail.ac_type)}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>Compressor</small>
//                             <strong>
//                               {formatValue(
//                                 device.specs.compressor_technology ===
//                                   "INVERTER"
//                                   ? "Inverter"
//                                   : device.specs.compressor_technology ===
//                                     "NON_INVERTER"
//                                   ? "Non-inverter"
//                                   : ""
//                               )}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>Cooling Capacity</small>
//                             <strong>
//                               {formatValue(technical.cooling_capacity_w, "W")}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>Rated Input Power</small>
//                             <strong>
//                               {formatValue(power.rated_input_power_w, "W")}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>Rated Voltage</small>
//                             <strong>
//                               {formatValue(power.rated_voltage_v, "V")}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>Refrigerant</small>
//                             <strong>{formatValue(technical.refrigerant)}</strong>
//                           </div>
//                           <div>
//                             <small>BEE Stars</small>
//                             <strong>
//                               {formatValue(device.specs.bee_star_rating)}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>ISEER</small>
//                             <strong>
//                               {formatValue(device.specs.iseer_rating)}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>BEE Label Year</small>
//                             <strong>
//                               {formatValue(device.specs.bee_label_year)}
//                             </strong>
//                           </div>
//                           <div>
//                             <small>Annual Energy</small>
//                             <strong>
//                               {formatValue(
//                                 device.specs.annual_energy_consumption_kwh,
//                                 "kWh"
//                               )}
//                             </strong>
//                           </div>
//                         </div>
//                       </div>
//                     )}

//                     {masterOpenFor === device.uid && (
//                       <AcMasterQuickAdd
//                         prefill={
//                           brandName ? { brand_name: brandName } : {}
//                         }
//                         brands={brands}
//                         findExistingModel={findExistingModel}
//                         onClose={() => setMasterOpenFor(null)}
//                         onAdded={(info) =>
//                           handleMasterAdded(device.uid, info)
//                         }
//                         onImported={handleMasterImported}
//                       />
//                     )}
//                   </div>

//                   {/* MQTT credentials */}
//                   <div className="bdc-mqtt-title">MQTT Credentials</div>

//                   <div className="form-grid">
//                     <label>
//                       MQTT Client ID *
//                       <div className="bdc-mqtt-input-action">
//                         <input
//                           value={device.clientid}
//                           placeholder="Generate Client ID"
//                           autoComplete="off"
//                           readOnly
//                         />
//                         <button
//                           type="button"
//                           className="bdc-mqtt-icon-btn"
//                           onClick={() => generateMqttCredential(device.uid, "clientid")}
//                           disabled={locked || mqttGeneratingFor !== null}
//                           title="Generate Client ID"
//                           aria-label="Generate Client ID"
//                         >
//                           {/* <FiRefreshCw className={mqttGeneratingFor === `${device.uid}:clientid` ? "is-spinning" : ""} /> */}
//                           <RotateCcw className={ mqttGeneratingFor === `${device.uid}:clientid` ? "is-spinning" : "" } />
//                         </button>
//                       </div>
//                     </label>

//                     <label>
//                       MQTT Username *
//                       <div className="bdc-mqtt-input-action">
//                         <input
//                           value={device.username}
//                           placeholder="Generate MQTT username"
//                           autoComplete="off"
//                           readOnly
//                         />
//                         <button
//                           type="button"
//                           className="bdc-mqtt-icon-btn"
//                           onClick={() => generateMqttCredential(device.uid, "username")}
//                           disabled={locked || mqttGeneratingFor !== null}
//                           title="Generate MQTT username"
//                           aria-label="Generate MQTT username"
//                         >
//                           {/* <FiRefreshCw className={mqttGeneratingFor === `${device.uid}:username` ? "is-spinning" : ""} /> */}
//                           <RotateCcw className={ mqttGeneratingFor === `${device.uid}:clientid` ? "is-spinning" : "" } />
//                         </button>
//                       </div>
//                     </label>

//                     <label>
//                       MQTT Password *
//                       <div className="bdc-mqtt-input-action">
//                         <input
//                           type="password"
//                           value={device.password}
//                           placeholder="Generate MQTT password"
//                           autoComplete="new-password"
//                           readOnly
//                         />
//                         <button
//                           type="button"
//                           className="bdc-mqtt-icon-btn"
//                           onClick={() => generateMqttCredential(device.uid, "password")}
//                           disabled={locked || mqttGeneratingFor !== null}
//                           title="Generate MQTT password"
//                           aria-label="Generate MQTT password"
//                         >
//                           {/* <FiRefreshCw className={mqttGeneratingFor === `${device.uid}:password` ? "is-spinning" : ""} /> */}
//                           <RotateCcw className={ mqttGeneratingFor === `${device.uid}:clientid` ? "is-spinning" : "" } />
//                         </button>
//                       </div>
//                     </label>
//                   </div>
//                 </fieldset>

//                 {device.error && (
//                   <div className="form-error bdc-card-error" role="alert">
//                     {device.error}
//                   </div>
//                 )}
//               </section>
//             );
//           })}
//         </div>

//         <div className="panel-actions">
//           <button
//             type="button"
//             className="btn-secondary"
//             onClick={
//               createdCount
//                 ? () => onFinished?.(createdCount)
//                 : onCancel
//             }
//             disabled={submitting}
//           >
//             {createdCount ? "Back to devices" : "Cancel"}
//           </button>

//           <button
//             type="submit"
//             className="btn-primary"
//             disabled={submitting || pendingCount === 0}
//           >
//             {submitting
//               ? "Creating…"
//               : createdCount
//               ? `Create remaining ${pendingCount}`
//               : `Create ${devices.length} ${
//                   devices.length === 1 ? "Device" : "Devices"
//                 }`}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }

// export default BulkDeviceCreator;


import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiCpu, FiCheckCircle, FiPlus, FiChevronLeft, FiRefreshCw } from "react-icons/fi";
import { RotateCcw, ChevronDown } from "lucide-react";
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
const GENERATE_MQTT_URL = `${API_BASE}/devices/generate-mqtt-credentials/`;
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

/**
 * API responses can contain nested objects. Never interpolate an unknown
 * object directly into a string or a React child.
 */
const safeText = (value, fallback = "") => {
  if (value === null || value === undefined) return fallback;

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => safeText(item, ""))
      .filter(Boolean)
      .join(", ") || fallback;
  }

  if (typeof value === "object") {
    const keys = [
      "name",
      "label",
      "value",
      "capacity",
      "capacity_ton",
      "brand_name",
      "model_number",
      "model_name",
      "branch_name",
      "customer_name",
      "title",
    ];

    for (const key of keys) {
      try {
        const candidate = value[key];
        if (
          candidate !== null &&
          candidate !== undefined &&
          candidate !== value
        ) {
          const result = safeText(candidate, "");
          if (result) return result;
        }
      } catch {
        // Ignore unusual getters and continue to the next known field.
      }
    }
  }

  return fallback;
};

const safeNumber = (value) => {
  const normalized = safeText(value, "").trim();
  if (!normalized) return null;

  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
};

const safeErrorMessage = (error, fallback = "Something went wrong.") => {
  if (typeof error === "string" && error.trim()) return error.trim();

  if (error && typeof error === "object") {
    try {
      const message = safeText(error.message, "");
      if (message) return message;
    } catch {
      // Fall through to a safe fallback.
    }

    try {
      const serialized = JSON.stringify(error);
      if (serialized && serialized !== "{}") return serialized;
    } catch {
      // Circular or non-serializable error object.
    }
  }

  return fallback;
};

const modelCapacity = (model) =>
  safeNumber(
    model?.capacity_ton ??
      model?.technical_specs?.capacity_ton ??
      model?.technical_specs?.capacity
  );

const formatValue = (value, unit = "") => {
  const text = safeText(value, "");
  return text ? `${text}${unit ? ` ${unit}` : ""}` : "—";
};

const newDevice = (branchId = "") => ({
  uid: `dev-${++uidCounter}`,
  ac_id: "",
  device_name: "",
  branch_id: safeText(branchId),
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

const clampCount = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MAX_DEVICES, Math.max(1, Math.floor(number)));
};

function BranchTreeItem({
  node,
  selectedBranch,
  onSelect,
}) {
  if (node.type === "branch") {
    return (
      <button
        type="button"
        className={
          selectedBranch === node.id ? "selected" : ""
        }
        onClick={() => {
          onSelect(node);
          document.querySelectorAll(
            ".bdc-custom-dropdown[open]"
          ).forEach((dropdown) => {
            dropdown.open = false;
          });
        }}
      >
        {node.customerName
          ? `${node.customerName} — ${node.branchName}`
          : node.branchName}
      </button>
    );
  }

  return (
    <div className="bdc-tree-group">
      <div className="bdc-tree-heading">
        {node.name}
      </div>

      <div className="bdc-tree-children">
        {node.children.map((child, index) => (
          <BranchTreeItem
            key={`${child.type}-${child.name || child.id}-${index}`}
            node={child}
            selectedBranch={selectedBranch}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

function PhysicalTreeItem({ node, onSelect, selectedValue }) {
  if (node.type === "room" || node.type === "floor-option") {
    return (
      <button
        type="button"
        className={
          selectedValue === node.value ? "selected" : ""
        }
        onClick={() => onSelect(node)}
      >
        {node.name}
      </button>
    );
  }

  return (
    <div className="bdc-tree-group">
      <div className="bdc-tree-heading">
        {node.name}
      </div>

      <div className="bdc-tree-children">
        {node.children.map((child, index) => (
          <PhysicalTreeItem
            key={`${child.type}-${child.value || child.name}-${index}`}
            node={child}
            selectedValue={selectedValue}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

function BulkDeviceCreator({
  branches = [],
  branchesLoading = false,
  onCancel,
  onFinished, // (createdCount) => void
}) {
  // const [step, setStep] = useState("count");
  const [countInput, setCountInput] = useState("1");
  const [countError, setCountError] = useState("");
  // const [devices, setDevices] = useState([]);
  const [devices, setDevices] = useState(() => [newDevice()]);
  // "first" keeps AC #1 expanded initially; "" collapses all cards.
  const [expandedDeviceUid, setExpandedDeviceUid] = useState("first");
  const [sharedBranch, setSharedBranch] = useState("");
  const [sharedLocationValue, setSharedLocationValue] = useState("");
  const [sharedLocation, setSharedLocation] = useState({
    building_id: "",
    floor_id: "",
    room_id: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [mqttGeneratingFor, setMqttGeneratingFor] = useState(null);
  const [banner, setBanner] = useState(null);

  const [brands, setBrands] = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(false);
  const [masterError, setMasterError] = useState("");
  const [modelsByBrand, setModelsByBrand] = useState({});
  const [modelsLoading, setModelsLoading] = useState({});
  const [masterOpenFor, setMasterOpenFor] = useState(null);

  const [locationsByBranch, setLocationsByBranch] = useState({});
  const [locationLoadingByBranch, setLocationLoadingByBranch] = useState({});
  const [locationErrorByBranch, setLocationErrorByBranch] = useState({});

  const locationCache = useRef({});
  const locationRequests = useRef({});

  const detailCache = useRef({});
  const modelsRef = useRef({});
  modelsRef.current = modelsByBrand;

  const branchOptions = useMemo(() => {
    const list = Array.isArray(branches) ? branches : [];

    return list
      .map((branch) => {
        const id = safeText(branch?.id, "");
        const branchName = safeText(
          branch?.name ?? branch?.branch_name,
          `Branch ${id}`
        );

        const customerName = safeText(branch?.customer_name, "");

        const hierarchy = safeText(branch?.location_label, "")
          .split(">")
          .map((item) => item.trim())
          .filter(Boolean);

        return {
          id,
          branchName,
          customerName,
          hierarchy,
          label: [
            customerName,
            branchName,
          ].filter(Boolean).join(" — "),
        };
      })
      .filter((branch) => branch.id);
  }, [branches]);

  const buildBranchTree = (branches) => {
    const root = [];

    branches.forEach((branch) => {
      let current = root;

      branch.hierarchy.forEach((level) => {
        let node = current.find(
          (item) => item.type === "group" && item.name === level
        );

        if (!node) {
          node = {
            type: "group",
            name: level,
            children: [],
          };
          current.push(node);
        }

        current = node.children;
      });

      current.push({
        type: "branch",
        ...branch,
      });
    });

    return root;
  };

  const sharedLocationOptions = useMemo(() => {
    const data = locationsByBranch[sharedBranch] || {
      buildings: [],
      floors: [],
      rooms: [],
    };

    const options = [];

    data.floors.forEach((floor) => {
      const floorId = safeText(floor.id);
      const buildingId = safeText(floor.building?.id ?? floor.building);

      const building = data.buildings.find(
        (item) => safeText(item.id) === buildingId
      );

      const buildingName = safeText(
        building?.name ?? building?.building_name,
        "Building"
      );

      const floorName = safeText(
        floor.name ?? floor.floor_name,
        `Floor ${floorId}`
      );

      const rooms = data.rooms.filter((room) => {
        const roomFloorId = room.floor?.id ?? room.floor;
        return String(roomFloorId) === floorId;
      });

      if (rooms.length) {
        rooms.forEach((room) => {
          const roomId = safeText(room.id);
          const roomName = safeText(
            room.name ?? room.room_name,
            `Room ${roomId}`
          );

          options.push({
            value: `room:${roomId}`,
            building_id: buildingId,
            floor_id: floorId,
            room_id: roomId,
            label: `${buildingName} → ${floorName} → ${roomName}`,
          });
        });
      } else {
        options.push({
          value: `floor:${floorId}`,
          building_id: buildingId,
          floor_id: floorId,
          room_id: "",
          label: `${buildingName} → ${floorName}`,
        });
      }
    });

    return options;
  }, [locationsByBranch, sharedBranch]);

  const normalizeRows = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.results)) return response.results;
    return [];
  };

  const loadBranchLocations = useCallback(async (branchId) => {
    const id = safeText(branchId);

    if (!id) return null;

    if (locationCache.current[id]) {
      return locationCache.current[id];
    }

    if (locationRequests.current[id]) {
      return locationRequests.current[id];
    }

    const request = (async () => {
      setLocationLoadingByBranch((prev) => ({
        ...prev,
        [id]: true,
      }));

      setLocationErrorByBranch((prev) => ({
        ...prev,
        [id]: "",
      }));

      try {
        const [buildingResponse, floorResponse] = await Promise.all([
          fetch(
            `${API_BASE}/buildings/?branch=${encodeURIComponent(id)}`,
            { headers: jsonHeaders(), cache: "no-store" }
          ),
          fetch(
            `${API_BASE}/floors/?branch=${encodeURIComponent(id)}`,
            { headers: jsonHeaders(), cache: "no-store" }
          ),
        ]);

        const [buildingResult, floorResult] = await Promise.all([
          buildingResponse.json().catch(() => ({})),
          floorResponse.json().catch(() => ({})),
        ]);

        if (!buildingResponse.ok) {
          throw new Error(
            buildingResult?.detail ||
            buildingResult?.message ||
            "Unable to load buildings."
          );
        }

        if (!floorResponse.ok) {
          throw new Error(
            floorResult?.detail ||
            floorResult?.message ||
            "Unable to load floors."
          );
        }

        const buildings = normalizeRows(buildingResult);
        const floors = normalizeRows(floorResult);

        const roomResponses = await Promise.all(
          floors.map(async (floor) => {
            const response = await fetch(
              `${API_BASE}/rooms/?floor=${encodeURIComponent(floor.id)}`,
              { headers: jsonHeaders(), cache: "no-store" }
            );

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
              throw new Error(
                result?.detail ||
                result?.message ||
                "Unable to load rooms."
              );
            }

            return normalizeRows(result);
          })
        );

        const locations = {
          buildings,
          floors,
          rooms: roomResponses.flat(),
        };

        locationCache.current[id] = locations;

        setLocationsByBranch((prev) => ({
          ...prev,
          [id]: locations,
        }));

        return locations;
      } catch (error) {
        const message = safeErrorMessage(
          error,
          "Unable to load physical locations."
        );

        setLocationErrorByBranch((prev) => ({
          ...prev,
          [id]: message,
        }));

        return null;
      } finally {
        setLocationLoadingByBranch((prev) => ({
          ...prev,
          [id]: false,
        }));

        delete locationRequests.current[id];
      }
    })();

    locationRequests.current[id] = request;

    return request;
  }, []);

  /* ---------------- AC master data ---------------- */

  const loadBrands = useCallback(async () => {
    setBrandsLoading(true);
    setMasterError("");

    try {
      const result = await fetchBrands();
      const list = Array.isArray(result) ? result : [];
      setBrands(list);
      return list;
    } catch (error) {
      setMasterError(safeErrorMessage(error, "Unable to load AC brands."));
      return [];
    } finally {
      setBrandsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  const ensureModels = useCallback(async (brandId, force = false) => {
    const id = safeText(brandId, "");
    if (!id) return [];

    if (!force && Array.isArray(modelsRef.current[id])) {
      return modelsRef.current[id];
    }

    setModelsLoading((previous) => ({ ...previous, [id]: true }));

    try {
      const result = await fetchModelsForBrand(id);
      const list = Array.isArray(result) ? result : [];

      modelsRef.current = { ...modelsRef.current, [id]: list };
      setModelsByBrand((previous) => ({ ...previous, [id]: list }));

      return list;
    } catch (error) {
      setMasterError(
        safeErrorMessage(error, "Unable to load models for the selected brand.")
      );
      return [];
    } finally {
      setModelsLoading((previous) => ({ ...previous, [id]: false }));
    }
  }, []);

  /* ---------------- device list helpers ---------------- */

  const update = useCallback((uid, patch) => {
    setDevices((previous) =>
      previous.map((device) =>
        device.uid === uid ? { ...device, ...patch } : device
      )
    );
  }, []);

  const selectBrand = (uid, brandId) => {
    const id = safeText(brandId, "");

    update(uid, {
      brandId: id,
      master_model: "",
      detail: null,
      detailLoading: false,
      capacity_ton: "",
      specs: { ...EMPTY_SPECS },
      error: "",
    });

    if (id) ensureModels(id);
  };

  const selectModel = useCallback(
    async (uid, modelId) => {
      const id = safeText(modelId, "");

      if (!id) {
        update(uid, {
          master_model: "",
          detail: null,
          detailLoading: false,
          capacity_ton: "",
          specs: { ...EMPTY_SPECS },
          error: "",
        });
        return;
      }

      update(uid, {
        master_model: id,
        detail: null,
        detailLoading: true,
        error: "",
      });

      try {
        let detail = detailCache.current[id];

        if (!detail) {
          detail = await fetchModelDetail(id);
          detailCache.current[id] = detail;
        }

        const mapped = specsFromDetail(detail) || {};
        const mappedSpecs =
          mapped.specs && typeof mapped.specs === "object"
            ? { ...EMPTY_SPECS, ...mapped.specs }
            : { ...EMPTY_SPECS };

        const mappedCapacity = safeNumber(mapped.capacity_ton);

        setDevices((previous) =>
          previous.map((device) => {
            // Ignore an old request if the user selected another model meanwhile.
            if (device.uid !== uid || device.master_model !== id) {
              return device;
            }

            return {
              ...device,
              detail,
              detailLoading: false,
              specs: mappedSpecs,
              capacity_ton:
                mappedCapacity !== null
                  ? String(mappedCapacity)
                  : device.capacity_ton,
            };
          })
        );
      } catch (error) {
        delete detailCache.current[id];
        const message = safeErrorMessage(
          error,
          "Unable to fetch specifications for this model."
        );

        setMasterError(message);
        setDevices((previous) =>
          previous.map((device) =>
            device.uid === uid && device.master_model === id
              ? { ...device, detailLoading: false, error: message }
              : device
          )
        );
      }
    },
    [update]
  );

  /* ---------------- step 1: branch + count ---------------- */

  // const startForms = (rawCount) => {
  //   const count = Number(rawCount);

  //   if (!Number.isInteger(count) || count < 1) {
  //     setCountError("Enter a whole number from 1 to 10.");
  //     return;
  //   }

  //   if (count > MAX_DEVICES) {
  //     setCountError(`You can add at most ${MAX_DEVICES} ACs at a time.`);
  //     return;
  //   }

  //   setCountError("");
  //   setDevices((previous) => {
  //     const existing = previous.slice(0, count);
  //     if (existing.length === count) {
  //       return existing.map((device) =>
  //         device.state === "created"
  //           ? device
  //           : { ...device }
  //       );
  //     }

  //     return [
  //       ...existing.map((device) =>
  //         device.state === "created"
  //           ? device
  //           : { ...device }
  //       ),
  //       ...Array.from(
  //         { length: count - existing.length },
  //         () => newDevice(sharedBranch)
  //       ),
  //     ];
  //   });

  //   setStep("forms");
  // };

  const resizeDevices = (rawCount) => {
    const count = Number(rawCount);

    if (!Number.isInteger(count) || count < 1 || count > MAX_DEVICES) {
      setCountError("Select between 1 and 10 ACs.");
      return;
    }

    setCountError("");
    setCountInput(String(count));
    setExpandedDeviceUid("first");

    setDevices((previous) => {
      const updated = previous.slice(0, count);

      if (updated.length < count) {
        updated.push(
          ...Array.from(
            { length: count - updated.length },
            () => newDevice(sharedBranch)
          )
        );
      }

      return updated;
    });
  };

  const anyCreated = devices.some((device) => device.state === "created");

  /* ---------------- master quick-add callbacks ---------------- */

  const findExistingModel = async (brandName, modelNumber) => {
    const targetBrand = safeText(brandName).trim().toLowerCase();
    const targetModel = safeText(modelNumber).trim().toLowerCase();

    const brand = brands.find(
      (item) =>
        safeText(item?.brand_name).trim().toLowerCase() === targetBrand
    );

    if (!brand) return null;

    const brandId = safeText(brand.id);
    const models = await ensureModels(brandId, true);

    return (
      models.find(
        (item) =>
          safeText(item?.model_number).trim().toLowerCase() === targetModel
      ) || null
    );
  };

  const handleMasterAdded = async (uid, info = {}) => {
    const brandName = safeText(info.brand_name).trim();
    const modelNumber = safeText(info.model_number).trim();

    const list = await loadBrands();
    const brand = list.find(
      (item) =>
        safeText(item?.brand_name).trim().toLowerCase() ===
        brandName.toLowerCase()
    );

    if (brand) {
      const brandId = safeText(brand.id);
      const models = await ensureModels(brandId, true);

      const model = models.find(
        (item) =>
          safeText(item?.model_number).trim().toLowerCase() ===
          modelNumber.toLowerCase()
      );

      update(uid, { brandId });

      if (model) {
        await selectModel(uid, model.id);
      }
    }

    setMasterOpenFor(null);
  };

  const handleMasterImported = async () => {
    await loadBrands();
    const loadedBrandIds = Object.keys(modelsRef.current);
    await Promise.all(
      loadedBrandIds.map((brandId) => ensureModels(brandId, true))
    );
  };

  /* ---------------- validation + submit ---------------- */

  const validate = (device, allDevices) => {
    const acId = safeText(device.ac_id).trim();
    const deviceName = safeText(device.device_name).trim();
    const clientId = safeText(device.clientid).trim();
    const username = safeText(device.username).trim();
    const password = safeText(device.password);

    if (!acId) return "AC ID is required.";
    if (!deviceName) return "Device name is required.";
    if (!device.branch_id) return "Select a branch for this AC.";
    
    const locationData = locationsByBranch[device.branch_id] || {
      buildings: [],
      floors: [],
      rooms: [],
    };

    if (
      locationData.buildings.length > 0 &&
      !device.building_id
    ) {
      return "Select a building for this AC.";
    }

    if (!device.floor_id) return "Select a floor for this AC.";

    const floorRooms = locationData.rooms.filter((room) => {
      const roomFloorId = room.floor?.id ?? room.floor;
      return String(roomFloorId) === String(device.floor_id);
    });

    if (floorRooms.length > 0 && !device.room_id) return "Select a room for this AC.";
    
    if (!device.brandId) return "Select the AC brand.";
    if (!device.master_model) return "Select the AC model.";
    if (device.detailLoading) return "Model specifications are still loading.";

    const capacity = safeNumber(device.capacity_ton);
    if (capacity === null || capacity <= 0) {
      return "Capacity must be greater than 0 Ton.";
    }

    if (!device.installation_date) return "Installation date is required.";

    if (
      device.last_maintenance_date &&
      device.last_maintenance_date < device.installation_date
    ) {
      return "Last maintenance date cannot be before the installation date.";
    }

    if (!clientId) return "MQTT Client ID is required.";
    if (!username) return "MQTT Username is required.";
    if (!password) return "MQTT Password is required.";

    const duplicateAcId = allDevices.some(
      (other) =>
        other.uid !== device.uid &&
        safeText(other.ac_id).trim().toLowerCase() === acId.toLowerCase()
    );

    if (duplicateAcId) {
      return `AC ID "${acId}" is used by another form in this batch.`;
    }

    const duplicateClientId = allDevices.some(
      (other) =>
        other.uid !== device.uid &&
        safeText(other.clientid).trim() &&
        safeText(other.clientid).trim() === clientId
    );

    if (duplicateClientId) {
      return `MQTT Client ID "${clientId}" is used by another form in this batch.`;
    }

    return "";
  };

  

  const buildPayload = (device) => {
    const specs =
      device.specs && typeof device.specs === "object"
        ? device.specs
        : EMPTY_SPECS;

    const payload = {
      ac_id: safeText(device.ac_id).trim(),
      device_name: safeText(device.device_name).trim(),
      status: device.status,
      branch_id: device.branch_id,
      building_id: sharedLocation.building_id || null,
      floor_id: sharedLocation.floor_id,
      room_id: sharedLocation.room_id || null,
      master_model: safeNumber(device.master_model),
      capacity_ton: safeNumber(device.capacity_ton),
      manufacturer: safeText(specs.manufacturer).trim(),
      model_number: safeText(specs.model_number).trim(),
      ac_type: safeText(specs.ac_type),
      compressor_technology: safeText(specs.compressor_technology),
      installation_date: device.installation_date,
      clientid: safeText(device.clientid).trim(),
      username: safeText(device.username).trim(),
      password: safeText(device.password),
    };

    [
      "rated_cooling_capacity_w",
      "rated_input_power_w",
      "iseer_rating",
      "bee_star_rating",
      "bee_label_year",
      "annual_energy_consumption_kwh",
    ].forEach((key) => {
      const raw = specs[key];
      payload[key] =
        raw === "" || raw === null || raw === undefined
          ? null
          : safeNumber(raw);
    });

    if (device.last_maintenance_date) {
      payload.last_maintenance_date = device.last_maintenance_date;
    }

    return payload;
  };

  const errorFromResponse = (result, status) => {
    if (result && typeof result === "object") {
      const directMessage = safeText(result.message, "");
      const detailMessage = safeText(result.detail, "");

      if (directMessage) return directMessage;
      if (detailMessage) return detailMessage;

      const entries = Object.entries(result)
        .map(([key, value]) => {
          const readable = safeText(value, "");
          return readable ? `${key}: ${readable}` : "";
        })
        .filter(Boolean);

      if (entries.length) return entries.join(" | ");
    }

    return `Request failed (HTTP ${status}).`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setBanner(null);

    const pending = devices.filter((device) => device.state !== "created");
    const errors = {};
    let firstInvalid = null;

    pending.forEach((device) => {
      const message = validate(device, devices);
      if (message) {
        errors[device.uid] = message;
        if (!firstInvalid) firstInvalid = device.uid;
      }
    });

    setDevices((previous) =>
      previous.map((device) =>
        device.state === "created"
          ? device
          : {
              ...device,
              error: errors[device.uid] || "",
              state: errors[device.uid] ? "error" : "idle",
            }
      )
    );

    if (firstInvalid) {
      setExpandedDeviceUid(firstInvalid);
      setBanner({
        type: "error",
        text: `Fix the highlighted ${
          Object.keys(errors).length === 1 ? "form" : "forms"
        } before creating.`,
      });

      document
        .getElementById(`bdc-card-${firstInvalid}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });

      return;
    }

    setSubmitting(true);
    let created = devices.filter(
      (device) => device.state === "created"
    ).length;
    let failed = 0;

    for (const device of pending) {
      update(device.uid, { state: "saving", error: "" });

      try {
        const response = await fetch(CREATE_DEVICE_URL, {
          method: "POST",
          headers: jsonHeaders(),
          body: JSON.stringify(buildPayload(device)),
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(errorFromResponse(result, response.status));
        }

        created += 1;
        update(device.uid, {
          state: "created",
          error: "",
          password: "",
        });
      } catch (error) {
        failed += 1;
        update(device.uid, {
          state: "error",
          error: safeErrorMessage(
            error,
            "Unable to create this AC device."
          ),
        });
      }
    }

    setSubmitting(false);

    if (failed === 0) {
      if (typeof onFinished === "function") onFinished(created);
    } else {
      setBanner({
        type: "error",
        text: `${created} created, ${failed} failed. Correct the failed forms and press Create again. Already-created ACs will not be submitted again.`,
      });
    }
  };

  /* ---------------- MQTT credential generation ---------------- */

  const generateMqttCredential = async (deviceUid, field) => {
    const generationKey = `${deviceUid}:${field}`;
    setMqttGeneratingFor(generationKey);
    setBanner(null);

    try {
      const response = await fetch(GENERATE_MQTT_URL, {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify({ field }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(errorFromResponse(result, response.status));
      }

      const value = safeText(result?.value).trim();
      if (!value) {
        throw new Error("The server returned an empty MQTT credential.");
      }

      update(deviceUid, { [field]: value });
    } catch (error) {
      setBanner({
        type: "error",
        text: safeErrorMessage(error, `Unable to generate MQTT ${field}.`),
      });
    } finally {
      setMqttGeneratingFor(null);
    }
  };

  /* ---------------- render ---------------- */
  const createdCount = devices.filter(
    (device) => device.state === "created"
  ).length;
  const pendingCount = devices.length - createdCount;

  const branchTree = useMemo(
    () => buildBranchTree(branchOptions),
    [branchOptions]
  );

  const physicalLocationTree = useMemo(() => {
    const data = locationsByBranch[sharedBranch] || {
      buildings: [],
      floors: [],
      rooms: [],
    };

    return data.buildings.map((building) => {
      const buildingId = safeText(building.id);

      const buildingFloors = data.floors.filter((floor) => {
        const floorBuildingId = floor.building?.id ?? floor.building;
        return String(floorBuildingId) === buildingId;
      });

      return {
        type: "building",
        name: safeText(
          building.name ?? building.building_name,
          `Building ${buildingId}`
        ),
        children: buildingFloors.map((floor) => {
          const floorId = safeText(floor.id);

          const floorRooms = data.rooms.filter((room) => {
            const roomFloorId = room.floor?.id ?? room.floor;
            return String(roomFloorId) === floorId;
          });

          return {
            type: "floor",
            name: safeText(
              floor.name ?? floor.floor_name,
              `Floor ${floorId}`
            ),
            children: floorRooms.length
              ? floorRooms.map((room) => ({
                  type: "room",
                  name: safeText(
                    room.name ?? room.room_name,
                    `Room ${room.id}`
                  ),
                  value: `room:${room.id}`,
                  building_id: buildingId,
                  floor_id: floorId,
                  room_id: safeText(room.id),
                }))
              : [{
                  type: "floor-option",
                  name: "Use this floor",
                  value: `floor:${floorId}`,
                  building_id: buildingId,
                  floor_id: floorId,
                  room_id: "",
                }],
          };
        }),
      };
    });
  }, [locationsByBranch, sharedBranch]);

  const physicalLocationDisabled =
    !sharedBranch ||
    Boolean(locationLoadingByBranch[sharedBranch]) ||
    sharedLocationOptions.length === 0 ||
    physicalLocationTree.length === 0;

  return (
    <div className="admins-panel bdc-root">
      <div className="admins-panel-header">
        <FiCpu size={22} />
        <div>
          <h2> Add {devices.length} AC{" "}
            {devices.length === 1 ? "Device" : "Devices"}
          </h2>
          <p>
            Select your branch and number of ACs. Complete all device
            details below. AC specifications will automatically load
            from the AC Master database.
          </p>
        </div>
      </div>

      <form className="admins-form" onSubmit={handleSubmit} noValidate>
        <div className="bdc-selection-bar">

          {/* ROW 1: AC COUNT */}
          <div className="bdc-selection-count">

            <div className="bdc-count-label">
              How many ACs do you want to add?
            </div>

            <div className="bdc-count-controls">
              <div className="bdc-chips" role="group" aria-label="Select AC count">
                {Array.from(
                  { length: MAX_DEVICES },
                  (_, index) => index + 1
                ).map((number) => (
                  <button
                    key={number}
                    type="button"
                    disabled={
                      submitting ||
                      devices.some((device) => device.state === "created")
                    }
                    className={String(number) === countInput ? "active" : ""}
                    onClick={() => resizeDevices(number)}
                  >
                    {number}
                  </button>
                ))}
              </div>

              <p className="bdc-hint">
                Selected: {devices.length} ACs (Maximum 10)
              </p>
            </div>

            {countError && (
              <div className="form-error">{countError}</div>
            )}
          </div>

          {/* ROW 2: BRANCH DROPDOWN */}
          <label className="bdc-shared-branch">
            <span>Select Default Branch</span>

            <details className="bdc-custom-dropdown">
              <summary>
                <span className="bdc-selected-text">
                  {branchOptions.find(
                    (branch) => branch.id === sharedBranch
                  )?.label || "Select a branch"}
                </span>
                <ChevronDown className="bdc-dropdown-arrow" size={18} />
              </summary>

              <div className="bdc-dropdown-menu">
                <div className="bdc-dropdown-options">
                  <button
                    type="button"
                    className={!sharedBranch ? "selected" : ""}
                    onClick={(event) => {
                      setSharedBranch("");
                      setSharedLocationValue("");
                      setSharedLocation({
                        building_id: "",
                        floor_id: "",
                        room_id: "",
                      });

                      setDevices((previous) =>
                        previous.map((device) =>
                          device.state === "created"
                            ? device
                            : {
                                ...device,
                                branch_id: "",
                              }
                        )
                      );

                      event.currentTarget.closest("details").open = false;
                    }}
                  >
                    Select a branch
                  </button>

                  {branchTree.map((node, index) => (
                    <BranchTreeItem
                      key={`${node.type}-${node.name || node.id}-${index}`}
                      node={node}
                      selectedBranch={sharedBranch}
                      onSelect={(branch) => {
                        setSharedBranch(branch.id);
                        setSharedLocationValue("");

                        setSharedLocation({
                          building_id: "",
                          floor_id: "",
                          room_id: "",
                        });

                        setDevices((previous) =>
                          previous.map((device) =>
                            device.state === "created"
                              ? device
                              : {
                                  ...device,
                                  branch_id: branch.id,
                                }
                          )
                        );

                        loadBranchLocations(branch.id);
                      }}
                    />
                  ))}
                </div>
              </div>
            </details>
          </label>

          {/* PHYSICAL LOCATION DROPDOWN */}
          <label className="bdc-shared-branch">
            <span>Select Building → Floor → Room</span>

            <details
              className={`bdc-custom-dropdown ${
                physicalLocationDisabled ? "is-disabled" : ""
              }`}
            >
              <summary
                tabIndex={physicalLocationDisabled ? -1 : 0}
                aria-disabled={physicalLocationDisabled}
                onClick={(event) => {
                  if (physicalLocationDisabled) {
                    event.preventDefault();
                  }
                }}
              >
                <span className="bdc-selected-text">
                  {!sharedBranch
                    ? "Select branch first"
                    : locationLoadingByBranch[sharedBranch]
                    ? "Loading physical locations..."
                    : sharedLocationOptions.length === 0
                    ? "No physical hierarchy available"
                    : sharedLocationOptions.find(
                        (item) => item.value === sharedLocationValue
                      )?.label || "Select physical location"}
                </span>

                <ChevronDown className="bdc-dropdown-arrow" size={18} />
              </summary>

              {!physicalLocationDisabled && (
                <div className="bdc-dropdown-menu">
                  <div className="bdc-dropdown-options">
                    {physicalLocationTree.map((node, index) => (
                      <PhysicalTreeItem
                        key={`${node.name}-${index}`}
                        node={node}
                        selectedValue={sharedLocationValue}
                        onSelect={(selected) => {
                          setSharedLocationValue(selected.value);

                          setSharedLocation({
                            building_id: selected.building_id,
                            floor_id: selected.floor_id,
                            room_id: selected.room_id || "",
                          });

                          document.querySelectorAll(
                            ".bdc-custom-dropdown[open]"
                          ).forEach((dropdown) => {
                            dropdown.open = false;
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </details>
          </label>
        </div>

        {/* 3. EXISTING ERROR MESSAGES */}
        {masterError && (
          <div className="form-error">{masterError}</div>
        )}

        {/* 4. EXISTING AC CREATION FORMS */}
        {masterError && <div className="form-error">{masterError}</div>}

        <div
          className={`bdc-device-grid ${
            devices.length > 1 ? "is-multiple" : "is-single"
          }`}
        >
          {devices.map((device, index) => {
            const locked =
              device.state === "created" || device.state === "saving";
            const models = modelsByBrand[device.brandId] || [];
            const selectedBrand = brands.find(
              (brand) =>
                safeText(brand?.id) === safeText(device.brandId)
            );
            const brandName = safeText(selectedBrand?.brand_name, "");
            const selectedModel = models.find(
              (model) => safeText(model?.id) === safeText(device.master_model)
            );
            const modelLabel = safeText(
              device.detail?.model_number ??
                device.specs?.model_number ??
                selectedModel?.model_number,
              ""
            );
            const technical = device.detail?.technical_specs || {};
            const power = device.detail?.power_specs || {};
            const isExpanded =
              expandedDeviceUid === "first"
                ? index === 0
                : expandedDeviceUid === device.uid;

            return (
              <section
                key={device.uid}
                id={`bdc-card-${device.uid}`}
                className={`bdc-card ${device.state} ${
                  isExpanded ? "is-expanded" : "is-collapsed"
                }`}
              >
                <header className="bdc-card-head">
                  <div className="bdc-card-heading">
                    <strong>AC #{index + 1}</strong>

                    {!isExpanded && (
                      <div className="bdc-card-summary">
                        {device.ac_id && <span>{device.ac_id}</span>}
                        {device.device_name && <span>{device.device_name}</span>}
                        {brandName && <span>{brandName}</span>}
                        {modelLabel && <span>{modelLabel}</span>}
                        {device.status && <span>{device.status}</span>}
                      </div>
                    )}

                    {device.state === "created" && (
                      <span className="bdc-badge ok">
                        <FiCheckCircle /> Created
                      </span>
                    )}
                    {device.state === "saving" && (
                      <span className="bdc-badge">Creating…</span>
                    )}
                    {device.state === "error" && (
                      <span className="bdc-badge bad">Needs attention</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="bdc-card-toggle"
                    onClick={() =>
                      setExpandedDeviceUid(isExpanded ? "" : device.uid)
                    }
                    aria-expanded={isExpanded}
                    aria-controls={`bdc-fields-${device.uid}`}
                  >
                    {isExpanded ? "Collapse" : "Edit"}
                    <ChevronDown
                      size={15}
                      className={isExpanded ? "is-open" : ""}
                    />
                  </button>
                </header>

                <fieldset
                  id={`bdc-fields-${device.uid}`}
                  disabled={locked}
                  className="bdc-card-body"
                  hidden={!isExpanded}
                >
                  <div className="form-grid">
                    <label>
                      AC ID *
                      <input
                        value={device.ac_id}
                        placeholder="AC-MH-PUN-001"
                        onChange={(event) =>
                          update(device.uid, { ac_id: event.target.value })
                        }
                      />
                    </label>

                    <label>
                      Device Name *
                      <input
                        value={device.device_name}
                        placeholder="Pune Office AC 01"
                        onChange={(event) =>
                          update(device.uid, {
                            device_name: event.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Status *
                      <select
                        value={device.status}
                        onChange={(event) =>
                          update(device.uid, { status: event.target.value })
                        }
                      >
                        <option value="OFF">OFF</option>
                        <option value="ON">ON</option>
                      </select>
                    </label>

                    <label>
                      Installation Date *
                      <input
                        type="date"
                        value={device.installation_date}
                        onChange={(event) =>
                          update(device.uid, {
                            installation_date: event.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Last Maintenance Date
                      <input
                        type="date"
                        value={device.last_maintenance_date}
                        min={device.installation_date || undefined}
                        onChange={(event) =>
                          update(device.uid, {
                            last_maintenance_date: event.target.value,
                          })
                        }
                      />
                    </label>
                  </div>

                  {/* Brand/model selection and AC Master specifications */}
                  <div className="bdc-model-box">
                    <div className="bdc-model-title">
                      <strong>AC Brand &amp; Model</strong>
                      <span>
                        Remaining specifications are fetched automatically
                      </span>
                    </div>

                    <div className="form-grid">
                      <label>
                        AC Brand *
                        <select
                          value={device.brandId}
                          disabled={brandsLoading}
                          onChange={(event) =>
                            selectBrand(device.uid, event.target.value)
                          }
                        >
                          <option value="">
                            {brandsLoading
                              ? "Loading brands…"
                              : "Select AC Brand"}
                          </option>
                          {brands.map((brand) => {
                            const brandId = safeText(brand?.id);
                            const label = safeText(
                              brand?.brand_name,
                              "Unnamed brand"
                            );

                            return (
                              <option key={brandId} value={brandId}>
                                {label}
                              </option>
                            );
                          })}
                        </select>
                      </label>

                      <label>
                        AC Model *
                        <select
                          value={device.master_model}
                          disabled={
                            !device.brandId ||
                            Boolean(modelsLoading[device.brandId])
                          }
                          onChange={(event) =>
                            selectModel(device.uid, event.target.value)
                          }
                        >
                          <option value="">
                            {!sharedBranch
                              ? "Select branch first"
                              : !locationLoadingByBranch[sharedBranch] &&
                                sharedLocationOptions.length === 0
                              ? "No physical hierarchy in this branch"
                              : !device.brandId
                              ? "Select brand first"
                              : modelsLoading[device.brandId]
                              ? "Loading models…"
                              : models.length
                              ? "Select AC Model"
                              : "No models for this brand"}
                          </option>

                          {models.map((model) => {
                            const modelId = safeText(model?.id);
                            const modelNumber = safeText(
                              model?.model_number,
                              "Unnamed model"
                            );
                            const modelName = safeText(model?.model_name, "");

                            return (
                              <option key={modelId} value={modelId}>
                                {modelNumber}
                                {modelName ? ` — ${modelName}` : ""}
                              </option>
                            );
                          })}
                        </select>
                      </label>

                      <label>
                        Capacity (Ton) *
                        <input
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={device.capacity_ton}
                          placeholder="Auto-filled from model"
                          onChange={(event) =>
                            update(device.uid, {
                              capacity_ton: event.target.value,
                            })
                          }
                        />
                      </label>
                    </div>

                    {!locked && (
                      <button
                        type="button"
                        className="bdc-link-btn"
                        onClick={() =>
                          setMasterOpenFor(
                            masterOpenFor === device.uid ? null : device.uid
                          )
                        }
                      >
                        <FiPlus /> Need another brand or model? Add / import it
                        to the AC Master
                      </button>
                    )}

                    {device.detailLoading && (
                      <p className="bdc-muted">
                        Fetching AC specifications…
                      </p>
                    )}

                    {device.detail && !device.detailLoading && (
                      <div className="bdc-spec">
                        <h4>
                          <span>✓</span> Specifications retrieved
                        </h4>

                        <div className="bdc-spec-grid">
                          <div>
                            <small>Brand</small>
                            <strong>
                              {formatValue(device.detail.brand_name)}
                            </strong>
                          </div>
                          <div>
                            <small>Model</small>
                            <strong>
                              {formatValue(device.detail.model_number)}
                            </strong>
                          </div>
                          <div>
                            <small>AC Type</small>
                            <strong>
                              {formatValue(device.detail.ac_type)}
                            </strong>
                          </div>
                          <div>
                            <small>Compressor</small>
                            <strong>
                              {formatValue(
                                device.specs.compressor_technology ===
                                  "INVERTER"
                                  ? "Inverter"
                                  : device.specs.compressor_technology ===
                                    "NON_INVERTER"
                                  ? "Non-inverter"
                                  : ""
                              )}
                            </strong>
                          </div>
                          <div>
                            <small>Cooling Capacity</small>
                            <strong>
                              {formatValue(technical.cooling_capacity_w, "W")}
                            </strong>
                          </div>
                          <div>
                            <small>Rated Input Power</small>
                            <strong>
                              {formatValue(power.rated_input_power_w, "W")}
                            </strong>
                          </div>
                          <div>
                            <small>Rated Voltage</small>
                            <strong>
                              {formatValue(power.rated_voltage_v, "V")}
                            </strong>
                          </div>
                          <div>
                            <small>Refrigerant</small>
                            <strong>{formatValue(technical.refrigerant)}</strong>
                          </div>
                          <div>
                            <small>BEE Stars</small>
                            <strong>
                              {formatValue(device.specs.bee_star_rating)}
                            </strong>
                          </div>
                          <div>
                            <small>ISEER</small>
                            <strong>
                              {formatValue(device.specs.iseer_rating)}
                            </strong>
                          </div>
                          <div>
                            <small>BEE Label Year</small>
                            <strong>
                              {formatValue(device.specs.bee_label_year)}
                            </strong>
                          </div>
                          <div>
                            <small>Annual Energy</small>
                            <strong>
                              {formatValue(
                                device.specs.annual_energy_consumption_kwh,
                                "kWh"
                              )}
                            </strong>
                          </div>
                        </div>
                      </div>
                    )}

                    {masterOpenFor === device.uid && (
                      <AcMasterQuickAdd
                        prefill={
                          brandName ? { brand_name: brandName } : {}
                        }
                        brands={brands}
                        findExistingModel={findExistingModel}
                        onClose={() => setMasterOpenFor(null)}
                        onAdded={(info) =>
                          handleMasterAdded(device.uid, info)
                        }
                        onImported={handleMasterImported}
                      />
                    )}
                  </div>

                  {/* MQTT credentials */}
                  <div className="bdc-mqtt-title">MQTT Credentials</div>

                  <div className="form-grid">
                    <label>
                      MQTT Client ID *
                      <div className="bdc-mqtt-input-action">
                        <input
                          value={device.clientid}
                          placeholder="Generate Client ID"
                          autoComplete="off"
                          readOnly
                        />
                        <button
                          type="button"
                          className="bdc-mqtt-icon-btn"
                          onClick={() => generateMqttCredential(device.uid, "clientid")}
                          disabled={locked || mqttGeneratingFor !== null}
                          title="Generate Client ID"
                          aria-label="Generate Client ID"
                        >
                          {/* <FiRefreshCw className={mqttGeneratingFor === `${device.uid}:clientid` ? "is-spinning" : ""} /> */}
                          <RotateCcw className={ mqttGeneratingFor === `${device.uid}:clientid` ? "is-spinning" : "" } />
                        </button>
                      </div>
                    </label>

                    <label>
                      MQTT Username *
                      <div className="bdc-mqtt-input-action">
                        <input
                          value={device.username}
                          placeholder="Generate MQTT username"
                          autoComplete="off"
                          readOnly
                        />
                        <button
                          type="button"
                          className="bdc-mqtt-icon-btn"
                          onClick={() => generateMqttCredential(device.uid, "username")}
                          disabled={locked || mqttGeneratingFor !== null}
                          title="Generate MQTT username"
                          aria-label="Generate MQTT username"
                        >
                          {/* <FiRefreshCw className={mqttGeneratingFor === `${device.uid}:username` ? "is-spinning" : ""} /> */}
                          <RotateCcw className={ mqttGeneratingFor === `${device.uid}:clientid` ? "is-spinning" : "" } />
                        </button>
                      </div>
                    </label>

                    <label>
                      MQTT Password *
                      <div className="bdc-mqtt-input-action">
                        <input
                          type="password"
                          value={device.password}
                          placeholder="Generate MQTT password"
                          autoComplete="new-password"
                          readOnly
                        />
                        <button
                          type="button"
                          className="bdc-mqtt-icon-btn"
                          onClick={() => generateMqttCredential(device.uid, "password")}
                          disabled={locked || mqttGeneratingFor !== null}
                          title="Generate MQTT password"
                          aria-label="Generate MQTT password"
                        >
                          {/* <FiRefreshCw className={mqttGeneratingFor === `${device.uid}:password` ? "is-spinning" : ""} /> */}
                          <RotateCcw className={ mqttGeneratingFor === `${device.uid}:clientid` ? "is-spinning" : "" } />
                        </button>
                      </div>
                    </label>
                  </div>
                </fieldset>

                {device.error && (
                  <div className="form-error bdc-card-error" role="alert">
                    {device.error}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <div className="panel-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={
              createdCount
                ? () => onFinished?.(createdCount)
                : onCancel
            }
            disabled={submitting}
          >
            {createdCount ? "Back to devices" : "Cancel"}
          </button>

          <button
            type="submit"
            className="btn-primary"
            disabled={submitting || pendingCount === 0}
          >
            {submitting
              ? "Creating…"
              : createdCount
              ? `Create remaining ${pendingCount}`
              : `Create ${devices.length} ${
                  devices.length === 1 ? "Device" : "Devices"
                }`}
          </button>
        </div>
      </form>
    </div>
  );
}

export default BulkDeviceCreator;