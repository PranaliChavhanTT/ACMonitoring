// import React, { useEffect, useMemo, useState } from "react";
// import { Building2, ChevronDown, ChevronRight, DoorOpen, AirVent, Activity, X } from "lucide-react";
// import "./FloorPlanWidget.css";

// const API_ROOT = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api").replace(/\/$/, "");
// const text = (value) => value == null ? "" : String(value).trim();
// const first = (...values) => values.find((value) => value !== undefined && value !== null && value !== "");
// const same = (a, b) => text(a).toLowerCase() === text(b).toLowerCase();
// const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(text(value));
// const rows = (payload) => Array.isArray(payload) ? payload : Array.isArray(payload?.results) ? payload.results : Array.isArray(payload?.data) ? payload.data : [];
// const getToken = () => ["token", "authToken", "access_token", "accessToken"].map((key) => localStorage.getItem(key)).find(Boolean);
// const statusOf = (device) => {
//   const status = text(first(device?.connectivity_status, device?.device_status, device?.status, device?.relay_state, device?.relay, "offline")).toLowerCase();
//   return ["online", "active", "connected", "running", "on", "1", "true"].includes(status) ? "online" : "offline";
// };
// const numberOf = (...values) => {
//   const value = Number(first(...values));
//   return Number.isFinite(value) ? value : null;
// };
// const display = (value, suffix = "") => value == null ? "—" : `${value}${suffix}`;

// function deviceMatchesRoom(device, room) {
//   const roomIds = [device?.room, device?.room_id, device?.roomId, device?.site?.room].filter(Boolean).map(text);
//   if (roomIds.includes(text(room?.id))) return true;
//   const roomNames = [device?.room_name, device?.roomName, device?.site?.room_name].filter(Boolean);
//   return roomNames.some((name) => same(name, room?.name));
// }

// function FloorPlanWidget({ filters = {}, devices = [], apiRoot = API_ROOT }) {
//   const [expanded, setExpanded] = useState(true);
//   const [buildings, setBuildings] = useState([]);
//   const [floors, setFloors] = useState([]);
//   const [rooms, setRooms] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [loadError, setLoadError] = useState("");
//   const [activeDevice, setActiveDevice] = useState(null);

//   const selectedBuilding = text(filters?.building);
//   const selectedFloor = text(filters?.floor);
//   const selectedRoom = text(filters?.room);
//   const branch = text(filters?.branch);
//   const scope = selectedRoom ? "room" : selectedFloor ? "floor" : selectedBuilding ? "building" : "";

//   useEffect(() => {
//     if (!scope) return undefined;
//     const controller = new AbortController();
//     const token = getToken();
//     const headers = token ? { Authorization: `Bearer ${token}` } : {};
//     const get = async (path) => {
//       const response = await fetch(`${apiRoot}${path}`, { headers, signal: controller.signal });
//       if (!response.ok) throw new Error(`Unable to load ${path.split("/")[1]} (${response.status})`);
//       return rows(await response.json());
//     };
//     const load = async () => {
//       setLoading(true);
//       setLoadError("");
//       try {
//         const [buildingRows, floorRows] = await Promise.all([
//           get("/buildings/"),
//           get("/floors/"),
//         ]);
//         setBuildings(buildingRows);
//         setFloors(floorRows);
//         const inferredBranchId = first(devices?.[0]?.branch_id, devices?.[0]?.branch, null);
//         let selectedFloorRecord = floorRows.find((item) =>
//           same(item?.id, selectedFloor) ||
//           (same(item?.name, selectedFloor) && (!branch || same(item?.branch_name, branch) || (inferredBranchId && same(item?.branch, inferredBranchId))))
//         );
//         if (selectedFloorRecord?.id) {
//           const roomRows = await get(`/rooms/?floor=${encodeURIComponent(selectedFloorRecord.id)}`);
//           setRooms(roomRows);
//         } else if (scope === "floor" || scope === "room") {
//           setRooms(await get("/rooms/"));
//         } else {
//           setRooms([]);
//         }
//       } catch (error) {
//         if (error.name !== "AbortError") setLoadError(error.message || "Unable to load the building hierarchy.");
//       } finally {
//         if (!controller.signal.aborted) setLoading(false);
//       }
//     };
//     load();
//     return () => controller.abort();
//   }, [apiRoot, scope, selectedBuilding, selectedFloor, selectedRoom, branch]);

