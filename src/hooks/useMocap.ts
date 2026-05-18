import { useEffect, useRef, useState, type RefObject } from "react";
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import { MAX_POSES, type Pose, type PoseFrame } from "../types";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";
const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";

export function useMocap(videoRef: RefObject<HTMLVideoElement>) {
  const landmarkerRef = useRef<PoseLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(-1);
  const fpsCounterRef = useRef({ frames: 0, lastSecond: performance.now() });

  const [frame, setFrame] = useState<PoseFrame | null>(null);
  const [ready, setReady] = useState(false);
  const [fps, setFps] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_URL);
        if (cancelled) return;
        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numPoses: MAX_POSES,
          outputSegmentationMasks: false
        });
        if (cancelled) {
          landmarker.close();
          return;
        }
        landmarkerRef.current = landmarker;
        setReady(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;

    const loop = () => {
      const landmarker = landmarkerRef.current;
      const v = videoRef.current;
      if (landmarker && v && v.readyState >= 2 && v.currentTime !== lastTimeRef.current) {
        lastTimeRef.current = v.currentTime;
        const ts = performance.now();
        try {
          const result = landmarker.detectForVideo(v, ts);
          const poses: Pose[] = [];
          if (result.landmarks) {
            for (let i = 0; i < result.landmarks.length; i++) {
              poses.push({
                landmarks: result.landmarks[i],
                worldLandmarks: result.worldLandmarks?.[i] ?? []
              });
            }
          }
          setFrame({ poses, timestamp: ts });
          fpsCounterRef.current.frames++;
          const now = performance.now();
          if (now - fpsCounterRef.current.lastSecond >= 1000) {
            setFps(fpsCounterRef.current.frames);
            fpsCounterRef.current.frames = 0;
            fpsCounterRef.current.lastSecond = now;
          }
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [ready, videoRef]);

  return { frame, ready, fps, error };
}
