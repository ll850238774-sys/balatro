<script setup>
const props = defineProps({
  won: Boolean,
  coins: Number,
  ownedJokers: Array,
})

const emit = defineEmits(['restart'])
</script>

<template>
  <div class="end-overlay">
    <div class="end-card">
      <div class="end-title" :class="won ? 'gold' : 'red'">
        {{ won ? '🎉 通关全部' : '💀 失败' }}
      </div>

      <div class="end-coins">
        最终金币：<span class="vt323 gold-text">${{ coins }}</span>
      </div>

      <div v-if="ownedJokers && ownedJokers.length > 0" class="end-jokers">
        <div class="jokers-label">持有的 Joker</div>
        <div class="joker-list">
          <div v-for="j in ownedJokers" :key="j.id" class="joker-pill">
            <span class="joker-art">{{ j.art }}</span>
            <span class="joker-name">{{ j.name }}</span>
          </div>
        </div>
      </div>
      <div v-else class="end-jokers">
        <div class="jokers-label">持有的 Joker</div>
        <div class="no-jokers">— 无 —</div>
      </div>

      <button class="px-btn px-btn-discard restart-btn" @click="emit('restart')">
        重新开始
      </button>
    </div>
  </div>
</template>

<style scoped>
.end-overlay {
  position: absolute;
  inset: 0;
  background: rgba(5, 8, 24, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.end-card {
  background: linear-gradient(180deg, #1e3068 0%, #0a1438 100%);
  border: 2px solid rgba(74,107,255,.5);
  border-radius: 16px;
  padding: 32px 36px;
  min-width: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  box-shadow: 0 12px 32px rgba(0,0,0,.7);
}

.end-title {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 32px;
  font-weight: 900;
  text-align: center;
}
.end-title.gold { color: var(--gold); }
.end-title.red  { color: #ef4444; }

.end-coins {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-dim);
}

.gold-text { color: var(--gold); }
.vt323 { font-family: 'VT323', monospace; font-size: 28px; }

.end-jokers {
  width: 100%;
}

.jokers-label {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 13px;
  color: var(--muted);
  margin-bottom: 8px;
  text-align: center;
}

.no-jokers {
  color: var(--muted);
  font-size: 14px;
  text-align: center;
}

.joker-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.joker-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(74,107,255,.15);
  border: 1px solid rgba(74,107,255,.3);
  border-radius: 8px;
  padding: 5px 12px;
}

.joker-art { font-size: 20px; }

.joker-name {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-dim);
}

.restart-btn {
  width: 200px;
  font-size: 15px;
  min-height: 48px;
}
</style>
