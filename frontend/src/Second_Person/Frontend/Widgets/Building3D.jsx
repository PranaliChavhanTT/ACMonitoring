// import React, { useMemo } from "react";
// import { Building2, Snowflake } from "lucide-react";
// import "./Building3D.css";


// /* ==========================================================================
//    Constants
//    ========================================================================== */

// const DEFAULT_TOTAL_FLOORS = 10;

// /** Words that can appear in a floor name and map to a floor number. */
// const ORDINALS = {
//   ground: 1,
//   gf: 1,
//   first: 1,
//   second: 2,
//   third: 3,
//   fourth: 4,
//   fifth: 5,
//   sixth: 6,
//   seventh: 7,
//   eighth: 8,
//   ninth: 9,
//   tenth: 10,
// };


// /* ==========================================================================
//    Helpers
//    ========================================================================== */

// /**
//  * Resolve a floor's number from the bottom (Floor 1 .. Floor N).
//  *
//  * Prefers the saved `floor_number`; otherwise reads it from the name, e.g.
//  * "Floor 3", "3rd Floor", "Ground Floor".
//  */
// export function floorNumberOf(floor) {
//   if (!floor) return null;

//   const saved = Number(floor.floor_number);
//   if (
//     floor.floor_number !== null &&
//     floor.floor_number !== undefined &&
//     floor.floor_number !== "" &&
//     Number.isFinite(saved)
//   ) {
//     return saved;
//   }

//   const name = String(floor.name || "")
//     .trim()
//     .toLowerCase();

//   const digits = name.match(/\d+/);
//   if (digits) return Number(digits[0]);

//   const word = name.split(/[^a-z]+/).find((part) => part in ORDINALS);
//   return word !== undefined ? ORDINALS[word] : null;
// }

// const fmtList = (nums) => (nums.length ? `Floor ${nums.join(", ")}` : "—");


// /* ==========================================================================
//    Isometric projection
//    --------------------------------------------------------------------------
//    Front corner at (0, 0); u runs along the left face, v along the right face.
//    ========================================================================== */

// const LW = 230; // left face width
// const RW = 150; // right face width
// const T = 0.26; // slope of the receding edges

// /** Project a 3D point (u, v, height) to 2D SVG coordinates. */
// const proj = (u, v, y) => [-u + v, -(u + v) * T - y];

// /** Project a list of [u, v, y] points to an SVG polygon `points` string. */
// const pts = (list) =>
//   list.map(([u, v, y]) => proj(u, v, y).join(",")).join(" ");


// /* ==========================================================================
//    Building3D
//    ========================================================================== */

// export default function Building3D({
//   name = "Building",
//   totalFloors = DEFAULT_TOTAL_FLOORS,
//   floors = [],
//   selectedFloor = null,
//   assignedAcs = null,
// }) {
//   /* ------------------------------------------------------------------
//      Floor index
//      ------------------------------------------------------------------ */

//   const total = Math.min(
//     100,
//     Math.max(1, Number(totalFloors) || DEFAULT_TOTAL_FLOORS)
//   );

//   /** Map of floor number -> floor record (only numbers within range). */
//   const byNumber = useMemo(() => {
//     const map = new Map();
//     floors.forEach((f) => {
//       if (f.number != null && f.number >= 1 && f.number <= total) {
//         map.set(f.number, f);
//       }
//     });
//     return map;
//   }, [floors, total]);

//   /** Partition 1..total into floors that exist vs. have no data. */
//   const present = [];
//   const noData = [];
//   for (let n = 1; n <= total; n += 1) {
//     (byNumber.has(n) ? present : noData).push(n);
//   }

//   const presentAcs = present.reduce(
//     (sum, n) => sum + (byNumber.get(n)?.acCount || 0),
//     0
//   );
//   const acTotal = assignedAcs ?? presentAcs;

//   /* ------------------------------------------------------------------
//      Layout metrics
//      ------------------------------------------------------------------ */

//   const fh = Math.min(54, Math.max(11, 540 / total)); // floor height
//   const H = total * fh;
//   const CAP = 30;
//   const showText = fh >= 22;
//   const fs = Math.min(17, fh * 0.34);

