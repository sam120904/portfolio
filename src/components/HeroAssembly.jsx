import { Component, lazy, Suspense, useCallback, useState } from "react";
import PowerCore from "./PowerCore";

const ArmViewer = lazy(() => import("./ArmViewer"));

function ArmDrawing({ reason = "Loading 3D view" }) {
  return (
    <svg className="arm-drawing" viewBox="0 0 500 500" role="img" aria-label={`Robotic arm and gripper. ${reason}`}>
      <defs>
        <linearGradient id="arm-metal">
          <stop stopColor="var(--alloy-shadow)" />
          <stop offset=".3" stopColor="var(--alloy-glint)" />
          <stop offset=".57" stopColor="var(--alloy)" />
          <stop offset="1" stopColor="var(--alloy-shadow)" />
        </linearGradient>
        <linearGradient id="machined">
          <stop stopColor="#475163" /><stop offset=".22" stopColor="#eefaff" />
          <stop offset=".49" stopColor="#8a97a6" /><stop offset=".75" stopColor="#425062" />
          <stop offset="1" stopColor="#c7d7e1" />
        </linearGradient>
        <g id="piston">
          <rect x="-36" y="-66" width="72" height="132" rx="8" fill="url(#machined)" />
          <rect x="-38" y="-13" width="76" height="81" rx="4" fill="#1a2530" />
          <rect x="-39" y="-10" width="78" height="6" fill="var(--trim)" />
          <rect x="-30" y="-86" width="60" height="172" rx="14" fill="#101925" />
          <rect x="-26" y="-81" width="52" height="162" rx="10" fill="url(#arm-metal)" />
          <path d="M-25 -63H25 M-25 62H25" stroke="var(--trim)" strokeWidth="7" />
          <rect x="-14" y="-49" width="28" height="96" rx="6" fill="#192634" stroke="url(#machined)" strokeWidth="2" />
          <path d="M-6 35V-35" stroke="var(--energy)" strokeWidth="4" />
          <path d="M5 33V-35" stroke="url(#machined)" strokeWidth="8" strokeDasharray="3 6" />
        </g>
        <g id="arm-joint">
          <circle r="36" fill="url(#arm-metal)" stroke="#192634" strokeWidth="4" />
          <circle r="25" fill="#1b2530" stroke="var(--trim)" strokeWidth="5" />
          <circle r="31" fill="none" stroke="#e3edf5" strokeDasharray="2 10.17" strokeWidth="3" />
          <circle r="13" fill="url(#machined)" stroke="var(--energy)" strokeWidth="4" />
          <path d="M-7 0L-3 -6H3L7 0 3 6H-3Z" fill="#101924" />
        </g>
      </defs>
      <path d="M280 425L302 394H398L420 425Z" fill="url(#arm-metal)" stroke="#192634" strokeWidth="6" />
      <path d="M289 417H411" stroke="var(--energy)" strokeWidth="4" />
      <path d="M350 398V350L400 140 152 78V128" fill="none" stroke="#192634" strokeWidth="56" strokeLinejoin="round" />
      <path d="M350 350L400 140 152 78" fill="none" stroke="url(#arm-metal)" strokeWidth="46" />
      <use href="#piston" transform="translate(375 245) rotate(13.4)" />
      <use href="#piston" transform="translate(276 109) rotate(-76) scale(.81 1.24)" />
      <path d="M118 179L106 156 123 128H181L198 156 186 179" stroke="#374456" strokeWidth="11" fill="none" />
      <path d="M118 179L106 156 123 128H181L198 156 186 179" stroke="url(#machined)" strokeWidth="6" fill="none" />
      <rect x="115" y="120" width="74" height="16" rx="4" fill="var(--trim)" stroke="#17202b" strokeWidth="3" />
      <path d="M137 113H167" stroke="var(--energy)" strokeWidth="3" />
      <use href="#arm-joint" transform="translate(350 350) scale(1.2)" />
      <use href="#arm-joint" transform="translate(400 140)" />
      <use href="#arm-joint" transform="translate(152 78) scale(.72)" />
    </svg>
  );
}

class ViewerBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <ArmDrawing reason="3D viewer could not load" /> : this.props.children; }
}

function supportsWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function HeroAssembly({ theme, active }) {
  const [available, setAvailable] = useState(supportsWebGL);
  const fail = useCallback(() => setAvailable(false), []);

  return (
    <div className="assembly">
      <div className="hero-machine" aria-hidden="true"><PowerCore /></div>
      <ViewerBoundary>
        <Suspense fallback={<ArmDrawing />}>
          {available ? <ArmViewer theme={theme} active={active} onFailure={fail} /> : <ArmDrawing reason="WebGL unavailable" />}
        </Suspense>
      </ViewerBoundary>
    </div>
  );
}
