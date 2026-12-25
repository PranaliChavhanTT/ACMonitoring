
// // import React, { useEffect, useMemo, useState } from "react";
// // import { geoBounds } from "d3-geo";
// // import {
// //     ComposableMap,
// //     Geographies,
// //     Geography,
// //     Marker,
// // } from "react-simple-maps";

// // import { ZONE_STATES, ALL_STATES, ZONE_COLORS } from "./mapConfig";
// // import "./EnergyMap.css";

// // const INDIA_GEO_URL = "/maps/india-states.json";

// // // ============================================================
// // // NAME NORMALIZATION
// // // ============================================================

// // const ALIASES = {
// //     orissa: "odisha",
// //     pondicherry: "puducherry",
// //     "daman and diu": "dadra and nagar haveli and daman and diu",
// //     "daman & diu": "dadra and nagar haveli and daman and diu",
// //     "dadra and nagar haveli": "dadra and nagar haveli and daman and diu",
// //     "dadra nagar haveli": "dadra and nagar haveli and daman and diu",
// //     daman: "dadra and nagar haveli and daman and diu",
// //     diu: "dadra and nagar haveli and daman and diu",
// //     uttaranchal: "uttarakhand",
// //     "jammu & kashmir": "jammu and kashmir",
// // };

// // const normalizeName = (value) => {
// //     if (!value) return "";

// //     const name = String(value)
// //         .trim()
// //         .toLowerCase()
// //         .replace(/&/g, "and")
// //         .replace(/[.,]/g, "")
// //         .replace(/\s+/g, " ");

// //     return ALIASES[name] || name;
// // };

// // // ============================================================
// // // DATA ACCESSORS
// // // ============================================================

// // const getStateNameFromGeo = (geo) => {
// //     const p = geo?.properties || {};
// //     return (
// //         p.name || p.NAME || p.NAME_1 ||
// //         p.st_nm || p.ST_NM ||
// //         p.state || p.State ||
// //         p.state_name || p.State_Name ||
// //         ""
// //     );
// // };

// // const getState = (item) =>
// //     item?.state || item?.State ||
// //     item?.state_name || item?.State_Name ||
// //     item?.st_nm || item?.ST_NM || "";

// // const getZone = (item) => {
// //     const apiZone =
// //         item?.zone || item?.Zone ||
// //         item?.zone_name || item?.Zone_Name || "";

// //     if (apiZone) return apiZone;

// //     const state = normalizeName(getState(item));

// //     for (const [zone, states] of Object.entries(ZONE_STATES)) {
// //         if (states.map(normalizeName).includes(state)) return zone;
// //     }

// //     return "";
// // };

// // const getCircle = (item) =>
// //     item?.circle || item?.Circle ||
// //     item?.circle_name || item?.Circle_Name || "";

// // const getCity = (item) =>
// //     item?.city || item?.City ||
// //     item?.city_name || item?.City_Name || "";

// // const getBranch = (item) =>
// //     item?.branch || item?.Branch ||
// //     item?.branch_name || item?.Branch_Name || "";

// // const getEnergy = (item) => {
// //     const value =
// //         item?.energy_consumption ?? item?.Energy_Consumption ??
// //         item?.energy ?? item?.Energy ??
// //         item?.kwh ?? item?.kWh ?? 0;

// //     const number = Number(value);
// //     return Number.isFinite(number) ? number : 0;
// // };

// // const getLatitude = (item) => {
// //     const value = item?.latitude ?? item?.Latitude ?? item?.lat ?? item?.Lat;
// //     const number = Number(value);
// //     return Number.isFinite(number) ? number : null;
// // };

// // const getLongitude = (item) => {
// //     const value =
// //         item?.longitude ?? item?.Longitude ??
// //         item?.lng ?? item?.lon ?? item?.Lon;

// //     const number = Number(value);
// //     return Number.isFinite(number) ? number : null;
// // };

// // const getZoneFromState = (stateName) => {
// //     const state = normalizeName(stateName);

// //     for (const [zone, states] of Object.entries(ZONE_STATES)) {
// //         if (states.map(normalizeName).includes(state)) return zone;
// //     }

// //     return "";
// // };

// // // ============================================================
// // // BLUE SHADES
// // // ============================================================

// // const generateBlueShades = (count) => {
// //     const colors = [
// //         "#BFDBFE", "#93C5FD", "#60A5FA", "#3B82F6",
// //         "#2563EB", "#1D4ED8", "#1557B0", "#0B3D91",
// //     ];

// //     if (count <= colors.length) return colors.slice(0, count);

// //     return Array.from({ length: count }, (_, index) => {
// //         const lightness = 75 - (index / Math.max(count - 1, 1)) * 50;
// //         return `hsl(215, 90%, ${lightness}%)`;
// //     });
// // };

// // // ============================================================
// // // ZONE KEY RESOLUTION
// // // Filters may pass either "ZN-N" or "Northern" — resolve both.
// // // ============================================================

// // const ZONE_NAME_TO_KEY = {
// //     northern: "ZN-N",
// //     central: "ZN-C",
// //     western: "ZN-W",
// //     eastern: "ZN-E",
// //     "north eastern": "ZN-NE",
// //     northeastern: "ZN-NE",
// //     southern: "ZN-S",
// // };

// // const resolveZoneKey = (zoneValue) => {
// //     if (!zoneValue) return "";

// //     const raw = String(zoneValue).trim();

// //     if (ZONE_STATES[raw]) return raw;
// //     if (ZONE_COLORS[raw]) return raw;

// //     const upper = raw.toUpperCase();
// //     if (ZONE_STATES[upper]) return upper;

// //     const lowered = raw.toLowerCase();
// //     if (ZONE_NAME_TO_KEY[lowered]) return ZONE_NAME_TO_KEY[lowered];

// //     return "";
// // };

// // // ============================================================
// // // PROJECTION HELPERS
// // // ============================================================

// // /**
// //  * Fit a geoMercator projection to a set of lat/lng points.
// //  * Used for city / branch levels where we don't need state polygons.
// //  */
// // const computeProjectionFromPoints = (points) => {
// //     const valid = (points || []).filter(
// //         (p) => p.latitude !== null && p.longitude !== null
// //     );

// //     if (valid.length === 0) return null;

// //     const lats = valid.map((p) => p.latitude);
// //     const lngs = valid.map((p) => p.longitude);

// //     const minLat = Math.min(...lats);
// //     const maxLat = Math.max(...lats);
// //     const minLng = Math.min(...lngs);
// //     const maxLng = Math.max(...lngs);

// //     const centerLat = (minLat + maxLat) / 2;
// //     const centerLng = (minLng + maxLng) / 2;

// //     const latSpan = Math.max(maxLat - minLat, 0.05);
// //     const lngSpan = Math.max(maxLng - minLng, 0.05);

// //     const lngScale = 25000 / lngSpan;
// //     const latScale =
// //         25000 / (latSpan / Math.cos((centerLat * Math.PI) / 180));

// //     const raw = Math.min(lngScale, latScale);
// //     const scale = Math.min(15000, Math.max(1500, raw));

// //     return { center: [centerLng, centerLat], scale };
// // };

