import { useRef, type ReactNode } from "react";
import type { InputSource } from "../types";

type Props = {
  source: InputSource;
  onSourceChange: (s: InputSource) => void;
  onVideoUpload: (url: string) => void;
  onExport: () => void;
  frameCount: number;
};

export function ControlBar({ source, onSourceChange, onVideoUpload, onExport, frameCount }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-wrap items-center gap-3 px-5 py-3 bg-graphite/60 backdrop-blur border-t border-white/5">
      <SegButton active={source === "webcam"} onClick={() => onSourceChange("webcam")}>
        WEBCAM
      </SegButton>
      <SegButton
        active={source === "video"}
        onClick={() => {
          fileRef.current?.click();
        }}
      >
        UPLOAD VIDEO
      </SegButton>
      <input
        ref={fileRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          onVideoUpload(url);
          onSourceChange("video");
        }}
      />
      <div className="flex-1" />
      <div className="font-mono text-[10px] uppercase tracking-widest text-white/40">
        BUFFER <span className="text-cyan-neon text-shadow-neon-cyan">{frameCount.toString().padStart(6, "0")}</span>{" "}
        FRAMES
      </div>
      <button
        onClick={onExport}
        disabled={frameCount === 0}
        className="px-4 py-2 font-mono text-[11px] uppercase tracking-widest border border-cyan-neon/40 text-cyan-neon hover:bg-cyan-neon/10 disabled:opacity-30 disabled:hover:bg-transparent transition"
      >
        EXPORT.JSON
      </button>
    </div>
  );
}

function SegButton({
  active,
  onClick,
  children
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 font-mono text-[11px] uppercase tracking-widest border transition ${
        active
          ? "border-cyan-neon text-cyan-neon bg-cyan-neon/10 shadow-neon-cyan"
          : "border-white/10 text-white/60 hover:border-white/30"
      }`}
    >
      {children}
    </button>
  );
}
