import React, { useEffect, useMemo, useState } from "react";
import { AirVent, DoorOpen, Maximize2, X } from "lucide-react";
import LayoutCard from "./LayoutCard";
import DeviceModal from "./DeviceModal";
import { API_ROOT, deviceKey, deviceMatchesRoom, deviceName, display, first, numberOf, same, statusOf, useHierarchyData } from "./floorPlanShared";

const POSITIONS = [
  { left: "22%", top: "5%" }, { left: "72%", top: "5%" },
  { left: "4%", top: "43%" }, { left: "95%", top: "43%" },
  { left: "28%", top: "91%" }, { left: "72%", top: "91%" },
  { left: "4%", top: "72%" }, { left: "95%", top: "72%" },
];

/** Room schematic for the room selected in `filters.room`, with the ACs assigned to it. */
function RoomLayout({ filters = {}, devices = [], apiRoot = API_ROOT }) {
  const enabled = Boolean(filters?.room);
  const { loading, loadError, roomRecord, selectedRoom } = useHierarchyData({ filters, devices, apiRoot, enabled, withRooms: true });
  const [activeDevice, setActiveDevice] = useState(null);
  const [expanded, setExpanded] = useState(false);

  // Centered overlay like the dashboard graphs: Escape closes, page behind does not scroll.
  useEffect(() => {
    if (!expanded) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") setExpanded(false); };
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener("keydown", onKeyDown); };
  }, [expanded]);

  const roomDevices = useMemo(
    () => (Array.isArray(devices) ? devices : []).filter((device) => roomRecord ? deviceMatchesRoom(device, roomRecord) : same(first(device?.room_name, device?.roomName), selectedRoom)),
    [devices, roomRecord, selectedRoom]
  );
  const activeDeviceRecord = roomDevices.find((device, index) => deviceKey(device, index) === activeDevice) || null;

  if (!enabled) return null;

  const toggleExpanded = (event) => { event.stopPropagation(); setExpanded((value) => !value); };

  return (
    <LayoutCard
      className={expanded ? "ac-dashboard-chart-expanded fpw--room-expanded" : ""}
      icon={<DoorOpen size={19} />}
      title={`${roomRecord?.name || selectedRoom} · Room AC plan`}
      subtitle="AC units assigned to the selected room"
      ariaLabel="Room layout"
      action={
        <span
          role="button" tabIndex={0} className="fpw__expand-btn"
          title={expanded ? "Restore Window" : "Expand Window"}
          aria-label={expanded ? "Restore room layout" : "Expand room layout"}
          onClick={toggleExpanded}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggleExpanded(event); } }}
        >
          {expanded ? <X size={18} /> : 
          <Maximize2 size={18} />
          }
        </span>
      }
    >
      {loading && <div className="fpw__message">Loading customer building hierarchy…</div>}
      {loadError && <div className="fpw__error">{loadError}. Check that the user can access the Floors and Rooms APIs.</div>}
      {!loading && <>
        <div className="fpw__plan-wrap">
          <div className="fpw__plan-legend">
            <span><i className="fpw__legend-online"/> Online</span>
            <span><i className="fpw__legend-offline"/> Offline</span>
          </div>
          <div className="fpw__room-plan" aria-label={`Simple floor layout for ${roomRecord?.name || selectedRoom}`}>
            <div className="fpw__plan-entry"><span>ENTRY</span><div className="fpw__door-leaf"/><div className="fpw__door-arc"/></div>
            <div className="fpw__plan-seating">
              <div className="fpw__chair-row"><i/><i/><i/></div>
              <div className="fpw__table"><span>TABLE</span></div>
              <div className="fpw__chair-row"><i/><i/><i/></div>
            </div>
            <div className="fpw__waiting-area"><span className="fpw__waiting-label">WAITING</span><div className="fpw__couch"><i/><i/><i/></div></div>
            {roomDevices.map((device, index) => {
              const key = deviceKey(device, index);
              const status = statusOf(device);
              const name = deviceName(device, index);
              return (
                <button key={key} type="button" className={`fpw__plan-ac ${status === "online" ? "is-online" : "is-offline"}`} style={POSITIONS[index % POSITIONS.length]} onClick={() => setActiveDevice(key)} aria-label={`View ${name} details`}>
                  <AirVent size={19} />
                  <span className="fpw__plan-ac-tip">
                    <strong>{name}</strong>
                    <small>{status.toUpperCase()} · {display(numberOf(device?.indoor_temperature, device?.temperature, device?.temp), " °C")}</small>
                    <em>Click for details</em>
                  </span>
                </button>
              );
            })}
            {!roomDevices.length && <div className="fpw__plan-empty">No AC units assigned to this room</div>}
          </div>
        </div>
        <DeviceModal device={activeDeviceRecord} onClose={() => setActiveDevice(null)} />
      </>}
    </LayoutCard>
  );
}

export default RoomLayout;