// // /**
// //  * Fit a geoMercator projection to a geographic bounding box.
// //  *
// //  * `bounds` is [[minLng, minLat], [maxLng, maxLat]] as returned
// //  * by d3-geo's `geoBounds`.
// //  *
// //  * For geoMercator:
// //  *   - 1 radian of longitude  = `scale` pixels
// //  *   - 1 radian of latitude   ≈ `scale / cos(centerLat)` pixels
// //  *
// //  * So we solve for the scale that fits both axes inside the
// //  * available area (width/height minus padding) and take the
// //  * smaller one so nothing gets cropped.
// //  */
// // const computeProjectionFromBounds = (
// //     bounds,
// //     width = 800,
// //     height = 500,
// //     padding = 60
// // ) => {
// //     if (!bounds || !bounds[0] || !bounds[1]) return null;

// //     const [[minLng, minLat], [maxLng, maxLat]] = bounds;

// //     if (
// //         !Number.isFinite(minLng) ||
// //         !Number.isFinite(minLat) ||
// //         !Number.isFinite(maxLng) ||
// //         !Number.isFinite(maxLat)
// //     ) {
// //         return null;
// //     }

// //     const centerLng = (minLng + maxLng) / 2;
// //     const centerLat = (minLat + maxLat) / 2;

// //     const lngSpan = Math.max(maxLng - minLng, 0.05);
// //     const latSpan = Math.max(maxLat - minLat, 0.05);

// //     const availW = width - padding * 2;
// //     const availH = height - padding * 2;

// //     const rad = Math.PI / 180;
// //     const cosLat = Math.cos(centerLat * rad);

// //     const lngScale = availW / (lngSpan * rad);
// //     const latScale = availH / ((latSpan * rad) / cosLat);

// //     const scale = Math.min(lngScale, latScale);

// //     return { center: [centerLng, centerLat], scale };
// // };

// // // ============================================================
// // // COMPONENT
// // // ============================================================

// // const EnergyMap = ({ data = [], filters = {} }) => {
// //     const [tooltip, setTooltip] = useState(null);

// //     // Raw GeoJSON features (loaded once)
// //     const [geoFeatures, setGeoFeatures] = useState([]);

// //     // --------------------------------------------------------
// //     // LOAD INDIA GEOJSON
// //     // --------------------------------------------------------

// //     useEffect(() => {
// //         let cancelled = false;

// //         fetch(INDIA_GEO_URL)
// //             .then((res) => res.json())
// //             .then((json) => {
// //                 if (cancelled) return;
// //                 setGeoFeatures(json?.features || []);
// //             })
// //             .catch(() => {
// //                 if (!cancelled) setGeoFeatures([]);
// //             });

// //         return () => {
// //             cancelled = true;
// //         };
// //     }, []);

// //     // --------------------------------------------------------
// //     // API DATA
// //     // --------------------------------------------------------

// //     const safeData = useMemo(() => {
// //         if (Array.isArray(data)) return data;
// //         if (Array.isArray(data?.data)) return data.data;
// //         if (Array.isArray(data?.results)) return data.results;
// //         return [];
// //     }, [data]);

// //     // --------------------------------------------------------
// //     // FILTERS
// //     // --------------------------------------------------------

// //     const selectedZone = filters?.zone || filters?.Zone || "";
// //     const selectedState = filters?.state || filters?.State || "";
// //     const selectedCircle = filters?.circle || filters?.Circle || "";
// //     const selectedCity = filters?.city || filters?.City || "";
// //     const selectedBranch = filters?.branch || filters?.Branch || "";

// //     const selectedZoneKey = useMemo(
// //         () => resolveZoneKey(selectedZone),
// //         [selectedZone]
// //     );

// //     // --------------------------------------------------------
// //     // MAP LEVEL
// //     // --------------------------------------------------------

// //     let mapLevel = "india";
// //     if (selectedBranch) mapLevel = "branch";
// //     else if (selectedCity) mapLevel = "city";
// //     else if (selectedCircle) mapLevel = "circle";
// //     else if (selectedState) mapLevel = "state";
// //     else if (selectedZone) mapLevel = "zone";

// //     // --------------------------------------------------------
// //     // FILTER DATA (hierarchy-aware)
// //     // --------------------------------------------------------

// //     const filteredData = useMemo(() => {
// //         return safeData.filter((item) => {
// //             const itemState = normalizeName(getState(item));
// //             const itemCircle = normalizeName(getCircle(item));
// //             const itemCity = normalizeName(getCity(item));
// //             const itemBranch = normalizeName(getBranch(item));

// //             if (selectedZoneKey) {
// //                 const itemZoneKey = resolveZoneKey(getZone(item));
// //                 if (itemZoneKey !== selectedZoneKey) return false;
// //             }

// //             if (selectedState && itemState !== normalizeName(selectedState)) return false;
// //             if (selectedCircle && itemCircle !== normalizeName(selectedCircle)) return false;
// //             if (selectedCity && itemCity !== normalizeName(selectedCity)) return false;
// //             if (selectedBranch && itemBranch !== normalizeName(selectedBranch)) return false;

// //             return true;
// //         });
// //     }, [
// //         safeData,
// //         selectedZoneKey,
// //         selectedState,
// //         selectedCircle,
// //         selectedCity,
// //         selectedBranch,
// //     ]);

// //     // --------------------------------------------------------
// //     // STATE ENERGY
// //     // --------------------------------------------------------

// //     const stateEnergy = useMemo(() => {
// //         const result = {};

// //         filteredData.forEach((item) => {
// //             const state = getState(item);
// //             if (!state) return;

// //             const key = normalizeName(state);

// //             if (!result[key]) result[key] = { name: state, energy: 0 };
// //             result[key].energy += getEnergy(item);
// //         });

// //         return result;
// //     }, [filteredData]);

// //     // --------------------------------------------------------
// //     // ZONE ENERGY
// //     // --------------------------------------------------------

// //     const zoneEnergy = useMemo(() => {
// //         const result = {};

// //         Object.keys(ZONE_STATES).forEach((zone) => {
// //             result[zone] = 0;
// //         });

// //         filteredData.forEach((item) => {
// //             const zoneKey = resolveZoneKey(getZone(item));
// //             if (zoneKey && result[zoneKey] !== undefined) {
// //                 result[zoneKey] += getEnergy(item);
// //             }
// //         });

// //         return result;
// //     }, [filteredData]);

// //     // --------------------------------------------------------
// //     // STATES TO RENDER
// //     // The set of state polygons that should be visible.
// //     // --------------------------------------------------------

// //     const statesToRender = useMemo(() => {
// //         if (selectedState) {
// //             return new Set([normalizeName(selectedState)]);
// //         }

// //         if (selectedCircle || selectedCity || selectedBranch) {
// //             const fromData = new Set();

// //             filteredData.forEach((item) => {
// //                 const state = getState(item);
// //                 if (state) fromData.add(normalizeName(state));
// //             });

// //             if (fromData.size > 0) return fromData;
// //         }

// //         if (selectedZoneKey) {
// //             return new Set(
// //                 (ZONE_STATES[selectedZoneKey] || []).map(normalizeName)
// //             );
// //         }

// //         return new Set(ALL_STATES.map(normalizeName));
// //     }, [
// //         selectedZoneKey,
// //         selectedState,
// //         selectedCircle,
// //         selectedCity,
// //         selectedBranch,
// //         filteredData,
// //     ]);

// //     // --------------------------------------------------------
// //     // CHILD LOCATIONS (cities / branches)
// //     // --------------------------------------------------------

// //     const childLocations = useMemo(() => {
// //         const result = {};

// //         filteredData.forEach((item) => {
// //             let name = "";

