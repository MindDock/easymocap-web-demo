# easymocap-web-demo

> 浏览器原生的轻量级 mocap 演示 — 打开网页就能跑实时多人骨骼追踪，无需安装客户端，无需云端 GPU。

基于 Google MediaPipe BlazePose + WebGL GPU 委托，在一个标签页里跑出 **4 人同时 33 关键点 + 3D world coordinates** 追踪。专业级管线是 [ZJU3DV / EasyMocap](https://github.com/zju3dv/EasyMocap)，这个项目是它的浏览器风味演示。

## 特性

- **实时多人追踪** — 同帧最多 4 个人，每人独立彩色骨骼
- **手腕 / 脚踝运动拖尾** — 0.8 秒渐隐发光轨迹，挥拍、出拳、踢腿动作录起来极炸
- **3D 镜像 avatar** — Three.js 渲染的霓虹骨骼小人实时跟随，自动旋转展示三视角
- **摄像头 / 视频两种输入** — 实时网络摄像头，或拖任意 mp4/webm 上传
- **EMA 低通滤波 + 可见性滞后阈值** — 关键点抖动被吃掉，3D 镜像稳定
- **JSON 一键导出** — 含 2D normalized + 3D world coordinates，可直接喂给下游管线
- **赛博 / 霓虹审美** — 暗底配青/品红/酸橙/琥珀双色 + 扫描线 + HUD

## 技术栈

- [Vite](https://vitejs.dev/) + React 18 + TypeScript
- [MediaPipe Tasks Vision](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker) — Pose Landmarker (Full)
- [Three.js](https://threejs.org/) — 3D 镜像 avatar
- Tailwind CSS — 赛博美学

## 快速开始

```bash
git clone https://github.com/MindDock/easymocap-web-demo.git
cd easymocap-web-demo
npm install
npm run dev
```

打开 `http://localhost:5273`，授权摄像头权限即可。

首次加载会从 CDN 拉 ~5MB 的 Pose Landmarker `.task` 模型，请保持联网。

## 使用

1. **WEBCAM** — 开摄像头，骨骼 + 拖尾 + 3D 镜像同步
2. **UPLOAD VIDEO** — 拖任意 mp4 / webm 进来分析
3. **EXPORT.JSON** — 把缓冲的最近 6000 帧（约 3 分钟@30FPS）以标准 JSON 格式导出

## 导出格式

```json
{
  "metadata": {
    "format": "browser-mocap-v0.2",
    "schema": "BlazePose-33",
    "fps": 30,
    "frame_count": 1234,
    "max_people": 2,
    "generated_at": "2026-05-18T..."
  },
  "frames": [
    {
      "frame": 0,
      "timestamp": 123.45,
      "people": [
        {
          "person_id": 0,
          "landmarks_2d": [[x, y, z, visibility], ...],
          "landmarks_3d": [[x, y, z, visibility], ...]
        }
      ]
    }
  ]
}
```

## 项目结构

```
src/
├── App.tsx                   # 主布局 + 状态编排
├── types.ts                  # Pose / PoseFrame / 颜色调色板 / 常量
├── hooks/
│   └── useMocap.ts           # MediaPipe Pose Landmarker 包装 + rAF 推理循环
├── components/
│   ├── VideoPanel.tsx        # 视频源 + 摄像头管理 + AR-locked 容器
│   ├── SkeletonCanvas.tsx    # 2D 骨骼叠加 + 拖尾绘制
│   ├── Avatar3D.tsx          # 3D 镜像（EMA 平滑 + 可见性滞后）
│   ├── HUD.tsx               # FPS / 人数 / 置信度面板
│   ├── HeroHeader.tsx        # 顶栏 + EasyMocap 链接
│   └── ControlBar.tsx        # 输入切换 + 导出
└── lib/
    ├── pose-connections.ts   # BlazePose 33 关键点连接关系
    └── exporters.ts          # JSON 导出
```

## 调参

| 位置 | 参数 | 默认 | 含义 |
|---|---|---|---|
| `Avatar3D.tsx` | `SMOOTHING` | `0.62` | 3D 平滑度，0=不平滑 1=完全静止 |
| `Avatar3D.tsx` | `VIS_SHOW` / `VIS_HIDE` | `0.5 / 0.3` | 可见性显示 / 隐藏滞后阈值 |
| `Avatar3D.tsx` | `ROT_SPEED` | `0.22` | 3D 自动旋转速度 (rad/s)，设 0 关掉 |
| `SkeletonCanvas.tsx` | `TRAIL_MS` | `800` | 拖尾保留时长 (ms) |
| `types.ts` | `MAX_POSES` | `4` | 同帧最多追踪人数 |
| `types.ts` | `TRAIL_JOINTS` | `[15, 16, 27, 28]` | 拖尾关键点（手腕+脚踝） |

## 演示素材

`samples/INDEX.md` 整理了 14 个 Mixkit 免费视频的推荐清单（太极、瑜伽、街舞、拳击、网球，含单人和多人），按"录视频用什么"分组。视频文件本身不入仓，按索引去 mixkit.co 拉。

## 局限

- BlazePose 单一身份追踪，多人时 ID 可能逐帧抖动（颜色偶尔在两人间互换）
- 模型对单人 + 全身可见 + 干净背景效果最好
- 半身 / 大特写镜头 33 关键点会缺一半，3D 小人会残缺
- 浏览器 WebGL 委托在某些设备会降级到 CPU，FPS 会减半

## 致谢

- [ZJU3DV / EasyMocap](https://github.com/zju3dv/EasyMocap) — 启发与定位锚点
- [Google MediaPipe](https://developers.google.com/mediapipe) — Pose Landmarker 模型
- [Three.js](https://threejs.org/) — 3D 渲染
- [Mixkit](https://mixkit.co/) — 演示素材源

## License

MIT © 2026 MindDock
