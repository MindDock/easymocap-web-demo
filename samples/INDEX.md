# Sample Videos · 录屏素材

全部来源 Mixkit（CC0 / Mixkit License，可商用，无需署名）。
按"录屏用途"分组排序，最容易出片的在前。

## 🔥 单人 · 主打开场

| 文件 | 分辨率 | 适合演示什么 | 噱头 |
|---|---|---|---|
| `taichi-waterfall-master-720.mp4` | 720p | 慢动作 → HUD CONF 拉到 95%+ | "浏览器跑出专业级精度" |
| `kungfu-waterfall-720.mp4` | 720p | 缓慢出招 + 完整全身 | 同上，可二选一 |
| `yoga-outdoor-solo-1080.mp4` | 1080p | 体式过渡，关节角度变化大 | "AI 私教 / 体式纠错"叙事 |
| `yoga-deck-solo-1080.mp4` | 1080p | 木质露台，背景干净 | 室外好光，骨骼贴合度肉眼可见 |

## 💥 单人 · 拖尾炸点（重点录手腕/脚踝拖尾）

| 文件 | 分辨率 | 适合演示什么 | 噱头 |
|---|---|---|---|
| `breakdancing-solo-1080.mp4` | 1080p | 复杂三维翻转 + 高速手脚 | 拖尾轨迹+3D 镜像同时炸 |
| `woman-dancing-darkfloor-1080.mp4` | 1080p | 暗光彩灯 + 单人剪影 | 与赛博 UI 美学最契合 |
| `woman-dancing-abandoned-1080.mp4` | 1080p | 长镜头单人现代舞 | 拖尾轨迹长且连贯 |
| `boxer-darkring-solo-720.mp4` | 720p | 出拳爆发动作 | 手腕拖尾最佳演示 |
| `boxer-punching-bag-720.mp4` | 720p | 重复动作，稳定 | 用来对比"几秒钟稳定锁定" |
| `boxer-training-solo-720.mp4` | 720p | 蹲伏挪步 + 出拳 | 节奏感强 |
| `tennis-solo-hit-720.mp4` | 720p | 大幅度挥拍 | 网球向 |

## 👥 多人 · 杀手锏（演示 PEOPLE 02+，2 人同时跟踪）

| 文件 | 分辨率 | 适合演示什么 | 噱头 |
|---|---|---|---|
| `boxing-slowmo-2p-1080.mp4` | 1080p | 慢动作双人格斗 | **最强**：双骨骼 + 双拖尾 + 慢动作清晰可见 |
| `boxing-match-2p-1080.mp4` | 1080p | 双人真打 | 节奏快，多人跟踪稳定性测试 |
| `tennis-2p-outdoor-1080.mp4` | 1080p | 双方对打 | 体育场景，与你 mocap-sports 项目调性一致 |

## 🎬 推荐录屏流程（一条视频内串联）

> 目标：~30 秒内做完一条"hook → 看点 → 大招 → 落地"

1. **0–5s · 单人钩子**：开 `taichi-waterfall-master`，HUD 慢慢飙到 CONF 90%+
   - 配文："浏览器一个标签页跑出来的 mocap"
2. **5–15s · 拖尾炸点**：切 `breakdancing-solo` 或 `boxer-darkring-solo`
   - 手腕/脚踝拖尾在 3D 镜像同步发光
   - 配文："实时手腕轨迹 + 33 关键点 + 浏览器原生"
3. **15–25s · 多人大招**：切 `boxing-slowmo-2p`
   - HUD PEOPLE 跳到 02，两套不同色骨骼并排在 3D 面板
   - 配文："同时跟两个人——AI 教练就是这么用的"
4. **25–30s · 落地**：点 EXPORT.JSON，下载条出现
   - 配文："专业级是 ZJU3DV EasyMocap，浏览器版你也能跑。"
   - 文末贴 GitHub 项目地址

## ⚠️ 上传 demo 注意

- 视频上传后 `frameCount` 缓冲是 6000 帧上限（约 3 分钟@30FPS），录长视频前先点切换重置缓冲
- 多人视频里 BlazePose 跟踪顺序可能逐帧轻微抖动（颜色偶尔在两人间交换），现录的 demo 不影响观感，要彻底解决需上 ID 跟踪
- 1080p 大文件加载到浏览器后内存占用更高，演示前先用 720p 文件预演一遍稳一些

## 📜 许可

Mixkit Free Stock Video License：
- 个人 / 商用均可
- 不强制署名（但建议视频结尾给一个"Stock from Mixkit"的小字）
- 不得直接转售视频本身