// //             if (mapLevel === "state" || mapLevel === "circle") {
// //                 name = getCity(item);
// //             } else if (mapLevel === "city" || mapLevel === "branch") {
// //                 name = getBranch(item);
// //             }

// //             if (!name) return;

// //             const key = normalizeName(name);

// //             if (!result[key]) {
// //                 result[key] = {
// //                     name,
// //                     energy: 0,
// //                     latitude: getLatitude(item),
// //                     longitude: getLongitude(item),
// //                 };
// //             }

// //             result[key].energy += getEnergy(item);

// //             if (result[key].latitude === null && getLatitude(item) !== null) {
// //                 result[key].latitude = getLatitude(item);
// //             }

// //             if (result[key].longitude === null && getLongitude(item) !== null) {
// //                 result[key].longitude = getLongitude(item);
// //             }
// //         });

// //         return Object.values(result);
// //     }, [filteredData, mapLevel]);

// //     // --------------------------------------------------------
// //     // CHILD COLORS
// //     // --------------------------------------------------------

// //     const childColors = useMemo(() => {
// //         const sorted = [...childLocations].sort((a, b) => b.energy - a.energy);
// //         const shades = generateBlueShades(sorted.length);
// //         const result = {};

// //         sorted.forEach((item, index) => {
// //             result[normalizeName(item.name)] = shades[index] || "#3B82F6";
// //         });

// //         return result;
// //     }, [childLocations]);

// //     // --------------------------------------------------------
// //     // DYNAMIC PROJECTION
// //     //
// //     // India level          → fixed India-wide view
// //     // Zone / state / circle → fit to geographic bounds of
// //     //                         currently visible state polygons
// //     // City / branch         → fit to the bounding box of
// //     //                         city / branch marker points
// //     // --------------------------------------------------------

// //     const projection = useMemo(() => {
// //         if (mapLevel === "india") {
// //             return { center: [82, 22.5], scale: 700 };
// //         }

// //         const useBounds =
// //             mapLevel === "zone" ||
// //             mapLevel === "state" ||
// //             mapLevel === "circle";

// //         if (useBounds && geoFeatures.length > 0 && statesToRender.size > 0) {
// //             const visible = geoFeatures.filter((feature) =>
// //                 statesToRender.has(normalizeName(getStateNameFromGeo(feature)))
// //             );

// //             if (visible.length > 0) {
// //                 const bounds = geoBounds({
// //                     type: "FeatureCollection",
// //                     features: visible,
// //                 });

// //                 const fitted = computeProjectionFromBounds(bounds, 800, 500, 60);
// //                 if (fitted) return fitted;
// //             }
// //         }

// //         const fromPoints = computeProjectionFromPoints(childLocations);
// //         if (fromPoints) return fromPoints;

// //         const fallback = {
// //             state: 2500,
// //             circle: 3500,
// //             city: 5000,
// //             branch: 8000,
// //         }[mapLevel];

// //         return { center: [82, 22.5], scale: fallback || 700 };
// //     }, [mapLevel, statesToRender, geoFeatures, childLocations]);

// //     // --------------------------------------------------------
// //     // MAP TITLE
// //     // --------------------------------------------------------

// //     const mapTitle = {
// //         india: "India – Zone-wise Energy Consumption",
// //         zone: `${selectedZone} – State-wise Energy`,
// //         state: `${selectedState} – City-wise Energy`,
// //         circle: `${selectedCircle} – City-wise Energy`,
// //         city: `${selectedCity} – Branch-wise Energy`,
// //         branch: `${selectedBranch} – Energy Consumption`,
// //     }[mapLevel];

// //     // --------------------------------------------------------
// //     // RENDER
// //     // --------------------------------------------------------

// //     return (
// //         <div className="energy-map-card">
// //             <div className="energy-map-header">
// //                 <h3>{mapTitle}</h3>
// //             </div>

// //             <div className="energy-map-wrapper">
// //                 <ComposableMap
// //                     projection="geoMercator"
// //                     projectionConfig={projection}
// //                     width={800}
// //                     height={500}
// //                 >
// //                     {/* ==========================================
// //                         STATE POLYGONS
// //                     ========================================== */}
// //                     <Geographies geography={INDIA_GEO_URL}>
// //                         {({ geographies }) => (
// //                             <>
// //                                 {geographies
// //                                     .filter((geo) => {
// //                                         const stateName = normalizeName(
// //                                             getStateNameFromGeo(geo)
// //                                         );
// //                                         return statesToRender.has(stateName);
// //                                     })
// //                                     .map((geo) => {
// //                                         const originalName =
// //                                             getStateNameFromGeo(geo);
// //                                         const stateName =
// //                                             normalizeName(originalName);
// //                                         const energy =
// //                                             stateEnergy[stateName]?.energy || 0;

// //                                         let fill;

// //                                         if (selectedState) {
// //                                             fill =
// //                                                 stateName ===
// //                                                 normalizeName(selectedState)
// //                                                     ? "#2563EB"
// //                                                     : "#E5E7EB";
// //                                         } else if (
// //                                             selectedCircle ||
// //                                             selectedCity ||
// //                                             selectedBranch
// //                                         ) {
// //                                             const zone =
// //                                                 getZoneFromState(stateName);
// //                                             fill =
// //                                                 ZONE_COLORS[zone] || "#93C5FD";
// //                                         } else if (selectedZoneKey) {
// //                                             const states =
// //                                                 ZONE_STATES[selectedZoneKey] || [];
// //                                             const index = states.findIndex(
// //                                                 (s) =>
// //                                                     normalizeName(s) === stateName
// //                                             );
// //                                             const shades = generateBlueShades(
// //                                                 states.length
// //                                             );
// //                                             fill =
// //                                                 shades[index >= 0 ? index : 0] ||
// //                                                 ZONE_COLORS[selectedZoneKey] ||
// //                                                 "#DBEAFE";
// //                                         } else {
// //                                             const zone =
// //                                                 getZoneFromState(stateName);
// //                                             fill =
// //                                                 ZONE_COLORS[zone] || "#DBEAFE";
// //                                         }

// //                                         return (
// //                                             <Geography
// //                                                 key={geo.rsmKey}
// //                                                 geography={geo}
// //                                                 fill={fill}
// //                                                 stroke="#FFFFFF"
// //                                                 strokeWidth={0.8}
// //                                                 style={{
// //                                                     default: { outline: "none" },
// //                                                     hover: {
// //                                                         outline: "none",
// //                                                         opacity: 0.82,
// //                                                         cursor: "pointer",
// //                                                     },
// //                                                     pressed: { outline: "none" },
// //                                                 }}
// //                                                 onMouseEnter={() =>
// //                                                     setTooltip({
// //                                                         name: originalName,
// //                                                         energy,
// //                                                     })
// //                                                 }
// //                                                 onMouseLeave={() =>
// //                                                     setTooltip(null)
// //                                                 }
// //                                             />
// //                                         );
// //                                     })}
// //                             </>
// //                         )}
// //                     </Geographies>

// //                     {/* ==========================================
// //                         CITY / BRANCH MARKERS
// //                     ========================================== */}
// //                     {(mapLevel === "state" ||
// //                         mapLevel === "circle" ||
// //                         mapLevel === "city" ||
// //                         mapLevel === "branch") &&
// //                         childLocations
// //                             .filter(
// //                                 (item) =>
// //                                     item.latitude !== null &&
// //                                     item.longitude !== null
// //                             )
// //                             .map((item) => {
// //                                 const key = normalizeName(item.name);
// //                                 const color = childColors[key] || "#3B82F6";

