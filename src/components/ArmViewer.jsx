import { useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Minus, Plus, RotateCcw } from "lucide-react";
import ArmModel from "./ArmModel";

function setStudioEnvironment(scene, texture) {
  scene.environment = texture;
}

function createOrbit(camera, surface, unit) {
  camera.position.set(1.7, 3.3, 16);
  camera.zoom = unit;
  camera.updateProjectionMatrix();
  const orbit = new OrbitControls(camera, surface);
  orbit.enablePan = false;
  orbit.minZoom = unit * .74;
  orbit.maxZoom = unit * 1.75;
  orbit.minPolarAngle = .7;
  orbit.maxPolarAngle = Math.PI / 2;
  orbit.rotateSpeed = .62;
  return orbit;
}

function Studio({ controlsRef, theme, moving, onFailure }) {
  const { gl, scene, camera, size, invalidate } = useThree();
  const light = theme === "light";

  useEffect(() => {
    const surface = gl.domElement;
    surface.addEventListener("webglcontextlost", onFailure);
    const room = new RoomEnvironment();
    const generator = new PMREMGenerator(gl);
    const reflections = generator.fromScene(room, .04);
    setStudioEnvironment(scene, reflections.texture);
    room.dispose();
    generator.dispose();
    invalidate();
    return () => {
      surface.removeEventListener("webglcontextlost", onFailure);
      setStudioEnvironment(scene, null);
      reflections.dispose();
    };
  }, [gl, scene, invalidate, onFailure]);

  useEffect(() => {
    const surface = gl.domElement;
    const unit = Math.min(size.width, size.height) / 10;
    const orbit = createOrbit(camera, surface, unit);
    orbit.addEventListener("change", invalidate);
    controlsRef.current = orbit;
    invalidate();

    // Unmodified wheel gestures scroll the portfolio, even above the model.
    const scrollPage = event => {
      if (!event.ctrlKey && !event.metaKey) event.stopImmediatePropagation();
    };
    surface.addEventListener("wheel", scrollPage, { capture: true, passive: true });
    return () => {
      surface.removeEventListener("wheel", scrollPage, true);
      orbit.removeEventListener("change", invalidate);
      orbit.dispose();
      controlsRef.current = null;
    };
  }, [gl, camera, controlsRef, invalidate, size.width, size.height]);

  useEffect(() => {
    if (!moving) return;
    const timer = window.setInterval(invalidate, 1000 / (size.width < 450 ? 24 : 30));
    return () => window.clearInterval(timer);
  }, [moving, invalidate, size.width]);

  return (
    <>
      <hemisphereLight intensity={light ? 1.1 : .6} color={light ? "#fff4e2" : "#afbfff"} groundColor="#444c60" />
      <directionalLight position={[-4, 7, 6]} intensity={light ? 2.25 : 1.75}
        color={light ? "#fff4dc" : "#e3f6ff"} castShadow
        shadow-mapSize-width={512} shadow-mapSize-height={512} shadow-bias={-.0006} />
      <directionalLight position={[3, 1, -4]} intensity={3} color={light ? "#ffc778" : "#16dfff"} />
      <pointLight position={[-1.8, -.7, 1]} color="#13eaff" intensity={15} distance={7} />
      <ArmModel theme={theme} moving={moving} />
      <mesh rotation-x={-Math.PI / 2} position-y={-3.62} receiveShadow>
        <planeGeometry args={[11, 8]} />
        <shadowMaterial opacity={light ? .22 : .44} transparent />
      </mesh>
    </>
  );
}

export default function ArmViewer({ theme, active, onFailure }) {
  const controlsRef = useRef(null);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMoving(active && !document.hidden && !motion.matches);
    sync();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active]);

  function adjust(command) {
    const orbit = controlsRef.current;
    if (!orbit) return;
    const camera = orbit.object;
    switch (command) {
      case "ArrowLeft": orbit.rotateLeft(.18); break;
      case "ArrowRight": orbit.rotateLeft(-.18); break;
      case "ArrowUp": orbit.rotateUp(.12); break;
      case "ArrowDown": orbit.rotateUp(-.12); break;
      case "Home": orbit.reset(); break;
      default: {
        const zoom = camera.zoom * (command === "-" ? 1 / 1.15 : 1.15);
        camera.zoom = Math.min(orbit.maxZoom, Math.max(orbit.minZoom, zoom));
        camera.updateProjectionMatrix();
        orbit.dispatchEvent({ type: "change" });
      }
    }
    orbit.update();
  }

  function handleKey(event) {
    if (!["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Home", "+", "=", "-"].includes(event.key)
        || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    adjust(event.key);
  }

  return (
    <div className="arm-viewer" role="group" aria-label="Interactive robotic arm" onKeyDown={handleKey}>
      <div className="arm-viewport" tabIndex={0} role="group" aria-label="Rotate with arrow keys, zoom with plus or minus, reset with Home">
        <Canvas orthographic frameloop="demand" shadows="basic" dpr={[1, 1.5]}
          camera={{ position: [1.7, 3.3, 16], near: .1, far: 50 }}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
          <Studio controlsRef={controlsRef} theme={theme} moving={moving} onFailure={onFailure} />
        </Canvas>
      </div>
      <div className="arm-controls">
        <span>Drag to rotate</span>
        <button type="button" aria-label="Zoom out" onClick={() => adjust("-")}><Minus size={16} /></button>
        <button type="button" aria-label="Zoom in" onClick={() => adjust("+")}><Plus size={16} /></button>
        <button type="button" aria-label="Reset arm view" onClick={() => adjust("Home")}><RotateCcw size={16} /></button>
      </div>
    </div>
  );
}
