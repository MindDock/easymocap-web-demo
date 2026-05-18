import { useCallback, useEffect, useRef, useState } from "react";
import { VideoPanel } from "./components/VideoPanel";
import { Avatar3D } from "./components/Avatar3D";
import { HUD } from "./components/HUD";
import { HeroHeader } from "./components/HeroHeader";
import { ControlBar } from "./components/ControlBar";
import { exportPoseJSON } from "./lib/exporters";
import type { InputSource, PoseFrame } from "./types";

export default function App() {
  const [source, setSource] = useState<InputSource>("webcam");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [frame, setFrame] = useState<PoseFrame | null>(null);
  const [fps, setFps] = useState(0);
  const [ready, setReady] = useState(false);

  const framesBuffer = useRef<PoseFrame[]>([]);
  const [frameCount, setFrameCount] = useState(0);

  useEffect(() => {
    if (!frame) return;
    framesBuffer.current.push(frame);
    if (framesBuffer.current.length > 6000) framesBuffer.current.shift();
    setFrameCount(framesBuffer.current.length);
  }, [frame]);

  const onExport = useCallback(() => {
    exportPoseJSON([...framesBuffer.current], fps || 30);
  }, [fps]);

  const onSourceChange = useCallback((s: InputSource) => {
    framesBuffer.current = [];
    setFrameCount(0);
    setSource(s);
  }, []);

  return (
    <div className="h-full w-full flex flex-col bg-ink gridlines">
      <HeroHeader />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_440px] min-h-0">
        <div className="relative scanline min-h-0">
          <VideoPanel
            source={source}
            videoUrl={videoUrl}
            onFrame={setFrame}
            onFps={setFps}
            onReady={setReady}
          />
        </div>
        <aside className="border-l border-white/5 bg-carbon flex flex-col min-h-0">
          <div className="flex-1 min-h-0 relative">
            <Avatar3D frame={frame} />
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-white/40 pointer-events-none">
              <span>3D · World Coordinates</span>
              <span className="text-cyan-neon">AUTO-ORBIT</span>
            </div>
          </div>
          <div className="p-5 border-t border-white/5">
            <HUD fps={fps} frame={frame} ready={ready} />
          </div>
        </aside>
      </main>
      <ControlBar
        source={source}
        onSourceChange={onSourceChange}
        onVideoUpload={setVideoUrl}
        onExport={onExport}
        frameCount={frameCount}
      />
    </div>
  );
}
