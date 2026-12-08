// import React, { useCallback, useEffect, useRef, useState } from "react";
// import * as THREE from "three";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
// import { Pause, Play, RotateCcw } from "lucide-react";
// import { disposeTree, pickDataOf } from "./threeCommon";
// import "./Model3D.css";

// /**
//  * Generic three.js stage used by the Building, Floor and Room models.
//  *
//  * build(ctx) is called once per `buildKey` and must return:
//  *   {
//  *     pickables: Object3D[],            // objects that react to hover / click (carry userData.pick)
//  *     update?: (dt, elapsed) => void,   // per-frame animation
//  *     view: { target: Vector3, position: Vector3, minDistance?, maxDistance? }
//  *   }
//  * ctx = { THREE, scene, camera, renderer, state } where `state.hover` is the pick data under the pointer.
//  *
//  * Rebuild only happens when `buildKey` changes (structure), so live data refreshes do not reset the camera.
//  */
// export default function ThreeCanvas({
//   build,
//   buildKey,
//   onPick,
//   renderTooltip,
//   legend = null,
//   hint = "Drag to rotate · Scroll to zoom · Right-drag to pan",
//   ariaLabel = "3D model",
//   autoRotate: autoRotateDefault = false,
// }) {
//   const mountRef = useRef(null);
//   const latest = useRef({});
//   latest.current = { build, onPick, renderTooltip };
//   const controlsRef = useRef(null);
//   const viewRef = useRef(null);
//   const [tip, setTip] = useState(null);
//   const [rotating, setRotating] = useState(autoRotateDefault);
//   const [error, setError] = useState("");

//   useEffect(() => { if (controlsRef.current) controlsRef.current.autoRotate = rotating; }, [rotating]);

//   useEffect(() => {
//     const mount = mountRef.current;
//     if (!mount) return undefined;
//     setError("");

//     let renderer;
//     try {
//       renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
//     } catch (err) {
//       setError("3D view is not supported by this browser or graphics driver.");
//       return undefined;
//     }
//     renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
//     renderer.outputColorSpace = THREE.SRGBColorSpace;
//     renderer.toneMapping = THREE.ACESFilmicToneMapping;
//     renderer.toneMappingExposure = 1.05;
//     renderer.shadowMap.enabled = true;
//     renderer.shadowMap.type = THREE.PCFSoftShadowMap;
//     renderer.domElement.className = "m3d__canvas";
//     mount.appendChild(renderer.domElement);

//     const scene = new THREE.Scene();
//     const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 600);
//     const state = { hover: null };
//     const model = latest.current.build({ THREE, scene, camera, renderer, state });
//     const pickables = model.pickables || [];

//     const orbit = new OrbitControls(camera, renderer.domElement);
//     orbit.enableDamping = true;
//     orbit.dampingFactor = 0.08;
//     orbit.maxPolarAngle = Math.PI * 0.49;
//     orbit.minDistance = model.view.minDistance ?? 3;
//     orbit.maxDistance = model.view.maxDistance ?? 80;
//     orbit.autoRotateSpeed = 1.1;
//     orbit.autoRotate = autoRotateDefault;
//     orbit.screenSpacePanning = true;
//     controlsRef.current = orbit;
//     viewRef.current = model.view;
//     const resetView = () => {
//       camera.position.copy(model.view.position);
//       orbit.target.copy(model.view.target);
//       orbit.update();
//     };
//     resetView();
//     orbit.addEventListener("start", () => { orbit.autoRotate = false; setRotating(false); });

//     // -------- sizing --------
//     const resize = () => {
//       const w = Math.max(1, mount.clientWidth);
//       const h = Math.max(1, mount.clientHeight);
//       renderer.setSize(w, h);
//       camera.aspect = w / h;
//       camera.updateProjectionMatrix();
//     };
//     const observer = new ResizeObserver(resize);
//     observer.observe(mount);
//     resize();