// //                                 return (
// //                                     <Marker
// //                                         key={`${key}-${item.latitude}-${item.longitude}`}
// //                                         coordinates={[
// //                                             item.longitude,
// //                                             item.latitude,
// //                                         ]}
// //                                     >
// //                                         <circle
// //                                             r={mapLevel === "branch" ? 6 : 7}
// //                                             fill={color}
// //                                             stroke="#FFFFFF"
// //                                             strokeWidth={1.5}
// //                                             onMouseEnter={() =>
// //                                                 setTooltip({
// //                                                     name: item.name,
// //                                                     energy: item.energy,
// //                                                 })
// //                                             }
// //                                             onMouseLeave={() =>
// //                                                 setTooltip(null)
// //                                             }
// //                                         />

// //                                         <text
// //                                             textAnchor="middle"
// //                                             y="-10"
// //                                             className="energy-map-label"
// //                                         >
// //                                             {item.name}
// //                                         </text>
// //                                     </Marker>
// //                                 );
// //                             })}

// //                     {/* ==========================================
// //                         ZONE LABELS (India level only)
// //                     ========================================== */}
// //                     {!selectedZoneKey && !selectedState && (
// //                         <>
// //                             <Marker coordinates={[78, 30]}>
// //                                 <text textAnchor="middle" className="zone-label">
// //                                     North
// //                                 </text>
// //                             </Marker>

// //                             <Marker coordinates={[79, 23]}>
// //                                 <text textAnchor="middle" className="zone-label">
// //                                     Central
// //                                 </text>
// //                             </Marker>

// //                             <Marker coordinates={[72, 20]}>
// //                                 <text textAnchor="middle" className="zone-label">
// //                                     West
// //                                 </text>
// //                             </Marker>

// //                             <Marker coordinates={[87, 24]}>
// //                                 <text textAnchor="middle" className="zone-label">
// //                                     East
// //                                 </text>
// //                             </Marker>

// //                             <Marker coordinates={[94, 26]}>
// //                                 <text textAnchor="middle" className="zone-label">
// //                                     North-East
// //                                 </text>
// //                             </Marker>

// //                             <Marker coordinates={[78, 13]}>
// //                                 <text textAnchor="middle" className="zone-label">
// //                                     South
// //                                 </text>
// //                             </Marker>
// //                         </>
// //                     )}
// //                 </ComposableMap>

// //                 {/* ==========================================
// //                     TOOLTIP
// //                 ========================================== */}
// //                 {tooltip && (
// //                     <div className="energy-map-tooltip">
// //                         <strong>{tooltip.name}</strong>
// //                         <span>
// //                             Energy:{" "}
// //                             {Number(tooltip.energy || 0).toFixed(2)} kWh
// //                         </span>
// //                     </div>
// //                 )}
// //             </div>

// //             {/* ==========================================
// //                 BREADCRUMB
// //             ========================================== */}
// //             <div className="energy-map-breadcrumb">
// //                 <span>India</span>

// //                 {selectedZone && (
// //                     <>
// //                         <b>›</b>
// //                         <span>{selectedZone}</span>
// //                     </>
// //                 )}

// //                 {selectedState && (
// //                     <>
// //                         <b>›</b>
// //                         <span>{selectedState}</span>
// //                     </>
// //                 )}

// //                 {selectedCircle && (
// //                     <>
// //                         <b>›</b>
// //                         <span>{selectedCircle}</span>
// //                     </>
// //                 )}

// //                 {selectedCity && (
// //                     <>
// //                         <b>›</b>
// //                         <span>{selectedCity}</span>
// //                     </>
// //                 )}

// //                 {selectedBranch && (
// //                     <>
// //                         <b>›</b>
// //                         <span>{selectedBranch}</span>
// //                     </>
// //                 )}
// //             </div>
// //         </div>
// //     );
// // };

// // export default EnergyMap;

// import React, { useEffect, useMemo, useState } from "react";
// import { createPortal } from "react-dom";
// import {
//     ComposableMap,
//     Geographies,
//     Geography,
//     Marker,
//     ZoomableGroup,
// } from "react-simple-maps";

// import { ZONE_STATES, ZONE_COLORS } from "./mapConfig";
// import "./EnergyMap.css";

// const WORLD_GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
// const WIDTH = 800;
// const HEIGHT = 500;
// const INDIA_VIEW = { center: [82, 22.5], scale: 700 };
// const HIGHLIGHT = "#2563EB";

// const INDIA_GEO_URL = "/maps/india-states.json";

// // ============================================================
// // NAME NORMALIZATION
// // ============================================================

// const ALIASES = {
//     orissa: "odisha",
//     pondicherry: "puducherry",
//     "daman and diu": "dadra and nagar haveli and daman and diu",
//     "daman & diu": "dadra and nagar haveli and daman and diu",
//     "dadra and nagar haveli": "dadra and nagar haveli and daman and diu",
//     "dadra nagar haveli": "dadra and nagar haveli and daman and diu",
//     daman: "dadra and nagar haveli and daman and diu",
//     diu: "dadra and nagar haveli and daman and diu",
//     uttaranchal: "uttarakhand",
//     "jammu & kashmir": "jammu and kashmir",
// };

// const normalizeName = (value) => {
//     if (!value) return "";

//     const name = String(value)
//         .trim()
//         .toLowerCase()
//         .replace(/&/g, "and")
//         .replace(/[.,]/g, "")
//         .replace(/\s+/g, " ");

//     return ALIASES[name] || name;
// };

// // ============================================================
// // DATA ACCESSORS
// // ============================================================

// const getStateNameFromGeo = (geo) => {
//     const p = geo?.properties || {};
//     return (
//         p.name || p.NAME || p.NAME_1 ||
//         p.st_nm || p.ST_NM ||
//         p.state || p.State ||
//         p.state_name || p.State_Name ||
//         ""
//     );
// };

// const getState = (item) =>
//     item?.state || item?.State ||
//     item?.state_name || item?.State_Name ||
//     item?.st_nm || item?.ST_NM || "";

// const getBranch = (item) =>
//     item?.branch || item?.Branch ||
//     item?.branch_name || item?.Branch_Name || "";

// const getEnergy = (item) => {
//     const value =
//         item?.energy_consumption ?? item?.Energy_Consumption ??
//         item?.energy ?? item?.Energy ??
//         item?.kwh ?? item?.kWh ?? 0;

//     const number = Number(value);
//     return Number.isFinite(number) ? number : 0;
// };

// const getLatitude = (item) => {
//     const value = item?.latitude ?? item?.Latitude ?? item?.lat ?? item?.Lat;
//     const number = Number(value);
//     return Number.isFinite(number) ? number : null;
// };

// const getLongitude = (item) => {
//     const value =
//         item?.longitude ?? item?.Longitude ??
//         item?.lng ?? item?.lon ?? item?.Lon;

//     const number = Number(value);
//     return Number.isFinite(number) ? number : null;
// };

// const getZoneFromState = (stateName) => {
//     const state = normalizeName(stateName);

//     for (const [zone, states] of Object.entries(ZONE_STATES)) {
//         if (states.map(normalizeName).includes(state)) return zone;
//     }

//     return "";
// };

// // ============================================================
// // GEOMETRY
// // ============================================================

// const polygonsOf = (feature) => {
//     const { type, coordinates } = feature?.geometry || {};
//     if (type === "Polygon") return [coordinates];
//     if (type === "MultiPolygon") return coordinates;
//     return [];
// };

