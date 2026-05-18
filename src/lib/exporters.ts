import type { PoseFrame } from "../types";

export function exportPoseJSON(frames: PoseFrame[], fps = 30) {
  const data = {
    metadata: {
      format: "browser-mocap-v0.2",
      schema: "BlazePose-33",
      fps,
      frame_count: frames.length,
      max_people: frames.reduce((m, f) => Math.max(m, f.poses.length), 0),
      generated_at: new Date().toISOString()
    },
    frames: frames.map((f, i) => ({
      frame: i,
      timestamp: f.timestamp,
      people: f.poses.map((pose, pi) => ({
        person_id: pi,
        landmarks_2d: pose.landmarks.map((l) => [l.x, l.y, l.z, l.visibility ?? 1]),
        landmarks_3d: pose.worldLandmarks.map((l) => [l.x, l.y, l.z, l.visibility ?? 1])
      }))
    }))
  };
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mocap-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
