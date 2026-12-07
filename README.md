<img src="assets/icon.svg" width="64" height="64" alt="">

# 设计师之眼 · Designer's Eye

基于《写给大家看的设计书》（*The Non-Designer's Design Book*）打造的 **P · A · R · C 四大原则**抽卡训练与 AI 评分工作台。零第三方依赖，纯 Node.js + 原生 HTML/CSS/ESM。

## 功能特点

- **16 张内置 Before / After 训练卡**：覆盖亲密性（P）、对齐（A）、重复（R）、对比（C）、AI 文档专项与综合实战，提交后解锁参考重排对照（纵版左右对照，宽卡/名片自动上下对照）。
- **日常截图捕获卡**：支持拖拽、选择或 `Cmd+V` 粘贴日常截图保存到 `data/uploads/` 进行实战体检。
- **观察室工具栏**：
  - **眯眼模式**（`S`）：可调模糊强度 + 灰度开关，快速识别视觉块与停顿次数
  - **对齐参考线 & 网格**（`G`）：可自由添加/拖拽垂直与水平蓝线（双击删除）
  - **红笔打点**：点击稿件插编号标注点（记录相对坐标 `%`），支持拖拽微调与显隐切换
- **AI 评分与回写闭环**：提交作答自动写入 `data/submissions.json` 与 `data/PENDING_REVIEW.md`；AI 按 [GRADING_GUIDE.md](./GRADING_GUIDE.md) 评分并回写 `data/reviews.json` 后，评分册自动展示五维能力雷达图与蓝笔补充标注（`A1, A2...`）。
- **桌面端与移动端适配**：支持本机、局域网与 Tailscale 访问（默认监听 IPv4 `0.0.0.0:4173`、本机 `::1` 及 Tailscale IPv6，不暴露公网 IPv6）。

## 快速开始

需要 Node.js 18+：

```bash
npm start
```

默认运行在 `http://127.0.0.1:4173`（可通过 `PORT` / `HOST` 环境变量覆盖）。

手动同步待评分摘要：

```bash
npm run sync
```
