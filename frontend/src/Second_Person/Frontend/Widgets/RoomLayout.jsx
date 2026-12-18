// import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
// import { AirVent, DoorOpen, Maximize2, X } from "lucide-react";
// import LayoutCard from "./LayoutCard";
// import DeviceModal from "./DeviceModal";

// import {
//   API_ROOT,
//   deviceKey,
//   deviceMatchesRoom,
//   deviceName,
//   display,
//   first,
//   numberOf,
//   same,
//   statusOf,
//   useHierarchyData,
// } from "./floorPlanShared";

// // Real WebGL model, loaded only when the layout is expanded.
// const Room3DModel = lazy(() => import("./3D/Room3DModel"));


// /** Fixed anchor points for AC markers around the room schematic. */
// const POSITIONS = [
//   { left: "22%", top: "5%" },
//   { left: "72%", top: "5%" },
//   { left: "4%", top: "43%" },
//   { left: "95%", top: "43%" },
//   { left: "28%", top: "91%" },
//   { left: "72%", top: "91%" },
//   { left: "4%", top: "72%" },
//   { left: "95%", top: "72%" },
// ];


// /* ==========================================================================
//    RoomLayout
//    --------------------------------------------------------------------------
//    Schematic for the room selected in `filters.room`, showing the AC units
//    assigned to it. Swaps to the lazy-loaded 3D model when expanded.
//    ========================================================================== */

// function RoomLayout({ filters = {}, devices = [], apiRoot = API_ROOT }) {
//   /* ------------------------------------------------------------------
//      Hierarchy data
//      ------------------------------------------------------------------ */

//   const enabled = Boolean(filters?.room);

//   const {
//     loading,
//     loadError,
//     roomRecord,
//     selectedRoom,
//   } = useHierarchyData({
//     filters,
//     devices,
//     apiRoot,
//     enabled,
//     withRooms: true,
//   });

//   /* ------------------------------------------------------------------
//      UI state
//      ------------------------------------------------------------------ */

//   const [activeDevice, setActiveDevice] = useState(null);
//   const [expanded, setExpanded] = useState(false);

//   // Centered overlay like the dashboard graphs: Escape closes,
//   // and the page behind does not scroll.
//   useEffect(() => {
//     if (!expanded) return undefined;

//     const onKeyDown = (event) => {
//       if (event.key === "Escape") setExpanded(false);
//     };

//     const oldOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";

//     document.addEventListener("keydown", onKeyDown);

//     return () => {
//       document.body.style.overflow = oldOverflow;
//       document.removeEventListener("keydown", onKeyDown);
//     };
//   }, [expanded]);

//   /* ------------------------------------------------------------------
//      Device selection
//      ------------------------------------------------------------------ */

//   /**
//    * AC units assigned to this room. When the room record is known, match
//    * by the shared hierarchy helper; otherwise fall back to comparing the
//    * device's room name against the selected room.
//    */
//   const roomDevices = useMemo(
//     () =>
//       (Array.isArray(devices) ? devices : []).filter((device) =>
//         roomRecord
//           ? deviceMatchesRoom(device, roomRecord)
//           : same(
//               first(device?.room_name, device?.roomName),
//               selectedRoom
//             )
//       ),
//     [devices, roomRecord, selectedRoom]
//   );

//   /** The selected AC record, resolved from its stable device key. */
//   const activeDeviceRecord =
//     roomDevices.find(
//       (device, index) => deviceKey(device, index) === activeDevice
//     ) || null;

//   /* ------------------------------------------------------------------
//      Derived display values
//      ------------------------------------------------------------------ */

//   const displayRoomName = roomRecord?.name || selectedRoom;

//   /* ------------------------------------------------------------------
//      Guards
//      ------------------------------------------------------------------ */

//   if (!enabled) return null;

//   /* ------------------------------------------------------------------
//      Handlers
//      ------------------------------------------------------------------ */

//   const toggleExpanded = (event) => {
//     event.stopPropagation();
//     setExpanded((value) => !value);
//   };

//   /* ------------------------------------------------------------------
//      Render
//      ------------------------------------------------------------------ */

