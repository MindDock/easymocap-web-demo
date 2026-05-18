import { useEffect, useRef } from "react";
import * as THREE from "three";
import { POSE_CONNECTIONS } from "../lib/pose-connections";
import { MAX_POSES, POSE_PALETTE, type PoseFrame } from "../types";

type SmoothedLandmark = {
  x: number;
  y: number;
  z: number;
  visibility: number;
  initialized: boolean;
};

type PoseSlot = {
  root: THREE.Group;
  joints: THREE.Mesh[];
  bones: THREE.Mesh[];
  jointMat: THREE.MeshBasicMaterial;
  boneMat: THREE.MeshBasicMaterial;
  smoothed: SmoothedLandmark[];
  visibleState: boolean[];
  lastSeen: number;
};

const SMOOTHING = 0.62;
const VIS_SHOW = 0.5;
const VIS_HIDE = 0.3;
const ROT_SPEED = 0.22;

export function Avatar3D({ frame }: { frame: PoseFrame | null }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<PoseFrame | null>(null);

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cw = container.clientWidth;
    let ch = container.clientHeight;
    if (cw === 0 || ch === 0) {
      cw = 440;
      ch = 400;
    }

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(38, cw / ch, 0.1, 100);
    camera.position.set(0, 0.05, 2.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(cw, ch);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const grid = new THREE.GridHelper(4, 16, 0x1a2240, 0x0e1428);
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.55;
    grid.position.y = -1;
    scene.add(grid);

    const glowGeom = new THREE.CircleGeometry(1.4, 48);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.06 });
    const glow = new THREE.Mesh(glowGeom, glowMat);
    glow.position.z = -0.8;
    scene.add(glow);

    const stage = new THREE.Group();
    scene.add(stage);

    const jointGeom = new THREE.SphereGeometry(0.028, 14, 14);
    const boneGeom = new THREE.CylinderGeometry(0.013, 0.013, 1, 10, 1, true);

    const makeSmoothed = (): SmoothedLandmark[] =>
      Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0, initialized: false }));

    const slots: PoseSlot[] = [];
    for (let p = 0; p < MAX_POSES; p++) {
      const palette = POSE_PALETTE[p % POSE_PALETTE.length];
      const root = new THREE.Group();
      root.visible = false;
      stage.add(root);

      const jointMat = new THREE.MeshBasicMaterial({ color: palette.jointHex });
      const boneMat = new THREE.MeshBasicMaterial({ color: palette.boneHex });

      const joints: THREE.Mesh[] = [];
      for (let i = 0; i < 33; i++) {
        const m = new THREE.Mesh(jointGeom, jointMat);
        m.visible = false;
        root.add(m);
        joints.push(m);
      }
      const bones: THREE.Mesh[] = [];
      for (let i = 0; i < POSE_CONNECTIONS.length; i++) {
        const m = new THREE.Mesh(boneGeom, boneMat);
        m.visible = false;
        root.add(m);
        bones.push(m);
      }
      slots.push({
        root,
        joints,
        bones,
        jointMat,
        boneMat,
        smoothed: makeSmoothed(),
        visibleState: new Array(33).fill(false),
        lastSeen: 0
      });
    }

    const tmpFrom = new THREE.Vector3();
    const tmpTo = new THREE.Vector3();
    const tmpDir = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    let prevTime = performance.now();
    let rafId = 0;

    const animate = () => {
      const nowMs = performance.now();
      const dt = Math.min(0.1, (nowMs - prevTime) / 1000);
      prevTime = nowMs;

      const f = frameRef.current;
      const N = f ? Math.min(f.poses.length, MAX_POSES) : 0;
      const spacing = 0.95;
      const startX = -((N - 1) * spacing) / 2;

      for (let p = 0; p < MAX_POSES; p++) {
        const slot = slots[p];
        if (!f || p >= N) {
          slot.root.visible = false;
          // Reset smoothing so next appearance does not lerp from stale data
          for (let i = 0; i < 33; i++) {
            slot.smoothed[i].initialized = false;
            slot.visibleState[i] = false;
          }
          continue;
        }
        const pose = f.poses[p];
        if (!pose || pose.worldLandmarks.length < 33) {
          slot.root.visible = false;
          continue;
        }
        slot.root.visible = true;
        slot.root.position.x = startX + p * spacing;
        slot.lastSeen = nowMs;

        const wl = pose.worldLandmarks;
        for (let i = 0; i < 33; i++) {
          const l = wl[i];
          const s = slot.smoothed[i];
          const rawVis = l.visibility ?? 1;
          if (!s.initialized) {
            s.x = l.x;
            s.y = l.y;
            s.z = l.z;
            s.visibility = rawVis;
            s.initialized = true;
          } else {
            s.x = s.x * SMOOTHING + l.x * (1 - SMOOTHING);
            s.y = s.y * SMOOTHING + l.y * (1 - SMOOTHING);
            s.z = s.z * SMOOTHING + l.z * (1 - SMOOTHING);
            s.visibility = s.visibility * SMOOTHING + rawVis * (1 - SMOOTHING);
          }

          const prev = slot.visibleState[i];
          if (!prev && s.visibility > VIS_SHOW) slot.visibleState[i] = true;
          else if (prev && s.visibility < VIS_HIDE) slot.visibleState[i] = false;

          if (!slot.visibleState[i]) {
            slot.joints[i].visible = false;
          } else {
            slot.joints[i].position.set(s.x, -s.y, -s.z);
            slot.joints[i].visible = true;
          }
        }

        for (let i = 0; i < POSE_CONNECTIONS.length; i++) {
          const [a, b] = POSE_CONNECTIONS[i];
          if (!slot.visibleState[a] || !slot.visibleState[b]) {
            slot.bones[i].visible = false;
            continue;
          }
          const sa = slot.smoothed[a];
          const sb = slot.smoothed[b];
          tmpFrom.set(sa.x, -sa.y, -sa.z);
          tmpTo.set(sb.x, -sb.y, -sb.z);
          tmpDir.subVectors(tmpTo, tmpFrom);
          const len = tmpDir.length();
          if (len < 1e-6) {
            slot.bones[i].visible = false;
            continue;
          }
          slot.bones[i].position.copy(tmpFrom).addScaledVector(tmpDir, 0.5);
          slot.bones[i].scale.set(1, len, 1);
          slot.bones[i].quaternion.setFromUnitVectors(up, tmpDir.normalize());
          slot.bones[i].visible = true;
        }
      }

      const targetZ = 2.6 + Math.max(0, N - 1) * 0.55;
      const camLerp = 1 - Math.exp(-3 * dt);
      camera.position.z += (targetZ - camera.position.z) * camLerp;

      stage.rotation.y += dt * ROT_SPEED;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
      jointGeom.dispose();
      boneGeom.dispose();
      glowGeom.dispose();
      glowMat.dispose();
      for (const slot of slots) {
        slot.jointMat.dispose();
        slot.boneMat.dispose();
      }
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
