
import React from "react";
import { AirVent } from "lucide-react";
import { deviceKey, deviceName, statusOf } from "./floorPlanShared";
import "./FloorPlan.css";

const T = 0.26;       // slope of the receding edges
const ROOM_W = 84;    // room size along u
const ROOM_D = 72;    // room size along v
const GAP = 12;
const CORR = 46;      // corridor depth
const H = 18;         // room block height
const SLAB = 10;      // floor slab thickness
const MAX_ICONS = 3;

const proj = (u, v, y) => [-u + v, -(u + v) * T - y];
const P = (list) => list.map(([u, v, y]) => proj(u, v, y).join(",")).join(" ");
const clip = (value, max) => (String(value).length > max ? `${String(value).slice(0, max - 1)}…` : String(value));

/**
 * rooms: [{ id, name, code, devices: [] }]  (first half = back row, second half = front row)
 * onSelectDevice(key): called when an AC icon is clicked
 */
function Floor3D({ rooms = [], onSelectDevice }) {
  const count = rooms.length;
  const cols = Math.max(1, Math.ceil(count / 2));
  const U = cols * ROOM_W + (cols + 1) * GAP;
  const V = 2 * ROOM_D + CORR + 2.5 * GAP;
  const frontV = GAP;
  const corrV = 2 * GAP + ROOM_D;
  const backV = 1.9 * GAP + ROOM_D + CORR;

  // Extra platform space around the complete room layout
  const PLATFORM_PADDING_X = 25;
  const PLATFORM_PADDING_Z = 15;

  const platformLeft = -PLATFORM_PADDING_X;
  const platformRight = U + PLATFORM_PADDING_X;
  const platformFront = -PLATFORM_PADDING_Z;
  const platformBack = V + PLATFORM_PADDING_Z;

  const items = rooms.map((room, i) => {
    const back = i < cols;
    const col = back ? i : i - cols;
    const u0 = GAP + col * (ROOM_W + GAP);
    const v0 = back ? backV : frontV;
    return { room, u0, v0, u1: u0 + ROOM_W, v1: v0 + ROOM_D };
  });
  const painter = [...items].sort((a, b) => (b.u0 + b.v0) - (a.u0 + a.v0));

  const tone = (devices) => {
    if (!devices.length) return "none";
    return devices.some((d) => statusOf(d) === "online") ? "online" : "offline";
  };

  const SIDE_MARGIN = 18;
  const minX = platformFront - platformRight - SIDE_MARGIN;
  const maxX = platformBack - platformLeft + SIDE_MARGIN;

  const minY = -(platformRight + platformBack) * T - H - 34;
  const maxY = -(platformLeft + platformFront) * T + SLAB + 14;
  const width = maxX - minX;

  const corrMid = corrV + CORR / 2;
  const [entryX, entryY] = proj(0, corrMid, 0);

  return (
    <div className="f3d">
      <div className="f3d__legend">
        <span><i className="f3d__dot is-online" /> Online</span>
        <span><i className="f3d__dot is-offline" /> Offline</span>
        <span><i className="f3d__dot is-none" /> No AC</span>
      </div>
  
      <div className="f3d__scroll">
        <svg
          className="f3d__svg"
          viewBox={`${minX} ${minY} ${width} ${maxY - minY}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Isometric floor layout"
        >
          {/* Front thickness */}
          <polygon
            points={P([
              [platformLeft, platformFront, 0],
              [platformRight, platformFront, 0],
              [platformRight, platformFront, -SLAB],
              [platformLeft, platformFront, -SLAB],
            ])}
            className="f3d__slab-l"
          />

          {/* Left thickness */}
          <polygon
            points={P([
              [platformLeft, platformFront, 0],
              [platformLeft, platformBack, 0],
              [platformLeft, platformBack, -SLAB],
              [platformLeft, platformFront, -SLAB],
            ])}
            className="f3d__slab-r"
          />

          {/* Main enlarged platform surface */}
          <polygon
            points={P([
              [platformLeft, platformFront, 0],
              [platformRight, platformFront, 0],
              [platformRight, platformBack, 0],
              [platformLeft, platformBack, 0],
            ])}
            className="f3d__floor"
          />

          {/* corridor + main entrance */}
          <polygon points={P([[0, corrV, 0], [U, corrV, 0], [U, corrV + CORR, 0], [0, corrV + CORR, 0]])} className="f3d__corridor" />
          <polyline points={P([[GAP, corrMid, 0], [U - GAP, corrMid, 0]])} className="f3d__corridor-line" />
          <polygon points={P([[0, corrV + 8, 0], [GAP, corrV + 8, 0], [GAP, corrV + CORR - 8, 0], [0, corrV + CORR - 8, 0]])} className="f3d__entrance" />
          <text x={entryX + 14} y={entryY - 2} className="f3d__tag">MAIN ENTRANCE</text>

          {/* room blocks, far to near */}
          {painter.map(({ room, u0, v0, u1, v1 }) => (
            <g key={room.id} className={`f3d__room is-${tone(room.devices || [])}`}>
              <title>{`${room.name} · ${(room.devices || []).length} AC`}</title>
              <polygon points={P([[u0, v0, 0], [u1, v0, 0], [u1, v0, H], [u0, v0, H]])} className="f3d__room-l" />
              <polygon points={P([[u0, v0, 0], [u0, v1, 0], [u0, v1, H], [u0, v0, H]])} className="f3d__room-r" />
              <polygon points={P([[u0, v0, H], [u1, v0, H], [u1, v1, H], [u0, v1, H]])} className="f3d__room-top" />
            </g>
          ))}

          {/* labels and AC icons stay upright on top of the blocks */}
          {/* {painter.map(({ room, u0, v0, u1, v1 }) => {
            const devices = room.devices || [];
            const [cx, cy] = proj((u0 + u1) / 2, (v0 + v1) / 2, H);
            const shown = devices.slice(0, MAX_ICONS);
            const slots = shown.length + (devices.length > MAX_ICONS ? 1 : 0);
            return (
              <g key={`l-${room.id}`}>
                <text x={cx} y={cy + 8} textAnchor="middle" className="f3d__name">{clip(room.name, 14)}</text>
                <text x={cx} y={cy + 19} textAnchor="middle" className="f3d__code">{`${clip(room.code || "ROOM", 8)} · ${devices.length} AC`}</text>
                {shown.map((device, k) => {
                  const status = statusOf(device);
                  const x = cx + (k - (slots - 1) / 2) * 22;
                  const key = deviceKey(device, k);
                  return (
                    <g key={key} className={`f3d__ac is-${status}`} transform={`translate(${x} ${cy - 15})`} role="button" tabIndex={0}
                      onClick={() => onSelectDevice?.(key)}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelectDevice?.(key); } }}>
                      <title>{`${deviceName(device, k)} | ${status.toUpperCase()} | Click for details`}</title>
                      <circle r={10} />
                      <AirVent x={-6.5} y={-6.5} width={13} height={13} strokeWidth={2.2} />
                    </g>
                  );
                })}
                {devices.length > MAX_ICONS && (
                  <text x={cx + ((slots - 1) / 2) * 22} y={cy - 11} textAnchor="middle" className="f3d__more">{`+${devices.length - MAX_ICONS}`}</text>
                )}
              </g>
            );
          })} */}

          {painter.map(({ room, u0, v0, u1, v1 }) => {
            const devices = room.devices || [];
            const [cx, cy] = proj((u0 + u1) / 2, (v0 + v1) / 2, H);
            const shown = devices.slice(0, MAX_ICONS);
            const slots = shown.length + (devices.length > MAX_ICONS ? 1 : 0);
            return (
              <g key={`l-${room.id}`}>
                <text x={cx} y={cy + 8} textAnchor="middle" className="f3d__name">{clip(room.name, 14)}</text>
                {shown.map((device, k) => {
                  const status = statusOf(device);
                  const x = cx + (k - (slots - 1) / 2) * 22;
                  const key = deviceKey(device, k);
                  return (
                    <g key={key} className={`f3d__ac is-${status}`} transform={`translate(${x} ${cy - 15})`} role="button" tabIndex={0}
                      onClick={() => onSelectDevice?.(key)}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelectDevice?.(key); } }}>
                      <circle r={10} />
                      <AirVent x={-6.5} y={-6.5} width={13} height={13} strokeWidth={2.2} />
                      <g className="f3d__ac-tooltip" aria-hidden="true">
                        <rect className="f3d__ac-tooltip-bg" x="-84" y="-57" width="168" height="43" rx="7" />
                        <path className="f3d__ac-tooltip-arrow" d="M -6 -14 L 0 -7 L 6 -14 Z" />
                        <text className="f3d__ac-tooltip-name" x="0" y="-40" textAnchor="middle">
                          {clip(deviceName(device, k), 23)}
                        </text>
                        <text className="f3d__ac-tooltip-status" x="0" y="-25" textAnchor="middle">
                          {status.toUpperCase()} 
                          {/* · Click for details */}
                        </text>
                      </g>
                    </g>
                  );
                })}
                {devices.length > MAX_ICONS && (
                  <text x={cx + ((slots - 1) / 2) * 22} y={cy - 11} textAnchor="middle" className="f3d__more">{`+${devices.length - MAX_ICONS}`}</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export default Floor3D;