//   return (
//     <LayoutCard
//       className={
//         expanded ? "ac-dashboard-chart-expanded fpw--room-expanded fpw--m3d" : ""
//       }
//       icon={<DoorOpen size={19} />}
//       title={`${displayRoomName} · Room AC plan`}
//       subtitle="AC units assigned to the selected room"
//       ariaLabel="Room layout"
//       action={
//         <span
//           role="button"
//           tabIndex={0}
//           className="fpw__expand-btn"
//           title={expanded ? "Restore Window" : "Expand to 3D view"}
//           aria-label={expanded ? "Restore room layout" : "Expand room layout in 3D"}
//           onClick={toggleExpanded}
//           onKeyDown={(event) => {
//             if (event.key === "Enter" || event.key === " ") {
//               event.preventDefault();
//               toggleExpanded(event);
//             }
//           }}
//         >
//           {expanded ? <X size={18} /> : <Maximize2 size={18} />}
//         </span>
//       }
//     >
//       {/* ---------- Loading / error states ---------- */}
//       {loading && (
//         <div className="fpw__message">
//           Loading customer building hierarchy…
//         </div>
//       )}

//       {loadError && (
//         <div className="fpw__error">
//           {loadError}. Check that the user can access the Floors and Rooms APIs.
//         </div>
//       )}

//       {/* ---------- Expanded: 3D model ---------- */}
//       {!loading && expanded && (
//         <Suspense
//           fallback={<div className="fpw__m3d-loading">Loading 3D model…</div>}
//         >
//           <Room3DModel
//             roomName={displayRoomName}
//             devices={roomDevices}
//             onSelectDevice={setActiveDevice}
//           />
//         </Suspense>
//       )}

//       {/* ---------- Inline: schematic + device modal ---------- */}
//       {!loading && (
//         <>
//           {!expanded && (
//             <div className="fpw__plan-wrap">
//               {/* Legend */}
//               <div className="fpw__plan-legend">
//                 <span>
//                   <i className="fpw__legend-online" /> Online
//                 </span>
//                 <span>
//                   <i className="fpw__legend-offline" /> Offline
//                 </span>
//               </div>

//               {/* Plan canvas */}
//               <div
//                 className="fpw__room-plan"
//                 aria-label={`Simple floor layout for ${displayRoomName}`}
//               >
//                 {/* Entry door */}
//                 <div className="fpw__plan-entry">
//                   <span>ENTRY</span>
//                   <div className="fpw__door-leaf" />
//                   <div className="fpw__door-arc" />
//                 </div>

//                 {/* Seating */}
//                 <div className="fpw__plan-seating">
//                   <div className="fpw__chair-row">
//                     <i />
//                     <i />
//                     <i />
//                   </div>
//                   <div className="fpw__table">
//                     <span>TABLE</span>
//                   </div>
//                   <div className="fpw__chair-row">
//                     <i />
//                     <i />
//                     <i />
//                   </div>
//                 </div>

//                 {/* Waiting area */}
//                 {/* <div className="fpw__waiting-area">
//                   <span className="fpw__waiting-label">WAITING</span>
//                   <div className="fpw__couch">
//                     <i />
//                     <i />
//                     <i />
//                   </div>
//                 </div> */}

//                 {/* AC markers */}
//                 {roomDevices.map((device, index) => {
//                   const key = deviceKey(device, index);
//                   const status = statusOf(device);
//                   const name = deviceName(device, index);

//                   return (
//                     <button
//                       key={key}
//                       type="button"
//                       className={`fpw__plan-ac ${
//                         status === "online" ? "is-online" : "is-offline"
//                       }`}
//                       style={POSITIONS[index % POSITIONS.length]}
//                       onClick={() => setActiveDevice(key)}
//                       aria-label={`View ${name} details`}
//                     >
//                       <AirVent size={19} />
//                       <span className="fpw__plan-ac-tip">
//                         <strong>{name}</strong>
//                         <small>
//                           {status.toUpperCase()} ·{" "}
//                           {display(
//                             numberOf(
//                               device?.indoor_temperature,
//                               device?.temperature,
//                               device?.temp
//                             ),
//                             " °C"
//                           )}
//                         </small>
//                         <em>Click for details</em>
//                       </span>
//                     </button>
//                   );
//                 })}

//                 {/* Empty note */}
//                 {!roomDevices.length && (
//                   <div className="fpw__plan-empty">
//                     No AC units assigned to this room
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           <DeviceModal
//             device={activeDeviceRecord}
//             onClose={() => setActiveDevice(null)}
//           />
//         </>
//       )}
//     </LayoutCard>
//   );
// }

// export default RoomLayout;


