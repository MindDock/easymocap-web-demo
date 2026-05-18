import { POSE_PALETTE, type PoseFrame } from "../types";

type Props = {
  fps: number;
  frame: PoseFrame | null;
  ready: boolean;
};

export function HUD({ fps, frame, ready }: Props) {
  const poseCount = frame?.poses.length ?? 0;
  const primary = frame?.poses[0];
  const visibleJoints = primary
    ? primary.landmarks.filter((l) => (l.visibility ?? 1) > 0.5).length
    : 0;
  const avgConfidence =
    primary && primary.landmarks.length
      ? primary.landmarks.reduce((s, l) => s + (l.visibility ?? 1), 0) / primary.landmarks.length
      : 0;

  return (
    <div className="font-mono text-[10px] tracking-widest uppercase space-y-2 text-zinc-300">
      <Row label="STATUS" value={ready ? "TRACKING" : "BOOTING…"} color={ready ? "cyan" : "magenta"} />
      <Row label="FPS" value={fps.toString().padStart(2, "0")} color="cyan" />
      <PeopleRow count={poseCount} />
      <Row label="P1 · JOINTS" value={`${visibleJoints.toString().padStart(2, "0")} / 33`} color="cyan" />
      <Row label="P1 · CONF" value={(avgConfidence * 100).toFixed(1) + "%"} color="magenta" />
      <Row label="MODEL" value="POSE_LANDMARKER_FULL" color="cyan" />
      <Row label="DELEGATE" value="GPU · WEBGL" color="cyan" />
    </div>
  );
}

function Row({
  label,
  value,
  color
}: {
  label: string;
  value: string;
  color: "cyan" | "magenta";
}) {
  const c =
    color === "cyan" ? "text-cyan-neon text-shadow-neon-cyan" : "text-magenta-neon text-shadow-neon-magenta";
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-1.5">
      <span className="text-white/40">{label}</span>
      <span className={c}>{value}</span>
    </div>
  );
}

function PeopleRow({ count }: { count: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-1.5">
      <span className="text-white/40">PEOPLE</span>
      <span className="flex items-center gap-2">
        {POSE_PALETTE.map((p, i) => (
          <span
            key={i}
            className="inline-block w-2.5 h-2.5 rounded-sm transition-opacity"
            style={{
              background: p.bone,
              boxShadow: `0 0 8px ${p.bone}`,
              opacity: i < count ? 1 : 0.15
            }}
          />
        ))}
        <span className="text-cyan-neon text-shadow-neon-cyan w-6 text-right">
          {count.toString().padStart(2, "0")}
        </span>
      </span>
    </div>
  );
}
