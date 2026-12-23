
// import React, { useEffect, useMemo, useRef, useState } from "react";

// // const API_ROOT =
// //   (import.meta.env.VITE_API_BASE_URL ||
// //     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");
// // const API_BASE = `${API_ROOT}/v1/filters/locations/`;

// // const API_BASE = import.meta.env.VITE_API_BASE_URL;

// const API_ROOT =
//     (import.meta.env.VITE_API_BASE_URL ||
//         "http://localhost:8000/api").replace(/\/$/, "");

// const API_BASE =
//     `${API_ROOT}/v1/filters/locations/`;


// const DEFAULT_COUNTRY = "India";

// export const HIERARCHY_CONFIG = {
//   GEOGRAPHICAL: {
//     label: "Geographical",
//     levels: [
//       {
//         name: "country",
//         label: "Country",
//         field: "country_name",
//         childrenKey: "states",
//       },
//       {
//         name: "state",
//         label: "State",
//         field: "state_name",
//         childrenKey: "districts",
//       },
//       {
//         name: "district",
//         label: "District",
//         field: "district_name",
//         childrenKey: "talukas",
//       },
//       {
//         name: "taluka",
//         label: "Taluka",
//         field: "taluka_name",
//         // childrenKey: "cities",
//         childrenKey: "branches",
//       },
//       // {
//       //   name: "city",
//       //   label: "City",
//       //   field: "city_name",
//       //   childrenKey: "branches",
//       // },
//       {
//         name: "branch",
//         label: "Branch",
//         field: "branch_name",
//         childrenKey: "devices",
//       },
//       {
//         name: "device",
//         label: "Available Devices",
//         field: "device_name",
//         childrenKey: null,
//       },
//     ],
//   },

//   ZONAL: {
//     label: "Zonal",
//     levels: [
//       {
//         name: "country",
//         label: "Country",
//         field: "country_name",
//         childrenKey: "zones",
//       },
//       {
//         name: "zone",
//         label: "Zone",
//         field: "zone_name",
//         childrenKey: "circles",
//       },
//       {
//         name: "circle",
//         label: "Circle",
//         field: "circle_name",
//         childrenKey: "regions",
//       },
//       {
//         name: "region",
//         label: "Region",
//         field: "region_name",
//         childrenKey: "divisions",
//       },
//       {
//         name: "division",
//         label: "Division",
//         field: "division_name",
//         childrenKey: "branches",
//       },
//       {
//         name: "branch",
//         label: "Branch",
//         field: "branch_name",
//         childrenKey: "devices",
//       },
//       {
//         name: "device",
//         label: "Available Devices",
//         field: "device_name",
//         childrenKey: null,
//       },
//     ],
//   },
// };


// const ZONAL_LEVEL_META = {
//   zone: { field: "zone_name", label: "Zone" },
//   circle: { field: "circle_name", label: "Circle" },
//   region: { field: "region_name", label: "Region" },
//   division: { field: "division_name", label: "Division" },
//   branch: { field: "branch_name", label: "Branch" },
//   building: { field: "building_name", label: "Building" },
//   floor: { field: "floor_name", label: "Floor" },
//   room: { field: "room_name", label: "Room" },
// };

// const ZONAL_CHILD_KEYS = {
//   zone: "zones", circle: "circles", region: "regions", division: "divisions",
//   branch: "branches", building: "buildings", floor: "floors", room: "rooms",
// };

// const buildZonalFilterLevels = (config) => {
//   const configured = Array.isArray(config?.levels) ? config.levels : [];
//   const allowed = configured.filter((name) => ZONAL_LEVEL_META[name]);
//   const selected = allowed.length ? allowed : ["zone", "circle", "region", "division", "branch"];
//   const names = config?.labels || config?.level_names || config?.display_names || config?.levelNames || {};
//   const chain = selected[0] === "zone" ? selected : ["zone", ...selected.filter((name) => name !== "zone")];
//   const levels = [{ name: "country", label: "Country", field: "country_name", childrenKey: "zones" }];

//   chain.forEach((name, index) => {
//     const next = chain[index + 1];
//     let childrenKey = next ? ZONAL_CHILD_KEYS[next] : "devices";
//     // Physical nodes are stored under their actual parent collections.
//     if (name === "branch" && next === "building") childrenKey = "buildings";
//     if (name === "branch" && next === "floor") childrenKey = "floors";
//     if (name === "building" && next === "floor") childrenKey = "floors";
//     if (name === "floor" && next === "room") childrenKey = "rooms";
//     levels.push({
//       name,
//       field: ZONAL_LEVEL_META[name].field,
//       childrenKey,
//       label: typeof names[name] === "string" && names[name].trim()
//         ? names[name].trim() : ZONAL_LEVEL_META[name].label,
//     });
//   });
//   levels.push({ name: "device", label: "Available ACs", field: "device_name", childrenKey: null });
//   return levels;
// };


// const getDeviceId = (device) => {
//   if (typeof device === "string") return device.trim();

//   // Match Trends: telemetry rows are keyed by AC ID, not the 3TP UUID.
//   return (
//     device?.ac_id ||
//     device?.device_id ||
//     device?.id ||
//     device?.tpt_device_id ||
//     device?.thingsboard_device_id ||
//     device?.thingsboard_id ||
//     device?.device_uuid ||
//     device?.uuid ||
//     ""
//   );
// };

// const getDeviceName = (device) => {
//   if (typeof device === "string") return device;

//   return (
//     device?.device_name ||
//     device?.name ||
//     device?.ac_id ||
//     device?.label ||
//     getDeviceId(device) ||
//     "Unnamed device"
//   );
// };

// const getDevicesFromBranch = (branch) => {
//   if (!branch) return [];

//   // Prefer direct branch AC assignments. Older trees may keep ACs nested
//   // beneath site nodes, so read site.devices as a compatibility fallback.
//   const candidates = [
//     ...(Array.isArray(branch.devices) ? branch.devices : []),
//     ...(Array.isArray(branch.sites)
//       ? branch.sites.flatMap((site) =>
//           Array.isArray(site?.devices)
//             ? site.devices
//             : (site?.ac_id || site?.device_id)
//               ? [site]
//               : []
//         )
//       : []),
//   ];
//   const seen = new Set();

//   return candidates.filter((device) => {
//     const id = getDeviceId(device);
//     if (!id || seen.has(String(id))) return false;
//     seen.add(String(id));
//     return true;
//   });
// };



// // Devices for the deepest Building / Floor / Room the user has picked.
// // Falls back to every AC in the branch when no physical level is selected.
// const getDevicesForSelection = (branch, selected = {}) => {
//   if (!branch) return [];
//   const pick = (nodes, field, value) =>
//     (Array.isArray(nodes) ? nodes : []).find(
//       (node) => String(node?.[field] || "") === String(value)
//     );
//   const nodeDevices = (node) =>
//     Array.isArray(node?.devices) ? node.devices : [];

//   let node = branch;
//   let narrowed = false;

//   if (selected.building) {
//     node = pick(branch.buildings, "building_name", selected.building);
//     narrowed = true;
//     if (!node) return [];
//   }
//   if (selected.floor) {
//     const pool = narrowed
//       ? node.floors
//       : [
//           ...(Array.isArray(branch.floors) ? branch.floors : []),
//           ...(Array.isArray(branch.buildings) ? branch.buildings : []).flatMap(
//             (b) => (Array.isArray(b?.floors) ? b.floors : [])
//           ),
//         ];
//     node = pick(pool, "floor_name", selected.floor);
//     narrowed = true;
//     if (!node) return [];
//   }
//   if (selected.room) {
//     node = pick(node?.rooms, "room_name", selected.room);
//     narrowed = true;
//     if (!node) return [];
//   }

//   return narrowed ? nodeDevices(node) : getDevicesFromBranch(branch);
// };

// const getAuthToken = () => {
//   const keys = [
//     "access_token",
//     "accessToken",
//     "token",
//     "authToken",
//     "jwt",
//     "id_token",
//   ];

