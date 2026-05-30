<script setup>
import { computed } from 'vue'

const props = defineProps({
  blind: Object,        // { name, target, icon, reward }
  blindIndex: Number,   // 0,1,2
  blindScore: Number,
  displayScore: Number, // RAF 插值后的显示数字
  currentChips: Number,
  currentMult: Number,
  handTypeName: String,
  handsLeft: Number,
  discardsLeft: Number,
  coins: Number,
  // animating: Boolean,
})

const emit = defineEmits(['restart', 'openSettings'])

const progressPct = computed(() => {
  if (!props.blind) return 0
  return Math.min(100, (props.blindScore / props.blind.target) * 100)
})
</script>

<template>
  <aside class="sidebar">
    <!-- Logo -->
    <div class="logo">🃏 <span>小丑牌</span></div>

    <!-- 盲注面板 -->
    <div class="sb-panel blind-panel">
      <div class="sb-label">盲注 {{ blindIndex + 1 }}/3</div>
      <div class="blind-info">
        <span class="blind-icon">{{ blind.icon }}</span>
        <div>
          <div class="blind-name">{{ blind.name }}</div>
        </div>
      </div>
      <div class="inset-box">
        <div class="inset-sublabel">目标分</div>
        <div class="inset-big vt323">{{ blind.target }}</div>
        <div class="inset-reward">通关奖励 +${{ blind.reward }}</div>
      </div>
    </div>

    <!-- Round Score -->
    <div class="sb-panel score-panel">
      <div class="sb-label">当前分</div>
      <div class="inset-box">
        <div class="round-score vt323">{{ displayScore }}</div>
      </div>
      <div class="progress-bar-wrap">
        <div class="progress-bar" :style="{ width: progressPct + '%' }"></div>
      </div>
    </div>

    <!-- HAND 计分块 -->
    <div class="sb-panel hand-score-panel">
      <div class="hand-type-name" :class="{ empty: !handTypeName }">
        {{ handTypeName || '— 选牌出牌 —' }}
      </div>
      <div class="score-row">
        <div class="chips-block">
          <span class="score-val pixel">{{ currentChips }}</span>
          <span class="score-unit">筹码</span>
        </div>
        <span class="score-x pixel">×</span>
        <div class="mult-block">
          <span class="score-val pixel">{{ currentMult }}</span>
          <span class="score-unit">倍率</span>
        </div>
      </div>
    </div>

    <!-- 手数 / 弃牌 -->
    <div class="sb-panel hands-row">
      <div class="hand-block">
        <div class="hand-label">剩余手数</div>
        <div class="hand-val vt323 green">{{ handsLeft }}</div>
      </div>
      <div class="hand-block">
        <div class="hand-label">剩余弃牌</div>
        <div class="hand-val vt323 red">{{ discardsLeft }}</div>
      </div>
    </div>

    <!-- 金币 -->
    <div class="sb-panel money-panel">
      <div class="sb-label">金币</div>
      <div class="money-display inset-box">
        <span class="money-sign pixel">$</span>
        <span class="money-val vt323">{{ coins }}</span>
      </div>
    </div>

    <!-- Ante -->
    <div class="ante-row">
      <span class="ante-gold">底注 1/3</span>
      <span class="ante-sep"> · </span>
      <span class="ante-blue">回合 {{ blindIndex + 1 }}</span>
    </div>

    <!-- 重新开始 -->
    <button class="px-btn px-btn-discard restart-btn" @click="emit('restart')">
      重新开始
    </button>
  </aside>
</template>