// const inRing = (lng, lat, ring) => {
//     let inside = false;
//     for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
//         const [xi, yi] = ring[i];
//         const [xj, yj] = ring[j];
//         if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
//             inside = !inside;
//         }
//     }
//     return inside;
// };

// // Which state polygon contains this point (used when the record has no state name).
// const stateAt = (features, lng, lat) => {
//     const found = features.find((feature) =>
//         polygonsOf(feature).some(
//             ([outer, ...holes]) =>
//                 inRing(lng, lat, outer) && !holes.some((hole) => inRing(lng, lat, hole))
//         )
//     );
//     return found ? normalizeName(getStateNameFromGeo(found)) : "";
// };

// // Center and scale that fit the given state polygons in the card.
// const fitStates = (features, padding = 40) => {
//     let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;

//     features.forEach((feature) =>
//         polygonsOf(feature).forEach(([outer]) =>
//             outer.forEach(([lng, lat]) => {
//                 minLng = Math.min(minLng, lng);
//                 maxLng = Math.max(maxLng, lng);
//                 minLat = Math.min(minLat, lat);
//                 maxLat = Math.max(maxLat, lat);
//             })
//         )
//     );
//     if (!Number.isFinite(minLng)) return INDIA_VIEW;

//     const rad = Math.PI / 180;
//     const centerLng = (minLng + maxLng) / 2;
//     const centerLat = (minLat + maxLat) / 2;
//     const lngScale = (WIDTH - padding * 2) / (Math.max(maxLng - minLng, 0.05) * rad);
//     const latScale =
//         ((HEIGHT - padding * 2) * Math.cos(centerLat * rad)) /
//         (Math.max(maxLat - minLat, 0.05) * rad);

//     return { center: [centerLng, centerLat], scale: Math.min(lngScale, latScale, 15000) };
// };

// // ============================================================
// // MAP PIN
// // ============================================================

// // The tip of the pin sits exactly on the location. `zoom` keeps its screen size constant.
// const Pin = ({ pin, zoom = 1, showLabel, onHover }) => (
//     <Marker coordinates={[pin.longitude, pin.latitude]}>
//         <g
//             className="energy-map-marker"
//             transform={`scale(${1 / zoom})`}
//             onMouseEnter={() => onHover(pin)}
//             onMouseLeave={() => onHover(null)}
//         >
//             <path
//                 d="M0 0C-3-7-9-11-9-17a9 9 0 1 1 18 0C9-11 3-7 0 0Z"
//                 fill="#EF4444"
//                 stroke="#FFFFFF"
//                 strokeWidth={1.5}
//             />
//             <circle cy={-17} r={3.5} fill="#FFFFFF" />
//             {showLabel && (
//                 <text textAnchor="middle" y={-30} className="energy-map-label energy-map-pin-label">
//                     {pin.name}
//                 </text>
//             )}
//         </g>
//     </Marker>
// );

// const Tooltip = ({ info }) =>
//     info && (
//         <div className="energy-map-tooltip">
//             <strong>{info.name}</strong>
//             {info.acs !== undefined && <span>ACs: {info.acs}</span>}
//             <span>Energy: {Number(info.energy || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
//         </div>
//     );

// const geographyStyle = {
//     default: { outline: "none" },
//     hover: { outline: "none" },
//     pressed: { outline: "none" },
// };

// // ============================================================
// // EXPANDED WORLD MAP
// // ============================================================

// const WorldMap = ({ india, highlighted, pins, onClose }) => {
//     const [view, setView] = useState({ coordinates: [30, 15], zoom: 1 });
//     const [hover, setHover] = useState(null);

//     useEffect(() => {
//         const onKey = (e) => e.key === "Escape" && onClose();
//         window.addEventListener("keydown", onKey);
//         return () => window.removeEventListener("keydown", onKey);
//     }, [onClose]);

//     const zoomBy = (factor) =>
//         setView((old) => ({ ...old, zoom: Math.min(60, Math.max(1, old.zoom * factor)) }));

//     const focusPins = () => {
//         if (!pins.length) return setView({ coordinates: [79, 22], zoom: 4 });
//         const lngs = pins.map((p) => p.longitude);
//         const lats = pins.map((p) => p.latitude);
//         const span = Math.max(
//             Math.max(...lngs) - Math.min(...lngs),
//             (Math.max(...lats) - Math.min(...lats)) * 2,
//             8
//         );
//         return setView({
//             coordinates: [
//                 (Math.max(...lngs) + Math.min(...lngs)) / 2,
//                 (Math.max(...lats) + Math.min(...lats)) / 2,
//             ],
//             zoom: Math.min(30, 220 / span),
//         });
//     };

//     return createPortal(
//         <div className="energy-map-modal" role="dialog" aria-modal="true" aria-label="World map">
//             <div className="energy-map-modal-box">
//                 <div className="energy-map-header">
//                     <h3>World Map</h3>
//                     <div className="energy-map-actions">
//                         <button type="button" onClick={() => zoomBy(1.6)} aria-label="Zoom in">+</button>
//                         <button type="button" onClick={() => zoomBy(1 / 1.6)} aria-label="Zoom out">−</button>
//                         <button type="button" onClick={focusPins}>Go to branches</button>
//                         <button type="button" onClick={() => setView({ coordinates: [30, 15], zoom: 1 })}>Whole world</button>
//                         <button type="button" onClick={onClose}>Close</button>
//                     </div>
//                 </div>

//                 <div className="energy-map-modal-body">
//                     <ComposableMap projection="geoMercator" projectionConfig={{ scale: 125 }} width={WIDTH} height={HEIGHT}>
//                         <ZoomableGroup
//                             center={view.coordinates}
//                             zoom={view.zoom}
//                             minZoom={1}
//                             maxZoom={60}
//                             onMoveEnd={setView}
//                         >
//                             <Geographies geography={WORLD_GEO_URL}>
//                                 {({ geographies }) =>
//                                     geographies.map((geo) => (
//                                         <Geography
//                                             key={geo.rsmKey}
//                                             geography={geo}
//                                             fill="#E2E8F0"
//                                             stroke="#FFFFFF"
//                                             strokeWidth={0.5 / view.zoom}
//                                             style={geographyStyle}
//                                         />
//                                     ))
//                                 }
//                             </Geographies>

//                             {/* India is drawn on top so its states and borders come from your own file */}
//                             {india && (
//                                 <Geographies geography={india}>
//                                     {({ geographies }) =>
//                                         geographies.map((geo) => (
//                                             <Geography
//                                                 key={geo.rsmKey}
//                                                 geography={geo}
//                                                 fill={
//                                                     highlighted.has(normalizeName(getStateNameFromGeo(geo)))
//                                                         ? HIGHLIGHT
//                                                         : "#BFDBFE"
//                                                 }
//                                                 stroke="#FFFFFF"
//                                                 strokeWidth={0.5 / view.zoom}
//                                                 style={geographyStyle}
//                                             />
//                                         ))
//                                     }
//                                 </Geographies>
//                             )}

//                             {pins.map((pin) => (
//                                 <Pin key={pin.key} pin={pin} zoom={view.zoom} showLabel={view.zoom >= 12} onHover={setHover} />
//                             ))}
//                         </ZoomableGroup>
//                     </ComposableMap>
//                     <Tooltip info={hover} />
//                 </div>
//             </div>
//         </div>,
//         document.body
//     );
// };

// // ============================================================
// // COMPONENT
// // ============================================================

