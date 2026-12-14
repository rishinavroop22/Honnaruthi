"use client";

import { Suspense, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { LANES, ORIGIN } from "@/lib/cargo-orbit/data";

/** Shared between the scroll timeline (DOM) and the render loop. */
export type OrbitState = { progress: number };

/** Screen positions of the DOM labels, reported every frame. */
export type OrbitFrame = {
  pin: { x: number; y: number; opacity: number };
  callout: { x: number; y: number; opacity: number; index: number };
};

type SceneProps = {
  state: RefObject<OrbitState>;
  onFrame: (frame: OrbitFrame) => void;
  /** Phones and small screens: lighter texture, fewer parcels, lower DPR. */
  lite: boolean;
  /** Reduced motion: one still frame of the final composition. */
  still: boolean;
  /** False while the hero is off-screen, so the GPU rests. */
  active: boolean;
};

// Black-and-teal direction (2026-12-14).
const TEAL = new THREE.Color("#22c3bb");
const RING_SEGMENTS = 256;
const ARC_SEGMENTS = 128;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Lat/lon to a point on a sphere, matching three's equirectangular UV mapping. */
function latLon(lat: number, lon: number, r = 1) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

type BuiltLane = {
  ring: THREE.Line;
  arc: THREE.Line;
  /** Point on the lane at angle t (0 = above Mysore). */
  at: (t: number, out: THREE.Vector3) => THREE.Vector3;
  tangent: (t: number, out: THREE.Vector3) => THREE.Vector3;
};

/**
 * A lane is a circle in the plane through Mysore and the destination, so every
 * lane passes over Mysore (the hub) and over its destination.
 */
function buildLane(origin: THREE.Vector3, dest: THREE.Vector3, radius: number): BuiltLane {
  const a = origin.clone().normalize();
  const n = a.clone().cross(dest).normalize();
  const b = n.clone().cross(a).normalize();
  const destAngle = Math.atan2(dest.dot(b), dest.dot(a));

  const at = (t: number, out: THREE.Vector3) =>
    out
      .copy(a)
      .multiplyScalar(Math.cos(t) * radius)
      .addScaledVector(b, Math.sin(t) * radius);
  const tangent = (t: number, out: THREE.Vector3) =>
    out.copy(a).multiplyScalar(-Math.sin(t)).addScaledVector(b, Math.cos(t));

  const ringPts: THREE.Vector3[] = [];
  for (let i = 0; i <= RING_SEGMENTS; i++) {
    ringPts.push(at((i / RING_SEGMENTS) * Math.PI * 2, new THREE.Vector3()));
  }
  const ring = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(ringPts),
    new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: 0, depthWrite: false }),
  );

  // Ground arc: the great-circle route from Mysore to the destination, lifted slightly.
  const arcPts: THREE.Vector3[] = [];
  for (let i = 0; i <= ARC_SEGMENTS; i++) {
    const s = i / ARC_SEGMENTS;
    const ang = s * destAngle;
    const lift = 1.004 + 0.12 * Math.sin(Math.PI * s);
    arcPts.push(
      a.clone().multiplyScalar(Math.cos(ang)).addScaledVector(b, Math.sin(ang)).multiplyScalar(lift),
    );
  }
  const arc = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(arcPts),
    new THREE.LineBasicMaterial({ color: "#7ee3dc", transparent: true, opacity: 0, depthWrite: false }),
  );

  return { ring, arc, at, tangent };
}

/** Latitude and longitude lines just above the surface: the blueprint globe. */
const PLANES_PER_LANE = 2;

/** A small low-poly plane, nose along +z: fuselage, and wings plus tail as one geometry. */
function buildPlaneGeometry() {
  const fuselage = new THREE.CylinderGeometry(0.0075, 0.005, 0.1, 8);
  fuselage.rotateX(Math.PI / 2);
  const nose = new THREE.ConeGeometry(0.0075, 0.022, 8);
  nose.rotateX(Math.PI / 2);
  nose.translate(0, 0, 0.061);
  const body = mergeGeometries([fuselage, nose])!;
  const wing = new THREE.BoxGeometry(0.11, 0.003, 0.022);
  wing.translate(0, 0, 0.008);
  const tailplane = new THREE.BoxGeometry(0.042, 0.003, 0.013);
  tailplane.translate(0, 0, -0.044);
  const fin = new THREE.BoxGeometry(0.003, 0.02, 0.016);
  fin.translate(0, 0.01, -0.044);
  const wings = mergeGeometries([wing, tailplane, fin])!;
  [fuselage, nose, wing, tailplane, fin].forEach((g) => g.dispose());
  return { body, wings };
}

