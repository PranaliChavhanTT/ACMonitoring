import React, { useCallback, useMemo, useRef } from "react";
import * as THREE from "three";
import ThreeCanvas from "./ThreeCanvas";
import { addStudioLights, box, clamp, COLORS, easeOutBack, makeLabelPlane, progress, std } from "./threeCommon";

const W = 6.4;   // building width  (x)
const D = 4.6;   // building depth  (z)
const DEFAULT_TOTAL_FLOORS = 10;

/** Window facade painted on a canvas: one texture for colour, one for the lit (emissive) panes. */
function facadeTextures(cols, litColor) {
  const make = (lit) => {
    const c = document.createElement("canvas");
    c.width = 64 * cols;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = lit ? "#000" : "#e3e8f0";
    g.fillRect(0, 0, c.width, c.height);
    const pad = 10;
    const pw = c.width / cols - pad * 2;
    for (let i = 0; i < cols; i += 1) {
      const x = i * (c.width / cols) + pad;
      g.fillStyle = lit ? litColor : "#38608f";
      g.fillRect(x, 30, pw, 68);
      if (!lit) { g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(x, 30, pw, 12); }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  return { map: make(false), emissiveMap: make(true) };
}

/**
 * Real 3D building. Floors with data glow green; floors with no data stay cool grey-blue.
 * floors: [{ number, name, acCount }]   selectedFloor: number | null
 */
export default function Building3DModel({ name = "Building", totalFloors = DEFAULT_TOTAL_FLOORS, floors = [], selectedFloor = null, assignedAcs = null }) {
  const total = clamp(Number(totalFloors) || DEFAULT_TOTAL_FLOORS, 1, 100);
  const byNumber = useMemo(() => {
    const map = new Map();
    floors.forEach((f) => { if (f.number != null && f.number >= 1 && f.number <= total) map.set(f.number, f); });
    return map;
  }, [floors, total]);
  const presentCount = byNumber.size;
  const acTotal = assignedAcs ?? [...byNumber.values()].reduce((sum, f) => sum + (f.acCount || 0), 0);

  // The scene is rebuilt only when the structure changes.
  const buildKey = `${total}|${[...byNumber.entries()].map(([n, f]) => `${n}:${f.acCount}`).join(",")}|${selectedFloor}|${name}`;
  const hoverTip = useCallback((d) => (
    <>
      <strong>{d.title}</strong>
      <span>{d.present ? `${d.acCount} AC unit${d.acCount === 1 ? "" : "s"}` : "No data"}{d.current ? " · currently viewed" : ""}</span>
    </>
  ), []);

  const dataRef = useRef({});
  dataRef.current = { total, byNumber, selectedFloor, name };

  const build = useCallback(({ scene, state }) => {
    const { total: N, byNumber: map, selectedFloor: sel } = dataRef.current;
    const fh = clamp(12 / N, 0.38, 1.05);            // floor height
    const H = N * fh;
    scene.background = null;
    scene.fog = new THREE.Fog(0xe9eff7, 40, 140);
    const sunLight = addStudioLights(scene, Math.max(24, H * 1.4));

    // ---------- ground ----------
    const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 72), std(0xdfe7f0, { roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.06;
    ground.receiveShadow = true;
    scene.add(ground);
    const lawn = new THREE.Mesh(new THREE.CircleGeometry(11, 64), std(0x7cc36a, { roughness: 1 }));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = -0.04;
    lawn.receiveShadow = true;
    scene.add(lawn);
    const plaza = box(W + 2.6, 0.12, D + 2.6, std(0xe9edf3), { y: -0.0 });
    scene.add(plaza);
    const path = box(2.1, 0.13, 5.2, std(0xcfd6e0), { x: 0, z: D / 2 + 3.6 });
    scene.add(path);

    // ---------- trees ----------
    const trunk = std(0x7a5230);
    const leaf = [std(0x3f8f3a), std(0x4aa043), std(0x36802f)];
    [[-7.2, 3.6], [7.3, 4.4], [-6.8, -4.2], [7.0, -4.0], [-8.4, 0.2], [4.8, 8.0], [-4.8, 8.4]].forEach(([x, z], i) => {
      const tree = new THREE.Group();
      tree.add(box(0.22, 1.1, 0.22, trunk, { y: 0.55 }));
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95 + (i % 3) * 0.12, 1), leaf[i % 3]);
      crown.position.y = 1.9;
      crown.castShadow = true;
      tree.add(crown);
      tree.position.set(x, 0, z);
      scene.add(tree);
    });

    // ---------- floors ----------
    const wide = facadeTextures(6, "#7ef2b5");
    const narrow = facadeTextures(4, "#7ef2b5");
    const wideC = facadeTextures(6, "#6aa8ff");
    const narrowC = facadeTextures(4, "#6aa8ff");
    const slabMat = std(0xf4f6fa, { roughness: 0.55 });
    const floorsGroup = new THREE.Group();
    scene.add(floorsGroup);
    const pickables = [];
    const floorObjs = [];

    for (let n = 1; n <= N; n += 1) {
      const rec = map.get(n);
      const present = Boolean(rec);
      const current = n === sel;
      const mk = (tex, texC) => {
        const m = std(0xffffff, { map: (current ? texC : tex).map, roughness: 0.4, metalness: 0.15 });
        m.emissive = new THREE.Color(present || current ? 0xffffff : 0x000000);
        m.emissiveMap = present || current ? (current ? texC : tex).emissiveMap : null;
        m.emissiveIntensity = present || current ? 0.75 : 0;
        return m;
      };
      const matNarrow = mk(narrow, narrowC);
      const matWide = mk(wide, wideC);
      // box face order: +x, -x, +y, -y, +z, -z
      const mats = [matNarrow, matNarrow, slabMat, slabMat, matWide, matWide];
      const grp = new THREE.Group();
      grp.position.y = (n - 1) * fh;
      const body = new THREE.Mesh(new THREE.BoxGeometry(W, fh * 0.94, D), mats);
      body.position.y = fh * 0.47;
      body.castShadow = true;
      body.receiveShadow = true;
      grp.add(body);
      const slab = box(W + 0.22, fh * 0.1, D + 0.22, slabMat, { y: fh * 0.95 });
      grp.add(slab);

      if (fh >= 0.45) {
        const label = makeLabelPlane(`Floor ${n}`, Math.min(0.3, fh * 0.34), { font: "700 40px system-ui, sans-serif", bg: present ? "rgba(6,78,44,.85)" : "rgba(51,65,85,.7)", color: "#fff", border: null, radius: 14, pad: 18 });
        label.position.set(W / 2 - 0.85, fh * 0.2, D / 2 + 0.012);
        grp.add(label);
      }
      if (current) {
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W + 0.3, fh * 1.02, D + 0.3)), new THREE.LineBasicMaterial({ color: COLORS.accent, transparent: true }));
        edges.position.y = fh * 0.5;
        grp.add(edges);
        grp.userData.edges = edges;
      }
      grp.userData.pick = { clickable: false, type: "floor", number: n, title: `Floor ${n}`, present, current, acCount: rec?.acCount || 0 };
      grp.userData.mats = [matNarrow, matWide];
      grp.userData.base = present || current ? 0.75 : 0;
      grp.scale.y = 0.001;
      floorsGroup.add(grp);
      floorObjs.push({ grp, n, present, current });
      pickables.push(grp);
    }

    // ---------- entrance (floor 1 front) ----------
    const door = box(1.5, Math.min(fh * 0.75, 0.9), 0.1, std(0xffd47a, { emissive: 0xffb43c, emissiveIntensity: 0.5 }), { y: Math.min(fh * 0.75, 0.9) / 2, z: D / 2 + 0.06, cast: false });
    const canopy = box(2.3, 0.06, 0.8, std(0x4a6a8a), { y: Math.min(fh * 0.75, 0.9) + 0.12, z: D / 2 + 0.4 });
    scene.add(door, canopy);

    // ---------- roof ----------
    const roof = new THREE.Group();
    roof.position.y = H;
    roof.add(box(W + 0.4, 0.18, D + 0.4, std(0x27406b), { y: 0.09 }));
    roof.add(box(W + 0.4, 0.28, 0.12, std(0x1d3257), { y: 0.3, z: D / 2 + 0.14 }));
    roof.add(box(W + 0.4, 0.28, 0.12, std(0x1d3257), { y: 0.3, z: -D / 2 - 0.14 }));
    roof.add(box(0.12, 0.28, D + 0.4, std(0x1d3257), { y: 0.3, x: W / 2 + 0.14 }));
    roof.add(box(0.12, 0.28, D + 0.4, std(0x1d3257), { y: 0.3, x: -W / 2 - 0.14 }));
    roof.add(box(1.7, 0.7, 1.4, std(0xaab4c4), { x: -1.4, y: 0.53, z: -0.5 }));
    const fans = [];
    [[1.0, 0.8], [2.2, 0.8], [1.0, -0.6], [2.2, -0.6]].forEach(([x, z]) => {
      roof.add(box(0.9, 0.42, 0.9, std(0xd3d9e3), { x, y: 0.39, z }));
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 5, 1), std(0x334155));
      fan.position.set(x, 0.62, z);
      roof.add(fan);
      fans.push(fan);
    });
    const mast = box(0.06, 1.6, 0.06, std(0x64748b), { x: -2.4, y: 1.0, z: 1.2 });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
    beacon.position.set(-2.4, 1.85, 1.2);
    roof.add(mast, beacon);
    roof.scale.setScalar(0.001);
    scene.add(roof);

    // sun shadow volume tracks building height
    sunLight.shadow.camera.far = H * 4 + 80;
    sunLight.shadow.camera.updateProjectionMatrix();

    // ---------- camera framing ----------
    const target = new THREE.Vector3(0, H * 0.45, 0);
    const dist = Math.max(15, H * 1.55 + 6);
    const dir = new THREE.Vector3(0.78, 0.42, 1).normalize();
    const view = { target, position: target.clone().add(dir.multiplyScalar(dist)), minDistance: 6, maxDistance: dist * 2.4 };

    let intro = 0;
    const update = (dt, t) => {
      intro += dt;
      const hovered = state.hover?.type === "floor" ? state.hover.number : null;
      floorObjs.forEach(({ grp, n, present, current }) => {
        const k = progress(intro, n * 0.07, 0.7);
        grp.scale.y = Math.max(0.001, easeOutBack(k));
        grp.visible = k > 0;
        const [mn, mw] = grp.userData.mats;
        let goal = grp.userData.base;
        if (present) goal += Math.sin(t * 1.6 + n * 0.7) * 0.12;
        if (current) goal += 0.35 + Math.sin(t * 3) * 0.2;
        if (hovered === n) goal += 0.55;
        mn.emissiveIntensity += (goal - mn.emissiveIntensity) * 0.2;
        mw.emissiveIntensity = mn.emissiveIntensity;
        if (grp.userData.edges) grp.userData.edges.material.opacity = 0.6 + Math.sin(t * 3) * 0.4;
      });
      const rk = progress(intro, N * 0.07 + 0.2, 0.6);
      roof.scale.setScalar(Math.max(0.001, easeOutBack(rk)));
      fans.forEach((f, i) => { f.rotation.y += dt * (6 + i); });
      beacon.visible = Math.floor(t * 1.4) % 2 === 0;
    };

    return { pickables, update, view };
  }, []);

  return (
    <ThreeCanvas
      build={build}
      buildKey={buildKey}
      renderTooltip={hoverTip}
      autoRotate
      ariaLabel={`3D view of ${name}: ${total} floors, ${presentCount} with data`}
      legend={(
        <>
          <b>{name}</b>
          <span><i className="m3d__sw is-present" /> Floor with data ({presentCount})</span>
          <span><i className="m3d__sw is-nodata" /> No data ({total - presentCount})</span>
          {selectedFloor != null && <span><i className="m3d__sw is-current" /> Floor {selectedFloor} (viewing)</span>}
          <span className="m3d__legend-line">{total} floors · {acTotal} AC units</span>
        </>
      )}
    />
  );
}