//   for (const storage of [localStorage, sessionStorage]) {
//     for (const key of keys) {
//       const value = storage.getItem(key);
//       if (value) return value;
//     }
//   }

//   return null;
// };

// const getAllowedHierarchies = (allowedHierarchies) => {
//   if (!Array.isArray(allowedHierarchies)) {
//     return Object.keys(HIERARCHY_CONFIG);
//   }

//   const valid = allowedHierarchies.filter(
//     (key) => HIERARCHY_CONFIG[key]
//   );

//   return valid.length
//     ? valid
//     : Object.keys(HIERARCHY_CONFIG);
// };

// const pickHierarchy = (preferred, allowedKeys) => {
//   if (preferred && allowedKeys.includes(preferred)) {
//     return preferred;
//   }

//   return allowedKeys[0];
// };

// const buildSelection = (
//   value,
//   hierarchy,
//   lockedValues = {}
// ) => {
//   const levels = HIERARCHY_CONFIG[hierarchy]?.levels || [];
//   // Building / Floor / Room are added dynamically per branch, so they are not
//   // part of the static config. Keep them so saved/restored filters survive.
//   const physicalNames = ["building", "floor", "room"];
//   const names = [
//     ...levels.map((level) => level.name),
//     ...physicalNames.filter((name) => !levels.some((level) => level.name === name)),
//   ];

//   return Object.fromEntries(
//     names.map((name) => [
//       name,
//       String(
//         lockedValues?.[name] ??
//         value?.[name] ??
//         (name === "country" ? DEFAULT_COUNTRY : "")
//       ).trim(),
//     ])
//   );
// };

// const getPhysicalFilterLevels = (branch) => {
//   if (!branch) return [];
//   const buildings = Array.isArray(branch.buildings) ? branch.buildings : [];
//   const directFloors = Array.isArray(branch.floors) ? branch.floors : [];
//   const allFloors = [
//     ...directFloors,
//     ...buildings.flatMap((building) =>
//       Array.isArray(building?.floors) ? building.floors : []
//     ),
//   ];
//   const hasRooms = allFloors.some(
//     (floor) => Array.isArray(floor?.rooms) && floor.rooms.length > 0
//   );
//   const physical = [];
//   if (buildings.length) {
//     physical.push({
//       name: "building", label: "Building", field: "building_name",
//       childrenKey: "floors",
//     });
//   }
//   if (allFloors.length) {
//     physical.push({
//       name: "floor", label: "Floor", field: "floor_name",
//       childrenKey: "rooms",
//     });
//   }
//   if (hasRooms) {
//     physical.push({
//       name: "room", label: "Room", field: "room_name",
//       childrenKey: null,
//     });
//   }
//   return physical;
// };

// const findZonalBranch = (tree, selected, levels) => {
//   const root = (tree || []).find(
//     (node) => String(node?.country_name || "").toLowerCase() ===
//       String(selected.country || DEFAULT_COUNTRY).toLowerCase()
//   ) || (tree || [])[0];
//   let nodes = root ? [root] : [];
//   for (const level of levels || []) {
//     if (level.name === "country") {
//       // Descend from the country node into its zones before matching Zone.
//       nodes = Array.isArray(root?.[level.childrenKey]) ? root[level.childrenKey] : [];
//       continue;
//     }
//     const match = nodes.find(
//       (node) => String(node?.[level.field] || "") === String(selected?.[level.name] || "")
//     );
//     if (!match) return null;
//     if (level.name === "branch") return match;
//     nodes = Array.isArray(match?.[level.childrenKey]) ? match[level.childrenKey] : [];
//   }
//   return null;
// };

// const findGeographicalBranch = (tree, selected) => {
//   const country = (tree || []).find((n) =>
//     String(n?.country_name || "").toLowerCase() === String(selected.country || DEFAULT_COUNTRY).toLowerCase()
//   ) || (tree || [])[0];
//   let states = country?.states || [];
//   const state = states.find((n) => String(n?.state_name || "") === String(selected.state || ""));
//   const district = (state?.districts || []).find((n) => String(n?.district_name || "") === String(selected.district || ""));
//   const taluka = (district?.talukas || []).find((n) => String(n?.taluka_name || "") === String(selected.taluka || ""));
//   if (!taluka) return null;

//   const directBranches = Array.isArray(taluka.branches) ? taluka.branches : [];
//   const cities = Array.isArray(taluka.cities) ? taluka.cities : [];
//   const selectedCity = cities.find(
//     (n) => String(n?.city_name || "") === String(selected.city || "")
//   );
//   const cityBranches = selected.city
//     ? (selectedCity?.branches || [])
//     : cities.flatMap((city) => Array.isArray(city?.branches) ? city.branches : []);
//   const branches = [...directBranches, ...cityBranches];
//   return branches.find(
//     (n) => String(n?.branch_name || "") === String(selected.branch || "")
//   ) || null;
// };

// const FilterDashboard = ({
//   initialValue = null,
//   restoreVersion = 0,
//   allowedHierarchies,
//   zonalHierarchyConfig = null,
//   lockedValues = {},
//   filters = {},
//   onFilterChange,
//   onReset,
//   actions,
// }) => {
//   const allowedKeys = useMemo(
//     () => getAllowedHierarchies(allowedHierarchies),
//     [allowedHierarchies]
//   );

//   const allowedSignature = allowedKeys.join("|");
//   const [filtersReady, setFiltersReady] = useState(false);
//   const initialHierarchy = pickHierarchy(
//     initialValue?.hierarchy,
//     allowedKeys
//   );

//   const [hierarchy, setHierarchy] =
//     useState(initialHierarchy);

//   const [tree, setTree] = useState([]);

//   const [selected, setSelected] = useState(() =>
//     buildSelection(
//       initialValue,
//       initialHierarchy,
//       lockedValues
//     )
//   );

//   const [loading, setLoading] = useState(false);

//   const [error, setError] = useState("");

//   const selectedZoneConfig = useMemo(() => {
//     if (hierarchy !== "ZONAL" || !selected?.zone) return null;
//     const root = tree.find((node) => String(node?.country_name || "") === DEFAULT_COUNTRY) || tree[0];
//     const zone = (root?.zones || []).find((node) =>
//       String(node?.zone_name || "") === String(selected.zone)
//     );
//     return zone?.hierarchy_config || zonalHierarchyConfig;
//   }, [hierarchy, tree, selected?.zone, zonalHierarchyConfig]);

//   const levels = useMemo(() => {
//     if (hierarchy === "ZONAL") {
//       const configured = buildZonalFilterLevels(selectedZoneConfig || zonalHierarchyConfig);
//       const branchIndex = configured.findIndex((level) => level.name === "branch");
//       const branch = findZonalBranch(tree, selected, configured);
//       const physical = getPhysicalFilterLevels(branch);
//       // Physical location nodes are stored under branch.buildings / branch.floors,
//       // even when the customer's organisational hierarchy ends at "branch".
//       const branchChildrenKey = Array.isArray(branch?.buildings) && branch.buildings.length
//         ? "buildings"
//         : (Array.isArray(branch?.floors) && branch.floors.length ? "floors" : "devices");
//       const prefix = branchIndex >= 0
//         ? configured.slice(0, branchIndex + 1).map((level) =>
//             level.name === "branch"
//               ? { ...level, childrenKey: branchChildrenKey }
//               : level
//           )
//         : configured;
//       return [...prefix, ...physical, {
//         name: "device", label: "Available ACs", field: "device_name", childrenKey: null,
//       }];
//     }

//     if (hierarchy === "GEOGRAPHICAL") {
//       const base = HIERARCHY_CONFIG.GEOGRAPHICAL.levels;
//       const branchIndex = base.findIndex((level) => level.name === "branch");
//       const branch = findGeographicalBranch(tree, selected);
//       const physical = [
//         ...getPhysicalFilterLevels(branch),
//         { name: "device", label: "Available ACs", field: "device_name", childrenKey: null },
//       ];
//       const buildings = Array.isArray(branch?.buildings) ? branch.buildings : [];
//       const allFloors = [
//         ...(Array.isArray(branch?.floors) ? branch.floors : []),
//         ...buildings.flatMap((building) => Array.isArray(building?.floors) ? building.floors : []),
//       ];
//       const prefix = base.slice(0, branchIndex + 1).map((level) =>
//         level.name === "branch"
//           ? { ...level, childrenKey: buildings.length ? "buildings" : (allFloors.length ? "floors" : "devices") }
//           : level
//       );
//       return [...prefix, ...physical];
//     }

