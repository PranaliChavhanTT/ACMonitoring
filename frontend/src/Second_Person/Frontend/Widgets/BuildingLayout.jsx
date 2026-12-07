import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Building2, Maximize2, X } from "lucide-react";
import LayoutCard from "./LayoutCard";
import Building3D, { floorNumberOf } from "./Building3D";
import { API_ROOT, getToken, useHierarchyData } from "./floorPlanShared";

// real WebGL model, loaded only when the layout is expanded
const Building3DModel = lazy(() => import("./3D/Building3DModel"));

/**
 * 3D building with present / no-data floors.
 * Shows only when a building is selected in `filters.building`; if `filters.floor` is also set
 * that floor is outlined.
 */
export default function BuildingLayout({ filters = {}, devices = [], apiRoot = API_ROOT }) {
  const enabled = Boolean(filters?.building);
  const { floors, loading, loadError, buildingRecord, floorRecord } = useHierarchyData({ filters, devices, apiRoot, enabled, withBuildings: true });

  const buildingFloors = useMemo(
    () => buildingRecord ? floors.filter((item) => String(item?.building) === String(buildingRecord.id)) : [],
    [floors, buildingRecord]
  );

  // Per-floor AC counts for the whole building (falls back to the floor list if the endpoint is unavailable).
  const [floorStatus, setFloorStatus] = useState(null);
  const buildingId = buildingRecord?.id || "";
  useEffect(() => {
    setFloorStatus(null);
    if (!enabled || !buildingId) return undefined;
    const controller = new AbortController();
    const token = getToken();
    fetch(`${apiRoot}/buildings/${encodeURIComponent(buildingId)}/floor-status/`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => { if (payload) setFloorStatus(payload); })
      .catch(() => {});
    return () => controller.abort();
  }, [apiRoot, enabled, buildingId]);

  const floorSummary = useMemo(() => {
    const source = floorStatus?.floors || buildingFloors;
    return source.map((item) => ({ number: floorNumberOf(item), name: item.name, acCount: Number(item.ac_count) || 0 }));
  }, [floorStatus, buildingFloors]);

  // Expanded: centered popup like the dashboard graphs. Escape closes, page behind does not scroll.
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") setExpanded(false); };
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener("keydown", onKeyDown); };
  }, [expanded]);
  const toggleExpanded = (event) => { event.stopPropagation(); setExpanded((value) => !value); };

  if (!enabled) return null;

  const model3dProps = {
    name: buildingRecord?.name,
    totalFloors: buildingRecord?.total_floors,
    floors: floorSummary,
    assignedAcs: floorStatus ? floorStatus.assigned_acs : null,
    selectedFloor: floorRecord ? floorNumberOf(floorRecord) : null,
  };

  return (
    <LayoutCard
      className={expanded ? "ac-dashboard-chart-expanded fpw--building-expanded fpw--m3d" : ""}
      action={
        <span
          role="button" tabIndex={0} className="fpw__expand-btn"
          title={expanded ? "Restore Window" : "Expand to 3D view"}
          aria-label={expanded ? "Restore building overview" : "Expand building overview in 3D"}
          onClick={toggleExpanded}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggleExpanded(event); } }}
        >
          {expanded ? <X size={18} /> : <Maximize2 size={18} />}
        </span>
      }
      icon={<Building2 size={19} />}
      title={`${buildingRecord?.name || filters.building} · Building overview`}
      subtitle="Floors configured under this building"
      ariaLabel="Building overview"
    >
      {loading && <div className="fpw__message">Loading customer building hierarchy…</div>}
      {loadError && <div className="fpw__error">{loadError}. Check that the user can access the Buildings and Floors APIs.</div>}
      {!loading && !loadError && !buildingRecord && <div className="fpw__message">Building not found.</div>}
      {!loading && buildingRecord && expanded && (
        <Suspense fallback={<div className="fpw__m3d-loading">Loading 3D model…</div>}>
          <Building3DModel {...model3dProps} />
        </Suspense>
      )}
      {!loading && buildingRecord && !expanded && (
        <Building3D
          name={buildingRecord.name}
          totalFloors={buildingRecord.total_floors}
          floors={floorSummary}
          assignedAcs={floorStatus ? floorStatus.assigned_acs : null}
          selectedFloor={floorRecord ? floorNumberOf(floorRecord) : null}
        />
      )}
    </LayoutCard>
  );
}