function buildGraticule() {
  const pts: number[] = [];
  const push = (v: THREE.Vector3) => pts.push(v.x, v.y, v.z);
  const r = 1.006;
  for (let lat = -60; lat <= 60; lat += 20) {
    for (let i = 0; i < 96; i++) {
      push(latLon(lat, (i / 96) * 360 - 180, r));
      push(latLon(lat, ((i + 1) / 96) * 360 - 180, r));
    }
  }
  for (let lon = -180; lon < 180; lon += 30) {
    for (let i = 0; i < 64; i++) {
      push(latLon((i / 64) * 180 - 90, lon, r));
      push(latLon(((i + 1) / 64) * 180 - 90, lon, r));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: "#f5f8fb", transparent: true, opacity: 0, depthWrite: false }),
  );
}

/** Outer rings and a polar axis, the armillary frame from the reference. */
function buildArmillary() {
  const group = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({ color: "#7ee3dc", transparent: true, opacity: 0, depthWrite: false });
  const circle = (r: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(t) * r, 0, Math.sin(t) * r));
    }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
  };
  const tilts: [number, number][] = [
    [0, 0],
    [Math.PI / 2, 0.35],
    [1.1, -0.6],
  ];
  for (const [x, z] of tilts) {
    const c = circle(1.82);
    c.rotation.set(x, 0, z);
    group.add(c);
  }
  const axis = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -2.05, 0), new THREE.Vector3(0, 2.05, 0)]),
    mat,
  );
  group.add(axis);
  return { group, mat };
}

function createScratch() {
  return {
    dummy: new THREE.Object3D(),
    p: new THREE.Vector3(),
    t: new THREE.Vector3(),
    w: new THREE.Vector3(),
    camPos: new THREE.Vector3(-0.42, -0.32, 2.05),
    camLook: new THREE.Vector3(-0.12, 0.02, 0.62),
    targetPos: new THREE.Vector3(),
    targetLook: new THREE.Vector3(),
    intro: 0,
    spin: 0,
  };
}