//   /** Unique id prefix so multiple instances can coexist on one page. */
//   const safeId = useMemo(
//     () => `b3d${Math.random().toString(36).slice(2, 8)}`,
//     []
//   );

//   // Matrices that map a flat face (lx along the face, ly = -height)
//   // onto the two isometric faces.
//   const leftM = `matrix(1 ${T} 0 1 ${-LW} ${-LW * T})`;
//   const rightM = `matrix(1 ${-T} 0 1 0 0)`;

//   /* ------------------------------------------------------------------
//      Floor bands
//      ------------------------------------------------------------------ */

//   const bands = [];

//   for (let n = 1; n <= total; n += 1) {
//     const y0 = -n * fh;
//     const isPresent = byNumber.has(n);
//     const isCurrent = n === selectedFloor;

//     const wy = y0 + fh * 0.22;
//     const wh = fh * 0.56;

//     const winFill = isPresent
//       ? "url(#" + safeId + "wg)"
//       : "url(#" + safeId + "w)";

//     // Left face windows: a near cluster and a far cluster.
//     const leftPanes = [];
//     for (let i = 0; i < 4; i += 1) {
//       leftPanes.push(
//         <rect
//           key={i}
//           x={16 + i * 22}
//           y={wy}
//           width={18}
//           height={wh}
//           fill={winFill}
//         />
//       );
//     }

//     const leftPanes2 = [];
//     for (let i = 0; i < 5; i += 1) {
//       leftPanes2.push(
//         <rect
//           key={i}
//           x={LW - 16 - 5 * 22 + i * 22}
//           y={wy}
//           width={18}
//           height={wh}
//           fill={winFill}
//         />
//       );
//     }

//     // Right face windows.
//     const rightPanes = [];
//     for (let i = 0; i < 4; i += 1) {
//       rightPanes.push(
//         <rect
//           key={i}
//           x={10 + i * 18}
//           y={wy}
//           width={15}
//           height={wh}
//           fill={winFill}
//         />
//       );
//     }

//     bands.push(
//       <g
//         key={n}
//         className={`b3d__band ${isPresent ? "is-present" : "is-nodata"} ${
//           isCurrent ? "is-current" : ""
//         }`}
//       >
//         <title>{`Floor ${n}${
//           isPresent ? ` · ${byNumber.get(n).acCount || 0} AC` : " · no data"
//         }${isCurrent ? " · current floor" : ""}`}</title>

//         {/* ---- Left face ---- */}
//         <g transform={leftM}>
//           <rect x={0} y={y0} width={LW} height={fh} className="b3d__slab" />
//           {isPresent && (
//             <rect
//               x={0}
//               y={y0}
//               width={LW}
//               height={fh}
//               className="b3d__glow"
//             />
//           )}
//           {leftPanes}
//           {leftPanes2}
//         </g>

//         {/* ---- Right face ---- */}
//         <g transform={rightM}>
//           <rect
//             x={0}
//             y={y0}
//             width={RW}
//             height={fh}
//             className="b3d__slab b3d__slab--r"
//           />
//           {isPresent && (
//             <rect
//               x={0}
//               y={y0}
//               width={RW}
//               height={fh}
//               className="b3d__glow b3d__glow--r"
//             />
//           )}
//           {rightPanes}
//           {showText && (
//             <text
//               x={RW - 12}
//               y={y0 + fh / 2 + fs * 0.35}
//               textAnchor="end"
//               fontSize={fs}
//               className="b3d__flabel"
//             >{`Floor ${n}`}</text>
//           )}
//         </g>

//         {/* ---- Current-floor outline ---- */}
//         {isCurrent && (
//           <>
//             <polygon
//               points={pts([
//                 [0, 0, -y0 - fh],
//                 [LW, 0, -y0 - fh],
//                 [LW, 0, -y0],
//                 [0, 0, -y0],
//               ])}
//               className="b3d__current"
//             />
//             <polygon
//               points={pts([
//                 [0, 0, -y0 - fh],
//                 [0, RW, -y0 - fh],
//                 [0, RW, -y0],
//                 [0, 0, -y0],
//               ])}
//               className="b3d__current"
//             />
//           </>
//         )}
//       </g>
//     );
//   }

//   /* ------------------------------------------------------------------
//      Rooftop & viewBox
//      ------------------------------------------------------------------ */