//   const branchId = useMemo(() => first(devices?.[0]?.branch_id, devices?.[0]?.branch, null), [devices]);
//   const buildingRecord = useMemo(() => buildings.find((item) =>
//     same(item?.id, selectedBuilding) ||
//     (same(item?.name, selectedBuilding) && (!branch || (branchId && same(item?.branch, branchId))))
//   ), [buildings, selectedBuilding, branch, branchId]);
//   const buildingFloors = useMemo(() => floors.filter((floor) => {
//     const sameBuilding = buildingRecord?.id ? same(floor?.building, buildingRecord.id) : same(floor?.building_name, selectedBuilding);
//     const sameBranch = !branch || same(floor?.branch_name, branch) || (branchId && same(floor?.branch, branchId));
//     return sameBuilding && sameBranch;
//   }), [floors, buildingRecord, selectedBuilding, branch, branchId]);

//   const floorRecord = useMemo(() => floors.find((item) => same(item?.id, selectedFloor) || (same(item?.name, selectedFloor) && (!branch || same(item?.branch_name, branch)))), [floors, selectedFloor, branch]);
//   const floorRooms = useMemo(() => rooms.filter((room) => floorRecord?.id ? same(room?.floor, floorRecord.id) : true), [rooms, floorRecord]);
//   const roomRecord = useMemo(() => floorRooms.find((item) => same(item?.id, selectedRoom) || same(item?.name, selectedRoom)), [floorRooms, selectedRoom]);

//   const roomDeviceMap = useMemo(() => {
//     const map = new Map();
//     floorRooms.forEach((room) => map.set(text(room.id), (Array.isArray(devices) ? devices : []).filter((device) => deviceMatchesRoom(device, room))));
//     return map;
//   }, [floorRooms, devices]);
//   const selectedRoomDevices = useMemo(() => (Array.isArray(devices) ? devices : []).filter((device) => roomRecord ? deviceMatchesRoom(device, roomRecord) : same(first(device?.room_name, device?.roomName), selectedRoom)), [devices, roomRecord, selectedRoom]);

//   const title = scope === "building" ? (buildingRecord?.name || selectedBuilding) : scope === "floor" ? (floorRecord?.name || selectedFloor) : (roomRecord?.name || selectedRoom);
//   // const selectedDevices = scope === "room" ? selectedRoomDevices : [];
//   const selectedDevices = scope === "room"
//     ? selectedRoomDevices
//     : scope === "floor"
//       ? Array.from(roomDeviceMap.values()).flat()
//       : [];
//   const activeDeviceRecord = selectedDevices.find((device, index) =>
//     text(first(device?.id, device?.ac_id, device?.device_id, index)) === activeDevice
//   ) || null;

//   const floorSplitIndex = Math.ceil(floorRooms.length / 2);

//   const floorTopRooms = floorRooms.slice(0, floorSplitIndex);
//   const floorBottomRooms = floorRooms.slice(floorSplitIndex);

//   const renderFloorRoom = (room) => {
//       const roomDevices = roomDeviceMap.get(text(room.id)) || [];

//       return (
//           <div className="fpw__struct-room" key={room.id}>
//               <div className="fpw__struct-room-header">
//                   <div>
//                       <strong>{room.name}</strong>
//                       <small>{room.code || "ROOM"}</small>
//                   </div>

//                   <span>
//                       {roomDevices.length} AC
//                   </span>
//               </div>

//               <div className="fpw__struct-room-devices">
//                   {roomDevices.length ? (
//                       roomDevices.map((device, index) => {
//                           const key = text(
//                               first(
//                                   device?.id,
//                                   device?.ac_id,
//                                   device?.device_id,
//                                   index
//                               )
//                           );

//                           const status = statusOf(device);

//                           const name = first(
//                               device?.device_name,
//                               device?.ac_name,
//                               device?.name,
//                               device?.ac_id,
//                               `AC Unit ${index + 1}`
//                           );

//                           return (
//                               <button
//                                   key={key}
//                                   type="button"
//                                   className={`fpw__struct-ac ${
//                                       status === "online"
//                                           ? "is-online"
//                                           : "is-offline"
//                                   }`}
//                                   title={`${name} | ${status.toUpperCase()} | Click for details`}
//                                   onClick={() => setActiveDevice(key)}
//                               >
//                                   <AirVent size={25} />
//                               </button>
//                           );
//                       })
//                   ) : (
//                       <span className="fpw__struct-empty">
//                           No AC assigned
//                       </span>
//                   )}
//               </div>
//           </div>
//       );
//   };

//   if (!scope) return null;

//   return (
//     <section className="fpw" aria-label="Building and room AC monitor">
//       <button type="button" className="fpw__toggle" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
//         <span className="fpw__toggle-icon">{scope === "building" ? <Building2 size={19} /> : scope === "floor" ? <Activity size={19} /> : <DoorOpen size={19} />}</span>
//         <span className="fpw__toggle-copy"><strong>{title} · {scope === "building" ? "Building overview" : scope === "floor" ? "Floor rooms" : "Room AC plan"}</strong><small>{scope === "building" ? "Floors configured under this building" : scope === "floor" ? "All rooms created by the customer on this floor" : "AC units assigned to the selected room"}</small></span>
//         <span className="fpw__toggle-end">{expanded ? "Collapse" : "Expand"}{expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}</span>
//       </button>

