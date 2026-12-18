// Small helpers shared by the Building / Floor / Room 3D models.
import * as THREE from "three";

export const COLORS = {
  online: 0x22c55e,
  offline: 0xef4444,
  none: 0x94a3b8,
  accent: 0x2563eb,
  present: 0x2dd4a0,
};

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeOutBack = (t) => {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
/** progress 0..1 of an animation that starts at `delay` seconds and lasts `duration` seconds */
export const progress = (time, delay, duration) => clamp((time - delay) / duration, 0, 1);

/** Soft studio lighting + shadow-casting sun, sized for a scene about `size` units wide. */
export function addStudioLights(scene, size = 20) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc3ccd9, 1.05));
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(size * 0.7, size * 1.2, size * 0.55);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = size * 1.1;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.5, far: size * 4 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbcd2ff, 0.55);
  fill.position.set(-size, size * 0.5, -size * 0.6);
  scene.add(fill);
  return sun;
}

/** Text drawn onto a canvas and used as a sprite / plane texture. Returns { texture, aspect }. */
export function makeTextTexture(label, { font = "700 44px system-ui, sans-serif", color = "#0f172a", bg = "rgba(255,255,255,.92)", pad = 22, border = "rgba(15,23,42,.18)", radius = 18 } = {}) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  ctx.font = font;
  const textW = Math.ceil(ctx.measureText(label).width);
  const px = parseInt(/(\d+)px/.exec(font)?.[1] || "44", 10);
  canvas.width = textW + pad * 2;
  canvas.height = px + pad * 1.2;
  ctx.font = font;
  if (bg) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(2, 2, canvas.width - 4, canvas.height - 4, radius);
    ctx.fill();
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 3; ctx.stroke(); }
  }
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, aspect: canvas.width / canvas.height };
}

/** Billboard label that always faces the camera. `height` is its world-space height. */
export function makeLabelSprite(label, height = 0.5, opts) {
  const { texture, aspect } = makeTextTexture(label, opts);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false }));
  sprite.scale.set(height * aspect, height, 1);
  sprite.renderOrder = 20;
  return sprite;
}

/** Flat label (a plane) for text painted on a wall. */
export function makeLabelPlane(label, height = 0.4, opts) {
  const { texture, aspect } = makeTextTexture(label, opts);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(height * aspect, height), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
  return mesh;
}

/** Walk up from a hit object to the nearest ancestor carrying userData.pick. */
export function pickDataOf(object) {
  let node = object;
  while (node) {
    if (node.userData && node.userData.pick) return node.userData.pick;
    node = node.parent;
  }
  return null;
}

/** Release every GPU resource under `root`. */
export function disposeTree(root) {
  root.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    const mats = node.material ? (Array.isArray(node.material) ? node.material : [node.material]) : [];
    mats.forEach((mat) => {
      Object.values(mat).forEach((value) => { if (value && value.isTexture) value.dispose(); });
      mat.dispose();
    });
  });
}

export const box = (w, h, d, material, { x = 0, y = 0, z = 0, cast = true, receive = true } = {}) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
};

export const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...extra });