//   const nameSize = Math.max(
//     11,
//     Math.min(26, (190 / Math.max(6, name.length)) * 1.7)
//   );

//   // Rooftop machine-room dimensions (kept for the commented-out block below).
//   const boxU = 70;
//   const boxV = 30;
//   const boxW = 80;
//   const boxD = 70;
//   const boxH = 34;

//   const roofY = H + CAP;
//   const minX = -LW - 70;
//   const maxX = RW + 70;
//   const minY = -(roofY + boxH + (LW + RW) * T) - 14;
//   const maxY = 70;

//   /* ------------------------------------------------------------------
//      Decorative tree (currently unused; kept for the commented block)
//      ------------------------------------------------------------------ */

//   const tree = (u, v, k) => {
//     const [x, y] = proj(u, v, 0);
//     return (
//       <g key={k} transform={`translate(${x} ${y})`}>
//         <rect x={-3} y={-24} width={6} height={26} fill="#7a5230" />
//         <circle cx={0} cy={-40} r={19} fill="#3f8f3a" />
//         <circle cx={-10} cy={-30} r={12} fill="#4aa043" />
//         <circle cx={10} cy={-32} r={13} fill="#36802f" />
//       </g>
//     );
//   };

//   /* ------------------------------------------------------------------
//      Render
//      ------------------------------------------------------------------ */

//   return (
//     <div
//       className="b3d"
//       aria-label={`3D view of ${name}: ${total} floors, ${present.length} present`}
//     >
//       <div className="b3d__visual">
//         <svg
//           viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
//           role="img"
//           aria-label={`${name} building`}
//         >
//           {/* ---------- Gradients & filters ---------- */}
//           <defs>
//             <linearGradient id={`${safeId}w`} x1="0" y1="0" x2="0" y2="1">
//               <stop offset="0" stopColor="#4d86bd" />
//               <stop offset="1" stopColor="#2c5e92" />
//             </linearGradient>

//             <linearGradient id={`${safeId}wg`} x1="0" y1="0" x2="0" y2="1">
//               <stop offset="0" stopColor="#2a9d8f" />
//               <stop offset="1" stopColor="#1b6e6a" />
//             </linearGradient>

//             <linearGradient id={`${safeId}door`} x1="0" y1="0" x2="0" y2="1">
//               <stop offset="0" stopColor="#ffe9a8" />
//               <stop offset="1" stopColor="#ffc860" />
//             </linearGradient>

//             <filter
//               id={`${safeId}blur`}
//               x="-20%"
//               y="-60%"
//               width="140%"
//               height="220%"
//             >
//               <feGaussianBlur stdDeviation="5" />
//             </filter>
//           </defs>

//           {/* ---------- Base / lawn ---------- */}
//           <polygon
//             points={pts(
//               [
//                 [-34, -34, 0],
//                 [LW + 34, -34, 0],
//                 [LW + 34, RW + 34, 0],
//                 [-34, RW + 34, 0],
//               ].map(([u, v]) => [u, v, -12])
//             )}
//             fill="#aab4c2"
//           />
//           <polygon
//             points={pts([
//               [-34, -34, 0],
//               [LW + 34, -34, 0],
//               [LW + 34, RW + 34, 0],
//               [-34, RW + 34, 0],
//             ])}
//             fill="#c9d1dc"
//           />
//           <polygon
//             points={pts([
//               [-22, -22, 0],
//               [LW + 22, -22, 0],
//               [LW + 22, RW + 22, 0],
//               [-22, RW + 22, 0],
//             ])}
//             fill="#6fb454"
//           />
//           <polygon
//             points={pts([
//               [-4, -4, 0],
//               [LW + 4, -4, 0],
//               [LW + 4, RW + 4, 0],
//               [-4, RW + 4, 0],
//             ])}
//             fill="#dfe4ea"
//           />

