import React, { useEffect, useMemo, useState } from "react";
import { Building2 } from "lucide-react";
import LayoutCard from "./LayoutCard";
import Building3D, { floorNumberOf } from "./Building3D";
import { API_ROOT, getToken, useHierarchyData } from "./floorPlanShared";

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

  if (!enabled) return null;

  return (
    <LayoutCard
      icon={<Building2 size={19} />}
      title={`${buildingRecord?.name || filters.building} · Building overview`}
      subtitle="Floors configured under this building"
      ariaLabel="Building overview"
    >
      {loading && <div className="fpw__message">Loading customer building hierarchy…</div>}
      {loadError && <div className="fpw__error">{loadError}. Check that the user can access the Buildings and Floors APIs.</div>}
      {!loading && !loadError && !buildingRecord && <div className="fpw__message">Building not found.</div>}
      {!loading && buildingRecord && (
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
