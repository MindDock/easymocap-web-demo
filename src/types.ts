export type Landmark = {
  x: number;
  y: number;
  z: number;
  visibility?: number;
};

export type Pose = {
  landmarks: Landmark[];
  worldLandmarks: Landmark[];
};

export type PoseFrame = {
  poses: Pose[];
  timestamp: number;
};

export type InputSource = "webcam" | "video";

export const MAX_POSES = 4;

export const POSE_PALETTE = [
  { bone: "#00f0ff", joint: "#ff3df0", trailRgb: "0, 240, 255", boneHex: 0x00f0ff, jointHex: 0xff3df0 },
  { bone: "#ff3df0", joint: "#00f0ff", trailRgb: "255, 61, 240", boneHex: 0xff3df0, jointHex: 0x00f0ff },
  { bone: "#9dff3d", joint: "#ff3df0", trailRgb: "157, 255, 61", boneHex: 0x9dff3d, jointHex: 0xff3df0 },
  { bone: "#ffae3d", joint: "#00f0ff", trailRgb: "255, 174, 61", boneHex: 0xffae3d, jointHex: 0x00f0ff }
] as const;

export const TRAIL_JOINTS = [15, 16, 27, 28] as const;