//     return HIERARCHY_CONFIG[hierarchy]?.levels || [];
//   }, [hierarchy, selectedZoneConfig, zonalHierarchyConfig, tree, selected]);

//   const showHierarchyToggle = allowedKeys.length > 1;

//   /*
//    * Keep hierarchy and selected values synchronized
//    * when customer/admin account or saved filters change.
//    */
//   useEffect(() => {
//     const nextHierarchy = pickHierarchy(
//       initialValue?.hierarchy,
//       allowedKeys
//     );

//     const nextSelection = buildSelection(
//       initialValue,
//       nextHierarchy,
//       lockedValues
//     );

//     setHierarchy((previous) =>
//       previous === nextHierarchy ? previous : nextHierarchy
//     );

//     setSelected((previous) =>
//       JSON.stringify(previous) === JSON.stringify(nextSelection)
//         ? previous
//         : nextSelection
//     );
//   }, [
//     restoreVersion,
//     allowedSignature,
//     JSON.stringify(lockedValues),
//   ]);

//   /*
//    * Fetch locations for the selected hierarchy.
//    *
//    * - Refetches only when the hierarchy changes (the tree itself does not
//    *   depend on the zonal display config, which loads a moment later).
//    * - Never wipes a tree that is already on screen: while refreshing or when a
//    *   request fails, the previous tree keeps the dropdowns populated.
//    * - Stale / aborted responses are ignored, so a slow older request cannot
//    *   overwrite a newer one.
//    */
//   const treeCacheRef = useRef({});

//   useEffect(() => {
//     const controller = new AbortController();
//     let cancelled = false;

//     const cached = treeCacheRef.current[hierarchy];
//     if (Array.isArray(cached) && cached.length) {
//       setTree(cached);
//     } else {
//       setTree([]);
//     }

//     const request = async () => {
//       const token = getAuthToken();
//       const headers = { Accept: "application/json" };
//       if (token) {
//         headers.Authorization = token.startsWith("Token ") ? token : `Token ${token}`;
//       }
//       const url = `${API_BASE}?hierarchy=${encodeURIComponent(hierarchy)}&t=${Date.now()}`;
//       const response = await fetch(url, {
//         method: "GET",
//         headers,
//         cache: "no-store",
//         signal: controller.signal,
//       });
//       if (!response.ok) throw new Error(`HTTP ${response.status}`);
//       const result = await response.json();
//       return Array.isArray(result?.data) ? result.data : [];
//     };

//     const fetchLocations = async () => {
//       setLoading(!(Array.isArray(cached) && cached.length));
//       setError("");

//       let locations = null;
//       let lastError = null;

//       for (let attempt = 0; attempt < 3 && !cancelled; attempt++) {
//         try {
//           const data = await request();
//           if (cancelled) return;
//           if (data.length || attempt === 2) {
//             locations = data;
//             lastError = null;
//             break;
//           }
//         } catch (err) {
//           if (cancelled || err?.name === "AbortError") return;
//           lastError = err;
//         }
//         await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
//       }

//       if (cancelled) return;

//       if (locations && (locations.length || !treeCacheRef.current[hierarchy]?.length)) {
//         treeCacheRef.current[hierarchy] = locations;
//         setTree(locations);

//         setSelected((previous) => {
//           const countryLevel = HIERARCHY_CONFIG[hierarchy]?.levels.find(
//             (level) => level.name === "country"
//           );
//           if (!countryLevel) return previous;
//           const indiaExists = locations.some(
//             (item) =>
//               String(item?.[countryLevel.field] || "").trim().toLowerCase() === "india"
//           );
//           if (!indiaExists) return previous;
//           return { ...previous, country: previous.country || DEFAULT_COUNTRY };
//         });
//       } else if (lastError) {
//         console.error("LOCATIONS API ERROR:", lastError);
//         setError(
//           treeCacheRef.current[hierarchy]?.length
//             ? ""
//             : lastError?.message || "Unable to fetch filter locations."
//         );
//       }

//       setLoading(false);
//     };

//     fetchLocations();

//     return () => {
//       cancelled = true;
//       controller.abort();
//     };
//   }, [hierarchy]);

//   /*
//    * Restrict the tree according to the customer's/admin's
//    * locked hierarchy.
//    */
//   const filteredTree = useMemo(() => {
//     if (!Array.isArray(tree) || tree.length === 0) return [];

//     const activeLocks = levels
//       .map((level) => ({
//         field: level.field,
//         value: lockedValues?.[level.name],
//       }))
//       .filter(
//         ({ value }) =>
//           value !== undefined &&
//           value !== null &&
//           String(value).trim() !== ""
//       );

//     if (activeLocks.length === 0) return tree;

//     const pruneNode = (node) => {
//       if (Array.isArray(node)) {
//         return node.map(pruneNode).filter((item) => item !== null);
//       }

//       if (!node || typeof node !== "object") return node;

//       for (const { field, value } of activeLocks) {
//         if (
//           Object.prototype.hasOwnProperty.call(node, field) &&
//           String(node[field] ?? "").trim() !== String(value).trim()
//         ) {
//           return null;
//         }
//       }

//       const result = {};
//       for (const [key, value] of Object.entries(node)) {
//         if (Array.isArray(value)) {
//           result[key] = value.map(pruneNode).filter((item) => item !== null);
//         } else if (value && typeof value === "object") {
//           const pruned = pruneNode(value);
//           result[key] = pruned === null ? {} : pruned;
//         } else {
//           result[key] = value;
//         }
//       }
//       return result;
//     };

//     return tree.map(pruneNode).filter((item) => item !== null);
//   }, [tree, levels, JSON.stringify(lockedValues)]);

//   const optionsByLevel = useMemo(() => {
//     const result = {};
//     let current = filteredTree;

//     if (hierarchy === "GEOGRAPHICAL") {
//       const country = (filteredTree || []).find(
//         (node) => String(node?.country_name || "") === String(selected.country || DEFAULT_COUNTRY)
//       ) || (filteredTree || [])[0];
//       result.country = country ? [country.country_name].filter(Boolean) : [];
//       const state = (country?.states || []).find(
//         (node) => String(node?.state_name || "") === String(selected.state || "")
//       );
//       result.state = (country?.states || []).map((node) => node.state_name).filter(Boolean);
//       result.district = (state?.districts || []).map((node) => node.district_name).filter(Boolean);
//       const district = (state?.districts || []).find(
//         (node) => String(node?.district_name || "") === String(selected.district || "")
//       );
//       result.taluka = (district?.talukas || []).map((node) => node.taluka_name).filter(Boolean);
//       const taluka = (district?.talukas || []).find(
//         (node) => String(node?.taluka_name || "") === String(selected.taluka || "")
//       );
//       result.city = (taluka?.cities || []).map((node) => node.city_name).filter(Boolean);

//       const directBranches = Array.isArray(taluka?.branches) ? taluka.branches : [];
//       const selectedCity = (taluka?.cities || []).find(
//         (node) => String(node?.city_name || "") === String(selected.city || "")
//       );
//       const cityBranches = Array.isArray(selectedCity?.branches) ? selectedCity.branches : [];
//       const branches = selected.city ? cityBranches : [...directBranches, ...cityBranches];
//       result.branch = branches.map((node) => node.branch_name).filter(Boolean);

//       const branch = branches.find(
//         (node) => String(node?.branch_name || "") === String(selected.branch || "")
//       ) || findGeographicalBranch(filteredTree, selected);