// // import React, { useCallback, useMemo, useRef } from "react";
// // import * as THREE from "three";
// // import ThreeCanvas from "./3D/ThreeCanvas";
// // import { deviceKey, deviceName, display, numberOf, statusOf } from "./floorPlanShared";
// // import { addStudioLights, box, COLORS, easeOutBack, easeOutCubic, makeLabelSprite, progress, std } from "./3D/threeCommon";

// // const RW = 11;      // room width (x)
// // const RD = 8;       // room depth (z)
// // const WH = 3.4;     // wall height
// // const WT = 0.22;
// // const PARTICLES = 70;
// // const STATUS_HEX = { online: COLORS.online, offline: COLORS.offline };

// // /** Where each AC goes: the back wall first, then the left wall. Returns { pos, rotY, dir } */
// // function acSlots(count) {
// //   const onBack = Math.ceil(count / 2);
// //   const onLeft = count - onBack;
// //   const slots = [];
// //   for (let i = 0; i < onBack; i += 1) {
// //     const x = (i - (onBack - 1) / 2) * Math.min(3.6, (RW - 3) / Math.max(1, onBack));
// //     slots.push({ pos: new THREE.Vector3(x, WH - 0.75, -RD / 2 + WT / 2 + 0.2), rotY: 0, dir: new THREE.Vector3(0, -0.55, 1).normalize() });
// //   }
// //   for (let i = 0; i < onLeft; i += 1) {
// //     const z = (i - (onLeft - 1) / 2) * Math.min(3.2, (RD - 3) / Math.max(1, onLeft)) + 0.3;
// //     slots.push({ pos: new THREE.Vector3(-RW / 2 + WT / 2 + 0.2, WH - 0.75, z), rotY: Math.PI / 2, dir: new THREE.Vector3(1, -0.55, 0).normalize() });
// //   }
// //   return slots;
// // }

// // /** Cutaway 3D room: back + left walls, furniture, wall-mounted ACs with animated airflow. */
// // export default function Room3DModel({ roomName = "Room", devices = [], onSelectDevice }) {
// //   const dataRef = useRef({});
// //   dataRef.current = { devices, onSelectDevice };
// //   const buildKey = useMemo(() => `${roomName}|${devices.map((d, i) => deviceKey(d, i)).join("+")}`, [roomName, devices]);
// //   const online = devices.filter((d) => statusOf(d) === "online").length;

// //   const tooltip = useCallback((d) => {
// //     const dev = dataRef.current.devices.find((x, i) => deviceKey(x, i) === d.key);
// //     const status = dev ? statusOf(dev) : d.status;
// //     const t = dev ? numberOf(dev.indoor_temperature, dev.temperature, dev.temp) : null;
// //     return (
// //       <>
// //         <strong>{d.name}</strong>
// //         <span className={`m3d__status is-${status}`}>{status.toUpperCase()} · {display(t, " °C")}</span>
// //         <em>Click for details</em>
// //       </>
// //     );
// //   }, []);

// //   const build = useCallback(({ scene, state }) => {
// //     const list = dataRef.current.devices;
// //     addStudioLights(scene, 16);

// //     // ---------- shell ----------
// //     const floor = box(RW + 1.2, 0.3, RD + 1.2, std(0xb9a58a, { roughness: 0.85 }), { y: -0.15 });
// //     scene.add(floor);
// //     const boards = new THREE.Group();
// //     for (let i = 0; i < 12; i += 1) boards.add(box(RW, 0.01, 0.02, std(0x9d8a70), { z: -RD / 2 + (i + 0.5) * (RD / 12), y: 0.005, cast: false }));
// //     scene.add(boards);
// //     const planks = box(RW, 0.02, RD, std(0xcdb99b, { roughness: 0.8 }), { y: 0.01, cast: false });
// //     scene.add(planks);