// // `data` already holds only the ACs that match the dashboard filters.
// const EnergyMap = ({ data = [], filters = {} }) => {
//     const [tooltip, setTooltip] = useState(null);
//     const [india, setIndia] = useState(null);
//     const [expanded, setExpanded] = useState(false);

//     useEffect(() => {
//         let cancelled = false;

//         fetch(INDIA_GEO_URL)
//             .then((res) => res.json())
//             .then((json) => {
//                 if (!cancelled && json?.features) setIndia(json);
//             })
//             .catch(() => {
//                 if (!cancelled) setIndia(null);
//             });

//         return () => {
//             cancelled = true;
//         };
//     }, []);

//     const safeData = useMemo(() => {
//         if (Array.isArray(data)) return data;
//         if (Array.isArray(data?.data)) return data.data;
//         if (Array.isArray(data?.results)) return data.results;
//         return [];
//     }, [data]);

//     const features = india?.features || [];

//     // One pin per branch that has ACs, plus the states those ACs are in.
//     const { pins, states, stateEnergy, missing } = useMemo(() => {
//         const branches = {};
//         const found = new Set();
//         const energyByState = {};
//         const list = india?.features || [];

//         safeData.forEach((item) => {
//             const lat = getLatitude(item);
//             const lng = getLongitude(item);
//             const hasPoint = lat !== null && lng !== null && !(lat === 0 && lng === 0);
//             const name = getBranch(item) || "Unassigned branch";
//             const key = String(item?.branch_id || normalizeName(name));

//             // Position on the map wins; fall back to the state name in the record.
//             const state = (hasPoint && stateAt(list, lng, lat)) || normalizeName(getState(item));
//             if (state) {
//                 found.add(state);
//                 energyByState[state] = (energyByState[state] || 0) + getEnergy(item);
//             }

//             if (!branches[key]) {
//                 branches[key] = { key, name, acs: 0, energy: 0, latitude: null, longitude: null };
//             }
//             branches[key].acs += 1;
//             branches[key].energy += getEnergy(item);
//             if (hasPoint && branches[key].latitude === null) {
//                 branches[key].latitude = lat;
//                 branches[key].longitude = lng;
//             }
//         });

//         const all = Object.values(branches);
//         return {
//             pins: all.filter((b) => b.latitude !== null),
//             missing: all.filter((b) => b.latitude === null).length,
//             states: found,
//             stateEnergy: energyByState,
//         };
//     }, [safeData, india]);

//     // Zoom only when a location filter is chosen, and never closer than whole states.
//     const hasLocationFilter = [
//         "zone", "circle", "region", "division",
//         "state", "district", "taluka", "city", "branch",
//     ].some((key) => Boolean(filters?.[key]));

//     const visibleStates = features.filter((f) =>
//         states.has(normalizeName(getStateNameFromGeo(f)))
//     );
//     const zoomed = hasLocationFilter && visibleStates.length > 0;
//     const projection = zoomed ? fitStates(visibleStates) : INDIA_VIEW;
//     const highlighted = zoomed ? states : new Set();

//     const title = zoomed
//         ? `${visibleStates.map(getStateNameFromGeo).slice(0, 3).join(", ")}${visibleStates.length > 3 ? "…" : ""} – Branches`
//         : "India – Branches";

//     return (
//         <div className="energy-map-card">
//             <div className="energy-map-header">
//                 <h3>{title}</h3>
//                 <div className="energy-map-actions">
//                     <button type="button" onClick={() => setExpanded(true)}>⤢ Expand</button>
//                 </div>
//             </div>

//             <div className="energy-map-wrapper">
//                 <ComposableMap projection="geoMercator" projectionConfig={projection} width={WIDTH} height={HEIGHT}>
//                     {india && (
//                         <Geographies geography={india}>
//                             {({ geographies }) =>
//                                 geographies.map((geo) => {
//                                     const name = getStateNameFromGeo(geo);
//                                     const key = normalizeName(name);
//                                     const fill = zoomed
//                                         ? highlighted.has(key) ? HIGHLIGHT : "#E5E7EB"
//                                         : ZONE_COLORS[getZoneFromState(key)] || "#DBEAFE";

//                                     return (
//                                         <Geography
//                                             key={geo.rsmKey}
//                                             geography={geo}
//                                             fill={fill}
//                                             stroke="#FFFFFF"
//                                             strokeWidth={0.8}
//                                             style={geographyStyle}
//                                             onMouseEnter={() => setTooltip({ name, energy: stateEnergy[key] || 0 })}
//                                             onMouseLeave={() => setTooltip(null)}
//                                         />
//                                     );
//                                 })
//                             }
//                         </Geographies>
//                     )}

//                     {pins.map((pin) => (
//                         <Pin key={pin.key} pin={pin} showLabel={zoomed && pins.length <= 15} onHover={setTooltip} />
//                     ))}
//                 </ComposableMap>
//                 <Tooltip info={tooltip} />
//             </div>

//             {missing > 0 && (
//                 <p className="energy-map-note">
//                     {missing} {missing === 1 ? "branch has" : "branches have"} no latitude/longitude, so no pin is shown.
//                 </p>
//             )}

//             {expanded && (
//                 <WorldMap india={india} highlighted={highlighted} pins={pins} onClose={() => setExpanded(false)} />
//             )}
//         </div>
//     );
// };

// export default EnergyMap;


import React, { useEffect, useMemo, useState } from "react";
import { geoCircle } from "d3-geo";
import { Maximize2, X, RotateCcw } from "lucide-react";
import {
    ComposableMap,
    Geographies,
    Geography,
    Marker,
    ZoomableGroup,
} from "react-simple-maps";

import { ZONE_STATES, ZONE_COLORS } from "./mapConfig";
import "./EnergyMap.css";

const WORLD_GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
const WIDTH = 800;
const HEIGHT = 500;
const INDIA_VIEW = { center: [82, 22.5], scale: 700 };
const HIGHLIGHT = "#2563EB";
const PARENT_FILL = "#BFDBFE";
const WORLD_SCALE = 125; // zoom 1 in the expanded map shows the whole world
const MAX_ZOOM = 250;

const INDIA_GEO_URL = "/maps/india-states.json";

// ============================================================
// NAME NORMALIZATION
// ============================================================

const ALIASES = {
    orissa: "odisha",
    pondicherry: "puducherry",
    "daman and diu": "dadra and nagar haveli and daman and diu",
    "daman & diu": "dadra and nagar haveli and daman and diu",
    "dadra and nagar haveli": "dadra and nagar haveli and daman and diu",
    "dadra nagar haveli": "dadra and nagar haveli and daman and diu",
    daman: "dadra and nagar haveli and daman and diu",
    diu: "dadra and nagar haveli and daman and diu",
    uttaranchal: "uttarakhand",
    "jammu & kashmir": "jammu and kashmir",
};

const normalizeName = (value) => {
    if (!value) return "";

    const name = String(value)
        .trim()
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[.,]/g, "")
        .replace(/\s+/g, " ");

    return ALIASES[name] || name;
};

// ============================================================
// DATA ACCESSORS
// ============================================================

const getStateNameFromGeo = (geo) => {
    const p = geo?.properties || {};
    return (
        p.name || p.NAME || p.NAME_1 ||
        p.st_nm || p.ST_NM ||
        p.state || p.State ||
        p.state_name || p.State_Name ||
        ""
    );
};