//       let physicalNodes = branch ? [branch] : [];
//       for (const level of levels) {
//         if (["country", "state", "district", "taluka", "city", "branch", "device"].includes(level.name)) continue;
//         const key = level.name === "building" ? "buildings" :
//           level.name === "floor" ? "floors" : "rooms";
//         const values = physicalNodes.flatMap((node) => Array.isArray(node?.[key]) ? node[key] : []);
//         result[level.name] = values.map((node) => node?.[level.field]).filter(Boolean);
//         const chosen = values.find((node) => String(node?.[level.field] || "") === String(selected[level.name] || ""));
//         physicalNodes = chosen ? [chosen] : [];
//       }

//       const devices = getDevicesForSelection(branch, selected);
//       result.device = devices.map((device) => ({
//         value: getDeviceId(device),
//         label: getDeviceName(device),
//         ac_id: device?.ac_id || (typeof device === "string" ? device : ""),
//       }));
//       return result;
//     }

//     // Zonal: traverse the selected Zone's own configured child-key chain.
//     levels.forEach((level) => {
//       const values = [];
//       const seen = new Set();
//       (current || []).forEach((item) => {
//         const value = item?.[level.field];
//         if (value !== undefined && value !== null && String(value).trim() && !seen.has(String(value))) {
//           seen.add(String(value));
//           values.push(String(value));
//         }
//       });
//       result[level.name] = values;
//       const selectedValue = selected[level.name];
//       if (!selectedValue || !level.childrenKey) {
//         current = [];
//         return;
//       }
//       const match = (current || []).find(
//         (item) => String(item?.[level.field] || "") === String(selectedValue)
//       );
//       current = Array.isArray(match?.[level.childrenKey]) ? match[level.childrenKey] : [];
//     });

//     const branchIndex = levels.findIndex((level) => level.name === "branch");
//     const branch = findZonalBranch(filteredTree, selected, levels.slice(0, branchIndex + 1));
//     const devices = getDevicesForSelection(branch, selected);
//     result.device = devices.map((device) => ({
//       value: getDeviceId(device),
//       label: getDeviceName(device),
//       ac_id: device?.ac_id || (typeof device === "string" ? device : ""),
//     }));
//     return result;
//   }, [filteredTree, levels, selected, hierarchy]);

//   useEffect(() => {
//     if (loading || !tree.length) return;

//     setSelected((previous) => {
//       const next = { ...previous };
//       let changed = false;

//       for (const name of ["building", "floor", "room"]) {
//         if (next[name] && !levels.some((level) => level.name === name)) {
//           next[name] = "";
//           changed = true;
//         }
//       }

//       for (const level of levels) {
//         const currentValue = String(
//           next[level.name] || ""
//         ).trim();

//         const options = optionsByLevel[level.name] || [];

//         if (!currentValue) continue;

//         const matchedOption = options.find((option) => {
//           const optionValue =
//             typeof option === "object" && option !== null
//               ? option.value
//               : option;

//           return (
//             String(optionValue ?? "").trim().toLowerCase() ===
//             currentValue.toLowerCase()
//           );
//         });

//         if (matchedOption) {
//           const matchedValue =
//             typeof matchedOption === "object" &&
//             matchedOption !== null
//               ? matchedOption.value
//               : matchedOption;

//           if (String(matchedValue) !== currentValue) {
//             next[level.name] = String(matchedValue);
//             changed = true;
//           }
//         } else {
//           next[level.name] = "";
//           changed = true;
//         }
//       }

//       return changed ? next : previous;
//     });
//   }, [loading, tree, levels, optionsByLevel]);

//   useEffect(() => {
//     const deviceId = selected.device || "";
//     const selectedDevice = (optionsByLevel.device || []).find(
//       (option) => String(option?.value || "") === String(deviceId)
//     );
//     const acId = selectedDevice?.ac_id || "";

//     const nextFilters = {
//       hierarchy,
//       ...selected,
//       device: deviceId,
//       device_id: deviceId,
//       selectedDeviceId: deviceId,
//       ac_id: acId,
//       selectedAcId: acId,
//     };

//     onFilterChange?.(nextFilters);
//   }, [hierarchy, selected, optionsByLevel.device, onFilterChange]);
  
//   const changeHierarchy = (nextHierarchy) => {
//     if (!allowedKeys.includes(nextHierarchy)) {
//       return;
//     }
//     setHierarchy(nextHierarchy);
//     setSelected(
//       buildSelection(
//         null,
//         nextHierarchy,
//         lockedValues
//       )
//     );
//     setError("");
//   };

//   const changeLevel = (levelName, value) => {
//     if (lockedValues?.[levelName]) {
//       return;
//     }

//     const index = levels.findIndex(
//       (level) => level.name === levelName
//     );
//     if (index === -1) 
//       return;
    
//     setSelected((previous) => {
//       const next = {
//         ...previous,
//         [levelName]: value,
//       };

//       for (
//         let i = index + 1;
//         i < levels.length;
//         i++
//       ) {
//         const child = levels[i];
//         next[child.name] =
//           lockedValues?.[child.name] || "";
//       }

//       const physicalOrder = ["building", "floor", "room"];
//       const physicalIndex = physicalOrder.indexOf(levelName);
//       physicalOrder.forEach((name, i) => {
//         if (levelName !== "device" && (physicalIndex === -1 || i > physicalIndex)) {
//           next[name] = lockedValues?.[name] || "";
//         }
//       });

//       return next;
//     });
//   };

//   const reset = () => {
//     setSelected(
//       buildSelection(
//         null,
//         hierarchy,
//         lockedValues
//       )
//     );

//     setError("");
//     onReset?.();
//   };

//   return (
//     <div
//       className="filter-dashboard"
//       style={{
//         display: "flex",
//         alignItems: "center",
//         gap: "10px",
//         padding: "12px 15px",
//         background: "#ffffff",
//         border: "1px solid #e1e8f0",
//         borderRadius: "8px",
//         flexWrap: "wrap",
//       }}
//     >
//       {/* Hierarchy Toggle */}
//       {showHierarchyToggle && (
//         <div
//           style={{
//             display: "flex",
//             border: "1px solid #d1d5db",
//             borderRadius: "6px",
//             overflow: "hidden",
//             height: "35px",
//           }}
//         >
//           {allowedKeys.map((key) => {
//             const active = hierarchy === key;

//             return (
//               <button
//                 key={key}
//                 type="button"
//                 onClick={() => changeHierarchy(key)}
//                 style={{
//                   padding: "0 14px",
//                   border: "none",
//                   background: active
//                     ? "#2563eb"
//                     : "#ffffff",
//                   color: active
//                     ? "#ffffff"
//                     : "#374151",
//                   cursor: "pointer",
//                   fontSize: "12px",
//                   fontWeight: active ? 600 : 500,
//                 }}
//               >
//                 {HIERARCHY_CONFIG[key].label}
//               </button>
//             );
//           })}
//         </div>
//       )}

//       {/* Dashboard Action Buttons - LEFT SIDE */}
//       {/* {actions && (
//           <div className="filter-dashboard-actions">
//               {actions}
//           </div>
//       )} */}

//       {/* Hierarchy Dropdowns */}
//       {levels.map((level, index) => {
//         const locked = lockedValues?.[level.name];
//         const parent = index > 0 ? levels[index - 1] : null;
//         const isDevice = level.name === "device";

//         const geographicalBranchWithoutCity =
//           hierarchy === "GEOGRAPHICAL" &&
//           level.name === "branch" &&
//           Boolean(selected.taluka);
//         const disabled =
//           Boolean(locked) ||
//           loading ||
//           (isDevice
//             ? !selected.branch
//             : index > 0 && !selected[parent.name] &&
//               !geographicalBranchWithoutCity);

//         const options = isDevice
//           ? optionsByLevel.device || []
//           : (optionsByLevel[level.name] || []).map((value) => ({
//               value: String(value),
//               label: String(value),
//             }));

//         const deviceCount = (optionsByLevel.device || []).length;