//           {/* ---------- Glow behind present floors ---------- */}
//           <g filter={`url(#${safeId}blur)`} opacity=".9">
//             {[...byNumber.keys()].map((n) => (
//               <g key={n}>
//                 <polygon
//                   points={pts([
//                     [0, 0, (n - 1) * fh],
//                     [LW, 0, (n - 1) * fh],
//                     [LW, 0, n * fh],
//                     [0, 0, n * fh],
//                   ])}
//                   fill="#4ade80"
//                   opacity=".55"
//                 />
//                 <polygon
//                   points={pts([
//                     [0, 0, (n - 1) * fh],
//                     [0, RW, (n - 1) * fh],
//                     [0, RW, n * fh],
//                     [0, 0, n * fh],
//                   ])}
//                   fill="#4ade80"
//                   opacity=".55"
//                 />
//               </g>
//             ))}
//           </g>

//           {/* ---------- Floor bands ---------- */}
//           {bands}

//           {/* ---------- Entrance, floor 1 ---------- */}
//           <g transform={leftM}>
//             <rect
//               x={LW / 2 - 38}
//               y={-fh * 0.78}
//               width={76}
//               height={fh * 0.78}
//               fill={`url(#${safeId}door)`}
//               stroke="#33475f"
//               strokeWidth="2"
//             />
//             <line
//               x1={LW / 2}
//               y1={-fh * 0.78}
//               x2={LW / 2}
//               y2={0}
//               stroke="#33475f"
//               strokeWidth="1.5"
//             />
//             <rect
//               x={LW / 2 - 48}
//               y={-fh * 0.86}
//               width={96}
//               height={6}
//               fill="#4a6a8a"
//             />
//           </g>

//           {/* ---------- Roof ---------- */}
//           <polygon
//             points={pts([
//               [0, 0, H],
//               [LW, 0, H],
//               [LW, 0, roofY],
//               [0, 0, roofY],
//             ])}
//             fill="#27406b"
//           />
//           <polygon
//             points={pts([
//               [0, 0, H],
//               [0, RW, H],
//               [0, RW, roofY],
//               [0, 0, roofY],
//             ])}
//             fill="#1d3257"
//           />
//           <polygon
//             points={pts([
//               [0, 0, roofY],
//               [LW, 0, roofY],
//               [LW, RW, roofY],
//               [0, RW, roofY],
//             ])}
//             fill="#c4ccd8"
//           />

//           <g transform={leftM}>
//             <text
//               x={LW / 2}
//               y={-H - CAP / 2 + nameSize * 0.35}
//               textAnchor="middle"
//               fontSize={nameSize}
//               fontWeight="700"
//               fill="#fff"
//               className="b3d__name"
//             >
//               {name}
//             </text>
//           </g>

//           {/* ---------- Rooftop machine room (disabled) ---------- */}
//           {/*
//           <polygon points={pts([[boxU, boxV, roofY], [boxU + boxW, boxV, roofY], [boxU + boxW, boxV, roofY + boxH], [boxU, boxV, roofY + boxH]])} fill="#aab4c4" />
//           <polygon points={pts([[boxU, boxV, roofY], [boxU, boxV + boxD, roofY], [boxU, boxV + boxD, roofY + boxH], [boxU, boxV, roofY + boxH]])} fill="#8d98ab" />
//           <polygon points={pts([[boxU, boxV, roofY + boxH], [boxU + boxW, boxV, roofY + boxH], [boxU + boxW, boxV + boxD, roofY + boxH], [boxU, boxV + boxD, roofY + boxH]])} fill="#d3d9e3" />
//           */}

//           {/* ---------- Trees (disabled) ---------- */}
//           {/*
//           {tree(LW + 4, -12, "t1")}
//           {tree(-10, RW + 8, "t2")}
//           */}
//         </svg>
//       </div>

//       {/* ---------- Side panel (disabled) ---------- */}
//       {/*
//       <aside className="b3d__panel">
//         <h4 className="b3d__title">{name}</h4>

//         <div className="b3d__stats">
//           <div><Building2 size={18} /><span>Total Floors : <b>{total}</b></span></div>
//           <div><Snowflake size={18} /><span>Assigned ACs : <b>{acTotal}</b></span></div>
//         </div>

//         <h5 className="b3d__sub">Floor Status</h5>

//         <div className="b3d__row">
//           <i className="b3d__sw is-present" />
//           <div>
//             <strong>Present Floors ({present.length})</strong>
//             <small>{fmtList(present)}</small>
//           </div>
//           <span className="b3d__pill">{presentAcs} ACs</span>
//         </div>

