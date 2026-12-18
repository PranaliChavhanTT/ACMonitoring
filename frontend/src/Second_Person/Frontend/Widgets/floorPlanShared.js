// Helpers and data loading shared by BuildingLayout, FloorLayout and RoomLayout.
import { useEffect, useMemo, useState } from "react";

export const API_ROOT = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api").replace(/\/$/, "");
export const text = (value) => value == null ? "" : String(value).trim();
export const first = (...values) => values.find((value) => value !== undefined && value !== null && value !== "");
export const same = (a, b) => text(a).toLowerCase() === text(b).toLowerCase();
export const rows = (payload) => Array.isArray(payload) ? payload : Array.isArray(payload?.results) ? payload.results : Array.isArray(payload?.data) ? payload.data : [];
export const getToken = () => ["token", "authToken", "access_token", "accessToken"].map((key) => localStorage.getItem(key)).find(Boolean);
export const statusOf = (device) => {
  const status = text(first(device?.connectivity_status, device?.device_status, device?.status, device?.relay_state, device?.relay, "offline")).toLowerCase();
  return ["online", "active", "connected", "running", "on", "1", "true"].includes(status) ? "online" : "offline";
};
export const numberOf = (...values) => {
  const value = Number(first(...values));
  return Number.isFinite(value) ? value : null;
};
export const display = (value, suffix = "") => value == null ? "—" : `${value}${suffix}`;
export const deviceKey = (device, index) => text(first(device?.id, device?.ac_id, device?.device_id, index));
export const deviceName = (device, index) => first(device?.device_name, device?.ac_name, device?.name, device?.ac_id, `AC Unit ${index + 1}`);

export function deviceMatchesRoom(device, room) {
  const roomIds = [device?.room, device?.room_id, device?.roomId, device?.site?.room].filter(Boolean).map(text);
  if (roomIds.includes(text(room?.id))) return true;
  const roomNames = [device?.room_name, device?.roomName, device?.site?.room_name].filter(Boolean);
  return roomNames.some((name) => same(name, room?.name));
}

/**
 * Loads the hierarchy records a layout needs and resolves the records selected in `filters`.
 *   withBuildings: also load /buildings/      withRooms: also load /rooms/ (for the selected floor)
 */
export function useHierarchyData({ filters = {}, devices = [], apiRoot = API_ROOT, enabled = true, withBuildings = false, withRooms = false }) {
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const selectedBuilding = text(filters?.building);
  const selectedFloor = text(filters?.floor);
  const selectedRoom = text(filters?.room);
  const branch = text(filters?.branch);

  useEffect(() => {
    if (!enabled) return undefined;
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
          withBuildings ? get("/buildings/") : Promise.resolve([]),
          get("/floors/"),
        ]);
        setBuildings(buildingRows);
        setFloors(floorRows);
        if (withRooms) {
          const inferredBranchId = first(devices?.[0]?.branch_id, devices?.[0]?.branch, null);
          const floorRecord = floorRows.find((item) =>
            same(item?.id, selectedFloor) ||
            (same(item?.name, selectedFloor) && (!branch || same(item?.branch_name, branch) || (inferredBranchId && same(item?.branch, inferredBranchId))))
          );
          setRooms(floorRecord?.id ? await get(`/rooms/?floor=${encodeURIComponent(floorRecord.id)}`) : await get("/rooms/"));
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
  }, [apiRoot, enabled, withBuildings, withRooms, selectedBuilding, selectedFloor, selectedRoom, branch]);

  const branchId = useMemo(() => first(devices?.[0]?.branch_id, devices?.[0]?.branch, null), [devices]);
  const buildingRecord = useMemo(() => selectedBuilding ? buildings.find((item) =>
    same(item?.id, selectedBuilding) ||
    (same(item?.name, selectedBuilding) && (!branch || !branchId || same(item?.branch, branchId)))
  ) || null : null, [buildings, selectedBuilding, branch, branchId]);
  const floorRecord = useMemo(() => selectedFloor ? floors.find((item) =>
    same(item?.id, selectedFloor) || (same(item?.name, selectedFloor) && (!branch || same(item?.branch_name, branch)))
  ) || null : null, [floors, selectedFloor, branch]);
  const floorRooms = useMemo(() => rooms.filter((room) => floorRecord?.id ? same(room?.floor, floorRecord.id) : true), [rooms, floorRecord]);
  const roomRecord = useMemo(() => selectedRoom ? floorRooms.find((item) => same(item?.id, selectedRoom) || same(item?.name, selectedRoom)) || null : null, [floorRooms, selectedRoom]);

  return { buildings, floors, rooms, floorRooms, loading, loadError, buildingRecord, floorRecord, roomRecord, selectedBuilding, selectedFloor, selectedRoom, branch };
}