//         return (
//           <select
//             key={level.name}
//             value={selected[level.name] || ""}
//             disabled={disabled}
//             className="filter-dropdown"
//             onChange={(event) =>
//               changeLevel(level.name, event.target.value)
//             }
//           >
//             {/* 1. "All" is now the first option and the default */}
//             <option value="">
//               {loading ? "Loading..." : "All"}
//             </option>

//             {/* 2. "Select..." is now the second option (disabled) */}
//             {!loading && (
//               <option value="" disabled>
//                 {isDevice
//                   ? `Available ACs (${deviceCount})`
//                   : `Select ${level.label}`}
//               </option>
//             )}

//             {/* 3. The actual data options */}
//             {options.map((option) => (
//               <option
//                 key={option.value}
//                 value={option.value}
//               >
//                 {option.label}
//               </option>
//             ))}
//           </select>
//         );
//       })}

//       {/* Reset Button */}
//       <button
//         type="button"
//         onClick={reset}
//         style={{
//           height: "35px",
//           padding: "0 14px",
//           border: "1px solid #d1d5db",
//           borderRadius: "5px",
//           background: "#ffffff",
//           cursor: "pointer",
//           fontSize: "12px",
//         }}
//       >
//         Reset
//       </button>

//       {/* Dashboard Action Buttons */}
//       {actions && (
//         <div className="filter-dashboard-actions">
//           {actions}
//         </div>
//       )}

//       {/* Error */}
//       {error && (
//         <span style={{ color: "#c0392b", fontSize: "12px", }} >
//           {error}
//         </span>
//       )}
//     </div>
//   );
// };

// export default FilterDashboard;



import React, { useEffect, useMemo, useRef, useState } from "react";

// const API_ROOT =
//   (import.meta.env.VITE_API_BASE_URL ||
//     `http://${window.location.hostname}:8000/api`).replace(/\/$/, "");
// const API_BASE = `${API_ROOT}/v1/filters/locations/`;

// const API_BASE = import.meta.env.VITE_API_BASE_URL;

const API_ROOT =
    (import.meta.env.VITE_API_BASE_URL ||
        "http://localhost:8000/api").replace(/\/$/, "");

const API_BASE =
    `${API_ROOT}/v1/filters/locations/`;


const DEFAULT_COUNTRY = "India";

export const HIERARCHY_CONFIG = {
  GEOGRAPHICAL: {
    label: "Geographical",
    levels: [
      {
        name: "country",
        label: "Country",
        field: "country_name",
        childrenKey: "states",
      },
      {
        name: "state",
        label: "State",
        field: "state_name",
        childrenKey: "districts",
      },
      {
        name: "district",
        label: "District",
        field: "district_name",
        childrenKey: "talukas",
      },
      {
        name: "taluka",
        label: "Taluka",
        field: "taluka_name",
        // childrenKey: "cities",
        childrenKey: "branches",
      },
      // {
      //   name: "city",
      //   label: "City",
      //   field: "city_name",
      //   childrenKey: "branches",
      // },
      {
        name: "branch",
        label: "Branch",
        field: "branch_name",
        childrenKey: "devices",
      },
      {
        name: "device",
        label: "Available Devices",
        field: "device_name",
        childrenKey: null,
      },
    ],
  },

  ZONAL: {
    label: "Zonal",
    levels: [
      {
        name: "country",
        label: "Country",
        field: "country_name",
        childrenKey: "zones",
      },
      {
        name: "zone",
        label: "Zone",
        field: "zone_name",
        childrenKey: "circles",
      },
      {
        name: "circle",
        label: "Circle",
        field: "circle_name",
        childrenKey: "regions",
      },
      {
        name: "region",
        label: "Region",
        field: "region_name",
        childrenKey: "divisions",
      },
      {
        name: "division",
        label: "Division",
        field: "division_name",
        childrenKey: "branches",
      },
      {
        name: "branch",
        label: "Branch",
        field: "branch_name",
        childrenKey: "devices",
      },
      {
        name: "device",
        label: "Available Devices",
        field: "device_name",
        childrenKey: null,
      },
    ],
  },
};


const ZONAL_LEVEL_META = {
  zone: { field: "zone_name", label: "Zone" },
  circle: { field: "circle_name", label: "Circle" },
  region: { field: "region_name", label: "Region" },
  division: { field: "division_name", label: "Division" },
  branch: { field: "branch_name", label: "Branch" },
  building: { field: "building_name", label: "Building" },
  floor: { field: "floor_name", label: "Floor" },
  room: { field: "room_name", label: "Room" },
};

const ZONAL_CHILD_KEYS = {
  zone: "zones", circle: "circles", region: "regions", division: "divisions",
  branch: "branches", building: "buildings", floor: "floors", room: "rooms",
};

const buildZonalFilterLevels = (config) => {
  const configured = Array.isArray(config?.levels) ? config.levels : [];
  const allowed = configured.filter((name) => ZONAL_LEVEL_META[name]);
  const selected = allowed.length ? allowed : ["zone", "circle", "region", "division", "branch"];
  const names = config?.labels || config?.level_names || config?.display_names || config?.levelNames || {};
  const chain = selected[0] === "zone" ? selected : ["zone", ...selected.filter((name) => name !== "zone")];
  const levels = [{ name: "country", label: "Country", field: "country_name", childrenKey: "zones" }];

  chain.forEach((name, index) => {
    const next = chain[index + 1];
    let childrenKey = next ? ZONAL_CHILD_KEYS[next] : "devices";
    // Physical nodes are stored under their actual parent collections.
    if (name === "branch" && next === "building") childrenKey = "buildings";
    if (name === "branch" && next === "floor") childrenKey = "floors";
    if (name === "building" && next === "floor") childrenKey = "floors";
    if (name === "floor" && next === "room") childrenKey = "rooms";
    levels.push({
      name,
      field: ZONAL_LEVEL_META[name].field,
      childrenKey,
      label: typeof names[name] === "string" && names[name].trim()
        ? names[name].trim() : ZONAL_LEVEL_META[name].label,
    });
  });
  levels.push({ name: "device", label: "Available ACs", field: "device_name", childrenKey: null });
  return levels;
};


const getDeviceId = (device) => {
  if (typeof device === "string") return device.trim();

  // Match Trends: telemetry rows are keyed by AC ID, not the 3TP UUID.
  return (
    device?.ac_id ||
    device?.device_id ||
    device?.id ||
    device?.tpt_device_id ||
    device?.thingsboard_device_id ||
    device?.thingsboard_id ||
    device?.device_uuid ||
    device?.uuid ||
    ""
  );
};

const getDeviceName = (device) => {
  if (typeof device === "string") return device;

  return (
    device?.device_name ||
    device?.name ||
    device?.ac_id ||
    device?.label ||
    getDeviceId(device) ||
    "Unnamed device"
  );
};

const getDevicesFromBranch = (branch) => {
  if (!branch) return [];

  // Prefer direct branch AC assignments. Older trees may keep ACs nested
  // beneath site nodes, so read site.devices as a compatibility fallback.
  const candidates = [
    ...(Array.isArray(branch.devices) ? branch.devices : []),
    ...(Array.isArray(branch.sites)
      ? branch.sites.flatMap((site) =>
          Array.isArray(site?.devices)
            ? site.devices
            : (site?.ac_id || site?.device_id)
              ? [site]
              : []
        )
      : []),
  ];
  const seen = new Set();

  return candidates.filter((device) => {
    const id = getDeviceId(device);
    if (!id || seen.has(String(id))) return false;
    seen.add(String(id));
    return true;
  });
};



