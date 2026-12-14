"use client";

import { Suspense, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { DESTINATIONS, LANES, ORIGIN } from "@/lib/cargo-orbit/data";

/** Shared between the scroll timeline (DOM) and the render loop. */
export type OrbitState = {
  /** Story progress, 0 to 1. */
  progress: number;
  /** Hand-off into the header logo, 0 to 1 (after the story ends). */
  fly: number;
  /** Cursor position over the page, -1 to 1 (desktop only). */
  pointer: { x: number; y: number };
};

/** Screen positions of the DOM labels, reported every frame. */
export type OrbitFrame = {
  pin: { x: number; y: number; opacity: number };
  callout: { x: number; y: number; opacity: number; index: number };
  /** "Opened in …": the latest lane a plane reached. */
  arrival: { x: number; y: number; opacity: number; index: number };
  /** The globe's centre and radius on screen, for the hand-off into the logo. */
  globe: { x: number; y: number; r: number };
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

// Navy-and-teal direction, from the logo (2026-12-15).
const TEAL = new THREE.Color("#22c3bb");
const RING_SEGMENTS = 256;
const ARC_SEGMENTS = 128;
const TRAIL_POINTS = 18;
const TRAIL_STEP = 0.014;
const ARRIVAL_SECONDS = 1.6;
/** Direction of the sunlight (the directional light), for night lights and clouds. */
const SUN = new THREE.Vector3(-3.2, 1.6, 2.4).normalize();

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
  /** Angle on the ring above the destination, 0 to 2π. */
  destAngle: number;
  dest: THREE.Vector3;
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

  const twoPi = Math.PI * 2;
  return { ring, arc, at, tangent, destAngle: ((destAngle % twoPi) + twoPi) % twoPi, dest: dest.clone().normalize() };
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

/** A great-circle route from Mysore to a destination, lifted into a low arch. */
function buildGroundArc(origin: THREE.Vector3, dest: THREE.Vector3, height: number, color: string) {
  const a = origin.clone().normalize();
  const n = a.clone().cross(dest).normalize();
  const b = n.clone().cross(a).normalize();
  const angle = Math.atan2(dest.dot(b), dest.dot(a));
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= ARC_SEGMENTS; i++) {
    const s = i / ARC_SEGMENTS;
    const ang = s * angle;
    const lift = 1.004 + height * Math.sin(Math.PI * s);
    pts.push(a.clone().multiplyScalar(Math.cos(ang)).addScaledVector(b, Math.sin(ang)).multiplyScalar(lift));
  }
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }),
  );
}

/** Rotation that lays a flat ring on the globe's surface at a point. */
function surfaceQuaternion(point: THREE.Vector3) {
  return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), point.clone().normalize());
}

/** A sparse field of faint stars far behind the globe; camera moves give them parallax. */
function buildStars(count: number) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const teal = new THREE.Color("#7ee3dc");
  const white = new THREE.Color("#f5f8fb");
  // Seeded, so the sky is the same on every visit and render.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1;
    const t = rand() * Math.PI * 2;
    const r = 22 + rand() * 18;
    const q = Math.sqrt(1 - u * u);
    pos.set([q * Math.cos(t) * r, u * r, q * Math.sin(t) * r], i * 3);
    const c = rand() < 0.18 ? teal : white;
    const k = 0.35 + rand() * 0.65;
    col.set([c.r * k, c.g * k, c.b * k], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false }),
  );
}

/** One line-segment buffer holding every plane's fading trail. */
function buildTrails(planes: number) {
  const verts = planes * (TRAIL_POINTS - 1) * 2;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
  return new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
}