const getState = (item) =>
    item?.state || item?.State ||
    item?.state_name || item?.State_Name ||
    item?.st_nm || item?.ST_NM || "";

const getBranch = (item) =>
    item?.branch || item?.Branch ||
    item?.branch_name || item?.Branch_Name || "";

const getEnergy = (item) => {
    const value =
        item?.energy_consumption ?? item?.Energy_Consumption ??
        item?.energy ?? item?.Energy ??
        item?.kwh ?? item?.kWh ?? 0;

    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

const getLatitude = (item) => {
    const value = item?.latitude ?? item?.Latitude ?? item?.lat ?? item?.Lat;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
};

const getLongitude = (item) => {
    const value =
        item?.longitude ?? item?.Longitude ??
        item?.lng ?? item?.lon ?? item?.Lon;

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
};

const getZoneFromState = (stateName) => {
    const state = normalizeName(stateName);

    for (const [zone, states] of Object.entries(ZONE_STATES)) {
        if (states.map(normalizeName).includes(state)) return zone;
    }

    return "";
};

// ============================================================
// GEOMETRY
// ============================================================

const polygonsOf = (feature) => {
    const { type, coordinates } = feature?.geometry || {};
    if (type === "Polygon") return [coordinates];
    if (type === "MultiPolygon") return coordinates;
    return [];
};

const inRing = (lng, lat, ring) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
            inside = !inside;
        }
    }
    return inside;
};

// Which state polygon contains this point (used when the record has no state name).
const stateAt = (features, lng, lat) => {
    const found = features.find((feature) =>
        polygonsOf(feature).some(
            ([outer, ...holes]) =>
                inRing(lng, lat, outer) && !holes.some((hole) => inRing(lng, lat, hole))
        )
    );
    return found ? normalizeName(getStateNameFromGeo(found)) : "";
};

// Center and scale that fit the given state polygons in the card.
const fitStates = (features, padding = 40) => {
    let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;

    features.forEach((feature) =>
        polygonsOf(feature).forEach(([outer]) =>
            outer.forEach(([lng, lat]) => {
                minLng = Math.min(minLng, lng);
                maxLng = Math.max(maxLng, lng);
                minLat = Math.min(minLat, lat);
                maxLat = Math.max(maxLat, lat);
            })
        )
    );
    if (!Number.isFinite(minLng)) return INDIA_VIEW;

    const rad = Math.PI / 180;
    const centerLng = (minLng + maxLng) / 2;
    const centerLat = (minLat + maxLat) / 2;
    const lngScale = (WIDTH - padding * 2) / (Math.max(maxLng - minLng, 0.05) * rad);
    const latScale =
        ((HEIGHT - padding * 2) * Math.cos(centerLat * rad)) /
        (Math.max(maxLat - minLat, 0.05) * rad);

    return { center: [centerLng, centerLat], scale: Math.min(lngScale, latScale, 15000) };
};

// ============================================================
// MAP PIN
// ============================================================

// The tip of the pin sits exactly on the location. `zoom` keeps its screen size constant.
const Pin = ({ pin, zoom = 1, showLabel, onHover }) => (
    <Marker coordinates={[pin.longitude, pin.latitude]}>
        <g
            className="energy-map-marker"
            transform={`scale(${1 / zoom})`}
            onMouseEnter={() => onHover(pin)}
            onMouseLeave={() => onHover(null)}
        >
            <path
                d="M0 0C-3-7-9-11-9-17a9 9 0 1 1 18 0C9-11 3-7 0 0Z"
                fill="#EF4444"
                stroke="#FFFFFF"
                strokeWidth={1.5}
            />
            <circle cy={-17} r={3.5} fill="#FFFFFF" />
            {showLabel && (
                <text textAnchor="middle" y={-30} className="energy-map-label energy-map-pin-label">
                    {pin.name}
                </text>
            )}
        </g>
    </Marker>
);