<style scoped>
.sidebar {
  width: min(28vw, 480px);
  min-width: 280px;
  height: 100vh;
  background: linear-gradient(180deg, #1a2a5a, #111e44);
  border-right: 2px solid rgba(74,107,255,.4);
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 10px 10px 10px;
  overflow: hidden;
  flex-shrink: 0;
}

.logo {
  font-family: 'Press Start 2P', monospace;
  font-size: 14px;
  color: var(--gold);
  text-shadow: 2px 2px 0 #000;
  padding: 4px 0 2px;
  letter-spacing: 1px;
  white-space: nowrap;
  flex-shrink: 0;
}
.logo span {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 800;
  color: var(--gold);
  text-shadow: 2px 2px 0 #000;
}

.sb-panel {
  background: linear-gradient(180deg, #1e3068, #152050);
  border: 2px solid rgba(74,107,255,.5);
  border-radius: 10px;
  padding: 8px 10px;
  flex-shrink: 0;
}

.sb-label {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
  letter-spacing: 1px;
  margin-bottom: 4px;
}

.inset-box {
  background: var(--inset);
  border: 1px solid rgba(74,107,255,.3);
  border-radius: 7px;
  padding: 5px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}

.inset-sublabel {
  font-size: 10px;
  color: var(--muted);
  letter-spacing: 0.5px;
  font-family: 'Inter', 'PingFang SC', sans-serif;
}

.inset-big {
  font-size: 28px;
  color: #ff5566;
  line-height: 1;
}

.inset-reward {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 11px;
  font-weight: 700;
  color: var(--gold);
}

/* 盲注面板 */
.blind-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}
.blind-icon { font-size: 22px; }
.blind-name {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 15px;
  font-weight: 800;
  color: #fff;
}

/* Round Score */
.round-score {
  font-size: 44px;
  color: #4dd6ff;
  line-height: 1;
}

.progress-bar-wrap {
  margin-top: 5px;
  height: 8px;
  background: rgba(0,0,0,.4);
  border-radius: 4px;
  border: 1px solid rgba(74,107,255,.3);
  overflow: hidden;
}
.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #4dd6ff, #2196f3);
  border-radius: 4px;
  transition: width 0.6s ease;
}

/* HAND 计分块 */
.hand-type-name {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 800;
  color: #4dd6ff;
  text-align: center;
  margin-bottom: 5px;
  min-height: 18px;
}
.hand-type-name.empty {
  color: var(--muted);
  font-weight: 600;
  font-size: 12px;
}

.score-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.chips-block {
  flex: 1;
  background: linear-gradient(135deg, #4dd6ff, #2196f3);
  border-radius: 10px;
  padding: 10px 6px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 4px 0 #0d4a80, 0 6px 16px rgba(33,150,243,.4);
  border: 2px solid #1a7bd4;
}

.mult-block {
  flex: 1;
  background: linear-gradient(135deg, #ff8844, #ff3344);
  border-radius: 10px;
  padding: 10px 6px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 4px 0 #8b1a1a, 0 6px 16px rgba(255,51,68,.4);
  border: 2px solid #cc2233;
}

.score-val {
  font-size: 28px;
  font-weight: 900;
  color: rgba(0,5,20,.9);
  line-height: 1;
}

.score-unit {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 9px;
  color: rgba(0,0,0,.5);
  margin-top: 2px;
  letter-spacing: 1px;
}

.score-x {
  font-size: 16px;
  color: var(--text-dim);
  flex-shrink: 0;
}

/* 手数/弃牌 */
.hands-row {
  display: flex;
  gap: 6px;
  padding: 6px 10px;
}
.hand-block {
  flex: 1;
  text-align: center;
}
.hand-label {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 10px;
  color: var(--muted);
  margin-bottom: 2px;
}
.hand-val {
  font-size: 34px;
  line-height: 1;
}
.hand-val.green { color: #62d18b; }
.hand-val.red   { color: #ff5544; }

/* 金币 */
.money-display {
  flex-direction: row;
  gap: 6px;
  padding: 6px 10px;
  align-items: baseline;
}
.money-sign {
  font-size: 16px;
  color: var(--gold);
}
.money-val {
  font-size: 44px;
  color: var(--money);
  line-height: 1;
}

/* Ante */
.ante-row {
  text-align: center;
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 12px;
  color: var(--muted);
  flex-shrink: 0;
}
.ante-gold { color: var(--gold); font-weight: 700; }
.ante-blue { color: #4dd6ff; font-weight: 700; }
.ante-sep  { color: var(--muted); }

/* 重新开始 */
.restart-btn {
  width: 100%;
  font-size: 14px;
  min-height: 44px;
  padding: 10px 16px;
  margin-top: auto;
}

/* 字体快捷 */
.vt323 { font-family: 'VT323', monospace; }
.pixel  { font-family: 'Press Start 2P', monospace; }
</style>