const atmosphereShader = {
  uniforms: { uColor: { value: new THREE.Color("#22c3bb") }, uOpacity: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying vec3 vNormal;
    void main() {
      float rim = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
      gl_FragColor = vec4(uColor, 1.0) * rim * uOpacity;
    }`,
};

function World({ state, onFrame, lite, still }: Omit<SceneProps, "active">) {
  const texture = useTexture(lite ? "/textures/earth-2k.webp" : "/textures/earth-3840.webp", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  });

  const { camera, size } = useThree();

  const origin = useMemo(() => latLon(ORIGIN.lat, ORIGIN.lon), []);
  // Turn the globe so Mysore faces the camera, keeping north up.
  const yaw = useMemo(() => -Math.atan2(origin.x, origin.z), [origin]);

  const lanes = useMemo(
    () => LANES.map((l) => buildLane(origin, latLon(l.lat, l.lon), l.radius)),
    [origin],
  );
  const graticule = useMemo(() => buildGraticule(), []);
  const armillary = useMemo(() => buildArmillary(), []);

  const perLane = lite ? 3 : 7;
  const parcelCount = LANES.length * perLane;

  const spinRef = useRef<THREE.Group>(null);
  const earthMat = useRef<THREE.MeshStandardMaterial>(null);
  const atmoMat = useRef<THREE.ShaderMaterial>(null);
  const parcels = useRef<THREE.InstancedMesh>(null);
  const tape = useRef<THREE.InstancedMesh>(null);
  const planeBody = useRef<THREE.InstancedMesh>(null);
  const planeWings = useRef<THREE.InstancedMesh>(null);
  const planeGeo = useMemo(() => buildPlaneGeometry(), []);
  const pinMat = useRef<THREE.MeshBasicMaterial>(null);
  // Built objects are reached through refs, since they are changed every frame.
  const graticuleRef = useRef<THREE.LineSegments>(null);
  const armillaryRef = useRef<THREE.Group>(null);
  const ringRefs = useRef<THREE.Line[]>([]);
  const arcRefs = useRef<THREE.Line[]>([]);

  // Per-frame scratch values: mutable by design, so they live in a ref.
  const scratch = useRef<ReturnType<typeof createScratch> | null>(null);
  const frame = useRef<OrbitFrame>({
    pin: { x: 0, y: 0, opacity: 0 },
    callout: { x: 0, y: 0, opacity: 0, index: -1 },
  });

  useFrame((s, delta) => {
    const tmp = (scratch.current ??= createScratch());
    const out = frame.current;
    const dt = Math.min(delta, 1 / 20);
    const p = still ? 1 : state.current.progress;
    tmp.intro = still ? 1 : Math.min(1, tmp.intro + dt / 1.8);
    const intro = tmp.intro;
    const time = still ? 0 : s.clock.elapsedTime;
    const portrait = size.width < size.height;

    // Load-in: the blueprint globe draws first, then the Earth fades in inside it.
    const earthIn = easeOut(seg(intro, 0.3, 1));
    if (earthMat.current) {
      earthMat.current.opacity = earthIn;
      earthMat.current.transparent = earthIn < 1;
    }
    if (atmoMat.current) atmoMat.current.uniforms.uOpacity.value = earthIn;
    if (graticuleRef.current)
      (graticuleRef.current.material as THREE.LineBasicMaterial).opacity =
        0.42 * easeOut(seg(intro, 0, 0.45)) * (1 - 0.75 * seg(p, 0.12, 0.4));
    const armLine = armillaryRef.current?.children[0] as THREE.Line | undefined;
    if (armLine)
      (armLine.material as THREE.LineBasicMaterial).opacity =
        0.2 * easeOut(seg(intro, 0.1, 0.6)) * (1 - 0.5 * seg(p, 0.8, 1));
    if (pinMat.current) pinMat.current.opacity = easeOut(seg(intro, 0.5, 1));

    // Lanes draw out of Mysore, one after another.
    const draw = still ? 1 : easeInOut(seg(p, 0.18, 0.5));
    const manifest = seg(p, 0.5, 0.8);
    const inManifest = p >= 0.5 && p < 0.8;
    const index = inManifest ? Math.min(LANES.length - 1, Math.floor(manifest * LANES.length)) : -1;

    lanes.forEach((lane, i) => {
      const local = still ? 1 : seg(draw, i * 0.12, i * 0.12 + 0.64);
      const ring = ringRefs.current[i];
      const arc = arcRefs.current[i];
      const highlight = index === -1 ? 0.55 : index === i ? 1 : 0.16;
      if (ring) {
        ring.geometry.setDrawRange(0, Math.floor(local * (RING_SEGMENTS + 1)));
        const m = ring.material as THREE.LineBasicMaterial;
        m.opacity = THREE.MathUtils.damp(m.opacity, local > 0 ? highlight : 0, 8, dt);
      }
      if (arc) {
        arc.geometry.setDrawRange(0, Math.floor(local * (ARC_SEGMENTS + 1)));
        const m = arc.material as THREE.LineBasicMaterial;
        m.opacity = THREE.MathUtils.damp(m.opacity, local > 0 ? highlight * 0.7 : 0, 8, dt);
      }

      // Parcels ride the drawn part of each lane.
      for (let k = 0; k < perLane; k++) {
        const id = i * perLane + k;
        const speed = 0.06 + i * 0.012;
        const ang = ((k / perLane) * Math.PI * 2 + time * speed) % (Math.PI * 2);
        const shown = ang <= local * Math.PI * 2 && local > 0.05;
        lane.at(ang, tmp.p);
        lane.tangent(ang, tmp.t);
        tmp.dummy.position.copy(tmp.p);
        tmp.dummy.lookAt(tmp.w.copy(tmp.p).add(tmp.t));
        tmp.dummy.scale.setScalar(shown ? (index === -1 || index === i ? 1 : 0.7) : 0);
        tmp.dummy.updateMatrix();
        parcels.current?.setMatrixAt(id, tmp.dummy.matrix);
        tape.current?.setMatrixAt(id, tmp.dummy.matrix);
      }
    });
    if (parcels.current) parcels.current.instanceMatrix.needsUpdate = true;
    if (tape.current) tape.current.instanceMatrix.needsUpdate = true;

    // Flights: a few planes per lane, a little above the parcels and faster.
    lanes.forEach((lane, i) => {
      const local = still ? 1 : seg(draw, i * 0.12, i * 0.12 + 0.64);
      for (let k = 0; k < PLANES_PER_LANE; k++) {
        const id = i * PLANES_PER_LANE + k;
        const ang = ((k / PLANES_PER_LANE) * Math.PI * 2 + 0.5 + i + time * (0.15 + i * 0.015)) % (Math.PI * 2);
        const shown = ang <= local * Math.PI * 2 && local > 0.15;
        lane.at(ang, tmp.p);
        lane.tangent(ang, tmp.t);
        tmp.p.multiplyScalar(1.07);
        tmp.dummy.position.copy(tmp.p);
        tmp.dummy.up.copy(tmp.p).normalize();
        tmp.dummy.lookAt(tmp.w.copy(tmp.p).add(tmp.t));
        tmp.dummy.scale.setScalar(shown ? (index === -1 || index === i ? 1.6 : 1.1) : 0);
        tmp.dummy.updateMatrix();
        planeBody.current?.setMatrixAt(id, tmp.dummy.matrix);
        planeWings.current?.setMatrixAt(id, tmp.dummy.matrix);
      }
    });
    tmp.dummy.up.set(0, 1, 0);
    if (planeBody.current) planeBody.current.instanceMatrix.needsUpdate = true;
    if (planeWings.current) planeWings.current.instanceMatrix.needsUpdate = true;

    // Slow turn once the story settles.
    if (!still && spinRef.current) {
      tmp.spin += dt * 0.05 * seg(p, 0.82, 1);
      spinRef.current.rotation.y = tmp.spin;
    }

    // Camera: close over South India → full globe → globe to the side for the CTA.
    const pull = easeInOut(seg(p, 0.12, 0.48));
    const settle = easeInOut(seg(p, 0.78, 1));
    tmp.targetPos.set(portrait ? 0 : -0.42, -0.32, portrait ? 2.5 : 2.05).lerp(tmp.w.set(0, 0.35, portrait ? 6.4 : 4.6), pull);
    tmp.targetLook.set(portrait ? 0.08 : -0.12, portrait ? 0.12 : 0.02, 0.62).lerp(tmp.w.set(0, 0, 0), pull);
    if (portrait) {
      tmp.targetPos.lerp(tmp.w.set(0, -0.4, 6.6), settle);
      tmp.targetLook.lerp(tmp.w.set(0, 1.15, 0), settle);
    } else {
      tmp.targetPos.lerp(tmp.w.set(-1.45, 0.45, 4.7), settle);
      tmp.targetLook.lerp(tmp.w.set(-1.45, 0, 0), settle);
    }
    const k = still ? 1 : 1 - Math.exp(-dt * 5);
    tmp.camPos.lerp(tmp.targetPos, k);
    tmp.camLook.lerp(tmp.targetLook, k);
    camera.position.copy(tmp.camPos);
    camera.lookAt(tmp.camLook);
    camera.updateMatrixWorld();

    // DOM labels follow 3D points.
    const project = (v: THREE.Vector3) => {
      v.project(camera);
      return [(v.x * 0.5 + 0.5) * size.width, (-v.y * 0.5 + 0.5) * size.height, v.z] as const;
    };
    if (spinRef.current) {
      spinRef.current.localToWorld(tmp.w.copy(origin).multiplyScalar(1.006));
      const [px, py] = project(tmp.w);
      out.pin.x = px;
      out.pin.y = py;
      out.pin.opacity = easeOut(seg(intro, 0.6, 1)) * (1 - seg(p, 0.3, 0.45));

      out.callout.opacity = seg(p, 0.5, 0.54) * (1 - seg(p, 0.76, 0.8));
      out.callout.index = index;
      if (index >= 0) {
        lanes[index].at(0.62, tmp.p);
        spinRef.current.localToWorld(tmp.w.copy(tmp.p));
        const [cx, cy] = project(tmp.w);
        out.callout.x = cx;
        out.callout.y = cy;
      }
      onFrame(out);
    }
  });

  return (
    <>
      <ambientLight intensity={0.1} />
      <directionalLight position={[-3.2, 1.6, 2.4]} intensity={1.7} />

      <group rotation={[0, yaw, 0]}>
        <group ref={spinRef}>
          <mesh renderOrder={0}>
            <sphereGeometry args={[1, lite ? 64 : 96, lite ? 64 : 96]} />
            <meshStandardMaterial
              ref={earthMat}
              map={texture}
              color="#b7c5d6"
              roughness={1}
              metalness={0}
              transparent
              opacity={0}
            />
          </mesh>
          <primitive ref={graticuleRef} object={graticule} />

          {/* Mysore pin */}
          <mesh position={origin.clone().multiplyScalar(1.006)}>
            <sphereGeometry args={[0.0055, 16, 16]} />
            <meshBasicMaterial ref={pinMat} color={TEAL} transparent opacity={0} />
          </mesh>

          {lanes.map((lane, i) => (
            <group key={LANES[i].id}>
              <primitive
                object={lane.ring}
                ref={(el: THREE.Line | null) => {
                  if (el) ringRefs.current[i] = el;
                }}
              />
              <primitive
                object={lane.arc}
                ref={(el: THREE.Line | null) => {
                  if (el) arcRefs.current[i] = el;
                }}
              />
            </group>
          ))}

          <instancedMesh ref={parcels} args={[undefined, undefined, parcelCount]} frustumCulled={false}>
            <boxGeometry args={[0.05, 0.036, 0.062]} />
            <meshStandardMaterial color="#22c3bb" roughness={0.45} metalness={0.55} />
          </instancedMesh>
          <instancedMesh ref={tape} args={[undefined, undefined, parcelCount]} frustumCulled={false}>
            <boxGeometry args={[0.0525, 0.008, 0.0645]} />
            <meshStandardMaterial color="#163657" roughness={0.5} />
          </instancedMesh>

          {/* Flights: simple stylised planes (white fuselage, teal wings and tail). */}
          <instancedMesh
            ref={planeBody}
            args={[planeGeo.body, undefined, LANES.length * PLANES_PER_LANE]}
            frustumCulled={false}
          >
            <meshStandardMaterial color="#f5f8fb" roughness={0.45} />
          </instancedMesh>
          <instancedMesh
            ref={planeWings}
            args={[planeGeo.wings, undefined, LANES.length * PLANES_PER_LANE]}
            frustumCulled={false}
          >
            <meshStandardMaterial color="#22c3bb" roughness={0.4} metalness={0.6} />
          </instancedMesh>
        </group>
      </group>

      <primitive ref={armillaryRef} object={armillary.group} />

      <mesh scale={1.14}>
        <sphereGeometry args={[1, 64, 64]} />
        <shaderMaterial
          ref={atmoMat}
          args={[atmosphereShader]}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

export default function CargoOrbitScene({ state, onFrame, lite, still, active }: SceneProps) {
  return (
    <Canvas
      dpr={lite ? [1, 1.5] : [1, 1.75]}
      frameloop={!active ? "never" : still ? "demand" : "always"}
      camera={{ fov: 35, near: 0.05, far: 100, position: [-0.42, -0.32, 2.05] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      fallback={null}
      aria-hidden
    >
      <Suspense fallback={null}>
        <World state={state} onFrame={onFrame} lite={lite} still={still} />
      </Suspense>
    </Canvas>
  );
}
