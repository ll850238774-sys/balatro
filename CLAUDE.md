# CLAUDE.md · 仓库说明

## 定位

小丑牌（Balatro 风格）扑克游戏的教学项目仓库。课程分 6 轮迭代，每轮一个 commit，方便 `git log` 看清每轮进展。当前进度：**第 1 轮 —— 核心循环 + 设置 + 动效 + AI**。

## 目录约定

```
游戏/
├── 01-第1轮-PRD-小丑牌核心循环.html      # 产品需求文档（做什么，数值/文案/规则锁定）
├── 01-第1轮-DESIGN-小丑牌核心循环.html   # 设计规范（配色/字体/组件/布局/动画时序）
└── balatro/                              # 游戏本体（Vue 3 + Vite + GSAP）
    ├── index.html                        # 入口（Google Fonts 在此引入）
    ├── vite.config.js                    # base 自适应：pages 用 /balatro/，本地用 ./
    ├── package.json
    ├── src/
    │   ├── App.vue                       # 主状态机 + 全部游戏逻辑 + GSAP 动效
    │   ├── style.css                     # 全局样式（CSS 变量 / .px-btn 系列 / 飞字）
    │   ├── components/                    # SideBar / PokerCard / JokerCard /
    │   │                                 #   ShopOverlay / EndOverlay / SettingsModal
    │   └── utils/                         # gameLogic（牌组/牌型/计分/AI）/ jokers / settings
    └── CLAUDE.md                          # 子项目级说明
```

- 根目录的 PRD / DESIGN 是单一事实来源：玩法、数值、文案、视觉全部以文档锁定值为准，实现有歧义时按文档兜底。
- 游戏代码全部在 `balatro/` 内；根目录只放文档与仓库级四件套。

## 常用命令

所有 npm 命令在 `balatro/` 目录下执行：

```bash
cd balatro
npm install        # 安装依赖
npm run dev        # 开发服务器（HMR），默认 http://localhost:5173
npm run build      # 生产构建，产物到 balatro/dist（提交前应 0 error）
npm run preview    # 预览构建产物
```

## 约定

- **每轮一个 commit**，message 格式：`第 N 轮 - 主题（vX.Y.Z）`。
- 除根目录与 `balatro/` 的四件套（.gitignore / README.md / LICENSE / CLAUDE.md）外，不新增其他 .md 文档，避免污染产出。
- 字体分工硬锁定：中文 → Inter+PingFang；数字大屏 → VT323；英文装饰/Logo/chips·mult 数字 → Press Start 2P。