const Tooltip = ({ info }) =>
    info && (
        <div className="energy-map-tooltip">
            <strong>{info.name}</strong>
            {info.acs !== undefined && <span>ACs: {info.acs}</span>}
            {info.energy !== undefined && (
                <span>Energy: {Number(info.energy).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
            )}
        </div>
    );

const geographyStyle = {
    default: { outline: "none" },
    hover: { outline: "none" },
    pressed: { outline: "none" },
};

// Zoom to a district / city / branch using its branch positions.
const fitPoints = (points) => {
    const lngs = points.map((p) => p.longitude);
    const lats = points.map((p) => p.latitude);
    const center = [
        (Math.min(...lngs) + Math.max(...lngs)) / 2,
        (Math.min(...lats) + Math.max(...lats)) / 2,
    ];
    const spread = Math.max(
        Math.max(...lngs) - Math.min(...lngs),
        Math.max(...lats) - Math.min(...lats)
    );
    const span = Math.max(spread * 1.6, 1.5); // degrees; keeps some of the state around it
    const scale = Math.min(15000, (HEIGHT * Math.cos((center[1] * Math.PI) / 180)) / (span * (Math.PI / 180)));

    // Circle around the branches, marking the selected area.
    const area = {
        type: "FeatureCollection",
        features: [{
            type: "Feature",
            properties: {},
            geometry: geoCircle().center(center).radius(Math.max(spread * 0.75, 0.15))(),
        }],
    };
    return { center, scale, area };
};

// ============================================================
// COMPONENT
// ============================================================

// `data` already holds only the ACs that match the dashboard filters.
const EnergyMap = ({ data = [], filters = {} }) => {
    const [tooltip, setTooltip] = useState(null);
    const [india, setIndia] = useState(null);
    const [expanded, setExpanded] = useState(false);
    const [view, setView] = useState({ coordinates: INDIA_VIEW.center, zoom: 1 });
    const [picked, setPicked] = useState(""); // state / country clicked by the user

    // Same behaviour as the other expanded graphs: Escape closes, page does not scroll.
    useEffect(() => {
        if (!expanded) return undefined;
        const onKeyDown = (event) => {
            if (event.key === "Escape") setExpanded(false);
        };
        const oldOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = oldOverflow;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [expanded]);

    const filtersKey = JSON.stringify(filters || {});
    useEffect(() => setPicked(""), [filtersKey]);

    useEffect(() => {
        let cancelled = false;

        fetch(INDIA_GEO_URL)
            .then((res) => res.json())
            .then((json) => {
                if (!cancelled && json?.features) setIndia(json);
            })
            .catch(() => {
                if (!cancelled) setIndia(null);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const safeData = useMemo(() => {
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.data)) return data.data;
        if (Array.isArray(data?.results)) return data.results;
        return [];
    }, [data]);

    const features = india?.features || [];

    // One pin per branch that has ACs, plus the states those ACs are in.
    const { pins, states, stateEnergy, missing } = useMemo(() => {
        const branches = {};
        const found = new Set();
        const energyByState = {};
        const list = india?.features || [];

        safeData.forEach((item) => {
            const lat = getLatitude(item);
            const lng = getLongitude(item);
            const hasPoint = lat !== null && lng !== null && !(lat === 0 && lng === 0);
            const name = getBranch(item) || "Unassigned branch";
            const key = String(item?.branch_id || normalizeName(name));

            // Position on the map wins; fall back to the state name in the record.
            const state = (hasPoint && stateAt(list, lng, lat)) || normalizeName(getState(item));
            if (state) {
                found.add(state);
                energyByState[state] = (energyByState[state] || 0) + getEnergy(item);
            }

            if (!branches[key]) {
                branches[key] = { key, name, acs: 0, energy: 0, latitude: null, longitude: null };
            }
            branches[key].acs += 1;
            branches[key].energy += getEnergy(item);
            if (hasPoint && branches[key].latitude === null) {
                branches[key].latitude = lat;
                branches[key].longitude = lng;
            }
        });

        const all = Object.values(branches);
        return {
            pins: all.filter((b) => b.latitude !== null),
            missing: all.filter((b) => b.latitude === null).length,
            states: found,
            stateEnergy: energyByState,
        };
    }, [safeData, india]);

    // Zoom only when a location filter is chosen, and never closer than whole states.
    const hasLocationFilter = [
        "zone", "circle", "region", "division",
        "state", "district", "taluka", "city", "branch",
    ].some((key) => Boolean(filters?.[key]));

    const visibleStates = features.filter((f) =>
        states.has(normalizeName(getStateNameFromGeo(f)))
    );

    // Geographical hierarchy goes down to city level; zonal stays at state level.
    const cityLevel =
        filters?.hierarchy !== "ZONAL" &&
        ["district", "taluka", "city", "branch"].some((key) => Boolean(filters?.[key])) &&
        pins.length > 0;
    const zoomed = hasLocationFilter && (cityLevel || visibleStates.length > 0);
    const cityView = cityLevel ? fitPoints(pins) : null;
    const base = cityView || (zoomed ? fitStates(visibleStates) : INDIA_VIEW);

    // The expanded map opens at this same view, but can zoom out to the world.
    const homeView = { coordinates: base.center, zoom: base.scale / WORLD_SCALE };
    const projection = expanded ? { scale: WORLD_SCALE } : { center: base.center, scale: base.scale };
    const k = expanded ? view.zoom : 1;

    const zoomBy = (factor) =>
        setView((old) => {
            const zoom = Math.min(MAX_ZOOM, Math.max(1, old.zoom * factor));
            return { coordinates: zoom === 1 ? [0, 20] : old.coordinates, zoom };
        });

    const toggleExpanded = () => {
        setView(homeView);
        setTooltip(null);
        setExpanded((old) => !old);
    };

    const pick = (key) => setPicked((old) => (old === key ? "" : key));

    const fillFor = (key) => {
        if (picked) return key === picked ? HIGHLIGHT : PARENT_FILL;
        if (!zoomed) return ZONE_COLORS[getZoneFromState(key)] || "#DBEAFE";
        if (!states.has(key)) return "#E5E7EB";
        return cityLevel ? PARENT_FILL : HIGHLIGHT;
    };

    const stateNames = visibleStates.map(getStateNameFromGeo);
    const placeName = filters?.branch || filters?.city || filters?.taluka || filters?.district;
    const title = cityLevel && typeof placeName === "string"
        ? `${placeName}${stateNames.length === 1 ? `, ${stateNames[0]}` : ""}`
        : zoomed
            ? `${stateNames.slice(0, 3).join(", ")}${stateNames.length > 3 ? "…" : ""} – Branches`
            : "India – Branches";

    const layers = (
        <>
            {/* Other countries appear only in the expanded map */}
            {expanded && (
                <Geographies geography={WORLD_GEO_URL}>
                    {({ geographies }) =>
                        geographies
                            .filter((geo) => !(india && geo.properties?.name === "India"))
                            .map((geo) => {
                                const name = geo.properties?.name || "";
                                const key = `country:${name}`;
                                return (
                                    <Geography
                                        key={geo.rsmKey}
                                        geography={geo}
                                        fill={picked === key ? HIGHLIGHT : "#E2E8F0"}
                                        stroke="#FFFFFF"
                                        strokeWidth={0.6 / k}
                                        style={geographyStyle}
                                        tabIndex={-1}
                                        onClick={() => pick(key)}
                                        onMouseEnter={() => setTooltip({ name })}
                                        onMouseLeave={() => setTooltip(null)}
                                    />
                                );
                            })
                    }
                </Geographies>
            )}

            {india && (
                <Geographies geography={india}>
                    {({ geographies }) =>
                        geographies.map((geo) => {
                            const name = getStateNameFromGeo(geo);
                            const key = normalizeName(name);
                            return (
                                <Geography
                                    key={geo.rsmKey}
                                    geography={geo}
                                    fill={fillFor(key)}
                                    stroke="#FFFFFF"
                                    strokeWidth={0.8 / k}
                                    style={geographyStyle}
                                    tabIndex={-1}
                                    onClick={() => pick(key)}
                                    onMouseEnter={() => setTooltip({ name, energy: stateEnergy[key] || 0 })}
                                    onMouseLeave={() => setTooltip(null)}
                                />
                            );
                        })
                    }
                </Geographies>
            )}

            {cityView && !picked && (
                <Geographies geography={cityView.area}>
                    {({ geographies }) =>
                        geographies.map((geo) => (
                            <Geography
                                key={geo.rsmKey}
                                geography={geo}
                                fill={HIGHLIGHT}
                                fillOpacity={0.6}
                                stroke={HIGHLIGHT}
                                strokeWidth={1.5 / k}
                                style={geographyStyle}
                                tabIndex={-1}
                                pointerEvents="none"
                            />
                        ))
                    }
                </Geographies>
            )}

            {pins.map((pin) => (
                <Pin
                    key={pin.key}
                    pin={pin}
                    zoom={k}
                    showLabel={(zoomed || (expanded && k >= homeView.zoom * 2)) && pins.length <= 15}
                    onHover={setTooltip}
                />
            ))}
        </>
    );

    return (
        <div className={`energy-map-card${expanded ? " ac-dashboard-chart-expanded" : ""}`}>
            <div className="energy-map-header">
                <h3>{title}</h3>
                <div className="energy-map-actions">
                    {expanded && (
                        <>
                            <button type="button" onClick={() => zoomBy(1.6)} aria-label="Zoom in">+</button>
                            <button type="button" onClick={() => zoomBy(1 / 1.6)} aria-label="Zoom out">−</button>
                            {/* <button type="button" onClick={() => setView(homeView)}>Reset</button> */}
                            <button type="button" onClick={() => setView(homeView)} title="Reset view" aria-label="Reset view">
                                <RotateCcw size={14} />
                            </button>
                        </>
                    )}
                    <button
                        type="button"
                        className="chart-expand-btn"
                        onClick={toggleExpanded}
                        title={expanded ? "Restore Window" : "Expand Window"}
                        aria-label={expanded ? "Restore Window" : "Expand Window"}
                    >
                        {expanded ? <X size={18} /> : <Maximize2 size={18} />}
                    </button>
                </div>
            </div>

            <div className="energy-map-wrapper">
                <ComposableMap
                    key={expanded ? "expanded" : "normal"}
                    projection="geoMercator"
                    projectionConfig={projection}
                    width={WIDTH}
                    height={HEIGHT}
                >
                    {expanded ? (
                        <ZoomableGroup
                            center={view.coordinates}
                            zoom={view.zoom}
                            minZoom={1}
                            maxZoom={MAX_ZOOM}
                            onMoveEnd={setView}
                        >
                            {layers}
                        </ZoomableGroup>
                    ) : (
                        layers
                    )}
                </ComposableMap>
                <Tooltip info={tooltip} />
            </div>

            {missing > 0 && (
                <p className="energy-map-note">
                    {missing} {missing === 1 ? "branch has" : "branches have"} no latitude/longitude, so no pin is shown.
                </p>
            )}
        </div>
    );
};

export default EnergyMap;