//       {expanded && <div className="fpw__body">
//         {loading && <div className="fpw__message">Loading customer building hierarchy…</div>}
//         {loadError && <div className="fpw__error">{loadError}. Check that the user can access the Buildings, Floors and Rooms APIs.</div>}

//         {!loading && scope === "building" && <>
//           <div className="fpw__summary"><span><Building2 size={16}/> {buildingRecord?.name || selectedBuilding}</span><b>{buildingFloors.length} {buildingFloors.length === 1 ? "floor" : "floors"}</b></div>
//           {buildingFloors.length ? <div className="fpw__floor-list">{buildingFloors.map((floor) => <div className="fpw__floor-card" key={floor.id}><div className="fpw__floor-card-icon"><Activity size={19}/></div><div><strong>{floor.name}</strong><small>{floor.code || "Floor"}</small></div><span>{floor.is_active === false ? "Inactive" : "Configured"}</span></div>)}</div> : <div className="fpw__message">No floors have been created under this building yet.</div>}
//         </>}

//         {/* {!loading && scope === "floor" && <>
//           <div className="fpw__summary"><span><DoorOpen size={16}/> Rooms registered by customer</span><b>{floorRooms.length} {floorRooms.length === 1 ? "room" : "rooms"}</b></div>
//           {floorRooms.length ? <div className="fpw__room-grid">{floorRooms.map((room) => {
//             const roomDevices = roomDeviceMap.get(text(room.id)) || [];
//             const online = roomDevices.filter((device) => statusOf(device) === "online").length;
//             return <div className="fpw__room-card" key={room.id}><div className="fpw__room-top"><DoorOpen size={20}/><span className="fpw__room-code">{room.code || "ROOM"}</span></div><strong>{room.name}</strong><div className="fpw__room-meta"><span>{roomDevices.length} AC {roomDevices.length === 1 ? "unit" : "units"}</span><span>{online} online</span></div></div>;
//           })}</div> : <div className="fpw__message">No rooms have been created under this floor yet.</div>}
//         </>} */}

//         {!loading && scope === "floor" && (
//           <>
//               <div className="fpw__summary">
//                   <span>
//                       <Activity size={16} />
//                       {floorRecord?.name || selectedFloor} · Complete floor layout
//                   </span>

//                   <b>
//                       {floorRooms.length} Rooms
//                   </b>
//               </div>

//               {floorRooms.length ? (
//                   <div className="fpw__struct-floor">

//                       {/* Upper room section */}
//                       <div className="fpw__struct-room-row">
//                           {floorTopRooms.map(renderFloorRoom)}
//                       </div>

//                       {/* Common corridor */}
//                       <div className="fpw__struct-corridor">
//                           <DoorOpen size={19} />
//                           <span>COMMON CORRIDOR</span>
//                       </div>

//                       {/* Lower room section */}
//                       {floorBottomRooms.length > 0 && (
//                           <div className="fpw__struct-room-row">
//                               {floorBottomRooms.map(renderFloorRoom)}
//                           </div>
//                       )}

//                       {/* Floor entrance */}
//                       <div className="fpw__struct-entrance">
//                           <DoorOpen size={19} />
//                           MAIN FLOOR ENTRANCE
//                       </div>

//                   </div>
//               ) : (
//                   <div className="fpw__message">
//                       No rooms have been created under this floor yet.
//                   </div>
//               )}
//           </>
//       )}

