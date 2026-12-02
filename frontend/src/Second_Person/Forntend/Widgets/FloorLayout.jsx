// import React, { useMemo, useState } from "react";
// import { Activity, AirVent, DoorOpen } from "lucide-react";
// import LayoutCard from "./LayoutCard";
// import DeviceModal from "./DeviceModal";
// import { API_ROOT, deviceKey, deviceMatchesRoom, deviceName, statusOf, text, useHierarchyData } from "./floorPlanShared";

// /** Rooms of the floor selected in `filters.floor`, split around a common corridor, with their ACs. */
// function FloorLayout({ filters = {}, devices = [], apiRoot = API_ROOT }) {
//   const enabled = Boolean(filters?.floor);
//   const { floorRooms, loading, loadError, floorRecord, selectedFloor } = useHierarchyData({ filters, devices, apiRoot, enabled, withRooms: true });
//   const [activeDevice, setActiveDevice] = useState(null);

//   const deviceList = Array.isArray(devices) ? devices : [];
//   const roomDeviceMap = useMemo(() => {
//     const map = new Map();
//     floorRooms.forEach((room) => map.set(text(room.id), deviceList.filter((device) => deviceMatchesRoom(device, room))));
//     return map;
//   }, [floorRooms, devices]);
//   const floorDevices = useMemo(() => Array.from(roomDeviceMap.values()).flat(), [roomDeviceMap]);
//   const activeDeviceRecord = floorDevices.find((device, index) => deviceKey(device, index) === activeDevice) || null;

//   const split = Math.ceil(floorRooms.length / 2);
//   const topRooms = floorRooms.slice(0, split);
//   const bottomRooms = floorRooms.slice(split);

//   if (!enabled) return null;

//   const renderRoom = (room) => {
//     const roomDevices = roomDeviceMap.get(text(room.id)) || [];
//     return (
//       <div className="fpw__struct-room" key={room.id}>
//         <div className="fpw__struct-room-header">
//           <div><strong>{room.name}</strong><small>{room.code || "ROOM"}</small></div>
//           <span>{roomDevices.length} AC</span>
//         </div>
//         <div className="fpw__struct-room-devices">
//           {roomDevices.length ? roomDevices.map((device, index) => {
//             const key = deviceKey(device, index);
//             const status = statusOf(device);
//             return (
//               <button key={key} type="button" className={`fpw__struct-ac ${status === "online" ? "is-online" : "is-offline"}`}
//                 title={`${deviceName(device, index)} | ${status.toUpperCase()} | Click for details`}
//                 onClick={() => setActiveDevice(key)}>
//                 <AirVent size={25} />
//               </button>
//             );
//           }) : <span className="fpw__struct-empty">No AC assigned</span>}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <LayoutCard
//       icon={<Activity size={19} />}
//       title={`${floorRecord?.name || selectedFloor} · Floor rooms`}
//       subtitle="All rooms created by the customer on this floor"
//       ariaLabel="Floor layout"
//     >
//       {loading && <div className="fpw__message">Loading customer building hierarchy…</div>}
//       {loadError && <div className="fpw__error">{loadError}. Check that the user can access the Floors and Rooms APIs.</div>}
//       {!loading && (floorRooms.length ? (
//         <div className="fpw__struct-floor">
//           <div className="fpw__struct-room-row">{topRooms.map(renderRoom)}</div>
//           <div className="fpw__struct-corridor">
//             <DoorOpen size={19} />
//             <span>COMMON CORRIDOR</span>
//           </div>
//           {bottomRooms.length > 0 && <div className="fpw__struct-room-row">{bottomRooms.map(renderRoom)}</div>}
//           <div className="fpw__struct-entrance">
//             <DoorOpen size={19} />MAIN FLOOR ENTRANCE</div>
//         </div>
//       ) : (
//         <div className="fpw__message">No rooms have been created under this floor yet.</div>
//       ))}
//       <DeviceModal device={activeDeviceRecord} onClose={() => setActiveDevice(null)} />
//     </LayoutCard>
//   );
// }

// export default FloorLayout;


import React, { useMemo, useState, useEffect } from "react";
import { Activity, Maximize2, X } from "lucide-react";
import LayoutCard from "./LayoutCard";
import DeviceModal from "./DeviceModal";
import Floor3D from "./FloorPlan";
import { API_ROOT, deviceKey, deviceMatchesRoom, text, useHierarchyData } from "./floorPlanShared";

/** Rooms of the floor selected in `filters.floor`, split around a common corridor, with their ACs. */
function FloorLayout({ filters = {}, devices = [], apiRoot = API_ROOT }) {
  const enabled = Boolean(filters?.floor);
  const { floorRooms, loading, loadError, floorRecord, selectedFloor } = useHierarchyData({ filters, devices, apiRoot, enabled, withRooms: true });
  const [activeDevice, setActiveDevice] = useState(null);

  const deviceList = Array.isArray(devices) ? devices : [];
  const roomDeviceMap = useMemo(() => {
    const map = new Map();
    floorRooms.forEach((room) => map.set(text(room.id), deviceList.filter((device) => deviceMatchesRoom(device, room))));
    return map;
  }, [floorRooms, devices]);
  const floorDevices = useMemo(() => Array.from(roomDeviceMap.values()).flat(), [roomDeviceMap]);
  const activeDeviceRecord = floorDevices.find((device, index) => deviceKey(device, index) === activeDevice) || null;

  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") setExpanded(false);
    };

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [expanded]);

  const toggleExpanded = (event) => {
    event.stopPropagation();
    setExpanded((value) => !value);
  };

  const roomsWithDevices = useMemo(
    () => floorRooms.map((room) => ({ ...room, devices: roomDeviceMap.get(text(room.id)) || [] })),
    [floorRooms, roomDeviceMap]
  );

  if (!enabled) return null;

  return (
    <LayoutCard
      className={
        expanded
          ? "ac-dashboard-chart-expanded fpw--floor-expanded"
          : ""
      }
      icon={<Activity size={19} />}
      title={`${floorRecord?.name || selectedFloor} · Floor rooms`}
      subtitle="All rooms created by the customer on this floor"
      ariaLabel="Floor layout"
      action={
        <span
          role="button"
          tabIndex={0}
          className="fpw__expand-btn"
          title={expanded ? "Restore Window" : "Expand Window"}
          aria-label={
            expanded ? "Restore floor layout" : "Expand floor layout"
          }
          onClick={toggleExpanded}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              toggleExpanded(event);
            }
          }}
        >
          {expanded ? <X size={18} /> : <Maximize2 size={18} />}
        </span>
      }
    >
      {loading && <div className="fpw__message">Loading customer building hierarchy…</div>}
      {loadError && <div className="fpw__error">{loadError}. Check that the user can access the Floors and Rooms APIs.</div>}
      {!loading && (floorRooms.length ? (
        <Floor3D rooms={roomsWithDevices} onSelectDevice={setActiveDevice} />
      ) : (
        <div className="fpw__message">No rooms have been created under this floor yet.</div>
      ))}
      <DeviceModal device={activeDeviceRecord} onClose={() => setActiveDevice(null)} />
    </LayoutCard>
  );
}

export default FloorLayout;