// Devices for the deepest Building / Floor / Room the user has picked.
// Falls back to every AC in the branch when no physical level is selected.
const getDevicesForSelection = (branch, selected = {}) => {
  if (!branch) return [];
  const pick = (nodes, field, value) =>
    (Array.isArray(nodes) ? nodes : []).find(
      (node) => String(node?.[field] || "") === String(value)
    );
  const nodeDevices = (node) =>
    Array.isArray(node?.devices) ? node.devices : [];

  let node = branch;
  let narrowed = false;

  if (selected.building) {
    node = pick(branch.buildings, "building_name", selected.building);
    narrowed = true;
    if (!node) return [];
  }
  if (selected.floor) {
    const pool = narrowed
      ? node.floors
      : [
          ...(Array.isArray(branch.floors) ? branch.floors : []),
          ...(Array.isArray(branch.buildings) ? branch.buildings : []).flatMap(
            (b) => (Array.isArray(b?.floors) ? b.floors : [])
          ),
        ];
    node = pick(pool, "floor_name", selected.floor);
    narrowed = true;
    if (!node) return [];
  }
  if (selected.room) {
    node = pick(node?.rooms, "room_name", selected.room);
    narrowed = true;
    if (!node) return [];
  }

  return narrowed ? nodeDevices(node) : getDevicesFromBranch(branch);
};

const getAuthToken = () => {
  const keys = [
    "access_token",
    "accessToken",
    "token",
    "authToken",
    "jwt",
    "id_token",
  ];

  for (const storage of [localStorage, sessionStorage]) {
    for (const key of keys) {
      const value = storage.getItem(key);
      if (value) return value;
    }
  }

  return null;
};

const getAllowedHierarchies = (allowedHierarchies) => {
  if (!Array.isArray(allowedHierarchies)) {
    return Object.keys(HIERARCHY_CONFIG);
  }

  const valid = allowedHierarchies.filter(
    (key) => HIERARCHY_CONFIG[key]
  );

  return valid.length
    ? valid
    : Object.keys(HIERARCHY_CONFIG);
};

const pickHierarchy = (preferred, allowedKeys) => {
  if (preferred && allowedKeys.includes(preferred)) {
    return preferred;
  }

  return allowedKeys[0];
};

const buildSelection = (
  value,
  hierarchy,
  lockedValues = {}
) => {
  const levels = HIERARCHY_CONFIG[hierarchy]?.levels || [];
  // Building / Floor / Room are added dynamically per branch, so they are not
  // part of the static config. Keep them so saved/restored filters survive.
  const physicalNames = ["building", "floor", "room"];
  const names = [
    ...levels.map((level) => level.name),
    ...physicalNames.filter((name) => !levels.some((level) => level.name === name)),
  ];

  return Object.fromEntries(
    names.map((name) => [
      name,
      String(
        lockedValues?.[name] ??
        value?.[name] ??
        (name === "country" ? DEFAULT_COUNTRY : "")
      ).trim(),
    ])
  );
};

const getPhysicalFilterLevels = (branch) => {
  if (!branch) return [];
  const buildings = Array.isArray(branch.buildings) ? branch.buildings : [];
  const directFloors = Array.isArray(branch.floors) ? branch.floors : [];
  const allFloors = [
    ...directFloors,
    ...buildings.flatMap((building) =>
      Array.isArray(building?.floors) ? building.floors : []
    ),
  ];
  const hasRooms = allFloors.some(
    (floor) => Array.isArray(floor?.rooms) && floor.rooms.length > 0
  );
  const physical = [];
  if (buildings.length) {
    physical.push({
      name: "building", label: "Building", field: "building_name",
      childrenKey: "floors",
    });
  }
  if (allFloors.length) {
    physical.push({
      name: "floor", label: "Floor", field: "floor_name",
      childrenKey: "rooms",
    });
  }
  if (hasRooms) {
    physical.push({
      name: "room", label: "Room", field: "room_name",
      childrenKey: null,
    });
  }
  return physical;
};

const findZonalBranch = (tree, selected, levels) => {
  const root = (tree || []).find(
    (node) => String(node?.country_name || "").toLowerCase() ===
      String(selected.country || DEFAULT_COUNTRY).toLowerCase()
  ) || (tree || [])[0];
  let nodes = root ? [root] : [];
  for (const level of levels || []) {
    if (level.name === "country") {
      // Descend from the country node into its zones before matching Zone.
      nodes = Array.isArray(root?.[level.childrenKey]) ? root[level.childrenKey] : [];
      continue;
    }
    const match = nodes.find(
      (node) => String(node?.[level.field] || "") === String(selected?.[level.name] || "")
    );
    if (!match) return null;
    if (level.name === "branch") return match;
    nodes = Array.isArray(match?.[level.childrenKey]) ? match[level.childrenKey] : [];
  }
  return null;
};

const findGeographicalBranch = (tree, selected) => {
  const country = (tree || []).find((n) =>
    String(n?.country_name || "").toLowerCase() === String(selected.country || DEFAULT_COUNTRY).toLowerCase()
  ) || (tree || [])[0];
  let states = country?.states || [];
  const state = states.find((n) => String(n?.state_name || "") === String(selected.state || ""));
  const district = (state?.districts || []).find((n) => String(n?.district_name || "") === String(selected.district || ""));
  const taluka = (district?.talukas || []).find((n) => String(n?.taluka_name || "") === String(selected.taluka || ""));
  if (!taluka) return null;

  const directBranches = Array.isArray(taluka.branches) ? taluka.branches : [];
  const cities = Array.isArray(taluka.cities) ? taluka.cities : [];
  const selectedCity = cities.find(
    (n) => String(n?.city_name || "") === String(selected.city || "")
  );
  const cityBranches = selected.city
    ? (selectedCity?.branches || [])
    : cities.flatMap((city) => Array.isArray(city?.branches) ? city.branches : []);
  const branches = [...directBranches, ...cityBranches];
  return branches.find(
    (n) => String(n?.branch_name || "") === String(selected.branch || "")
  ) || null;
};