//         {!loading && scope === "room" && <>
//           {/* <div className="fpw__summary"><span><DoorOpen size={16}/> {roomRecord?.name || selectedRoom}</span><b>{selectedDevices.length} AC {selectedDevices.length === 1 ? "unit" : "units"}</b></div> */}
//           <div className="fpw__plan-wrap">
//             <div className="fpw__plan-legend">
//               {/* <span><i className="fpw__legend-ac"/> AC position</span> */}
//               <span><i className="fpw__legend-online"/> Online</span>
//               <span><i className="fpw__legend-offline"/> Offline</span>
//             </div>
//             <div className="fpw__room-plan" aria-label={`Simple floor layout for ${roomRecord?.name || selectedRoom}`}>
//               <div className="fpw__plan-entry"><span>ENTRY</span>
//                 <div className="fpw__door-leaf"/>
//                 <div className="fpw__door-arc"/>
//               </div>
//               <div className="fpw__plan-seating">
//                 <div className="fpw__chair-row">
//                   <i/><i/><i/>
//                 </div>
//                 <div className="fpw__table">
//                   <span>TABLE</span>
//                 </div>
//                 <div className="fpw__chair-row">
//                   <i/><i/><i/>
//                 </div>
//               </div>
//               <div className="fpw__waiting-area">
//                 <span className="fpw__waiting-label">WAITING</span>
//                 <div className="fpw__couch"><i/><i/><i/></div>
//               </div>
//               {selectedDevices.map((device, index) => {
//                 const key = text(first(device?.id, device?.ac_id, device?.device_id, index));
//                 const status = statusOf(device);
//                 const name = first(device?.device_name, device?.ac_name, device?.name, device?.ac_id, `AC Unit ${index + 1}`);
//                 const positions = [
//                   { left: "22%", top: "5%" }, { left: "72%", top: "5%" },
//                   { left: "4%", top: "43%" }, { left: "95%", top: "43%" },
//                   { left: "28%", top: "91%" }, { left: "72%", top: "91%" },
//                   { left: "4%", top: "72%" }, { left: "95%", top: "72%" },
//                 ];
//                 const pos = positions[index % positions.length];
//                 return <button key={key} type="button" className={`fpw__plan-ac ${status === "online" ? "is-online" : "is-offline"}`} style={pos} onClick={() => setActiveDevice(key)} aria-label={`View ${name} details`}>
//                   <AirVent size={19} />
//                   <span className="fpw__plan-ac-tip">
//                     <strong>{name}</strong>
//                     <small>{status.toUpperCase()} · {display(numberOf(device?.indoor_temperature, device?.temperature, device?.temp), " °C")}</small>
//                     <em>Click for details</em>
//                   </span>
//                 </button>;
//               })}
//               {!selectedDevices.length && <div className="fpw__plan-empty">No AC units assigned to this room</div>}
//             </div>
//             {/* <p className="fpw__plan-caption">Room layout is a simple schematic. AC markers show the units assigned to this room.</p> */}
//           </div>
          
//           {activeDeviceRecord && <div className="fpw__modal-backdrop" role="presentation" onClick={() => setActiveDevice(null)}>
//             <section className="fpw__modal" role="dialog" aria-modal="true" aria-label="AC device details" onClick={(event) => event.stopPropagation()}>
//               <div className="fpw__modal-header"><div><small>DEVICE INFORMATION</small><h3>{first(activeDeviceRecord?.device_name, activeDeviceRecord?.ac_name, activeDeviceRecord?.name, activeDeviceRecord?.ac_id, "AC Unit")}</h3></div><button type="button" onClick={() => setActiveDevice(null)} aria-label="Close AC details"><X size={18}/></button></div>
//               <div className="fpw__modal-status"><span className={`fpw__status-dot ${statusOf(activeDeviceRecord)}`} />{statusOf(activeDeviceRecord).toUpperCase()}</div>
//               <div className="fpw__detail-grid fpw__detail-grid--modal">
//                 <span><small>AC ID</small><b>{first(activeDeviceRecord?.ac_id, activeDeviceRecord?.device_id, activeDeviceRecord?.id, "—")}</b></span>
//                 <span><small>Temperature</small><b>{display(numberOf(activeDeviceRecord?.indoor_temperature, activeDeviceRecord?.temperature, activeDeviceRecord?.temp), " °C")}</b></span>
//                 <span><small>Humidity</small><b>{display(numberOf(activeDeviceRecord?.indoor_humidity, activeDeviceRecord?.humidity), "%")}</b></span>
//                 <span><small>Voltage</small><b>{display(numberOf(activeDeviceRecord?.voltage, activeDeviceRecord?.Voltage), " V")}</b></span>
//                 <span><small>Current</small><b>{display(numberOf(activeDeviceRecord?.current, activeDeviceRecord?.Current), " A")}</b></span>
//                 <span><small>Power</small><b>{display(numberOf(activeDeviceRecord?.active_power, activeDeviceRecord?.power, activeDeviceRecord?.Power), " W")}</b></span>
//                 <span><small>Energy</small><b>{display(numberOf(activeDeviceRecord?.energy, activeDeviceRecord?.energy_consumption), " kWh")}</b></span>
//                 <span><small>Frequency</small><b>{display(numberOf(activeDeviceRecord?.frequency), " Hz")}</b></span>
//                 <span><small>Power factor</small><b>{display(numberOf(activeDeviceRecord?.power_factor))}</b></span>
//                 <span><small>Last update</small><b>{first(activeDeviceRecord?.timestamp, activeDeviceRecord?.updated_at, activeDeviceRecord?.last_seen, "—")}</b></span>
//               </div>
//             </section>
//           </div>}
//         </>}
//       </div>}
//     </section>
//   );
// }

