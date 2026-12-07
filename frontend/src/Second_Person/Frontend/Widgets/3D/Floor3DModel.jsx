// import React, { useCallback, useMemo, useRef } from "react";
// import * as THREE from "three";
// import ThreeCanvas from "./ThreeCanvas";
// import { deviceKey, deviceName, statusOf } from "../floorPlanShared";
// import { addStudioLights, box, COLORS, easeOutBack, easeOutCubic, makeLabelSprite, progress, std } from "./threeCommon";

// const RW = 4.2;      // room width  (x)
// const RD = 3.5;      // room depth  (z)
// const GAP = 0.55;
// const CORR = 2.3;    // corridor depth
// const WALL_H = 1.0;
// const WALL_T = 0.12;
// const DOOR_W = 1.1;
// const AC_Y = 1.55;   // height of the ceiling cassettes

// const toneOf = (devices) => (!devices.length ? "none" : devices.some((d) => statusOf(d) === "online") ? "online" : "offline");
// const TILE = { online: 0xcdf1d8, offline: 0xf7cccc, none: 0xe3e8ef };
// const STATUS_HEX = { online: COLORS.online, offline: COLORS.offline };

// /**
//  * rooms: [{ id, name, code, devices: [] }]  (first half = back row, second half = front row)
//  * onSelectDevice(key): called when an AC unit is clicked
//  */
// export default function Floor3DModel({ rooms = [], floorName = "Floor", onSelectDevice }) {
//   // live data is read each frame so status changes never rebuild the scene
//   const dataRef = useRef({});
//   dataRef.current = { rooms, onSelectDevice };

//   const buildKey = useMemo(
//     () => rooms.map((r) => `${r.id}:${r.name}:${(r.devices || []).map((d, i) => deviceKey(d, i)).join("+")}`).join("|"),
//     [rooms]
//   );
//   const totals = useMemo(() => {
//     const all = rooms.flatMap((r) => r.devices || []);
//     return { acs: all.length, online: all.filter((d) => statusOf(d) === "online").length };
//   }, [rooms]);

//   const tooltip = useCallback((d) => {
//     const latest = dataRef.current.rooms;
//     if (d.type === "device") {
//       const room = latest.find((r) => String(r.id) === String(d.roomId));
//       const dev = (room?.devices || []).find((x, i) => deviceKey(x, i) === d.key);
//       const status = dev ? statusOf(dev) : d.status;
//       return (<><strong>{d.name}</strong><span className={`m3d__status is-${status}`}>{status.toUpperCase()}</span><em>Click for details</em></>);
//     }
//     const room = latest.find((r) => String(r.id) === String(d.roomId));
//     const devs = room?.devices || [];
//     const on = devs.filter((x) => statusOf(x) === "online").length;
//     return (<><strong>{d.name}</strong><span>{devs.length} AC · {on} online</span></>);
//   }, []);

//   const build = useCallback(({ scene, state }) => {
//     const list = dataRef.current.rooms;
//     const count = list.length;
//     const cols = Math.max(1, Math.ceil(count / 2));
//     const U = cols * (RW + GAP) + GAP;
//     const V = 2 * RD + CORR + 2 * GAP;
//     const slabW = U + 1.4, slabD = V + 1.4;
//     const size = Math.max(slabW, slabD);
//     addStudioLights(scene, size);

//     // ---- platform ----
//     const slab = box(slabW, 0.45, slabD, std(0xaab4c4), { y: -0.225 });
//     scene.add(slab);
//     const top = box(slabW - 0.15, 0.04, slabD - 0.15, std(0xeef2f7, { roughness: 0.9 }), { y: 0.02, cast: false });
//     scene.add(top);

