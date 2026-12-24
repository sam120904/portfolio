import { useRef } from "react";
import { extend, useFrame } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

extend({ RoundedBoxGeometry });

const steel = { color: "#aabbca", metalness: .86, roughness: .31 };
const carbon = { color: "#202935", metalness: .68, roughness: .36 };
const rubber = { color: "#080f17", metalness: .24, roughness: .65 };
const cyan = { color: "#8afaff", emissive: "#00cfff", emissiveIntensity: 2.2 };
const finishes = {
  light: {
    shell: { color: "#bf252e", metalness: .71, roughness: .25 },
    trim: { color: "#efb64b", metalness: .82, roughness: .27 },
  },
  dark: {
    shell: { color: "#55677c", metalness: .81, roughness: .27 },
    trim: { color: "#d0dce6", metalness: .87, roughness: .24 },
  },
};

function Block({ size, finish, bevel = .035, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      {bevel ? <roundedBoxGeometry args={[...size, 1, bevel]} /> : <boxGeometry args={size} />}
      <meshStandardMaterial {...finish} />
    </mesh>
  );
}

function Drum({ radius, bottom = radius, length, finish, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <cylinderGeometry args={[radius, bottom, length, 36]} />
      <meshStandardMaterial {...finish} />
    </mesh>
  );
}

function Bearing({ finish, size = 1 }) {
  return (
    <group scale={size} rotation={[Math.PI / 2, 0, 0]}>
      <Drum radius={.74} length={1.04} finish={rubber} />
      <Drum radius={.64} length={1.12} finish={finish.shell} />
      {[-1, 1].map(side => (
        <group key={side} rotation={[side === 1 ? 0 : Math.PI, 0, 0]}>
          <Drum position-y={.58} radius={.53} length={.12} finish={finish.trim} />
          <Drum position-y={.66} radius={.43} length={.08} finish={carbon} />
          <Drum position-y={.71} radius={.31} length={.04} finish={cyan} />
          <Drum position-y={.76} radius={.26} length={.1} finish={steel} />
          <Drum position-y={.82} radius={.13} length={.04} finish={rubber} />
          {[0, 1, 2, 3].map(i => (
            <group key={i} rotation-y={i * Math.PI / 2 + .785}>
              <Drum position={[.37, .71, 0]} radius={.04} length={.04} finish={steel} />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

// Links run along local +Y, so each shaft and piston spans the same two joint centres.
function Link({ dx, dy, finish, scale = 1 }) {
  const length = Math.hypot(dx, dy);
  return (
    <group rotation-z={-Math.atan2(dx, dy)}>
      <group position-y={length / 2} scale={[scale, 1, scale]}>
        <Block size={[.88, length, .68]} bevel={.16} finish={carbon} />
        <Block size={[1.03, length - 1.13, .86]} bevel={.17} finish={finish.shell} />
        <Block size={[1.07, .15, .88]} position-y={length / 2 - .93} finish={finish.trim} />
        <Block size={[1.07, .09, .88]} position-y={-length / 2 + .8} finish={finish.trim} />
        {[-1, 1].map(side => (
          <group key={side}>
            <Block size={[.48, length * .49, .075]} position={[0, -.12, side * .432]} finish={carbon} />
            <Block size={[.08, length * .33, .04]} position={[.11, -.25, side * .478]} finish={cyan} />
            {[0, 1, 2, 3, 4].map(i => (
              <Block key={i} size={[.16, .075, .045]} position={[-.1, i * .19 - .58, side * .482]} bevel={0} finish={steel} />
            ))}
            <Drum position={[side * .57, 0, 0]} radius={.085} length={length - .55} finish={steel} />
            <Drum position={[side * .57, -.48, 0]} radius={.14} length={length * .51} finish={carbon} />
            <Drum position={[side * .57, length * .255 - .48, 0]} radius={.16} length={.13} finish={finish.trim} />
          </group>
        ))}
      </group>
    </group>
  );
}

function Gripper({ finish }) {
  return (
    <group>
      <Drum radius={.31} length={.68} position-y={-.52} finish={steel} />
      <Drum radius={.4} length={.24} position-y={-.65} finish={carbon} />
      <Drum radius={.35} length={.06} position-y={-.8} finish={cyan} />
      <Block size={[1.38, .3, .54]} position-y={-1} finish={finish.trim} bevel={.08} />
      {[-1, 1].map(side => (
        <group key={side} position={[side * .58, -1, 0]}>
          <Block size={[.22, .67, .36]} position={[side * .19, -.24, 0]} rotation-z={side * .63} finish={carbon} />
          <Block size={[.2, .56, .28]} position={[side * .31, -.72, 0]} rotation-z={-side * .32} finish={steel} />
          <Block size={[.13, .25, .27]} position={[side * .2, -.9, 0]} rotation-z={-side * .32} finish={rubber} />
          <Drum radius={.13} length={.61} rotation-x={Math.PI / 2} finish={carbon} />
        </group>
      ))}
    </group>
  );
}

export default function ArmModel({ theme, moving }) {
  const shoulder = useRef(null);
  const elbow = useRef(null);
  const wrist = useRef(null);
  const clock = useRef(0);
  const finish = finishes[theme];

  useFrame((_, delta) => {
    if (!moving) return;
    clock.current += Math.min(delta, .06);
    const t = clock.current;
    shoulder.current.rotation.y = Math.sin(t * .54) * .085;
    elbow.current.rotation.z = Math.sin(t * .86) * .024;
    wrist.current.rotation.y = Math.sin(t * .92) * .16;
    wrist.current.rotation.z = -elbow.current.rotation.z;
  });

  return (
    <group position={[2, -2, 0]}>
      <Drum position-y={-1.48} radius={1.38} bottom={1.52} length={.25} finish={carbon} />
      <Drum position-y={-1.32} radius={1.34} length={.08} finish={cyan} />
      <Drum position-y={-1.12} radius={1.15} bottom={1.41} length={.35} finish={finish.shell} />
      <Drum position-y={-.91} radius={1.12} length={.12} finish={finish.trim} />
      <Drum position-y={-.72} radius={.9} length={.28} finish={rubber} />
      <group ref={shoulder}>
        <Block position-y={-.33} size={[1.55, .75, 1.02]} bevel={.16} finish={finish.shell} />
        <Bearing finish={finish} size={1.18} />
        <Link dx={1} dy={4.2} finish={finish} />
        <group ref={elbow} position={[1, 4.2, 0]}>
          <Bearing finish={finish} />
          <Link dx={-4.95} dy={1.25} finish={finish} scale={.82} />
          <group ref={wrist} position={[-4.95, 1.25, 0]}>
            <Bearing finish={finish} size={.74} />
            <Gripper finish={finish} />
          </group>
        </group>
      </group>
    </group>
  );
}