// export default FloorPlanWidget;


import React, { useEffect, useMemo, useState } from "react";
import { Building2, ChevronDown, ChevronRight, DoorOpen, AirVent, Activity, X, Maximize2 } from "lucide-react";
import "./FloorPlanWidget.css";

const API_ROOT = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api").replace(/\/$/, "");
const text = (value) => value == null ? "" : String(value).trim();
const first = (...values) => values.find((value) => value !== undefined && value !== null && value !== "");
const same = (a, b) => text(a).toLowerCase() === text(b).toLowerCase();
const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(text(value));
const rows = (payload) => Array.isArray(payload) ? payload : Array.isArray(payload?.results) ? payload.results : Array.isArray(payload?.data) ? payload.data : [];
const getToken = () => ["token", "authToken", "access_token", "accessToken"].map((key) => localStorage.getItem(key)).find(Boolean);
const statusOf = (device) => {
  const status = text(first(device?.connectivity_status, device?.device_status, device?.status, device?.relay_state, device?.relay, "offline")).toLowerCase();
  return ["online", "active", "connected", "running", "on", "1", "true"].includes(status) ? "online" : "offline";
};
const numberOf = (...values) => {
  const value = Number(first(...values));
  return Number.isFinite(value) ? value : null;
};
const display = (value, suffix = "") => value == null ? "—" : `${value}${suffix}`;

function deviceMatchesRoom(device, room) {
  const roomIds = [device?.room, device?.room_id, device?.roomId, device?.site?.room].filter(Boolean).map(text);
  if (roomIds.includes(text(room?.id))) return true;
  const roomNames = [device?.room_name, device?.roomName, device?.site?.room_name].filter(Boolean);
  return roomNames.some((name) => same(name, room?.name));
}

