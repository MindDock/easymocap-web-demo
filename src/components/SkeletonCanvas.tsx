import { useEffect, useRef } from "react";
import { POSE_CONNECTIONS } from "../lib/pose-connections";
import { POSE_PALETTE, TRAIL_JOINTS, type Landmark, type PoseFrame } from "../types";

type Props = {
  frame: PoseFrame | null;
  mirrored?: boolean;
};

type TrailPoint = { x: number; y: number; t: number };

const TRAIL_MS = 800;

function hexToRgba(hex: string, alpha: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function SkeletonCanvas({ frame, mirrored = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trailRef = useRef<Map<string, TrailPoint[]>>(new Map());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const W = rect.width;
    const H = rect.height;
    if (W <= 0 || H <= 0) return;
    if (canvas.width !== Math.round(W * dpr)) canvas.width = Math.round(W * dpr);
    if (canvas.height !== Math.round(H * dpr)) canvas.height = Math.round(H * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!frame) return;

    const now = frame.timestamp;

    // Update trails (only for valid current poses)
    for (let pi = 0; pi < frame.poses.length; pi++) {
      const pose = frame.poses[pi];
      for (const ji of TRAIL_JOINTS) {
        const lm = pose.landmarks[ji];
        if (!lm || (lm.visibility ?? 1) < 0.5) continue;
        const key = `${pi}-${ji}`;
        const arr = trailRef.current.get(key) ?? [];
        arr.push({ x: lm.x, y: lm.y, t: now });
        while (arr.length && now - arr[0].t > TRAIL_MS) arr.shift();
        trailRef.current.set(key, arr);
      }
    }
    // Prune trails for slots that no longer have a pose or are stale
    for (const key of Array.from(trailRef.current.keys())) {
      const pi = parseInt(key.split("-")[0]);
      const arr = trailRef.current.get(key);
      if (!arr || arr.length === 0 || pi >= frame.poses.length) {
        if (arr) {
          while (arr.length && now - arr[0].t > TRAIL_MS) arr.shift();
          if (arr.length === 0) trailRef.current.delete(key);
        }
      }
    }

    if (frame.poses.length === 0) return;

    const px = (l: { x: number; y: number }) => ({
      x: mirrored ? (1 - l.x) * W : l.x * W,
      y: l.y * H
    });

    // Draw trails first (underneath skeleton)
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let pi = 0; pi < frame.poses.length; pi++) {
      const color = POSE_PALETTE[pi % POSE_PALETTE.length];
      for (const ji of TRAIL_JOINTS) {
        const arr = trailRef.current.get(`${pi}-${ji}`);
        if (!arr || arr.length < 2) continue;
        for (let k = 1; k < arr.length; k++) {
          const a = arr[k - 1];
          const b = arr[k];
          const age = (now - b.t) / TRAIL_MS;
          if (age >= 1) continue;
          const A = px(a);
          const B = px(b);
          // glow pass
          ctx.strokeStyle = `rgba(${color.trailRgb}, ${(1 - age) * 0.18})`;
          ctx.lineWidth = 12 * (1 - age) + 2;
          ctx.beginPath();
          ctx.moveTo(A.x, A.y);
          ctx.lineTo(B.x, B.y);
          ctx.stroke();
          // core pass
          ctx.strokeStyle = `rgba(${color.trailRgb}, ${(1 - age) * 0.95})`;
          ctx.lineWidth = 3 * (1 - age) + 0.6;
          ctx.beginPath();
          ctx.moveTo(A.x, A.y);
          ctx.lineTo(B.x, B.y);
          ctx.stroke();
        }
      }
    }

    // Draw bones + joints per pose
    for (let pi = 0; pi < frame.poses.length; pi++) {
      const pose = frame.poses[pi];
      const color = POSE_PALETTE[pi % POSE_PALETTE.length];
      const lms = pose.landmarks;
      if (!lms.length) continue;

      // Bones, two passes (glow + core)
      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = pass === 0 ? 11 : 2.5;
        ctx.strokeStyle = pass === 0 ? hexToRgba(color.bone, 0.18) : hexToRgba(color.bone, 0.95);
        ctx.lineCap = "round";
        ctx.beginPath();
        for (const [a, b] of POSE_CONNECTIONS) {
          const pa = lms[a];
          const pb = lms[b];
          if (!pa || !pb) continue;
          if ((pa.visibility ?? 1) < 0.4 || (pb.visibility ?? 1) < 0.4) continue;
          const A = px(pa);
          const B = px(pb);
          ctx.moveTo(A.x, A.y);
          ctx.lineTo(B.x, B.y);
        }
        ctx.stroke();
      }

      // Joints
      for (let i = 0; i < lms.length; i++) {
        const l = lms[i];
        if ((l.visibility ?? 1) < 0.4) continue;
        const p = px(l);
        ctx.beginPath();
        ctx.fillStyle = hexToRgba(color.joint, 0.18);
        ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = color.joint;
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Per-pose label tag next to head
      const head = lms[0] as Landmark | undefined;
      if (head && (head.visibility ?? 1) > 0.4) {
        const p = px(head);
        const tagX = p.x + 14;
        const tagY = p.y - 22;
        ctx.font = "600 10px JetBrains Mono, monospace";
        const label = `P${pi + 1}`;
        const w = ctx.measureText(label).width + 10;
        ctx.fillStyle = "rgba(5, 6, 13, 0.75)";
        ctx.fillRect(tagX, tagY - 12, w, 18);
        ctx.fillStyle = color.bone;
        ctx.fillText(label, tagX + 5, tagY + 1);
        ctx.strokeStyle = hexToRgba(color.bone, 0.6);
        ctx.lineWidth = 1;
        ctx.strokeRect(tagX, tagY - 12, w, 18);
      }
    }
  }, [frame, mirrored]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}