//     // ---- corridor + entrance ----
//     scene.add(box(U, 0.03, CORR, std(0xd9e4f2), { y: 0.05, cast: false }));
//     for (let x = -U / 2 + 0.6; x < U / 2 - 0.6; x += 0.9) scene.add(box(0.45, 0.02, 0.07, std(0xffffff), { x, y: 0.075, cast: false }));
//     const entrance = box(0.9, 0.04, CORR - 0.5, std(0xffd47a, { emissive: 0xffb43c, emissiveIntensity: 0.35 }), { x: -U / 2 - 0.35, y: 0.06, cast: false });
//     scene.add(entrance);
//     const entranceLabel = makeLabelSprite("MAIN ENTRANCE", 0.42, { font: "700 40px system-ui, sans-serif", bg: "rgba(30,41,59,.88)", color: "#fff", border: null });
//     entranceLabel.position.set(-U / 2 - 0.6, 1.0, 0);
//     scene.add(entranceLabel);

//     // ---- rooms ----
//     const wallMat = std(0xf8fafc, { roughness: 0.6 });
//     const wallCap = std(0xcbd5e1, { roughness: 0.6 });
//     const rowZ = CORR / 2 + RD / 2;
//     const pickables = [];
//     const roomObjs = [];
//     const deviceObjs = [];

//     list.forEach((room, i) => {
//       const back = i < cols;
//       const col = back ? i : i - cols;
//       const cx = -U / 2 + GAP + RW / 2 + col * (RW + GAP);
//       const cz = back ? -rowZ : rowZ;
//       const inward = back ? 1 : -1;                // direction from the room centre toward the corridor
//       const g = new THREE.Group();
//       g.position.set(cx, 0, cz);
//       const devices = room.devices || [];
//       const tone = toneOf(devices);

//       const tileMat = std(TILE[tone], { roughness: 0.85, emissive: STATUS_HEX[tone] || 0x000000, emissiveIntensity: 0 });
//       const tile = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.06, RD), tileMat);
//       tile.position.y = 0.07;
//       tile.receiveShadow = true;
//       g.add(tile);

//       const walls = new THREE.Group();
//       walls.add(box(RW + WALL_T, WALL_H, WALL_T, wallMat, { y: WALL_H / 2, z: -inward * (RD / 2) }));                  // outer wall
//       walls.add(box(WALL_T, WALL_H, RD, wallMat, { x: -RW / 2, y: WALL_H / 2 }));
//       walls.add(box(WALL_T, WALL_H, RD, wallMat, { x: RW / 2, y: WALL_H / 2 }));
//       const seg = (RW - DOOR_W) / 2;                                                                                   // corridor wall with a door gap
//       walls.add(box(seg, WALL_H, WALL_T, wallMat, { x: -(DOOR_W / 2 + seg / 2), y: WALL_H / 2, z: inward * (RD / 2) }));
//       walls.add(box(seg, WALL_H, WALL_T, wallMat, { x: DOOR_W / 2 + seg / 2, y: WALL_H / 2, z: inward * (RD / 2) }));
//       walls.add(box(RW + WALL_T, 0.05, WALL_T + 0.04, wallCap, { y: WALL_H + 0.02, z: -inward * (RD / 2), cast: false }));
//       walls.userData.grow = true;
//       g.add(walls);

//       const label = makeLabelSprite(room.name || "Room", 0.52, { font: "700 44px system-ui, sans-serif" });
//       label.position.set(0, WALL_H + 1.25 + (devices.length ? 0.45 : 0), 0);
//       g.add(label);

//       const roomPick = { clickable: false, type: "room", roomId: room.id, name: room.name || "Room" };
//       tile.userData.pick = roomPick;
//       walls.children.forEach((w) => { w.userData.pick = roomPick; });