function FloorPlanWidget({ filters = {}, devices = [], apiRoot = API_ROOT }) {
  const [expanded, setExpanded] = useState(true);
  const [roomLayoutExpanded, setRoomLayoutExpanded] = useState(false);
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [activeDevice, setActiveDevice] = useState(null);

  // Match the dashboard graph expansion behavior: centered overlay, Escape to close,
  // and prevent the page behind the expanded room layout from scrolling.
  useEffect(() => {
    if (!roomLayoutExpanded) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setRoomLayoutExpanded(false);
    };

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [roomLayoutExpanded]);

  const selectedBuilding = text(filters?.building);
  const selectedFloor = text(filters?.floor);
  const selectedRoom = text(filters?.room);
  const branch = text(filters?.branch);
  const scope = selectedRoom ? "room" : selectedFloor ? "floor" : selectedBuilding ? "building" : "";

  useEffect(() => {
    if (!scope) return undefined;
    const controller = new AbortController();
    const token = getToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const get = async (path) => {
      const response = await fetch(`${apiRoot}${path}`, { headers, signal: controller.signal });
      if (!response.ok) throw new Error(`Unable to load ${path.split("/")[1]} (${response.status})`);
      return rows(await response.json());
    };
    const load = async () => {
      setLoading(true);
      setLoadError("");
      try {
        const [buildingRows, floorRows] = await Promise.all([
          get("/buildings/"),
          get("/floors/"),
        ]);
        setBuildings(buildingRows);
        setFloors(floorRows);
        const inferredBranchId = first(devices?.[0]?.branch_id, devices?.[0]?.branch, null);
        let selectedFloorRecord = floorRows.find((item) =>
          same(item?.id, selectedFloor) ||
          (same(item?.name, selectedFloor) && (!branch || same(item?.branch_name, branch) || (inferredBranchId && same(item?.branch, inferredBranchId))))
        );
        if (selectedFloorRecord?.id) {
          const roomRows = await get(`/rooms/?floor=${encodeURIComponent(selectedFloorRecord.id)}`);
          setRooms(roomRows);
        } else if (scope === "floor" || scope === "room") {
          setRooms(await get("/rooms/"));
        } else {
          setRooms([]);
        }
      } catch (error) {
        if (error.name !== "AbortError") setLoadError(error.message || "Unable to load the building hierarchy.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [apiRoot, scope, selectedBuilding, selectedFloor, selectedRoom, branch]);

  const branchId = useMemo(() => first(devices?.[0]?.branch_id, devices?.[0]?.branch, null), [devices]);
  const buildingRecord = useMemo(() => buildings.find((item) =>
    same(item?.id, selectedBuilding) ||
    (same(item?.name, selectedBuilding) && (!branch || (branchId && same(item?.branch, branchId))))
  ), [buildings, selectedBuilding, branch, branchId]);
  const buildingFloors = useMemo(() => floors.filter((floor) => {
    const sameBuilding = buildingRecord?.id ? same(floor?.building, buildingRecord.id) : same(floor?.building_name, selectedBuilding);
    const sameBranch = !branch || same(floor?.branch_name, branch) || (branchId && same(floor?.branch, branchId));
    return sameBuilding && sameBranch;
  }), [floors, buildingRecord, selectedBuilding, branch, branchId]);

  const floorRecord = useMemo(() => floors.find((item) => same(item?.id, selectedFloor) || (same(item?.name, selectedFloor) && (!branch || same(item?.branch_name, branch)))), [floors, selectedFloor, branch]);
  const floorRooms = useMemo(() => rooms.filter((room) => floorRecord?.id ? same(room?.floor, floorRecord.id) : true), [rooms, floorRecord]);
  const roomRecord = useMemo(() => floorRooms.find((item) => same(item?.id, selectedRoom) || same(item?.name, selectedRoom)), [floorRooms, selectedRoom]);

  const roomDeviceMap = useMemo(() => {
    const map = new Map();
    floorRooms.forEach((room) => map.set(text(room.id), (Array.isArray(devices) ? devices : []).filter((device) => deviceMatchesRoom(device, room))));
    return map;
  }, [floorRooms, devices]);
  const selectedRoomDevices = useMemo(() => (Array.isArray(devices) ? devices : []).filter((device) => roomRecord ? deviceMatchesRoom(device, roomRecord) : same(first(device?.room_name, device?.roomName), selectedRoom)), [devices, roomRecord, selectedRoom]);

  const title = scope === "building" ? (buildingRecord?.name || selectedBuilding) : scope === "floor" ? (floorRecord?.name || selectedFloor) : (roomRecord?.name || selectedRoom);
  // const selectedDevices = scope === "room" ? selectedRoomDevices : [];
  const selectedDevices = scope === "room"
    ? selectedRoomDevices
    : scope === "floor"
      ? Array.from(roomDeviceMap.values()).flat()
      : [];
  const activeDeviceRecord = selectedDevices.find((device, index) =>
    text(first(device?.id, device?.ac_id, device?.device_id, index)) === activeDevice
  ) || null;

  const floorSplitIndex = Math.ceil(floorRooms.length / 2);

  const floorTopRooms = floorRooms.slice(0, floorSplitIndex);
  const floorBottomRooms = floorRooms.slice(floorSplitIndex);

  const renderFloorRoom = (room) => {
      const roomDevices = roomDeviceMap.get(text(room.id)) || [];

      return (
          <div className="fpw__struct-room" key={room.id}>
              <div className="fpw__struct-room-header">
                  <div>
                      <strong>{room.name}</strong>
                      <small>{room.code || "ROOM"}</small>
                  </div>

                  <span>
                      {roomDevices.length} AC
                  </span>
              </div>

              <div className="fpw__struct-room-devices">
                  {roomDevices.length ? (
                      roomDevices.map((device, index) => {
                          const key = text(
                              first(
                                  device?.id,
                                  device?.ac_id,
                                  device?.device_id,
                                  index
                              )
                          );

                          const status = statusOf(device);

                          const name = first(
                              device?.device_name,
                              device?.ac_name,
                              device?.name,
                              device?.ac_id,
                              `AC Unit ${index + 1}`
                          );

                          return (
                              <button
                                  key={key}
                                  type="button"
                                  className={`fpw__struct-ac ${
                                      status === "online"
                                          ? "is-online"
                                          : "is-offline"
                                  }`}
                                  title={`${name} | ${status.toUpperCase()} | Click for details`}
                                  onClick={() => setActiveDevice(key)}
                              >
                                  <AirVent size={25} />
                              </button>
                          );
                      })
                  ) : (
                      <span className="fpw__struct-empty">
                          No AC assigned
                      </span>
                  )}
              </div>
          </div>
      );
  };

  if (!scope) return null;

  return (
    <section className={`fpw${roomLayoutExpanded && scope === "room" ? " ac-dashboard-chart-expanded fpw--room-expanded" : ""}`} aria-label="Building and room AC monitor">
      <button type="button" className="fpw__toggle" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
        <span className="fpw__toggle-icon">{scope === "building" ? <Building2 size={19} /> : scope === "floor" ? <Activity size={19} /> : <DoorOpen size={19} />}</span>
        <span className="fpw__toggle-copy"><strong>{title} · {scope === "building" ? "Building overview" : scope === "floor" ? "Floor rooms" : "Room AC plan"}</strong><small>{scope === "building" ? "Floors configured under this building" : scope === "floor" ? "All rooms created by the customer on this floor" : "AC units assigned to the selected room"}</small></span>
        <span className="fpw__toggle-end">
          {scope === "room" && (
            <span
              role="button"
              tabIndex={0}
              className="fpw__expand-btn"
              title={roomLayoutExpanded ? "Restore Window" : "Expand Window"}
              aria-label={roomLayoutExpanded ? "Restore room layout" : "Expand room layout"}
              onClick={(event) => {
                event.stopPropagation();
                setRoomLayoutExpanded((value) => !value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  setRoomLayoutExpanded((value) => !value);
                }
              }}
            >
              {roomLayoutExpanded ? <X size={18} /> : <Maximize2 size={18} />}
            </span>
          )}
          {/* {expanded ? "Collapse" : "Expand"}{expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />} */}
        </span>
      </button>

      {expanded && <div className="fpw__body">
        {loading && <div className="fpw__message">Loading customer building hierarchy…</div>}
        {loadError && <div className="fpw__error">{loadError}. Check that the user can access the Buildings, Floors and Rooms APIs.</div>}

        {/* {!loading && scope === "building" && <>
          <div className="fpw__summary"><span><Building2 size={16}/> {buildingRecord?.name || selectedBuilding}</span><b>{buildingFloors.length} {buildingFloors.length === 1 ? "floor" : "floors"}</b></div>
          {buildingFloors.length ? <div className="fpw__floor-list">{buildingFloors.map((floor) => <div className="fpw__floor-card" key={floor.id}><div className="fpw__floor-card-icon"><Activity size={19}/></div><div><strong>{floor.name}</strong><small>{floor.code || "Floor"}</small></div><span>{floor.is_active === false ? "Inactive" : "Configured"}</span></div>)}</div> : <div className="fpw__message">No floors have been created under this building yet.</div>}
        </>} */}

        {/* {!loading && scope === "floor" && <>
          <div className="fpw__summary"><span><DoorOpen size={16}/> Rooms registered by customer</span><b>{floorRooms.length} {floorRooms.length === 1 ? "room" : "rooms"}</b></div>
          {floorRooms.length ? <div className="fpw__room-grid">{floorRooms.map((room) => {
            const roomDevices = roomDeviceMap.get(text(room.id)) || [];
            const online = roomDevices.filter((device) => statusOf(device) === "online").length;
            return <div className="fpw__room-card" key={room.id}><div className="fpw__room-top"><DoorOpen size={20}/><span className="fpw__room-code">{room.code || "ROOM"}</span></div><strong>{room.name}</strong><div className="fpw__room-meta"><span>{roomDevices.length} AC {roomDevices.length === 1 ? "unit" : "units"}</span><span>{online} online</span></div></div>;
          })}</div> : <div className="fpw__message">No rooms have been created under this floor yet.</div>}
        </>} */}

        {!loading && scope === "floor" && (
          <>
              {/* <div className="fpw__summary">
                  <span>
                      <Activity size={16} />
                      {floorRecord?.name || selectedFloor} · Complete floor layout
                  </span>
                  <b>
                      {floorRooms.length} Rooms
                  </b>
              </div> */}

              {floorRooms.length ? (
                  <div className="fpw__struct-floor">
                      {/* Upper room section */}
                      <div className="fpw__struct-room-row">
                          {floorTopRooms.map(renderFloorRoom)}
                      </div>
                      {/* Common corridor */}
                      <div className="fpw__struct-corridor">
                          <DoorOpen size={19} />
                          <span>COMMON CORRIDOR</span>
                      </div>
                      {/* Lower room section */}
                      {floorBottomRooms.length > 0 && (
                          <div className="fpw__struct-room-row">
                              {floorBottomRooms.map(renderFloorRoom)}
                          </div>
                      )}
                      {/* Floor entrance */}
                      <div className="fpw__struct-entrance">
                          <DoorOpen size={19} />
                          MAIN FLOOR ENTRANCE
                      </div>
                  </div>
              ) : (
                  <div className="fpw__message">
                      No rooms have been created under this floor yet.
                  </div>
              )}
          </>
      )}
        {!loading && scope === "room" && <>
          {/* <div className="fpw__summary"><span><DoorOpen size={16}/> {roomRecord?.name || selectedRoom}</span><b>{selectedDevices.length} AC {selectedDevices.length === 1 ? "unit" : "units"}</b></div> */}
          <div className="fpw__plan-wrap">
            <div className="fpw__plan-legend">
              {/* <span><i className="fpw__legend-ac"/> AC position</span> */}
              <span><i className="fpw__legend-online"/> Online</span>
              <span><i className="fpw__legend-offline"/> Offline</span>
            </div>
            <div className="fpw__room-plan" aria-label={`Simple floor layout for ${roomRecord?.name || selectedRoom}`}>
              <div className="fpw__plan-entry"><span>ENTRY</span>
                <div className="fpw__door-leaf"/>
                <div className="fpw__door-arc"/>
              </div>
              <div className="fpw__plan-seating">
                <div className="fpw__chair-row">
                  <i/><i/><i/>
                </div>
                <div className="fpw__table">
                  <span>TABLE</span>
                </div>
                <div className="fpw__chair-row">
                  <i/><i/><i/>
                </div>
              </div>
              <div className="fpw__waiting-area">
                <span className="fpw__waiting-label">WAITING</span>
                <div className="fpw__couch"><i/><i/><i/></div>
              </div>
              {selectedDevices.map((device, index) => {
                const key = text(first(device?.id, device?.ac_id, device?.device_id, index));
                const status = statusOf(device);
                const name = first(device?.device_name, device?.ac_name, device?.name, device?.ac_id, `AC Unit ${index + 1}`);
                const positions = [
                  { left: "22%", top: "5%" }, { left: "72%", top: "5%" },
                  { left: "4%", top: "43%" }, { left: "95%", top: "43%" },
                  { left: "28%", top: "91%" }, { left: "72%", top: "91%" },
                  { left: "4%", top: "72%" }, { left: "95%", top: "72%" },
                ];
                const pos = positions[index % positions.length];
                return <button key={key} type="button" className={`fpw__plan-ac ${status === "online" ? "is-online" : "is-offline"}`} style={pos} onClick={() => setActiveDevice(key)} aria-label={`View ${name} details`}>
                  <AirVent size={19} />
                  <span className="fpw__plan-ac-tip">
                    <strong>{name}</strong>
                    <small>{status.toUpperCase()} · {display(numberOf(device?.indoor_temperature, device?.temperature, device?.temp), " °C")}</small>
                    <em>Click for details</em>
                  </span>
                </button>;
              })}
              {!selectedDevices.length && <div className="fpw__plan-empty">No AC units assigned to this room</div>}
            </div>
            {/* <p className="fpw__plan-caption">Room layout is a simple schematic. AC markers show the units assigned to this room.</p> */}
          </div>
          
          {activeDeviceRecord && <div className="fpw__modal-backdrop" role="presentation" onClick={() => setActiveDevice(null)}>
            <section className="fpw__modal" role="dialog" aria-modal="true" aria-label="AC device details" onClick={(event) => event.stopPropagation()}>
              <div className="fpw__modal-header"><div><small>DEVICE INFORMATION</small><h3>{first(activeDeviceRecord?.device_name, activeDeviceRecord?.ac_name, activeDeviceRecord?.name, activeDeviceRecord?.ac_id, "AC Unit")}</h3></div><button type="button" onClick={() => setActiveDevice(null)} aria-label="Close AC details"><X size={18}/></button></div>
              <div className="fpw__modal-status"><span className={`fpw__status-dot ${statusOf(activeDeviceRecord)}`} />{statusOf(activeDeviceRecord).toUpperCase()}</div>
              <div className="fpw__detail-grid fpw__detail-grid--modal">
                <span><small>AC ID</small><b>{first(activeDeviceRecord?.ac_id, activeDeviceRecord?.device_id, activeDeviceRecord?.id, "—")}</b></span>
                <span><small>Temperature</small><b>{display(numberOf(activeDeviceRecord?.indoor_temperature, activeDeviceRecord?.temperature, activeDeviceRecord?.temp), " °C")}</b></span>
                <span><small>Humidity</small><b>{display(numberOf(activeDeviceRecord?.indoor_humidity, activeDeviceRecord?.humidity), "%")}</b></span>
                <span><small>Voltage</small><b>{display(numberOf(activeDeviceRecord?.voltage, activeDeviceRecord?.Voltage), " V")}</b></span>
                <span><small>Current</small><b>{display(numberOf(activeDeviceRecord?.current, activeDeviceRecord?.Current), " A")}</b></span>
                <span><small>Power</small><b>{display(numberOf(activeDeviceRecord?.active_power, activeDeviceRecord?.power, activeDeviceRecord?.Power), " W")}</b></span>
                <span><small>Energy</small><b>{display(numberOf(activeDeviceRecord?.energy, activeDeviceRecord?.energy_consumption), " kWh")}</b></span>
                <span><small>Frequency</small><b>{display(numberOf(activeDeviceRecord?.frequency), " Hz")}</b></span>
                <span><small>Power factor</small><b>{display(numberOf(activeDeviceRecord?.power_factor))}</b></span>
                <span><small>Last update</small><b>{first(activeDeviceRecord?.timestamp, activeDeviceRecord?.updated_at, activeDeviceRecord?.last_seen, "—")}</b></span>
              </div>
            </section>
          </div>}
        </>}
      </div>}
    </section>
  );
}

export default FloorPlanWidget;