//     // -------- picking --------
//     const raycaster = new THREE.Raycaster();
//     const pointer = new THREE.Vector2();
//     const hit = (event) => {
//       const rect = renderer.domElement.getBoundingClientRect();
//       pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
//       raycaster.setFromCamera(pointer, camera);
//       const found = raycaster.intersectObjects(pickables, true)[0];
//       return found ? pickDataOf(found.object) : null;
//     };
//     let down = null;
//     const onMove = (event) => {
//       if (event.buttons) { if (state.hover) { state.hover = null; setTip(null); renderer.domElement.style.cursor = "grabbing"; } return; }
//       const data = hit(event);
//       state.hover = data;
//       renderer.domElement.style.cursor = data?.clickable ? "pointer" : data ? "default" : "grab";
//       if (data) {
//         const rect = mount.getBoundingClientRect();
//         setTip({ data, x: event.clientX - rect.left, y: event.clientY - rect.top });
//       } else setTip(null);
//     };
//     const onLeave = () => { state.hover = null; setTip(null); };
//     const onDown = (event) => { down = { x: event.clientX, y: event.clientY }; };
//     const onUp = (event) => {
//       if (!down) return;
//       const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y);
//       down = null;
//       if (moved > 5) return;
//       const data = hit(event);
//       if (data?.clickable) latest.current.onPick?.(data);
//     };
//     const dom = renderer.domElement;
//     dom.addEventListener("pointermove", onMove);
//     dom.addEventListener("pointerleave", onLeave);
//     dom.addEventListener("pointerdown", onDown);
//     dom.addEventListener("pointerup", onUp);

//     // -------- loop --------
//     const clock = new THREE.Clock();
//     renderer.setAnimationLoop(() => {
//       const dt = Math.min(clock.getDelta(), 0.05);
//       const elapsed = clock.elapsedTime;
//       model.update?.(dt, elapsed);
//       orbit.update();
//       renderer.render(scene, camera);
//     });
//     // test / debug hook
//     dom.__m3d = { camera, orbit, scene, resetView };

//     return () => {
//       renderer.setAnimationLoop(null);
//       observer.disconnect();
//       dom.removeEventListener("pointermove", onMove);
//       dom.removeEventListener("pointerleave", onLeave);
//       dom.removeEventListener("pointerdown", onDown);
//       dom.removeEventListener("pointerup", onUp);
//       orbit.dispose();
//       controlsRef.current = null;
//       model.dispose?.();
//       disposeTree(scene);
//       renderer.dispose();
//       renderer.forceContextLoss();
//       dom.remove();
//       setTip(null);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [buildKey]);

//   const reset = useCallback(() => {
//     const orbit = controlsRef.current;
//     const view = viewRef.current;
//     const dom = mountRef.current?.querySelector("canvas");
//     if (orbit && view && dom?.__m3d) {
//       dom.__m3d.camera.position.copy(view.position);
//       orbit.target.copy(view.target);
//       orbit.update();
//     }
//   }, []);

//   return (
//     <div className="m3d" role="group" aria-label={ariaLabel}>
//       <div className="m3d__stage" ref={mountRef} />
//       {error && <div className="m3d__error">{error}</div>}
//       {!error && (
//         <>
//           <div className="m3d__tools">
//             {/* <button type="button" onClick={() => setRotating((v) => !v)} title={rotating ? "Pause rotation" : "Auto-rotate"} aria-label={rotating ? "Pause rotation" : "Auto-rotate"}>
//               {rotating ? <Pause size={16} /> : <Play size={16} />}
//             </button> */}
//             <button type="button" onClick={reset} title="Reset view" aria-label="Reset view"><RotateCcw size={16} /></button>
//           </div>
//           {legend && <div className="m3d__legend">{legend}</div>}
//           <div className="m3d__hint">{hint}</div>
//           {tip && latest.current.renderTooltip && (
//             <div className="m3d__tip" style={{ left: tip.x, top: tip.y }}>{latest.current.renderTooltip(tip.data)}</div>
//           )}
//         </>
//       )}
//     </div>
//   );
// }



import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  forwardRef,
} from "react";

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw } from "lucide-react";

import { disposeTree, pickDataOf } from "./threeCommon";
import "./Model3D.css";