//       // ---- AC cassettes ----
//       const n = devices.length;
//       const perRow = n > 4 ? Math.ceil(n / 2) : n;
//       devices.forEach((device, k) => {
//         const key = deviceKey(device, k);
//         const rowIdx = n > 4 ? Math.floor(k / perRow) : 0;
//         const inRow = n > 4 ? k % perRow : k;
//         const rowCount = n > 4 ? Math.min(perRow, n - rowIdx * perRow) : n;
//         const x = (inRow - (rowCount - 1) / 2) * Math.min(1.2, (RW - 0.9) / Math.max(1, rowCount));
//         const z = n > 4 ? (rowIdx - 0.5) * 1.0 : 0;
//         const unit = new THREE.Group();
//         unit.position.set(x, AC_Y, z);
//         const body = box(0.62, 0.16, 0.62, std(0xf1f5f9, { roughness: 0.35, metalness: 0.2 }));
//         const vent = box(0.42, 0.02, 0.42, std(0x1f2937), { y: -0.085, cast: false });
//         const ledMat = new THREE.MeshBasicMaterial({ color: STATUS_HEX[statusOf(device)] });
//         const led = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.03), ledMat);
//         led.position.set(0, -0.02, 0.32);
//         const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 40), new THREE.MeshBasicMaterial({ color: STATUS_HEX[statusOf(device)], transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
//         ring.rotation.x = -Math.PI / 2;
//         ring.position.y = -AC_Y + 0.11;
//         const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.46, AC_Y - 0.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: COLORS.online, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
//         beam.position.y = -(AC_Y - 0.2) / 2 - 0.08;
//         unit.add(body, vent, led, ring, beam);
//         const pick = { clickable: true, type: "device", key, name: deviceName(device, k), roomId: room.id, status: statusOf(device) };
//         body.userData.pick = pick; vent.userData.pick = pick; led.userData.pick = pick;
//         unit.userData.pick = pick;
//         unit.scale.setScalar(0.001);
//         g.add(unit);
//         pickables.push(unit);
//         deviceObjs.push({ unit, ledMat, ring, beam, key, roomId: room.id, delay: 0.5 + i * 0.12 + k * 0.1, baseY: AC_Y, hoverK: 0, phase: i * 1.3 + k });
//       });

//       walls.scale.y = 0.001;
//       g.scale.set(1, 1, 1);
//       scene.add(g);
//       pickables.push(tile, ...walls.children);
//       roomObjs.push({ g, walls, tileMat, roomId: room.id, label, delay: i * 0.12, tone });
//     });

//     // ---- camera ----
//     const target = new THREE.Vector3(0, 0.4, 0);
//     const dir = new THREE.Vector3(0.55, 0.85, 0.95).normalize();
//     const dist = Math.max(10, size * 0.97);
//     const view = { target, position: target.clone().add(dir.multiplyScalar(dist)), minDistance: 4, maxDistance: dist * 2.2 };

//     let intro = 0;
//     const update = (dt, t) => {
//       intro += dt;
//       const { rooms: live } = dataRef.current;
//       const hoveredRoom = state.hover ? String(state.hover.roomId) : null;
//       roomObjs.forEach(({ walls, tileMat, roomId, label, delay }) => {
//         walls.scale.y = Math.max(0.001, easeOutCubic(progress(intro, delay, 0.6)));
//         label.material.opacity = easeOutCubic(progress(intro, delay + 0.3, 0.5));
//         const goal = hoveredRoom === String(roomId) ? 0.22 : 0;
//         tileMat.emissiveIntensity += (goal - tileMat.emissiveIntensity) * 0.2;
//       });
//       deviceObjs.forEach((d) => {
//         const room = live.find((r) => String(r.id) === String(d.roomId));
//         const idx = (room?.devices || []).findIndex((x, i) => deviceKey(x, i) === d.key);
//         const status = idx >= 0 ? statusOf(room.devices[idx]) : "offline";
//         const on = status === "online";
//         d.ledMat.color.setHex(STATUS_HEX[status]);
//         d.ring.material.color.setHex(STATUS_HEX[status]);
//         d.beam.visible = on;
//         const hovered = state.hover?.type === "device" && state.hover.key === d.key;
//         d.hoverK += ((hovered ? 1 : 0) - d.hoverK) * 0.25;
//         d.unit.scale.setScalar(Math.max(0.001, easeOutBack(progress(intro, d.delay, 0.55))) * (1 + d.hoverK * 0.25));
//         d.unit.position.y = d.baseY + Math.sin(t * 1.8 + d.phase) * 0.04;
//         const pulse = (t * 0.9 + d.phase) % 1;
//         d.ring.scale.setScalar(on ? 0.85 + pulse * 0.55 : 1);
//         d.ring.material.opacity = on ? 0.5 * (1 - pulse) : 0.3;
//         d.beam.material.opacity = 0.08 + Math.sin(t * 2.4 + d.phase) * 0.04;
//         d.unit.userData.pick.status = status;
//       });
//     };