// //     const wallMat = std(0xf4f6fa, { roughness: 0.6 });
// //     const shell = new THREE.Group();
// //     const back = box(RW + WT, WH, WT, wallMat, { y: WH / 2, z: -RD / 2 });
// //     const left = box(WT, WH, RD, wallMat, { x: -RW / 2, y: WH / 2 });
// //     // low sections of the cut-away walls so the room reads as a closed space
// //     const right = box(WT, 0.35, RD, wallMat, { x: RW / 2, y: 0.175 });
// //     const doorGap = 2.4;
// //     const fSeg = (RW - doorGap) / 2;
// //     const frontL = box(fSeg, 0.35, WT, wallMat, { x: -(doorGap / 2 + fSeg / 2), y: 0.175, z: RD / 2 });
// //     const frontR = box(fSeg, 0.35, WT, wallMat, { x: doorGap / 2 + fSeg / 2, y: 0.175, z: RD / 2 });
// //     shell.add(back, left, right, frontL, frontR);
// //     // skirting + accent band on the back/left walls
// //     shell.add(box(RW, 0.16, 0.04, std(0xcbd5e1), { y: 0.08, z: -RD / 2 + WT / 2 + 0.02, cast: false }));
// //     shell.add(box(0.04, 0.16, RD, std(0xcbd5e1), { x: -RW / 2 + WT / 2 + 0.02, y: 0.08, cast: false }));
// //     // window on the back wall
// //     const sky = new THREE.MeshStandardMaterial({ color: 0xbfe0ff, emissive: 0x9fd0ff, emissiveIntensity: 0.55, roughness: 0.2 });
// //     [-3.2, 3.2].forEach((x) => {
// //       shell.add(box(2.3, 1.5, 0.05, std(0xffffff), { x, y: 1.6, z: -RD / 2 + WT / 2 + 0.01, cast: false }));
// //       shell.add(box(2.1, 1.3, 0.06, sky, { x, y: 1.6, z: -RD / 2 + WT / 2 + 0.02, cast: false }));
// //     });
// //     scene.add(shell);

// //     // entry door + swing arc
// //     const door = new THREE.Group();
// //     door.position.set(doorGap / 2, 0.02, RD / 2);
// //     const leaf = box(doorGap * 0.95, 0.06, 0.07, std(0x8a5a2b), { x: -doorGap * 0.475 });
// //     door.add(leaf);
// //     door.rotation.y = -Math.PI / 3;
// //     scene.add(door);
// //     const arc = new THREE.Mesh(new THREE.RingGeometry(doorGap * 0.93, doorGap * 0.97, 32, 1, Math.PI, Math.PI / 3), new THREE.MeshBasicMaterial({ color: 0x94a3b8, side: THREE.DoubleSide, transparent: true, opacity: 0.6 }));
// //     arc.rotation.x = -Math.PI / 2;
// //     arc.position.set(doorGap / 2, 0.03, RD / 2);
// //     arc.rotation.z = Math.PI / 3 + Math.PI;
// //     scene.add(arc);
// //     const entry = makeLabelSprite("ENTRY", 0.38, { font: "700 38px system-ui, sans-serif", bg: "rgba(30,41,59,.88)", color: "#fff", border: null });
// //     entry.position.set(0, 0.9, RD / 2 + 0.9);
// //     scene.add(entry);