//         <div className="b3d__row">
//           <i className="b3d__sw is-nodata" />
//           <div>
//             <strong>No Data Floors ({noData.length})</strong>
//             <small>{fmtList(noData)}</small>
//           </div>
//         </div>

//         {selectedFloor != null && (
//           <p className="b3d__current-note">
//             <i className="b3d__sw is-current" /> Outlined: Floor {selectedFloor} (currently viewed)
//           </p>
//         )}
//         {selectedFloor == null && (
//           <p className="b3d__note">
//             Tip: add a floor number (or name floors like “Floor 3”) so they are marked on the building.
//           </p>
//         )}
//       </aside>
//       */}
//     </div>
//   );
// }



import React, { useMemo } from "react";
import { Building2, Snowflake } from "lucide-react";
import "./Building3D.css";

const DEFAULT_TOTAL_FLOORS = 10;
const ORDINALS = { ground: 1, gf: 1, first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };

// Floors are numbered from the bottom: Floor 1 .. Floor N.
// Uses the saved floor_number, otherwise reads it from the name ("Floor 3", "3rd Floor", "Ground Floor").
export function floorNumberOf(floor) {
  if (!floor) return null;
  const saved = Number(floor.floor_number);
  if (floor.floor_number !== null && floor.floor_number !== undefined && floor.floor_number !== "" && Number.isFinite(saved)) return saved;
  const name = String(floor.name || "").trim().toLowerCase();
  const digits = name.match(/\d+/);
  if (digits) return Number(digits[0]);
  const word = name.split(/[^a-z]+/).find((part) => part in ORDINALS);
  return word !== undefined ? ORDINALS[word] : null;
}

const fmtList = (nums) => (nums.length ? `Floor ${nums.join(", ")}` : "—");

// ---- isometric projection: front corner at (0,0); u runs along the left face, v along the right face ----
const LW = 230;      // left face width
const RW = 150;      // right face width
const T = 0.26;      // slope of the receding edges
const proj = (u, v, y) => [-u + v, -(u + v) * T - y];
const pts = (list) => list.map(([u, v, y]) => proj(u, v, y).join(",")).join(" ");