//     return { pickables, update, view };
//   }, []);

//   return (
//     <ThreeCanvas
//       build={build}
//       buildKey={buildKey}
//       renderTooltip={tooltip}
//       onPick={(d) => d.type === "device" && dataRef.current.onSelectDevice?.(d.key)}
//       ariaLabel={`3D floor layout of ${floorName}`}
//       legend={(
//         <>
//           <b>{floorName}</b>
//           <span><i className="m3d__sw is-online" /> Online</span>
//           <span><i className="m3d__sw is-offline" /> Offline</span>
//           <span><i className="m3d__sw is-none" /> No AC</span>
//           <span className="m3d__legend-line">{rooms.length} rooms · {totals.online}/{totals.acs} AC online</span>
//         </>
//       )}
//       hint="Click an AC unit for details · Drag to rotate · Scroll to zoom"
//     />
//   );
// }



import React, { useCallback, useMemo, useRef } from "react";
import * as THREE from "three";
import ThreeCanvas from "./ThreeCanvas";
import { deviceKey, deviceName, statusOf } from "../floorPlanShared";
import { addStudioLights, box, COLORS, easeOutBack, easeOutCubic, makeLabelSprite, progress, std } from "./threeCommon";

const RW = 4.2;      // room width  (x)
const RD = 3.5;      // room depth  (z)
const GAP = 0.55;
const CORR = 2.3;    // corridor depth
const WALL_H = 1.5;
const WALL_T = 0.12;
const DOOR_W = 1.1;
const AC_Y = 1.12;   // height of the wall-mounted units

const toneOf = (devices) => (!devices.length ? "none" : devices.some((d) => statusOf(d) === "online") ? "online" : "offline");
const TILE = { online: 0xcdf1d8, offline: 0xf7cccc, none: 0xe3e8ef };
const STATUS_HEX = { online: COLORS.online, offline: COLORS.offline };

/**
 * rooms: [{ id, name, code, devices: [] }]  (first half = back row, second half = front row)
 * onSelectDevice(key): called when an AC unit is clicked
 */
