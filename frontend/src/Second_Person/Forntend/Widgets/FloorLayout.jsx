import React, { Suspense, lazy, useMemo, useState, useEffect } from "react";
import { Activity, Maximize2, X } from "lucide-react";
import LayoutCard from "./LayoutCard";
import DeviceModal from "./DeviceModal";
import Floor3D from "./FloorPlan";

// Real WebGL model, loaded only when the layout is expanded.
const Floor3DModel = lazy(() => import("./3D/Floor3DModel"));

import {
  API_ROOT,
  deviceKey,
  deviceMatchesRoom,
  text,
  useHierarchyData,
} from "./floorPlanShared";


/* ==========================================================================
   FloorLayout
   --------------------------------------------------------------------------
   Rooms of the floor selected in `filters.floor`, split around a common
   corridor, each annotated with its AC units.

   Renders the lightweight SVG plan inline. When expanded, it swaps in the
   lazy-loaded WebGL model and takes over the viewport as a modal.
   ========================================================================== */

function FloorLayout({ filters = {}, devices = [], apiRoot = API_ROOT }) {
  /* ------------------------------------------------------------------
     Hierarchy data
     ------------------------------------------------------------------ */

  const enabled = Boolean(filters?.floor);

  const {
    floorRooms,
    loading,
    loadError,
    floorRecord,
    selectedFloor,
  } = useHierarchyData({
    filters,
    devices,
    apiRoot,
    enabled,
    withRooms: true,
  });

  /* ------------------------------------------------------------------
     Device selection
     ------------------------------------------------------------------ */

  const [activeDevice, setActiveDevice] = useState(null);

  const deviceList = Array.isArray(devices) ? devices : [];

  /** Map of room id -> AC devices located in that room. */
  const roomDeviceMap = useMemo(() => {
    const map = new Map();

    floorRooms.forEach((room) =>
      map.set(
        text(room.id),
        deviceList.filter((device) => deviceMatchesRoom(device, room))
      )
    );

    return map;
  }, [floorRooms, devices]);

  /** Flat list of every AC on the current floor (across all rooms). */
  const floorDevices = useMemo(
    () => Array.from(roomDeviceMap.values()).flat(),
    [roomDeviceMap]
  );

  /** The selected AC record, resolved from its stable device key. */
  const activeDeviceRecord =
    floorDevices.find(
      (device, index) => deviceKey(device, index) === activeDevice
    ) || null;

  /* ------------------------------------------------------------------
     Expanded (fullscreen 3D) state
     ------------------------------------------------------------------ */

  const [expanded, setExpanded] = useState(false);

  // While expanded: lock page scroll and close on Escape.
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

  /* ------------------------------------------------------------------
     Rooms annotated with their devices
     ------------------------------------------------------------------ */

  const roomsWithDevices = useMemo(
    () =>
      floorRooms.map((room) => ({
        ...room,
        devices: roomDeviceMap.get(text(room.id)) || [],
      })),
    [floorRooms, roomDeviceMap]
  );

  /* ------------------------------------------------------------------
     Derived display values
     ------------------------------------------------------------------ */

  const displayFloorName = floorRecord?.name || selectedFloor;

  /* ------------------------------------------------------------------
     Guards
     ------------------------------------------------------------------ */

  if (!enabled) return null;

  /* ------------------------------------------------------------------
     Render
     ------------------------------------------------------------------ */

  return (
    <LayoutCard
      className={
        expanded
          ? "ac-dashboard-chart-expanded fpw--floor-expanded fpw--m3d"
          : ""
      }
      icon={<Activity size={19} />}
      title={`${displayFloorName} · Floor rooms`}
      subtitle="All rooms created by the customer on this floor"
      ariaLabel="Floor layout"
      action={
        <span
          role="button"
          tabIndex={0}
          className="fpw__expand-btn"
          title={expanded ? "Restore Window" : "Expand to 3D view"}
          aria-label={
            expanded ? "Restore floor layout" : "Expand floor layout in 3D"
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
      {/* ---------- Loading / error states ---------- */}
      {loading && (
        <div className="fpw__message">
          Loading customer building hierarchy…
        </div>
      )}

      {loadError && (
        <div className="fpw__error">
          {loadError}. Check that the user can access the Floors and Rooms APIs.
        </div>
      )}

      {/* ---------- Plan or 3D model ---------- */}
      {!loading &&
        (floorRooms.length ? (
          expanded ? (
            <Suspense
              fallback={<div className="fpw__m3d-loading">Loading 3D model…</div>}
            >
              <Floor3DModel
                rooms={roomsWithDevices}
                floorName={displayFloorName}
                onSelectDevice={setActiveDevice}
              />
            </Suspense>
          ) : (
            <Floor3D rooms={roomsWithDevices} onSelectDevice={setActiveDevice} />
          )
        ) : (
          <div className="fpw__message">
            No rooms have been created under this floor yet.
          </div>
        ))}

      {/* ---------- Device telemetry popup ---------- */}
      <DeviceModal
        device={activeDeviceRecord}
        onClose={() => setActiveDevice(null)}
      />
    </LayoutCard>
  );
}

export default FloorLayout;