const FilterDashboard = ({
  initialValue = null,
  restoreVersion = 0,
  allowedHierarchies,
  zonalHierarchyConfig = null,
  lockedValues = {},
  filters = {},
  onFilterChange,
  onReset,
  actions,
}) => {
  const allowedKeys = useMemo(
    () => getAllowedHierarchies(allowedHierarchies),
    [allowedHierarchies]
  );

  const allowedSignature = allowedKeys.join("|");
  const [filtersReady, setFiltersReady] = useState(false);
  // true while a change made by the user (dropdown / hierarchy) is being reported
  const userEditRef = useRef(false);
  const initialHierarchy = pickHierarchy(
    initialValue?.hierarchy,
    allowedKeys
  );

  const [hierarchy, setHierarchy] =
    useState(initialHierarchy);

  const [tree, setTree] = useState([]);

  const [selected, setSelected] = useState(() =>
    buildSelection(
      initialValue,
      initialHierarchy,
      lockedValues
    )
  );

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const selectedZoneConfig = useMemo(() => {
    if (hierarchy !== "ZONAL" || !selected?.zone) return null;
    const root = tree.find((node) => String(node?.country_name || "") === DEFAULT_COUNTRY) || tree[0];
    const zone = (root?.zones || []).find((node) =>
      String(node?.zone_name || "") === String(selected.zone)
    );
    return zone?.hierarchy_config || zonalHierarchyConfig;
  }, [hierarchy, tree, selected?.zone, zonalHierarchyConfig]);

  const levels = useMemo(() => {
    if (hierarchy === "ZONAL") {
      const configured = buildZonalFilterLevels(selectedZoneConfig || zonalHierarchyConfig);
      const branchIndex = configured.findIndex((level) => level.name === "branch");
      const branch = findZonalBranch(tree, selected, configured);
      const physical = getPhysicalFilterLevels(branch);
      // Physical location nodes are stored under branch.buildings / branch.floors,
      // even when the customer's organisational hierarchy ends at "branch".
      const branchChildrenKey = Array.isArray(branch?.buildings) && branch.buildings.length
        ? "buildings"
        : (Array.isArray(branch?.floors) && branch.floors.length ? "floors" : "devices");
      const prefix = branchIndex >= 0
        ? configured.slice(0, branchIndex + 1).map((level) =>
            level.name === "branch"
              ? { ...level, childrenKey: branchChildrenKey }
              : level
          )
        : configured;
      return [...prefix, ...physical, {
        name: "device", label: "Available ACs", field: "device_name", childrenKey: null,
      }];
    }

    if (hierarchy === "GEOGRAPHICAL") {
      const base = HIERARCHY_CONFIG.GEOGRAPHICAL.levels;
      const branchIndex = base.findIndex((level) => level.name === "branch");
      const branch = findGeographicalBranch(tree, selected);
      const physical = [
        ...getPhysicalFilterLevels(branch),
        { name: "device", label: "Available ACs", field: "device_name", childrenKey: null },
      ];
      const buildings = Array.isArray(branch?.buildings) ? branch.buildings : [];
      const allFloors = [
        ...(Array.isArray(branch?.floors) ? branch.floors : []),
        ...buildings.flatMap((building) => Array.isArray(building?.floors) ? building.floors : []),
      ];
      const prefix = base.slice(0, branchIndex + 1).map((level) =>
        level.name === "branch"
          ? { ...level, childrenKey: buildings.length ? "buildings" : (allFloors.length ? "floors" : "devices") }
          : level
      );
      return [...prefix, ...physical];
    }

    return HIERARCHY_CONFIG[hierarchy]?.levels || [];
  }, [hierarchy, selectedZoneConfig, zonalHierarchyConfig, tree, selected]);

  const showHierarchyToggle = allowedKeys.length > 1;

  /*
   * Keep hierarchy and selected values synchronized
   * when customer/admin account or saved filters change.
   */
  useEffect(() => {
    const nextHierarchy = pickHierarchy(
      initialValue?.hierarchy,
      allowedKeys
    );

    const nextSelection = buildSelection(
      initialValue,
      nextHierarchy,
      lockedValues
    );

    setHierarchy((previous) =>
      previous === nextHierarchy ? previous : nextHierarchy
    );

    setSelected((previous) =>
      JSON.stringify(previous) === JSON.stringify(nextSelection)
        ? previous
        : nextSelection
    );
  }, [
    restoreVersion,
    allowedSignature,
    JSON.stringify(lockedValues),
  ]);

  /*
   * Fetch locations for the selected hierarchy.
   *
   * - Refetches only when the hierarchy changes (the tree itself does not
   *   depend on the zonal display config, which loads a moment later).
   * - Never wipes a tree that is already on screen: while refreshing or when a
   *   request fails, the previous tree keeps the dropdowns populated.
   * - Stale / aborted responses are ignored, so a slow older request cannot
   *   overwrite a newer one.
   */
  const treeCacheRef = useRef({});

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const cached = treeCacheRef.current[hierarchy];
    if (Array.isArray(cached) && cached.length) {
      setTree(cached);
    } else {
      setTree([]);
    }

    const request = async () => {
      const token = getAuthToken();
      const headers = { Accept: "application/json" };
      if (token) {
        headers.Authorization = token.startsWith("Token ") ? token : `Token ${token}`;
      }
      const url = `${API_BASE}?hierarchy=${encodeURIComponent(hierarchy)}`;
      const response = await fetch(url, {
        method: "GET",
        headers,
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      return Array.isArray(result?.data) ? result.data : [];
    };

    const fetchLocations = async () => {
      setLoading(!(Array.isArray(cached) && cached.length));
      setError("");

      let locations = null;
      let lastError = null;

      for (let attempt = 0; attempt < 3 && !cancelled; attempt++) {
        try {
          const data = await request();
          if (cancelled) return;
          if (data.length || attempt === 2) {
            locations = data;
            lastError = null;
            break;
          }
        } catch (err) {
          if (cancelled || err?.name === "AbortError") return;
          lastError = err;
        }
        await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
      }

      if (cancelled) return;

      if (locations && (locations.length || !treeCacheRef.current[hierarchy]?.length)) {
        treeCacheRef.current[hierarchy] = locations;
        setTree(locations);

        setSelected((previous) => {
          const countryLevel = HIERARCHY_CONFIG[hierarchy]?.levels.find(
            (level) => level.name === "country"
          );
          if (!countryLevel) return previous;
          const indiaExists = locations.some(
            (item) =>
              String(item?.[countryLevel.field] || "").trim().toLowerCase() === "india"
          );
          if (!indiaExists) return previous;
          return { ...previous, country: previous.country || DEFAULT_COUNTRY };
        });
      } else if (lastError) {
        console.error("LOCATIONS API ERROR:", lastError);
        setError(
          treeCacheRef.current[hierarchy]?.length
            ? ""
            : lastError?.message || "Unable to fetch filter locations."
        );
      }

      setLoading(false);
    };

    fetchLocations();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [hierarchy]);

  /*
   * Restrict the tree according to the customer's/admin's
   * locked hierarchy.
   */
  const filteredTree = useMemo(() => {
    if (!Array.isArray(tree) || tree.length === 0) return [];

    const activeLocks = levels
      .map((level) => ({
        field: level.field,
        value: lockedValues?.[level.name],
      }))
      .filter(
        ({ value }) =>
          value !== undefined &&
          value !== null &&
          String(value).trim() !== ""
      );

    if (activeLocks.length === 0) return tree;

    const pruneNode = (node) => {
      if (Array.isArray(node)) {
        return node.map(pruneNode).filter((item) => item !== null);
      }

      if (!node || typeof node !== "object") return node;

      for (const { field, value } of activeLocks) {
        if (
          Object.prototype.hasOwnProperty.call(node, field) &&
          String(node[field] ?? "").trim() !== String(value).trim()
        ) {
          return null;
        }
      }

      const result = {};
      for (const [key, value] of Object.entries(node)) {
        if (Array.isArray(value)) {
          result[key] = value.map(pruneNode).filter((item) => item !== null);
        } else if (value && typeof value === "object") {
          const pruned = pruneNode(value);
          result[key] = pruned === null ? {} : pruned;
        } else {
          result[key] = value;
        }
      }
      return result;
    };

    return tree.map(pruneNode).filter((item) => item !== null);
  }, [tree, levels, JSON.stringify(lockedValues)]);

  const optionsByLevel = useMemo(() => {
    const result = {};
    let current = filteredTree;

    if (hierarchy === "GEOGRAPHICAL") {
      const country = (filteredTree || []).find(
        (node) => String(node?.country_name || "") === String(selected.country || DEFAULT_COUNTRY)
      ) || (filteredTree || [])[0];
      result.country = country ? [country.country_name].filter(Boolean) : [];
      const state = (country?.states || []).find(
        (node) => String(node?.state_name || "") === String(selected.state || "")
      );
      result.state = (country?.states || []).map((node) => node.state_name).filter(Boolean);
      result.district = (state?.districts || []).map((node) => node.district_name).filter(Boolean);
      const district = (state?.districts || []).find(
        (node) => String(node?.district_name || "") === String(selected.district || "")
      );
      result.taluka = (district?.talukas || []).map((node) => node.taluka_name).filter(Boolean);
      const taluka = (district?.talukas || []).find(
        (node) => String(node?.taluka_name || "") === String(selected.taluka || "")
      );
      result.city = (taluka?.cities || []).map((node) => node.city_name).filter(Boolean);

      const directBranches = Array.isArray(taluka?.branches) ? taluka.branches : [];
      const selectedCity = (taluka?.cities || []).find(
        (node) => String(node?.city_name || "") === String(selected.city || "")
      );
      const cityBranches = Array.isArray(selectedCity?.branches) ? selectedCity.branches : [];
      const branches = selected.city ? cityBranches : [...directBranches, ...cityBranches];
      result.branch = branches.map((node) => node.branch_name).filter(Boolean);

      const branch = branches.find(
        (node) => String(node?.branch_name || "") === String(selected.branch || "")
      ) || findGeographicalBranch(filteredTree, selected);

      let physicalNodes = branch ? [branch] : [];
      for (const level of levels) {
        if (["country", "state", "district", "taluka", "city", "branch", "device"].includes(level.name)) continue;
        const key = level.name === "building" ? "buildings" :
          level.name === "floor" ? "floors" : "rooms";
        const values = physicalNodes.flatMap((node) => Array.isArray(node?.[key]) ? node[key] : []);
        result[level.name] = values.map((node) => node?.[level.field]).filter(Boolean);
        const chosen = values.find((node) => String(node?.[level.field] || "") === String(selected[level.name] || ""));
        physicalNodes = chosen ? [chosen] : [];
      }

      const devices = getDevicesForSelection(branch, selected);
      result.device = devices.map((device) => ({
        value: getDeviceId(device),
        label: getDeviceName(device),
        ac_id: device?.ac_id || (typeof device === "string" ? device : ""),
      }));
      return result;
    }

    // Zonal: traverse the selected Zone's own configured child-key chain.
    levels.forEach((level) => {
      const values = [];
      const seen = new Set();
      (current || []).forEach((item) => {
        const value = item?.[level.field];
        if (value !== undefined && value !== null && String(value).trim() && !seen.has(String(value))) {
          seen.add(String(value));
          values.push(String(value));
        }
      });
      result[level.name] = values;
      const selectedValue = selected[level.name];
      if (!selectedValue || !level.childrenKey) {
        current = [];
        return;
      }
      const match = (current || []).find(
        (item) => String(item?.[level.field] || "") === String(selectedValue)
      );
      current = Array.isArray(match?.[level.childrenKey]) ? match[level.childrenKey] : [];
    });

    const branchIndex = levels.findIndex((level) => level.name === "branch");
    const branch = findZonalBranch(filteredTree, selected, levels.slice(0, branchIndex + 1));
    const devices = getDevicesForSelection(branch, selected);
    result.device = devices.map((device) => ({
      value: getDeviceId(device),
      label: getDeviceName(device),
      ac_id: device?.ac_id || (typeof device === "string" ? device : ""),
    }));
    return result;
  }, [filteredTree, levels, selected, hierarchy]);

  useEffect(() => {
    if (loading || !tree.length) return;

    setSelected((previous) => {
      const next = { ...previous };
      let changed = false;

      for (const name of ["building", "floor", "room"]) {
        if (next[name] && !levels.some((level) => level.name === name)) {
          next[name] = "";
          changed = true;
        }
      }

      for (const level of levels) {
        const currentValue = String(
          next[level.name] || ""
        ).trim();

        const options = optionsByLevel[level.name] || [];

        if (!currentValue) continue;

        const matchedOption = options.find((option) => {
          const optionValue =
            typeof option === "object" && option !== null
              ? option.value
              : option;

          return (
            String(optionValue ?? "").trim().toLowerCase() ===
            currentValue.toLowerCase()
          );
        });

        if (matchedOption) {
          const matchedValue =
            typeof matchedOption === "object" &&
            matchedOption !== null
              ? matchedOption.value
              : matchedOption;

          if (String(matchedValue) !== currentValue) {
            next[level.name] = String(matchedValue);
            changed = true;
          }
        } else {
          next[level.name] = "";
          changed = true;
        }
      }

      return changed ? next : previous;
    });
  }, [loading, tree, levels, optionsByLevel]);

  useEffect(() => {
    const deviceId = selected.device || "";
    const selectedDevice = (optionsByLevel.device || []).find(
      (option) => String(option?.value || "") === String(deviceId)
    );
    const acId = selectedDevice?.ac_id || "";

    const nextFilters = {
      hierarchy,
      ...selected,
      device: deviceId,
      device_id: deviceId,
      selectedDeviceId: deviceId,
      ac_id: acId,
      selectedAcId: acId,
    };

    // 2nd argument tells the parent whether the user caused this change
    // (parents that ignore it keep the old behaviour).
    const userInitiated = userEditRef.current;
    userEditRef.current = false;
    onFilterChange?.(nextFilters, { userInitiated });
  }, [hierarchy, selected, optionsByLevel.device, onFilterChange]);
  
  const changeHierarchy = (nextHierarchy) => {
    if (!allowedKeys.includes(nextHierarchy)) {
      return;
    }
    userEditRef.current = true;
    setHierarchy(nextHierarchy);
    setSelected(
      buildSelection(
        null,
        nextHierarchy,
        lockedValues
      )
    );
    setError("");
  };

  const changeLevel = (levelName, value) => {
    if (lockedValues?.[levelName]) {
      return;
    }

    const index = levels.findIndex(
      (level) => level.name === levelName
    );
    if (index === -1) 
      return;
    
    userEditRef.current = true;
    setSelected((previous) => {
      const next = {
        ...previous,
        [levelName]: value,
      };

      for (
        let i = index + 1;
        i < levels.length;
        i++
      ) {
        const child = levels[i];
        next[child.name] =
          lockedValues?.[child.name] || "";
      }

      const physicalOrder = ["building", "floor", "room"];
      const physicalIndex = physicalOrder.indexOf(levelName);
      physicalOrder.forEach((name, i) => {
        if (levelName !== "device" && (physicalIndex === -1 || i > physicalIndex)) {
          next[name] = lockedValues?.[name] || "";
        }
      });

      return next;
    });
  };

  const reset = () => {
    setSelected(
      buildSelection(
        null,
        hierarchy,
        lockedValues
      )
    );

    setError("");
    onReset?.();
  };

  return (
    <div
      className="filter-dashboard"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "12px 15px",
        background: "#ffffff",
        border: "1px solid #e1e8f0",
        borderRadius: "8px",
        flexWrap: "wrap",
      }}
    >
      {/* Hierarchy Toggle */}
      {showHierarchyToggle && (
        <div
          style={{
            display: "flex",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            overflow: "hidden",
            height: "35px",
          }}
        >
          {allowedKeys.map((key) => {
            const active = hierarchy === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => changeHierarchy(key)}
                style={{
                  padding: "0 14px",
                  border: "none",
                  background: active
                    ? "#2563eb"
                    : "#ffffff",
                  color: active
                    ? "#ffffff"
                    : "#374151",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: active ? 600 : 500,
                }}
              >
                {HIERARCHY_CONFIG[key].label}
              </button>
            );
          })}
        </div>
      )}

      {/* Dashboard Action Buttons - LEFT SIDE */}
      {/* {actions && (
          <div className="filter-dashboard-actions">
              {actions}
          </div>
      )} */}

      {/* Hierarchy Dropdowns */}
      {levels.map((level, index) => {
        const locked = lockedValues?.[level.name];
        const parent = index > 0 ? levels[index - 1] : null;
        const isDevice = level.name === "device";

        const geographicalBranchWithoutCity =
          hierarchy === "GEOGRAPHICAL" &&
          level.name === "branch" &&
          Boolean(selected.taluka);
        const disabled =
          Boolean(locked) ||
          loading ||
          (isDevice
            ? !selected.branch
            : index > 0 && !selected[parent.name] &&
              !geographicalBranchWithoutCity);

        const options = isDevice
          ? optionsByLevel.device || []
          : (optionsByLevel[level.name] || []).map((value) => ({
              value: String(value),
              label: String(value),
            }));

        const deviceCount = (optionsByLevel.device || []).length;

        return (
          <select
            key={level.name}
            value={selected[level.name] || ""}
            disabled={disabled}
            className="filter-dropdown"
            onChange={(event) =>
              changeLevel(level.name, event.target.value)
            }
          >
            {/* 1. "All" is now the first option and the default */}
            <option value="">
              {loading ? "Loading..." : "All"}
            </option>

            {/* 2. "Select..." is now the second option (disabled) */}
            {!loading && (
              <option value="" disabled>
                {isDevice
                  ? `Available ACs (${deviceCount})`
                  : `Select ${level.label}`}
              </option>
            )}

            {/* 3. The actual data options */}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        );
      })}

      {/* Reset Button */}
      <button
        type="button"
        onClick={reset}
        style={{
          height: "35px",
          padding: "0 14px",
          border: "1px solid #d1d5db",
          borderRadius: "5px",
          background: "#ffffff",
          cursor: "pointer",
          fontSize: "12px",
        }}
      >
        Reset
      </button>

      {/* Dashboard Action Buttons */}
      {actions && (
        <div className="filter-dashboard-actions">
          {actions}
        </div>
      )}

      {/* Error */}
      {error && (
        <span style={{ color: "#c0392b", fontSize: "12px", }} >
          {error}
        </span>
      )}
    </div>
  );
};

export default FilterDashboard;