export default function Floor3DModel({ rooms = [], floorName = "Floor", onSelectDevice }) {
  // live data is read each frame so status changes never rebuild the scene
  const dataRef = useRef({});
  dataRef.current = { rooms, onSelectDevice };

  const buildKey = useMemo(
    () => rooms.map((r) => `${r.id}:${r.name}:${(r.devices || []).map((d, i) => deviceKey(d, i)).join("+")}`).join("|"),
    [rooms]
  );
  const totals = useMemo(() => {
    const all = rooms.flatMap((r) => r.devices || []);
    return { acs: all.length, online: all.filter((d) => statusOf(d) === "online").length };
  }, [rooms]);

  const tooltip = useCallback((d) => {
    const latest = dataRef.current.rooms;
    if (d.type === "device") {
      const room = latest.find((r) => String(r.id) === String(d.roomId));
      const dev = (room?.devices || []).find((x, i) => deviceKey(x, i) === d.key);
      const status = dev ? statusOf(dev) : d.status;
      return (<><strong>{d.name}</strong><span className={`m3d__status is-${status}`}>{status.toUpperCase()}</span><em>Click for details</em></>);
    }
    const room = latest.find((r) => String(r.id) === String(d.roomId));
    const devs = room?.devices || [];
    const on = devs.filter((x) => statusOf(x) === "online").length;
    return (<><strong>{d.name}</strong><span>{devs.length} AC · {on} online</span></>);
  }, []);

  const build = useCallback(({ scene, state }) => {
    const list = dataRef.current.rooms;
    const count = list.length;
    const cols = Math.max(1, Math.ceil(count / 2));
    const U = cols * (RW + GAP) + GAP;
    const V = 2 * RD + CORR + 2 * GAP;
    const slabW = U + 1.4, slabD = V + 1.4;
    const size = Math.max(slabW, slabD);
    addStudioLights(scene, size);

    // ---- platform ----
    const slab = box(slabW, 0.45, slabD, std(0xaab4c4), { y: -0.225 });
    scene.add(slab);
    const top = box(slabW - 0.15, 0.04, slabD - 0.15, std(0xeef2f7, { roughness: 0.9 }), { y: 0.02, cast: false });
    scene.add(top);

    // ---- corridor + entrance ----
    scene.add(box(U, 0.03, CORR, std(0xd9e4f2), { y: 0.05, cast: false }));
    for (let x = -U / 2 + 0.6; x < U / 2 - 0.6; x += 0.9) scene.add(box(0.45, 0.02, 0.07, std(0xffffff), { x, y: 0.075, cast: false }));
    const entrance = box(0.9, 0.04, CORR - 0.5, std(0xffd47a, { emissive: 0xffb43c, emissiveIntensity: 0.35 }), { x: -U / 2 - 0.35, y: 0.06, cast: false });
    scene.add(entrance);
    const entranceLabel = makeLabelSprite("MAIN ENTRANCE", 0.42, { font: "700 40px system-ui, sans-serif", bg: "rgba(30,41,59,.88)", color: "#fff", border: null });
    entranceLabel.position.set(-U / 2 - 0.6, 1.0, 0);
    scene.add(entranceLabel);

    // ---- rooms ----
    const wallMat = std(0xf8fafc, { roughness: 0.6 });
    const wallCap = std(0xcbd5e1, { roughness: 0.6 });
    const rowZ = CORR / 2 + RD / 2;
    const pickables = [];
    const roomObjs = [];
    const deviceObjs = [];

    list.forEach((room, i) => {
      const back = i < cols;
      const col = back ? i : i - cols;
      const cx = -U / 2 + GAP + RW / 2 + col * (RW + GAP);
      const cz = back ? -rowZ : rowZ;
      const inward = back ? 1 : -1;                // direction from the room centre toward the corridor
      const g = new THREE.Group();
      g.position.set(cx, 0, cz);
      const devices = room.devices || [];
      const tone = toneOf(devices);

      const tileMat = std(TILE[tone], { roughness: 0.85, emissive: STATUS_HEX[tone] || 0x000000, emissiveIntensity: 0 });
      const tile = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.06, RD), tileMat);
      tile.position.y = 0.07;
      tile.receiveShadow = true;
      g.add(tile);

      const walls = new THREE.Group();
      walls.add(box(RW + WALL_T, WALL_H, WALL_T, wallMat, { y: WALL_H / 2, z: -inward * (RD / 2) }));                  // outer wall
      walls.add(box(WALL_T, WALL_H, RD, wallMat, { x: -RW / 2, y: WALL_H / 2 }));
      walls.add(box(WALL_T, WALL_H, RD, wallMat, { x: RW / 2, y: WALL_H / 2 }));
      const seg = (RW - DOOR_W) / 2;                                                                                   // corridor wall with a door gap
      walls.add(box(seg, WALL_H, WALL_T, wallMat, { x: -(DOOR_W / 2 + seg / 2), y: WALL_H / 2, z: inward * (RD / 2) }));
      walls.add(box(seg, WALL_H, WALL_T, wallMat, { x: DOOR_W / 2 + seg / 2, y: WALL_H / 2, z: inward * (RD / 2) }));
      walls.add(box(RW + WALL_T, 0.05, WALL_T + 0.04, wallCap, { y: WALL_H + 0.02, z: -inward * (RD / 2), cast: false }));
      walls.userData.grow = true;
      g.add(walls);

      const label = makeLabelSprite(room.name || "Room", 0.52, { font: "700 44px system-ui, sans-serif" });
      label.position.set(0, WALL_H + 0.9, 0);
      g.add(label);

      const roomPick = { clickable: false, type: "room", roomId: room.id, name: room.name || "Room" };
      tile.userData.pick = roomPick;
      walls.children.forEach((w) => { w.userData.pick = roomPick; });

      // ---- wall-mounted split ACs ----
      // "front" = wall opposite the door, "door" = the wall with the doorway.
      // Units are added one by one in this order, then the pattern repeats (on a lower row once a wall is full):
      //   1-2 front, 3 left, 4 right, 5 left, 6 right, 7-8 door wall
      const n = devices.length;
      const ORDER = ["front", "front", "left", "right", "left", "right", "door", "door"];
      const PER_ROW = { front: 3, left: 2, right: 2, door: 2 };
      const wallOf = devices.map((_, k) => ORDER[k % ORDER.length]);
      const wallIdx = {};
      const slotInWall = wallOf.map((w) => { wallIdx[w] = (wallIdx[w] ?? -1) + 1; return wallIdx[w]; });
      const wallTotal = wallOf.reduce((acc, w) => ({ ...acc, [w]: (acc[w] || 0) + 1 }), {});
      const doorSide = (RW - DOOR_W) / 2;
      const wallFace = WALL_T / 2 + 0.12;                       // unit centre sits this far off the wall centre line
      devices.forEach((device, k) => {
        const key = deviceKey(device, k);
        const wall = wallOf[k];
        const idx = slotInWall[k];
        const perRow = PER_ROW[wall];
        const row = Math.floor(idx / perRow);
        const inRow = idx % perRow;
        const rowCount = Math.min(perRow, wallTotal[wall] - row * perRow);
        const along = (inRow - (rowCount - 1) / 2);
        const slot = { x: 0, y: Math.max(0.3, AC_Y - row * 0.5), z: 0, rotY: 0 };
        if (wall === "front") {
          slot.x = along * 1.25;
          slot.z = -inward * (RD / 2) + inward * wallFace;
          slot.rotY = inward > 0 ? 0 : Math.PI;
        } else if (wall === "door") {
          // one unit either side of the doorway
          const side = inRow === 0 ? -1 : 1;
          slot.x = side * (DOOR_W / 2 + doorSide / 2);
          slot.z = inward * (RD / 2) - inward * wallFace;
          slot.rotY = inward > 0 ? Math.PI : 0;
        } else if (wall === "left") {
          slot.x = -RW / 2 + wallFace;
          slot.z = along * 1.2;
          slot.rotY = Math.PI / 2;
        } else {
          slot.x = RW / 2 - wallFace;
          slot.z = along * 1.2;
          slot.rotY = -Math.PI / 2;
        }
        const unit = new THREE.Group();
        unit.position.set(slot.x, slot.y, slot.z);
        unit.rotation.y = slot.rotY;                             // local +z faces into the room
        const status0 = statusOf(device);
        const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.55), new THREE.MeshBasicMaterial({ color: STATUS_HEX[status0], transparent: true, opacity: 0.3, depthWrite: false }));
        glow.position.z = -0.115;                                // flush against the wall behind the unit
        const body = box(0.92, 0.3, 0.22, std(0xf8fafc, { roughness: 0.3, metalness: 0.15 }));
        const grille = box(0.8, 0.035, 0.02, std(0x94a3b8), { y: 0.02, z: 0.115, cast: false });
        const ledMat = new THREE.MeshBasicMaterial({ color: STATUS_HEX[status0] });
        const led = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), ledMat);
        led.position.set(0.34, 0.07, 0.115);
        const flap = box(0.8, 0.02, 0.1, std(0xe2e8f0), { y: -0.15, z: 0.07, cast: false });
        // short cone of cool air blowing out of the unit (online only)
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.5, 1.1, 20, 1, true), new THREE.MeshBasicMaterial({ color: COLORS.online, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
        beam.rotation.x = -Math.PI / 3;
        beam.position.set(0, -0.15 - Math.cos(Math.PI / 3) * 0.55, 0.1 + Math.sin(Math.PI / 3) * 0.55);
        unit.add(glow, body, grille, led, flap, beam);
        const pick = { clickable: true, type: "device", key, name: deviceName(device, k), roomId: room.id, status: status0 };
        [body, grille, led, flap, glow].forEach((m) => { m.userData.pick = pick; });
        unit.userData.pick = pick;
        unit.scale.setScalar(0.001);
        g.add(unit);
        pickables.push(unit);
        deviceObjs.push({ unit, ledMat, glow, beam, key, roomId: room.id, delay: 0.5 + i * 0.12 + k * 0.1, hoverK: 0, phase: i * 1.3 + k });
      });

      walls.scale.y = 0.001;
      g.scale.set(1, 1, 1);
      scene.add(g);
      pickables.push(tile, ...walls.children);
      roomObjs.push({ g, walls, tileMat, roomId: room.id, label, delay: i * 0.12, tone });
    });

    // ---- camera ----
    const target = new THREE.Vector3(0, 0.4, 0);
    const dir = new THREE.Vector3(0.55, 0.85, 0.95).normalize();
    const dist = Math.max(10, size * 0.97);
    const view = { target, position: target.clone().add(dir.multiplyScalar(dist)), minDistance: 4, maxDistance: dist * 2.2 };

    let intro = 0;
    const update = (dt, t) => {
      intro += dt;
      const { rooms: live } = dataRef.current;
      const hoveredRoom = state.hover ? String(state.hover.roomId) : null;
      roomObjs.forEach(({ walls, tileMat, roomId, label, delay }) => {
        walls.scale.y = Math.max(0.001, easeOutCubic(progress(intro, delay, 0.6)));
        label.material.opacity = easeOutCubic(progress(intro, delay + 0.3, 0.5));
        const goal = hoveredRoom === String(roomId) ? 0.22 : 0;
        tileMat.emissiveIntensity += (goal - tileMat.emissiveIntensity) * 0.2;
      });
      deviceObjs.forEach((d) => {
        const room = live.find((r) => String(r.id) === String(d.roomId));
        const idx = (room?.devices || []).findIndex((x, i) => deviceKey(x, i) === d.key);
        const status = idx >= 0 ? statusOf(room.devices[idx]) : "offline";
        const on = status === "online";
        d.ledMat.color.setHex(STATUS_HEX[status]);
        d.glow.material.color.setHex(STATUS_HEX[status]);
        d.beam.visible = on;
        const hovered = state.hover?.type === "device" && state.hover.key === d.key;
        d.hoverK += ((hovered ? 1 : 0) - d.hoverK) * 0.25;
        d.unit.scale.setScalar(Math.max(0.001, easeOutBack(progress(intro, d.delay, 0.55))) * (1 + d.hoverK * 0.25));
        d.glow.material.opacity = on ? 0.18 + Math.sin(t * 2 + d.phase) * 0.08 : 0.3 + Math.sin(t * 3 + d.phase) * 0.15;
        d.beam.material.opacity = 0.08 + Math.sin(t * 2.4 + d.phase) * 0.04;
        d.unit.userData.pick.status = status;
      });
    };

    return { pickables, update, view };
  }, []);

  return (
    <ThreeCanvas
      build={build}
      buildKey={buildKey}
      renderTooltip={tooltip}
      onPick={(d) => d.type === "device" && dataRef.current.onSelectDevice?.(d.key)}
      ariaLabel={`3D floor layout of ${floorName}`}
      legend={(
        <>
          <b>{floorName}</b>
          <span><i className="m3d__sw is-online" /> Online</span>
          <span><i className="m3d__sw is-offline" /> Offline</span>
          <span><i className="m3d__sw is-none" /> No AC</span>
          <span className="m3d__legend-line">{rooms.length} rooms · {totals.online}/{totals.acs} AC online</span>
        </>
      )}
      hint="Click an AC unit for details · Drag to rotate · Scroll to zoom"
    />
  );
}