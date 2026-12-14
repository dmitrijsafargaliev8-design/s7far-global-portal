"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface Props {
  energyRef: React.MutableRefObject<number>;
  overdrive: boolean;
}

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vNoise;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
    );
  }

  void main() {
    vNormal = normalize(normalMatrix * normal);
    float n1 = noise(position * 2.1 + vec3(uTime * 0.55));
    float n2 = noise(position * 4.4 - vec3(uTime * 0.8));
    float disp = (n1 * 0.65 + n2 * 0.35 - 0.5) * (0.28 + uEnergy * 0.55);
    vNoise = n1;
    vec3 newPos = position + normal * disp;
    vPos = newPos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uOverdrive;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vNoise;

  void main() {
    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.6);

    vec3 obsidian = vec3(0.025, 0.02, 0.03);
    vec3 crimson  = vec3(1.0, 0.07, 0.15);
    vec3 gold     = vec3(0.96, 0.85, 0.58);

    float vein = smoothstep(0.56, 0.82, vNoise + uEnergy * 0.22);
    vec3 col = mix(obsidian, crimson * (1.2 + uOverdrive * 0.6), vein * 0.85);
    col = mix(col, gold, fresnel * (0.72 + uEnergy * 0.4));
    col += crimson * fresnel * (0.35 + uEnergy * 0.65);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function LiquidShaderCore({ energyRef, overdrive }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const odRef = useRef(overdrive);
  odRef.current = overdrive;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.z = 3.35;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uEnergy: { value: 0 },
      uOverdrive: { value: 0 },
    };

    const geo = new THREE.IcosahedronGeometry(1.12, 48);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    // Liquid Gold Outer Wireframe Halo
    const ringGeo = new THREE.IcosahedronGeometry(1.36, 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe6c273,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    scene.add(ring);

    const resize = () => {
      const w = host.clientWidth || 340;
      const h = host.clientHeight || 340;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let drag = false, lx = 0, ly = 0, rx = 0.25, ry = 0;
    const onDown = (e: PointerEvent) => { drag = true; lx = e.clientX; ly = e.clientY; };
    const onUp = () => { drag = false; };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      ry += (e.clientX - lx) * 0.012;
      rx += (e.clientY - ly) * 0.012;
      lx = e.clientX; ly = e.clientY;
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const dt = clock.getDelta();
      uniforms.uTime.value += dt;
      uniforms.uEnergy.value += (energyRef.current - uniforms.uEnergy.value) * 0.14;
      uniforms.uOverdrive.value += ((odRef.current ? 1 : 0) - uniforms.uOverdrive.value) * 0.08;

      if (!drag) {
        ry += dt * (0.28 + uniforms.uEnergy.value * 0.9);
        rx += dt * 0.11;
      }
      mesh.rotation.set(rx, ry, 0);
      ring.rotation.set(-rx * 0.6, -ry * 0.85, 0);
      const sc = 1 + uniforms.uEnergy.value * 0.14;
      ring.scale.setScalar(sc);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      geo.dispose(); mat.dispose(); ringGeo.dispose(); ringMat.dispose(); renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [energyRef]);

  return (
    <div
      ref={hostRef}
      className="w-[min(360px,84vw)] h-[min(360px,84vw)] cursor-grab active:cursor-grabbing touch-none"
      aria-label="S7FAR 3D WebGL Liquid Obsidian Shader Core"
    />
  );
}