// //     // ---------- furniture ----------
// //     const furniture = new THREE.Group();
// //     const wood = std(0x8b5e34, { roughness: 0.55 });
// //     // Seating: table nearer the front wall (the wall opposite the door).
// //     // One chair on the front-wall side, two chairs on the door side.
// //     const TX = 0, TZ = -1.45;                 // table centre
// //     const TW = 3.2, TD = 1.7;                 // table size
// //     furniture.add(box(TW, 0.14, TD, wood, { y: 1.0, x: TX, z: TZ }));
// //     [[-1], [1]].forEach(([sx]) => [[-1], [1]].forEach(([sz]) => furniture.add(box(0.14, 1.0, 0.14, wood, { x: TX + sx * (TW / 2 - 0.2), y: 0.5, z: TZ + sz * (TD / 2 - 0.2) }))));
// //     const chairMat = std(0x475569, { roughness: 0.7 });
// //     const addChair = (x, z, facing) => {          // facing: +1 faces +z (back at -z), -1 faces -z
// //       const chair = new THREE.Group();
// //       chair.add(box(0.7, 0.1, 0.7, chairMat, { y: 0.6 }));
// //       chair.add(box(0.7, 0.7, 0.1, chairMat, { y: 0.98, z: -facing * 0.3 }));
// //       [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]].forEach(([cx, cz]) => chair.add(box(0.07, 0.6, 0.07, std(0x1e293b), { x: cx, y: 0.3, z: cz })));
// //       chair.position.set(x, 0, z);
// //       furniture.add(chair);
// //     };
// //     addChair(TX, TZ - (TD / 2 + 0.55), 1);                       // single chair, front-wall side, faces the table
// //     addChair(TX - 0.85, TZ + (TD / 2 + 0.55), -1);               // two chairs on the opposite (door) side
// //     addChair(TX + 0.85, TZ + (TD / 2 + 0.55), -1);
// //     // waiting couch (right/front corner)
// //     const couchMat = std(0x3b82f6, { roughness: 0.8 });
// //     const couch = new THREE.Group();
// //     couch.add(box(3.0, 0.45, 1.0, couchMat, { y: 0.3 }));
// //     couch.add(box(3.0, 0.75, 0.28, couchMat, { y: 0.78, z: 0.38 }));
// //     couch.add(box(0.28, 0.6, 1.0, couchMat, { x: -1.4, y: 0.6 }));
// //     couch.add(box(0.28, 0.6, 1.0, couchMat, { x: 1.4, y: 0.6 }));
// //     [-0.9, 0, 0.9].forEach((x) => couch.add(box(0.82, 0.16, 0.7, std(0x60a5fa), { x, y: 0.6, z: -0.05 })));
// //     couch.position.set(RW / 2 - 2.0, 0, RD / 2 - 1.25);
// //     couch.rotation.y = Math.PI;
// //     furniture.add(couch);
// //     const waiting = makeLabelSprite("WAITING", 0.3, { font: "700 34px system-ui, sans-serif", bg: "rgba(255,255,255,.85)" });
// //     waiting.position.set(RW / 2 - 2.0, 1.8, RD / 2 - 1.25);
// //     scene.add(waiting);
// //     // plant
// //     const plant = new THREE.Group();
// //     plant.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.5, 18), std(0xc2410c)));
// //     plant.children[0].position.y = 0.25;
// //     const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), std(0x3f8f3a));
// //     bush.position.y = 0.95;
// //     bush.castShadow = true;
// //     plant.add(bush);
// //     plant.position.set(-RW / 2 + 0.9, 0, RD / 2 - 0.9);
// //     furniture.add(plant);
// //     furniture.children.forEach((c) => c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }));
// //     scene.add(furniture);

// //     // ---------- air conditioners ----------
// //     const slots = acSlots(list.length);
// //     const pickables = [];
// //     const acObjs = [];
// //     list.forEach((device, k) => {
// //       const slot = slots[k];
// //       const key = deviceKey(device, k);
// //       const status = statusOf(device);
// //       const pick = { clickable: true, type: "device", key, name: deviceName(device, k), status };
// //       const unit = new THREE.Group();
// //       unit.position.copy(slot.pos);
// //       unit.rotation.y = slot.rotY;                  // local +z points into the room
// //       const shellMat = std(0xffffff, { roughness: 0.3, metalness: 0.15 });
// //       const body = box(1.7, 0.5, 0.42, shellMat);
// //       const strip = box(1.5, 0.05, 0.02, std(0xe2e8f0), { y: 0.08, z: 0.215, cast: false });
// //       const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.07), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
// //       panel.position.set(0.5, 0.12, 0.216);
// //       const ledMat = new THREE.MeshBasicMaterial({ color: STATUS_HEX[status] });
// //       const led = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), ledMat);
// //       led.position.set(0.65, 0.12, 0.222);
// //       const flapPivot = new THREE.Group();
// //       flapPivot.position.set(0, -0.2, 0.2);
// //       const flap = box(1.5, 0.03, 0.2, std(0xf1f5f9), { z: 0.1, y: 0, cast: false });
// //       flapPivot.add(flap);
// //       unit.add(body, strip, panel, led, flapPivot);
// //       // halo ring so offline units remain obvious
// //       const halo = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.15, 48), new THREE.MeshBasicMaterial({ color: STATUS_HEX[status], transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }));
// //       halo.position.z = 0.25;
// //       unit.add(halo);
// //       body.userData.pick = pick; flap.userData.pick = pick; strip.userData.pick = pick; panel.userData.pick = pick; led.userData.pick = pick;
// //       unit.userData.pick = pick;
// //       unit.scale.setScalar(0.001);
// //       scene.add(unit);
// //       pickables.push(unit);

