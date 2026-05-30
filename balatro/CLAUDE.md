# CLAUDE.md · 项目结构说明

## 项目结构

```
balatro/
├── index.html              # HTML 入口（Google Fonts link 在此）
├── vite.config.js          # Vite 配置（base 自适应 pages/本地）
├── package.json
├── src/
│   ├── main.js             # Vue 应用挂载
│   ├── App.vue             # 主游戏组件（状态机 + 动画 + 全部游戏逻辑）
│   ├── style.css           # 全局样式（CSS 变量 / .px-btn 系列 / 飞字动画）
│   ├── components/
│   │   ├── SideBar.vue     # 左侧 HUD 面板（盲注/分数/手数/金币/按钮）
│   │   ├── PokerCard.vue   # 单张扑克牌（selected/highlighted/flying 三态）
│   │   ├── JokerCard.vue   # Joker 卡片（triggered/sold/highlighted 三态）
│   │   ├── ShopOverlay.vue # 商店覆盖层（买卡/跳过/AI建议）
│   │   ├── EndOverlay.vue  # 通关/失败界面
│   │   └── SettingsModal.vue # 设置 Modal（BGM/SFX/动画速度/公式预览）
│   └── utils/
│       ├── gameLogic.js    # 核心逻辑（牌组/洗牌/牌型识别/计分/AI枚举）
│       ├── jokers.js       # 6 张 Joker 候选库（数值锁定）
│       └── settings.js     # 设置持久化（localStorage）
```

## 关键设计决策

- **状态机**：App.vue 维护 `gameState`（playing/shop/won/lost），通关判断先检查是否最后一关再决定进商店还是 won。
- **动画架构**：GSAP 做飞牌（克隆元素 fixed 定位飞行），RAF 做数字插值，Vue Transition 做公式爆出。`animating` ref 锁防并发。
- **Joker 效果**：调用时动态注入 `handType` 上下文（同花顺大师需要判断牌型），通过 wrapper 函数实现。
- **牌堆**：absolute 定位于出牌区段（section-play），不用 fixed，避免被覆盖层遮挡。
- **字体分工**：中文 → Inter+PingFang；数字大屏 → VT323；英文装饰/Logo/chips·mult数字 → Press Start 2P。

## 后续轮次

- 第 2 轮：学员动手小改动
- 第 3 轮：BGM/SFX（Howler）+ 粒子升级
- 第 4 轮：agent-browser 自动化验收
- 第 5 轮：Tauri 跨端打包
- 第 6 轮：DeepSeek 真 LLM AI 接入