export default function ThreeCanvas({
  build,
  buildKey,
  onPick,
  renderTooltip,
  legend = null,
  hint = "Drag to rotate · Scroll to zoom · Right-drag to pan",
  ariaLabel = "3D model",
  autoRotate: autoRotateDefault = false,
  interactive = true,
}) {
  const mountRef = useRef(null);
  const latest = useRef({});

  latest.current = {
    build,
    onPick,
    renderTooltip,
    interactive,
  };

  const controlsRef = useRef(null);
  const viewRef = useRef(null);

  const [tip, setTip] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = interactive;
      controlsRef.current.autoRotate =
        interactive && autoRotateDefault;
    }
  }, [interactive, autoRotateDefault]);

  useEffect(() => {
    const mount = mountRef.current;

    if (!mount) return undefined;

    setError("");

    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch (err) {
      setError(
        "3D view is not supported by this browser or graphics driver."
      );
      return undefined;
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.className = "m3d__canvas";

    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      42,
      1,
      0.1,
      600
    );

    const state = { hover: null };

    const model = latest.current.build({
      THREE,
      scene,
      camera,
      renderer,
      state,
    });

    const pickables = model.pickables || [];

    const orbit = new OrbitControls(
      camera,
      renderer.domElement
    );

    orbit.enabled = latest.current.interactive;
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.08;
    orbit.maxPolarAngle = Math.PI * 0.49;

    orbit.minDistance = model.view.minDistance ?? 3;
    orbit.maxDistance = model.view.maxDistance ?? 80;

    orbit.autoRotateSpeed = 1.1;
    orbit.autoRotate = false;

    orbit.screenSpacePanning = true;

    controlsRef.current = orbit;
    viewRef.current = model.view;

    const resetView = () => {
      camera.position.copy(model.view.position);
      orbit.target.copy(model.view.target);
      orbit.update();
    };

    resetView();

    orbit.addEventListener("start", () => {
      orbit.autoRotate = false;
    });

    // ---------------- SIZING ----------------

    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);

      renderer.setSize(width, height);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);

    observer.observe(mount);
    resize();

    // ---------------- PICKING ----------------

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const hit = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();

      if (!rect.width || !rect.height) return null;

      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      );

      raycaster.setFromCamera(pointer, camera);

      const found = raycaster.intersectObjects(
        pickables,
        true
      )[0];

      return found
        ? pickDataOf(found.object)
        : null;
    };

    let down = null;

    const onMove = (event) => {
      if (event.buttons) {
        if (state.hover) {
          state.hover = null;
          setTip(null);
        }

        return;
      }

      const data = hit(event);

      state.hover = data;

      renderer.domElement.style.cursor =
        data?.clickable
          ? "pointer"
          : latest.current.interactive
            ? "grab"
            : "default";

      if (data) {
        const rect = mount.getBoundingClientRect();

        setTip({
          data,
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        });
      } else {
        setTip(null);
      }
    };

    const onLeave = () => {
      state.hover = null;
      setTip(null);
    };

    const onDown = (event) => {
      down = {
        x: event.clientX,
        y: event.clientY,
      };
    };

    const onUp = (event) => {
      if (!down) return;

      const moved = Math.hypot(
        event.clientX - down.x,
        event.clientY - down.y
      );

      down = null;

      if (moved > 5) return;

      const data = hit(event);

      if (data?.clickable) {
        latest.current.onPick?.(data);
      }
    };

    const dom = renderer.domElement;

    dom.addEventListener("pointermove", onMove);
    dom.addEventListener("pointerleave", onLeave);
    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("pointerup", onUp);

    // ---------------- ANIMATION LOOP ----------------

    const clock = new THREE.Clock();

    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      model.update?.(dt, elapsed);

      if (latest.current.interactive) {
        orbit.update();
      }

      renderer.render(scene, camera);
    });

    dom.__m3d = {
      camera,
      orbit,
      scene,
      resetView,
    };

    // ---------------- CLEANUP ----------------

    return () => {
      renderer.setAnimationLoop(null);

      observer.disconnect();

      dom.removeEventListener("pointermove", onMove);
      dom.removeEventListener("pointerleave", onLeave);
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("pointerup", onUp);

      orbit.dispose();

      controlsRef.current = null;
      viewRef.current = null;

      model.dispose?.();

      disposeTree(scene);

      renderer.dispose();
      renderer.forceContextLoss();

      dom.remove();

      setTip(null);
    };

  }, [buildKey]);

  // ---------------- RESET CAMERA ----------------

  const reset = useCallback(() => {
    const orbit = controlsRef.current;
    const view = viewRef.current;

    if (!orbit || !view) return;

    const dom = mountRef.current?.querySelector("canvas");

    if (!dom?.__m3d) return;

    dom.__m3d.camera.position.copy(view.position);
    orbit.target.copy(view.target);
    orbit.update();
  }, []);

  return (
    <div
      className={`m3d ${
        interactive
          ? "m3d--interactive"
          : "m3d--preview"
      }`}
      role="group"
      aria-label={ariaLabel}
    >
      <div
        className="m3d__stage"
        ref={mountRef}
      />

      {error && (
        <div className="m3d__error">
          {error}
        </div>
      )}

      {!error && (
        <>
          {interactive && (
            <div className="m3d__tools">
              <button
                type="button"
                onClick={reset}
                title="Reset view"
                aria-label="Reset view"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          )}

          {legend && (
            <div className="m3d__legend">
              {legend}
            </div>
          )}

          {interactive && (
            <div className="m3d__hint">
              {hint}
            </div>
          )}

          {tip && renderTooltip && (
            <div
              className="m3d__tip"
              style={{
                left: tip.x,
                top: tip.y,
              }}
            >
              {renderTooltip(tip.data)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