// //       // cool-air particles
// //       const positions = new Float32Array(PARTICLES * 3);
// //       const seeds = Array.from({ length: PARTICLES }, () => ({ t: Math.random(), spread: (Math.random() - 0.5) * 1.5, drift: (Math.random() - 0.5) * 0.4, speed: 0.35 + Math.random() * 0.35 }));
// //       const geo = new THREE.BufferGeometry();
// //       geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
// //       const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.2, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending }));
// //       pts.frustumCulled = false;
// //       scene.add(pts);
// //       acObjs.push({ unit, ledMat, halo, flapPivot, pts, positions, seeds, slot, key, pick, delay: 0.6 + k * 0.18, hoverK: 0, phase: k * 1.7 });
// //     });

// //     // ---------- camera ----------
// //     const target = new THREE.Vector3(0, 1.1, 0);
// //     const dir = new THREE.Vector3(0.62, 0.78, 1).normalize();
// //     const dist = 17;
// //     const view = { target, position: target.clone().add(dir.multiplyScalar(dist)), minDistance: 5, maxDistance: 38 };

// //     const right3 = new THREE.Vector3();
// //     let intro = 0;
// //     const update = (dt, t) => {
// //       intro += dt;
// //       shell.scale.y = Math.max(0.001, easeOutCubic(progress(intro, 0, 0.7)));
// //       furniture.scale.setScalar(Math.max(0.001, easeOutBack(progress(intro, 0.25, 0.7))));
// //       const live = dataRef.current.devices;
// //       acObjs.forEach((a) => {
// //         const idx = live.findIndex((x, i) => deviceKey(x, i) === a.key);
// //         const status = idx >= 0 ? statusOf(live[idx]) : "offline";
// //         const on = status === "online";
// //         a.pick.status = status;
// //         a.ledMat.color.setHex(STATUS_HEX[status]);
// //         a.halo.material.color.setHex(STATUS_HEX[status]);
// //         const hovered = state.hover?.type === "device" && state.hover.key === a.key;
// //         a.hoverK += ((hovered ? 1 : 0) - a.hoverK) * 0.25;
// //         a.unit.scale.setScalar(Math.max(0.001, easeOutBack(progress(intro, a.delay, 0.55))) * (1 + a.hoverK * 0.08));
// //         a.halo.material.opacity = hovered ? 0.7 : on ? 0 : 0.35 + Math.sin(t * 3 + a.phase) * 0.2;
// //         // louver swings while running, rests closed when off
// //         const flapGoal = on ? -0.55 + Math.sin(t * 1.3 + a.phase) * 0.28 : 0.1;
// //         a.flapPivot.rotation.x += (flapGoal - a.flapPivot.rotation.x) * 0.1;
// //         // airflow
// //         a.pts.visible = on;
// //         if (on) {
// //           const origin = a.unit.position.clone().add(new THREE.Vector3(0, -0.15, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), a.slot.rotY));
// //           const fwd = a.slot.dir;
// //           right3.set(Math.cos(a.slot.rotY), 0, -Math.sin(a.slot.rotY));
// //           a.seeds.forEach((s, i) => {
// //             s.t += dt * s.speed;
// //             if (s.t > 1) { s.t -= 1; s.spread = (Math.random() - 0.5) * 1.5; }
// //             const d = s.t * 4.2;
// //             const fall = s.t * s.t * 2.1;
// //             a.positions[i * 3] = origin.x + fwd.x * d + right3.x * (s.spread * (0.3 + s.t)) ;
// //             a.positions[i * 3 + 1] = Math.max(0.12, origin.y + fwd.y * d * 0.5 - fall);
// //             a.positions[i * 3 + 2] = origin.z + fwd.z * d + right3.z * (s.spread * (0.3 + s.t));
// //           });
// //           a.pts.geometry.attributes.position.needsUpdate = true;
// //           a.pts.material.opacity = 0.9;
// //         }
// //       });
// //     };

// //     return { pickables, update, view };
// //   }, []);

// //   return (
// //     <ThreeCanvas
// //       build={build}
// //       buildKey={buildKey}
// //       renderTooltip={tooltip}
// //       onPick={(d) => d.type === "device" && dataRef.current.onSelectDevice?.(d.key)}
// //       ariaLabel={`3D view of ${roomName}`}
// //       legend={(
// //         <>
// //           <b>{roomName}</b>
// //           <span><i className="m3d__sw is-online" /> Online</span>
// //           <span><i className="m3d__sw is-offline" /> Offline</span>
// //           <span className="m3d__legend-line">{online}/{devices.length} AC online</span>
// //         </>
// //       )}
// //       hint="Click an AC unit for details · Drag to rotate · Scroll to zoom"
// //     />
// //   );
// // }



