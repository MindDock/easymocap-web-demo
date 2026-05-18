import { useEffect, useRef, useState } from "react";
import { useMocap } from "../hooks/useMocap";
import { SkeletonCanvas } from "./SkeletonCanvas";
import type { InputSource, PoseFrame } from "../types";

type Props = {
  source: InputSource;
  videoUrl: string | null;
  onFrame: (f: PoseFrame | null) => void;
  onFps: (n: number) => void;
  onReady: (b: boolean) => void;
};

export function VideoPanel({ source, videoUrl, onFrame, onFps, onReady }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [vidSize, setVidSize] = useState({ w: 1280, h: 720 });
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [streamError, setStreamError] = useState<string | null>(null);

  const { frame, ready, fps, error } = useMocap(videoRef);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    let stream: MediaStream | null = null;
    let cancelled = false;
    setStreamError(null);
    (async () => {
      try {
        if (source === "webcam") {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }
          });
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          v.srcObject = stream;
          v.removeAttribute("src");
        } else if (source === "video" && videoUrl) {
          v.srcObject = null;
          v.src = videoUrl;
          v.loop = true;
          v.muted = true;
        } else {
          return;
        }
        if (cancelled) return;
        try {
          await v.play();
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") return;
          throw err;
        }
      } catch (e) {
        if (!cancelled) setStreamError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
      try {
        v.pause();
      } catch {
        /* ignore */
      }
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [source, videoUrl]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const update = () => {
      if (v.videoWidth && v.videoHeight) {
        setVidSize({ w: v.videoWidth, h: v.videoHeight });
      }
    };
    v.addEventListener("loadedmetadata", update);
    v.addEventListener("resize", update);
    update();
    return () => {
      v.removeEventListener("loadedmetadata", update);
      v.removeEventListener("resize", update);
    };
  }, [source, videoUrl]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const compute = () => {
      const cw = wrap.clientWidth;
      const ch = wrap.clientHeight;
      if (!cw || !ch) return;
      const ar = vidSize.w / vidSize.h;
      if (cw / ch > ar) {
        setBox({ width: ch * ar, height: ch });
      } else {
        setBox({ width: cw, height: cw / ar });
      }
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [vidSize]);

  useEffect(() => {
    onFrame(frame);
  }, [frame, onFrame]);
  useEffect(() => {
    onFps(fps);
  }, [fps, onFps]);
  useEffect(() => {
    onReady(ready);
  }, [ready, onReady]);

  const mirrored = source === "webcam";

  return (
    <div ref={wrapRef} className="relative w-full h-full flex items-center justify-center bg-black/40 overflow-hidden">
      <div className="relative" style={{ width: box.width || "100%", height: box.height || "100%" }}>
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className="absolute inset-0 w-full h-full block"
          style={{ transform: mirrored ? "scaleX(-1)" : "none", objectFit: "fill" }}
        />
        <SkeletonCanvas frame={frame} mirrored={mirrored} />
        <div className="absolute inset-0 pointer-events-none border border-cyan-neon/15" />
        <div className="absolute -top-px left-0 w-16 h-px bg-cyan-neon shadow-neon-cyan" />
        <div className="absolute -top-px right-0 w-16 h-px bg-cyan-neon shadow-neon-cyan" />
        <div className="absolute -bottom-px left-0 w-16 h-px bg-magenta-neon shadow-neon-magenta" />
        <div className="absolute -bottom-px right-0 w-16 h-px bg-magenta-neon shadow-neon-magenta" />
        <div className="absolute top-3 left-3 font-mono text-[10px] uppercase tracking-widest text-cyan-neon/80">
          ◉ {source === "webcam" ? "LIVE · USER CAM" : "VIDEO · LOOP"}
        </div>
        <div className="absolute top-3 right-3 font-mono text-[10px] uppercase tracking-widest text-white/40">
          {vidSize.w}×{vidSize.h}
        </div>
      </div>
      {(error || streamError) && (
        <div className="absolute bottom-4 left-4 right-4 p-3 bg-red-500/20 border border-red-500/60 font-mono text-xs text-red-200 max-w-md">
          {error || streamError}
        </div>
      )}
    </div>
  );
}