/** City lights on the night side, from NASA's Black Marble (2012). */
const nightShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormalW;
    void main() {
      vUv = uv;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D uMap;
    uniform vec3 uSun;
    uniform vec3 uTint;
    uniform float uOpacity;
    varying vec2 vUv;
    varying vec3 vNormalW;
    void main() {
      float night = smoothstep(0.08, -0.28, dot(normalize(vNormalW), uSun));
      float lum = texture2D(uMap, vUv).r;
      float lights = pow(smoothstep(0.2, 0.85, lum), 1.3);
      gl_FragColor = vec4(uTint * lights * night * uOpacity, 1.0);
    }`,
};

/** Soft procedural clouds that drift slowly; lit by the same sun, fading on the night side. */
const cloudShader = (octaves: number) => ({
  vertexShader: /* glsl */ `
    varying vec3 vPos;
    varying vec3 vNormalW;
    void main() {
      vPos = position;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uOpacity;
    uniform vec3 uSun;
    varying vec3 vPos;
    varying vec3 vNormalW;
    float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 x) {
      vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
    }
    void main() {
      vec3 p = vPos * 3.4 + vec3(uTime * 0.012, 0.0, uTime * 0.006);
      float v = 0.0; float a = 0.5;
      for (int i = 0; i < ${octaves}; i++) { v += a * noise(p); p = p * 2.03 + 1.7; a *= 0.5; }
      // Stretch along the latitude bands, like real weather.
      float band = 0.65 + 0.35 * abs(sin(vPos.y * 4.2));
      float d = smoothstep(0.56, 0.74, v * band + 0.06);
      float lit = clamp(dot(normalize(vNormalW), uSun) * 0.9 + 0.3, 0.06, 1.0);
      gl_FragColor = vec4(vec3(0.96, 0.98, 1.0) * lit, d * 0.5 * uOpacity);
    }`,
});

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
    tiltX: 0,
    tiltY: 0,
    n: new THREE.Vector3(),
    color: new THREE.Color(),
    /** Previous angle of each plane, to notice when one passes over its destination. */
    prevAng: [] as number[],
    arrivalAt: LANES.map(() => -10),
    lastArrival: -1,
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
  const [texture, nightMap] = useTexture(
    lite
      ? ["/textures/earth-2k.webp", "/textures/earth-night-1k.webp"]
      : ["/textures/earth-3840.webp", "/textures/earth-night-2k.webp"],
    (ts) => {
      const [day] = Array.isArray(ts) ? ts : [ts];
      day.colorSpace = THREE.SRGBColorSpace;
      day.anisotropy = 8;
    },
  );

  const { camera, size } = useThree();

  const origin = useMemo(() => latLon(ORIGIN.lat, ORIGIN.lon), []);
  // Turn the globe so Mysore faces the camera, keeping north up.
  const yaw = useMemo(() => -Math.atan2(origin.x, origin.z), [origin]);

  const lanes = useMemo(
    () => LANES.map((l) => buildLane(origin, latLon(l.lat, l.lon), l.radius)),
    [origin],
  );
  const graticule = useMemo(() => buildGraticule(), []);
  const stars = useMemo(() => buildStars(lite ? 320 : 760), [lite]);
  const trails = useMemo(() => buildTrails(LANES.length * PLANES_PER_LANE), []);
  const network = useMemo(
    () =>
      DESTINATIONS.map((d) => {
        const p = latLon(d.lat, d.lon);
        return { point: p.clone().multiplyScalar(1.006), arc: buildGroundArc(origin, p, 0.09, "#22c3bb") };
      }),
    [origin],
  );
  const originQuat = useMemo(() => surfaceQuaternion(origin), [origin]);
  const nightMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...nightShader,
        uniforms: {
          uMap: { value: nightMap },
          uSun: { value: SUN },
          uTint: { value: new THREE.Color("#dffbf7") },
          uOpacity: { value: 0 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [nightMap],
  );
  const cloudMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...cloudShader(lite ? 3 : 5),
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uSun: { value: SUN } },
        transparent: true,
        depthWrite: false,
      }),
    [lite],
  );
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
  const tiltRef = useRef<THREE.Group>(null);
  const nightRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);
  const trailsRef = useRef<THREE.LineSegments>(null);
  const netArcRefs = useRef<THREE.Line[]>([]);
  const pulseRefs = useRef<THREE.Mesh[]>([]);
  const burstRefs = useRef<THREE.Mesh[]>([]);
  const destDotRefs = useRef<THREE.Mesh[]>([]);
  const netDotRefs = useRef<THREE.Mesh[]>([]);

  // Per-frame scratch values: mutable by design, so they live in a ref.
  const scratch = useRef<ReturnType<typeof createScratch> | null>(null);
  const frame = useRef<OrbitFrame>({
    pin: { x: 0, y: 0, opacity: 0 },
    callout: { x: 0, y: 0, opacity: 0, index: -1 },
    arrival: { x: 0, y: 0, opacity: 0, index: -1 },
    globe: { x: 0, y: 0, r: 0 },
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
    const fly = still ? 0 : state.current.fly;
    const flyFade = 1 - seg(fly, 0, 0.35);

    // Load-in: the blueprint globe draws first, then the Earth fades in inside it.
    const earthIn = easeOut(seg(intro, 0.3, 1));
    if (earthMat.current) {
      earthMat.current.opacity = earthIn;
      earthMat.current.transparent = earthIn < 1;
    }
    if (atmoMat.current) atmoMat.current.uniforms.uOpacity.value = earthIn;
    if (nightRef.current) (nightRef.current.material as THREE.ShaderMaterial).uniforms.uOpacity.value = earthIn;
    if (cloudRef.current) {
      const u = (cloudRef.current.material as THREE.ShaderMaterial).uniforms;
      u.uOpacity.value = earthIn;
      u.uTime.value = time;
    }
    if (starsRef.current)
      (starsRef.current.material as THREE.PointsMaterial).opacity = 0.75 * easeOut(seg(intro, 0, 0.8)) * flyFade;
    if (graticuleRef.current)
      (graticuleRef.current.material as THREE.LineBasicMaterial).opacity =
        0.42 * easeOut(seg(intro, 0, 0.45)) * (1 - 0.75 * seg(p, 0.12, 0.4));
    const armLine = armillaryRef.current?.children[0] as THREE.Line | undefined;
    if (armLine)
      (armLine.material as THREE.LineBasicMaterial).opacity =
        0.2 * easeOut(seg(intro, 0.1, 0.6)) * (1 - 0.5 * seg(p, 0.8, 1)) * flyFade;
    if (pinMat.current) pinMat.current.opacity = easeOut(seg(intro, 0.5, 1));

    // Mysore sends a pulse: two rings ripple out of the pin, at the start and again at the close.
    const pulseOn = easeOut(seg(intro, 0.6, 1)) * Math.max(1 - seg(p, 0.3, 0.45), seg(p, 0.84, 0.9));
    pulseRefs.current.forEach((ring, j) => {
      const t = still ? 0.35 : (time / 2.4 + j * 0.5) % 1;
      ring.scale.setScalar(0.006 + t * (p > 0.6 ? 0.09 : 0.05));
      (ring.material as THREE.MeshBasicMaterial).opacity = (1 - t) * (1 - t) * 0.85 * pulseOn;
    });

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

    // Flights: a few planes per lane, a little above the parcels and faster, each trailing a
    // fading teal line. When a plane passes over its destination, that lane "arrives".
    const trailGeo = trailsRef.current?.geometry;
    const trailPos = trailGeo?.getAttribute("position") as THREE.BufferAttribute | undefined;
    const trailCol = trailGeo?.getAttribute("color") as THREE.BufferAttribute | undefined;
    lanes.forEach((lane, i) => {
      const local = still ? 1 : seg(draw, i * 0.12, i * 0.12 + 0.64);
      const highlight = index === -1 || index === i ? 1 : 0.35;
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

        // Trail: points behind the plane along its ring, fading to nothing.
        for (let j = 0; j < TRAIL_POINTS - 1; j++) {
          for (let e = 0; e < 2; e++) {
            const jj = j + e;
            const v = (id * (TRAIL_POINTS - 1) + j) * 2 + e;
            lane.at(ang - jj * TRAIL_STEP, tmp.w).multiplyScalar(1.07);
            trailPos?.setXYZ(v, tmp.w.x, tmp.w.y, tmp.w.z);
            const fade = shown && !still ? Math.pow(1 - jj / (TRAIL_POINTS - 1), 1.6) * 0.9 * highlight * flyFade : 0;
            tmp.color.copy(TEAL).multiplyScalar(fade);
            trailCol?.setXYZ(v, tmp.color.r, tmp.color.g, tmp.color.b);
          }
        }

        // Arrival: the plane crossed the angle above the destination since the last frame.
        const prev = tmp.prevAng[id];
        if (!still && shown && prev !== undefined && prev < lane.destAngle && ang >= lane.destAngle) {
          tmp.arrivalAt[i] = time;
          tmp.lastArrival = i;
        }
        tmp.prevAng[id] = ang;
      }
    });
    if (trailPos) trailPos.needsUpdate = true;
    if (trailCol) trailCol.needsUpdate = true;
    tmp.dummy.up.set(0, 1, 0);
    if (planeBody.current) planeBody.current.instanceMatrix.needsUpdate = true;
    if (planeWings.current) planeWings.current.instanceMatrix.needsUpdate = true;

    // Destination markers and arrival bursts.
    lanes.forEach((lane, i) => {
      const local = still ? 1 : seg(draw, i * 0.12, i * 0.12 + 0.64);
      const dot = destDotRefs.current[i];
      if (dot) (dot.material as THREE.MeshBasicMaterial).opacity = seg(local, 0.85, 1) * (1 - seg(p, 0.82, 0.86));
      const burst = burstRefs.current[i];
      if (burst) {
        const u = (time - tmp.arrivalAt[i]) / ARRIVAL_SECONDS;
        const on = u >= 0 && u < 1;
        burst.scale.setScalar(on ? 0.006 + easeOut(u) * 0.08 : 0.0001);
        (burst.material as THREE.MeshBasicMaterial).opacity = on ? (1 - u) * (1 - u) * 0.9 : 0;
      }
    });

    // The close: routes from Mysore light up to all eight popular destinations, one after another.
    netArcRefs.current.forEach((arc, i) => {
      const on = still ? 1 : easeOut(seg(p, 0.84 + i * 0.012, 0.9 + i * 0.012));
      arc.geometry.setDrawRange(0, Math.floor(on * (ARC_SEGMENTS + 1)));
      (arc.material as THREE.LineBasicMaterial).opacity = 0.75 * on;
      const dot = netDotRefs.current[i];
      if (dot) (dot.material as THREE.MeshBasicMaterial).opacity = seg(on, 0.9, 1);
    });

    // Slow turn once the story settles.
    // Before any scroll the globe sways a few degrees, so the first screen is never frozen.
    if (!still && spinRef.current) {
      tmp.spin += dt * 0.05 * seg(p, 0.82, 1);
      const sway = Math.sin(time * 0.35) * 0.04 * (1 - seg(p, 0, 0.1));
      spinRef.current.rotation.y = tmp.spin + sway;
    }

    // The globe leans a little toward the cursor (desktop only), with a soft spring.
    if (tiltRef.current && !still && !lite) {
      const ptr = state.current.pointer;
      tmp.tiltX = THREE.MathUtils.damp(tmp.tiltX, -ptr.y * 0.05 * flyFade, 3, dt);
      tmp.tiltY = THREE.MathUtils.damp(tmp.tiltY, ptr.x * 0.07 * flyFade, 3, dt);
      tiltRef.current.rotation.set(tmp.tiltX, tmp.tiltY, 0);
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
    // Hand-off: the whole globe comes into frame, centred, before it travels into the logo.
    const centre = easeInOut(seg(fly, 0, 0.45));
    if (centre > 0) {
      // Tall screens need the camera further back for the whole globe to fit the width.
      const fit = Math.max(5.4, 4.1 * (size.height / size.width));
      tmp.targetPos.lerp(tmp.w.set(0, 0.15, fit), centre);
      tmp.targetLook.lerp(tmp.w.set(0, 0, 0), centre);
    }
    const k = still ? 1 : 1 - Math.exp(-dt * (centre > 0 ? 9 : 5));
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
      // Arrival label: the latest lane a plane reached, while it faces the camera.
      const last = tmp.lastArrival;
      if (last >= 0) {
        const u = (time - tmp.arrivalAt[last]) / ARRIVAL_SECONDS;
        spinRef.current.localToWorld(tmp.w.copy(lanes[last].dest).multiplyScalar(1.006));
        tmp.n.copy(tmp.w).normalize();
        const facing = tmp.n.dot(tmp.t.copy(camera.position).sub(tmp.w).normalize());
        const [ax, ay] = project(tmp.w);
        out.arrival.x = ax;
        out.arrival.y = ay;
        out.arrival.index = last;
        out.arrival.opacity =
          seg(u, 0, 0.12) * (1 - seg(u, 0.8, 1)) * seg(facing, 0.15, 0.35) * seg(p, 0.3, 0.36) * (1 - seg(p, 0.76, 0.8));
      } else out.arrival.opacity = 0;

      // Globe centre and radius on screen.
      tmp.w.set(0, 0, 0);
      const [gx, gy] = project(tmp.w);
      tmp.t.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      tmp.w.set(0, 0, 0).add(tmp.t);
      const [rx] = project(tmp.w);
      out.globe.x = gx;
      out.globe.y = gy;
      out.globe.r = Math.abs(rx - gx);

      onFrame(out);
    }
  });

  return (
    <>
      <ambientLight intensity={0.1} />
      <directionalLight position={[-3.2, 1.6, 2.4]} intensity={1.7} />

      <primitive ref={starsRef} object={stars} />

      <group ref={tiltRef}>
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
          {/* City lights on the night side, then drifting clouds */}
          <mesh ref={nightRef} renderOrder={1} material={nightMaterial}>
            <sphereGeometry args={[1.0015, lite ? 64 : 96, lite ? 64 : 96]} />
          </mesh>
          <mesh ref={cloudRef} renderOrder={2} material={cloudMaterial}>
            <sphereGeometry args={[1.012, lite ? 48 : 80, lite ? 48 : 80]} />
          </mesh>
          <primitive ref={graticuleRef} object={graticule} />

          {/* Mysore pin */}
          <mesh position={origin.clone().multiplyScalar(1.006)}>
            <sphereGeometry args={[0.0055, 16, 16]} />
            <meshBasicMaterial ref={pinMat} color={TEAL} transparent opacity={0} />
          </mesh>
          {/* Pulse rings out of Mysore */}
          {[0, 1].map((j) => (
            <mesh
              key={j}
              position={origin.clone().multiplyScalar(1.007)}
              quaternion={originQuat}
              ref={(el: THREE.Mesh | null) => {
                if (el) pulseRefs.current[j] = el;
              }}
            >
              <ringGeometry args={[0.86, 1, 64]} />
              <meshBasicMaterial color={TEAL} transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          ))}

          {/* Lane destinations: a dot, and a burst of rings when a plane arrives */}
          {lanes.map((lane, i) => (
            <group key={`dest-${LANES[i].id}`} position={lane.dest.clone().multiplyScalar(1.007)} quaternion={surfaceQuaternion(lane.dest)}>
              <mesh
                ref={(el: THREE.Mesh | null) => {
                  if (el) destDotRefs.current[i] = el;
                }}
              >
                <circleGeometry args={[0.006, 24]} />
                <meshBasicMaterial color="#7ee3dc" transparent opacity={0} depthWrite={false} />
              </mesh>
              <mesh
                ref={(el: THREE.Mesh | null) => {
                  if (el) burstRefs.current[i] = el;
                }}
              >
                <ringGeometry args={[0.8, 1, 64]} />
                <meshBasicMaterial color="#7ee3dc" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}

          {/* The close: routes to the eight popular destinations */}
          {network.map((n, i) => (
            <group key={DESTINATIONS[i].country}>
              <primitive
                object={n.arc}
                ref={(el: THREE.Line | null) => {
                  if (el) netArcRefs.current[i] = el;
                }}
              />
              <mesh
                position={n.point}
                quaternion={surfaceQuaternion(n.point)}
                ref={(el: THREE.Mesh | null) => {
                  if (el) netDotRefs.current[i] = el;
                }}
              >
                <circleGeometry args={[0.012, 24]} />
                <meshBasicMaterial color="#7ee3dc" transparent opacity={0} depthWrite={false} />
              </mesh>
            </group>
          ))}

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
          <primitive ref={trailsRef} object={trails} frustumCulled={false} />
        </group>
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