import React, {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  DoorOpen,
  Maximize2,
  X,
} from "lucide-react";

import LayoutCard from "./LayoutCard";
import DeviceModal from "./DeviceModal";

import {
  API_ROOT,
  deviceKey,
  deviceMatchesRoom,
  first,
  same,
  statusOf,
  useHierarchyData,
} from "./floorPlanShared";

// The same 3D model is used in normal and expanded views.
const Room3DModel = lazy(() => import("./3D/Room3DModel"));

function RoomLayout({
  filters = {},
  devices = [],
  apiRoot = API_ROOT,
}) {
  // ---------------- HIERARCHY DATA ----------------

  const enabled = Boolean(filters?.room);

  const {
    loading,
    loadError,
    roomRecord,
    selectedRoom,
  } = useHierarchyData({
    filters,
    devices,
    apiRoot,
    enabled,
    withRooms: true,
  });

  // ---------------- UI STATE ----------------

  const [activeDevice, setActiveDevice] = useState(null);
  const [expanded, setExpanded] = useState(false);

  // ---------------- EXPANDED SCREEN ----------------

  useEffect(() => {
    if (!expanded) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    };

    const oldOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  // ---------------- ROOM DEVICES ----------------

  const roomDevices = useMemo(() => {
    return (Array.isArray(devices) ? devices : []).filter(
      (device) => {
        if (roomRecord) {
          return deviceMatchesRoom(device, roomRecord);
        }

        return same(
          first(
            device?.room_name,
            device?.roomName
          ),
          selectedRoom
        );
      }
    );
  }, [devices, roomRecord, selectedRoom]);

  // ---------------- SELECTED DEVICE ----------------

  const activeDeviceRecord =
    roomDevices.find(
      (device, index) =>
        deviceKey(device, index) === activeDevice
    ) || null;

  // ---------------- ROOM NAME ----------------

  const displayRoomName =
    roomRecord?.name || selectedRoom || "Room";

  if (!enabled) return null;

  // ---------------- EXPAND / RESTORE ----------------

  const toggleExpanded = (event) => {
    event.stopPropagation();
    setExpanded((previous) => !previous);
  };

  // ---------------- RENDER ----------------

  return (
    <LayoutCard
      className={`fpw__m3d ${
        expanded
          ? "ac-dashboard-chart-expanded fpw--room-expanded"
          : "fpw--room-preview"
      }`}
      icon={<DoorOpen size={19} />}
      title={`${displayRoomName} · Room AC plan`}
      subtitle="AC units assigned to the selected room"
      ariaLabel="Room layout"
      action={
        <button
          type="button"
          className="fpw__expand-btn"
          title={
            expanded
              ? "Restore Window"
              : "Expand to 3D view"
          }
          aria-label={
            expanded
              ? "Restore room layout"
              : "Expand room layout in 3D"
          }
          onClick={toggleExpanded}
        >
          {expanded ? (
            <X size={18} />
          ) : (
            <Maximize2 size={18} />
          )}
        </button>
      }
    >
      {/* ---------------- LOADING ---------------- */}

      {loading && (
        <div className="fpw__message">
          Loading customer building hierarchy…
        </div>
      )}

      {/* ---------------- ERROR ---------------- */}

      {loadError && (
        <div className="fpw__error">
          {loadError}. Check that the user can access
          the Floors and Rooms APIs.
        </div>
      )}

      {/* ---------------- SAME 3D MODEL IN BOTH MODES ---------------- */}

      {!loading && !loadError && (
        <Suspense
          fallback={
            <div className="fpw__m3d-loading">
              Loading room model…
            </div>
          }
        >
          <Room3DModel
            roomName={displayRoomName}
            devices={roomDevices}
            onSelectDevice={setActiveDevice}
            interactive={expanded}
          />
        </Suspense>
      )}

      {/* ---------------- EMPTY ROOM ---------------- */}

      {!loading && !loadError && roomDevices.length === 0 && (
        <div className="fpw__room-empty">
          No AC units assigned to this room
        </div>
      )}

      {/* ---------------- DEVICE MODAL ---------------- */}

      <DeviceModal
        device={activeDeviceRecord}
        onClose={() => setActiveDevice(null)}
      />
    </LayoutCard>
  );
}

export default RoomLayout;
