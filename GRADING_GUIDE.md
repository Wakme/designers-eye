# AI 评分回写指南（GRADING_GUIDE）

当用户在聊天中说「帮我评分」「读一下我刚做的卡片」时，按以下流程完成评分与回写：

## 1. 同步并读取待评分记录
- **云端版（`https://tuoli.me/designers-eye/`，Cloudflare D1）**：如果工作区根目录存在 `.env.local`，**先运行 `npm run cloud:pull`** 从云端拉取最新作答、已有评分和自定义截图（自动落盘到 `data/submissions.json`、`data/reviews.json`、`data/uploads/` 并生成 `data/PENDING_REVIEW.md`）。
- 直接读取 `data/PENDING_REVIEW.md`（自动汇总了所有未评分的 `submissions`，包含用户填写的视线停顿次数、第一眼落点、原则勾选、红笔标注坐标 `(x%, y%)`、问题诊断、改稿方案，以及内置参考要点）。
- 如果某条记录是**用户上传的截图卡**（`cardType: custom`），请使用 `read_file` 打开 `截图绝对路径` 亲自看图诊断。

## 2. 评分维度（每项 0–20 分，总分 0–100 分）
1. `observation` — **观察敏锐度**：是否准确感知到视觉停顿、拥挤/孤立、视线落点与核心毛病。
2. `principles` — **原则判断**：是否正确归类到 CRAP（亲密性 / 对齐 / 重复 / 对比）及字体/色彩。
3. `reasoning` — **归因深度**：有没有说清“为什么这样不好看/难读”，而不是只说“感觉很乱”。
4. `redesign` — **改稿可行性**：提出的修改方案是否具体可执行、能真正解决核心问题。
5. `coverage` — **问题覆盖率**：是否抓住了主要矛盾，有没有漏掉关键盲区。

等级建议：
- `S`（90–100）：鹰眼级 · 洞察精准且改稿利落
- `A`（80–89）：敏锐 · 抓准主问题，方案清晰
- `B`（65–79）：进阶 · 看出大方向，细节可再挖深
- `C`（<65）：热身 · 建议多用眯眼模式和参考线再看一遍

## 3. 回写 `data/reviews.json`
在 `data/reviews.json` 中以 `submissionId` 为 key 写入对象（保留已有评分）：

```json
{
  "sub-20261207133000-a1b2": {
    "submissionId": "sub-20261207133000-a1b2",
    "score": 86,
    "rank": "A",
    "verdict": "一眼就揪出了四角分散和标题悬空两个核心毛病，改稿思路很落地。",
    "dimensions": {
      "observation": 18,
      "principles": 17,
      "reasoning": 17,
      "redesign": 18,
      "coverage": 16
    },
    "strengths": [
      "准确数出了过多视线停顿，并指出应该收拢成 2 组信息。",
      "红笔 #1 的位置很准，正好点在脱离正文的小标题上。"
    ],
    "missed": [
      "电话和邮箱虽然放近了，但字号/字重和口号太接近，缺乏对比。",
      "底部居中而顶部左对齐，暗藏两条互相打架的对齐轴。"
    ],
    "tip": "下次先打开参考线拖两条竖线，能更快发现“看似整齐其实错位”的细节。",
    "aiPins": [
      { "x": 50, "y": 82, "note": "这里悄悄切回了居中对齐，和上面左对齐打架" }
    ],
    "reviewedAt": "2026-12-07T05:40:00.000Z"
  }
}
```

写完后：
- **本地版**：运行 `npm run sync` 刷新 `data/PENDING_REVIEW.md`（用户在页面切回标签页或点「刷新评分」即可看到）。
- **云端版（存在 `.env.local` 时）**：运行 **`npm run cloud:push`** 把最新评分批量写回 Cloudflare D1（会自动顺带刷新本地 `data/PENDING_REVIEW.md`），用户在手机或电脑打开 `https://tuoli.me/designers-eye/` 点「刷新评分」立即看到分数、雷达图与蓝笔标注。