export default function Building3D({ name = "Building", totalFloors = DEFAULT_TOTAL_FLOORS, floors = [], selectedFloor = null, assignedAcs = null }) {
  const total = Math.min(100, Math.max(1, Number(totalFloors) || DEFAULT_TOTAL_FLOORS));
  const byNumber = useMemo(() => {
    const map = new Map();
    floors.forEach((f) => { if (f.number != null && f.number >= 1 && f.number <= total) map.set(f.number, f); });
    return map;
  }, [floors, total]);

  const present = [];
  const noData = [];
  for (let n = 1; n <= total; n += 1) (byNumber.has(n) ? present : noData).push(n);
  const presentAcs = present.reduce((sum, n) => sum + (byNumber.get(n)?.acCount || 0), 0);
  const acTotal = assignedAcs ?? presentAcs;

  const fh = Math.min(54, Math.max(11, 540 / total));   // floor height
  const H = total * fh;
  const CAP = 30;
  const showText = fh >= 22;
  const fs = Math.min(17, fh * 0.34);
  const safeId = useMemo(() => `b3d${Math.random().toString(36).slice(2, 8)}`, []);

  // matrices that map a flat face (lx along the face, ly = -height) onto the isometric faces
  const leftM = `matrix(1 ${T} 0 1 ${-LW} ${-LW * T})`;
  const rightM = `matrix(1 ${-T} 0 1 0 0)`;

  const bands = [];
  for (let n = 1; n <= total; n += 1) {
    const y0 = -n * fh;
    const isPresent = byNumber.has(n);
    const isCurrent = n === selectedFloor;
    const wy = y0 + fh * 0.22;
    const wh = fh * 0.56;
    const winFill = isPresent ? "url(#" + safeId + "wg)" : "url(#" + safeId + "w)";
    const leftPanes = [];
    for (let i = 0; i < 4; i += 1) leftPanes.push(<rect key={i} x={16 + i * 22} y={wy} width={18} height={wh} fill={winFill} />);
    const leftPanes2 = [];
    for (let i = 0; i < 5; i += 1) leftPanes2.push(<rect key={i} x={LW - 16 - 5 * 22 + i * 22} y={wy} width={18} height={wh} fill={winFill} />);
    const rightPanes = [];
    for (let i = 0; i < 4; i += 1) rightPanes.push(<rect key={i} x={10 + i * 18} y={wy} width={15} height={wh} fill={winFill} />);
    bands.push(
      <g key={n} className={`b3d__band ${isPresent ? "is-present" : "is-nodata"} ${isCurrent ? "is-current" : ""}`}>
        <title>{`Floor ${n}${isPresent ? ` · ${byNumber.get(n).acCount || 0} AC` : " · no data"}${isCurrent ? " · current floor" : ""}`}</title>
        <g transform={leftM}>
          <rect x={0} y={y0} width={LW} height={fh} className="b3d__slab" />
          {isPresent && <rect x={0} y={y0} width={LW} height={fh} className="b3d__glow" />}
          {leftPanes}{leftPanes2}
        </g>
        <g transform={rightM}>
          <rect x={0} y={y0} width={RW} height={fh} className="b3d__slab b3d__slab--r" />
          {isPresent && <rect x={0} y={y0} width={RW} height={fh} className="b3d__glow b3d__glow--r" />}
          {rightPanes}
          {showText && <text x={RW - 12} y={y0 + fh / 2 + fs * 0.35} textAnchor="end" fontSize={fs} className="b3d__flabel">{`Floor ${n}`}</text>}
        </g>
        {isCurrent && <>
          <polygon points={pts([[0, 0, -y0 - fh], [LW, 0, -y0 - fh], [LW, 0, -y0], [0, 0, -y0]])} className="b3d__current" />
          <polygon points={pts([[0, 0, -y0 - fh], [0, RW, -y0 - fh], [0, RW, -y0], [0, 0, -y0]])} className="b3d__current" />
        </>}
      </g>
    );
  }

  const nameSize = Math.max(11, Math.min(26, 190 / Math.max(6, name.length) * 1.7));
  const boxU = 70, boxV = 30, boxW = 80, boxD = 70, boxH = 34; // rooftop machine room
  const roofY = H + CAP;
  const minX = -LW - 70, maxX = RW + 70;
  const minY = -(roofY + boxH + (LW + RW) * T) - 14;
  const maxY = 70;

  const tree = (u, v, k) => {
    const [x, y] = proj(u, v, 0);
    return (
      <g key={k} transform={`translate(${x} ${y})`}>
        <rect x={-3} y={-24} width={6} height={26} fill="#7a5230" />
        <circle cx={0} cy={-40} r={19} fill="#3f8f3a" />
        <circle cx={-10} cy={-30} r={12} fill="#4aa043" />
        <circle cx={10} cy={-32} r={13} fill="#36802f" />
      </g>
    );
  };

  return (
    <div className="b3d" aria-label={`3D view of ${name}: ${total} floors, ${present.length} present`}>
      <div className="b3d__visual">
        <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} role="img" aria-label={`${name} building`}>
          <defs>
            <linearGradient id={`${safeId}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d86bd" /><stop offset="1" stopColor="#2c5e92" /></linearGradient>
            <linearGradient id={`${safeId}wg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a9d8f" /><stop offset="1" stopColor="#1b6e6a" /></linearGradient>
            <linearGradient id={`${safeId}door`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9a8" /><stop offset="1" stopColor="#ffc860" /></linearGradient>
            <filter id={`${safeId}blur`} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5" /></filter>
          </defs>

          {/* base / lawn */}
          <polygon points={pts([[-34, -34, 0], [LW + 34, -34, 0], [LW + 34, RW + 34, 0], [-34, RW + 34, 0]].map(([u, v]) => [u, v, -12]))} fill="#aab4c2" />
          <polygon points={pts([[-34, -34, 0], [LW + 34, -34, 0], [LW + 34, RW + 34, 0], [-34, RW + 34, 0]])} fill="#c9d1dc" />
          <polygon points={pts([[-22, -22, 0], [LW + 22, -22, 0], [LW + 22, RW + 22, 0], [-22, RW + 22, 0]])} fill="#6fb454" />
          <polygon points={pts([[-4, -4, 0], [LW + 4, -4, 0], [LW + 4, RW + 4, 0], [-4, RW + 4, 0]])} fill="#dfe4ea" />

          {/* glow behind present floors */}
          <g filter={`url(#${safeId}blur)`} opacity=".9">
            {[...byNumber.keys()].map((n) => (
              <g key={n}>
                <polygon points={pts([[0, 0, (n - 1) * fh], [LW, 0, (n - 1) * fh], [LW, 0, n * fh], [0, 0, n * fh]])} fill="#4ade80" opacity=".55" />
                <polygon points={pts([[0, 0, (n - 1) * fh], [0, RW, (n - 1) * fh], [0, RW, n * fh], [0, 0, n * fh]])} fill="#4ade80" opacity=".55" />
              </g>
            ))}
          </g>

          {bands}

          {/* entrance, floor 1 */}
          <g transform={leftM}>
            <rect x={LW / 2 - 38} y={-fh * 0.78} width={76} height={fh * 0.78} fill={`url(#${safeId}door)`} stroke="#33475f" strokeWidth="2" />
            <line x1={LW / 2} y1={-fh * 0.78} x2={LW / 2} y2={0} stroke="#33475f" strokeWidth="1.5" />
            <rect x={LW / 2 - 48} y={-fh * 0.86} width={96} height={6} fill="#4a6a8a" />
          </g>

          {/* roof */}
          <polygon points={pts([[0, 0, H], [LW, 0, H], [LW, 0, roofY], [0, 0, roofY]])} fill="#27406b" />
          <polygon points={pts([[0, 0, H], [0, RW, H], [0, RW, roofY], [0, 0, roofY]])} fill="#1d3257" />
          <polygon points={pts([[0, 0, roofY], [LW, 0, roofY], [LW, RW, roofY], [0, RW, roofY]])} fill="#c4ccd8" />
          <g transform={leftM}>
            <text x={LW / 2} y={-H - CAP / 2 + nameSize * 0.35} textAnchor="middle" fontSize={nameSize} fontWeight="700" fill="#fff" className="b3d__name">{name}</text>
          </g>
          {/* rooftop machine room */}
          {/* <polygon points={pts([[boxU, boxV, roofY], [boxU + boxW, boxV, roofY], [boxU + boxW, boxV, roofY + boxH], [boxU, boxV, roofY + boxH]])} fill="#aab4c4" />
          <polygon points={pts([[boxU, boxV, roofY], [boxU, boxV + boxD, roofY], [boxU, boxV + boxD, roofY + boxH], [boxU, boxV, roofY + boxH]])} fill="#8d98ab" />
          <polygon points={pts([[boxU, boxV, roofY + boxH], [boxU + boxW, boxV, roofY + boxH], [boxU + boxW, boxV + boxD, roofY + boxH], [boxU, boxV + boxD, roofY + boxH]])} fill="#d3d9e3" /> */}

          {/* {tree(LW + 4, -12, "t1")}
          {tree(-10, RW + 8, "t2")} */}
        </svg>
      </div>

      {/* <aside className="b3d__panel"> */}
        {/* <h4 className="b3d__title">{name}</h4> */}
        {/* <div className="b3d__stats">
          <div><Building2 size={18} /><span>Total Floors : <b>{total}</b></span></div>
          <div><Snowflake size={18} /><span>Assigned ACs : <b>{acTotal}</b></span></div>
        </div> */}
        {/* <h5 className="b3d__sub">Floor Status</h5>
        <div className="b3d__row">
          <i className="b3d__sw is-present" />
          <div><strong>Present Floors ({present.length})</strong><small>{fmtList(present)}</small></div>
          <span className="b3d__pill">{presentAcs} ACs</span>
        </div> */}
        {/* <div className="b3d__row">
          <i className="b3d__sw is-nodata" />
          <div><strong>No Data Floors ({noData.length})</strong><small>{fmtList(noData)}</small></div>
        </div> */}
        {/* {selectedFloor != null && <p className="b3d__current-note"><i className="b3d__sw is-current" /> Outlined: Floor {selectedFloor} (currently viewed)</p>}
        {selectedFloor == null && <p className="b3d__note">Tip: add a floor number (or name floors like “Floor 3”) so they are marked on the building.</p>} */}
      {/* </aside> */}
    </div>
  );
}