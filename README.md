# 小丑牌 · Balatro 风格扑克游戏（教学项目）

一个以 Balatro 为原型的「扑克牌型 + 小丑牌组合」单机游戏的教学项目。课程共 6 轮迭代，本仓库当前为**第 1 轮**：完整核心循环（3 关盲注 + 商店 + 6 张 Joker 库 + 弃牌 + 设置面板 + 出牌动效 + 本地 AI 出牌）。

仓库内容分两部分：

- **需求与设计文档**（仓库根）：`01-第1轮-PRD-*.html`（产品需求）、`01-第1轮-DESIGN-*.html`（视觉设计规范）——可直接用浏览器打开阅读。
- **游戏本体**：[`balatro/`](balatro/) —— Vue 3 + Vite + GSAP 实现的可运行游戏。

## 安装

需要 Node.js（建议 18+）。

```bash
cd balatro
npm install
```

## 使用

开发模式（热更新）：

```bash
cd balatro
npm run dev
# 浏览器打开 http://localhost:5173
```

生产构建：

```bash
cd balatro
npm run build      # 产物输出到 balatro/dist
npm run preview    # 本地预览构建产物
```

玩法：选 1–5 张手牌组成扑克牌型出牌攒分，4 手内打到盲注目标分即通关进商店购买小丑牌增强，依次通过小盲注（300）、中盲注（500）、大盲注（800）即全部通关。详见根目录 PRD 文档。
