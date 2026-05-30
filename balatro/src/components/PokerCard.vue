<script setup>
// 单张扑克牌组件
const props = defineProps({
  card: Object,      // { id, suit, rank, value }
  selected: Boolean,
  highlighted: Boolean, // 出牌动画中高亮
  flying: Boolean,   // 正在飞行中（隐藏占位）
})

const emit = defineEmits(['click'])

const suitColor = {
  '♥': '#ff3344',
  '♦': '#ff3344',
  '♠': '#1a0f24',
  '♣': '#1a0f24',
}
</script>

<template>
  <div
    class="poker-card"
    :class="{
      selected,
      highlighted,
      flying,
      red: card.suit === '♥' || card.suit === '♦',
    }"
    @click="emit('click', card)"
  >
    <!-- 左上角 -->
    <div class="card-corner top-left">
      <span class="card-rank">{{ card.rank }}</span>
      <span class="card-suit">{{ card.suit }}</span>
    </div>

    <!-- 中央大花色 -->
    <div class="card-center">{{ card.suit }}</div>

    <!-- 右下角（倒转） -->
    <div class="card-corner bottom-right">
      <span class="card-rank">{{ card.rank }}</span>
      <span class="card-suit">{{ card.suit }}</span>
    </div>
  </div>
</template>

<style scoped>
.poker-card {
  width: 100px;
  height: 145px;
  background: linear-gradient(180deg, var(--paper-1), var(--paper-2));
  border: 2px solid var(--card-edge);
  border-radius: 9px;
  box-shadow: 0 3px 8px rgba(0,0,0,.5), 0 1px 0 rgba(255,255,255,.15) inset;
  cursor: pointer;
  flex-shrink: 0;
  position: relative;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  user-select: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 5px 7px;
}

.poker-card:hover {
  box-shadow: 0 4px 12px rgba(74,107,255,.4), 0 1px 0 rgba(255,255,255,.15) inset;
}

.poker-card.selected {
  transform: translateY(-26px);
  box-shadow: 0 6px 16px rgba(74,107,255,.6), 0 0 0 2px rgba(74,107,255,.5), 0 1px 0 rgba(255,255,255,.15) inset;
}

.poker-card.highlighted {
  transform: translateY(-18px);
  box-shadow: 0 0 20px rgba(77,214,255,.8), 0 4px 0 rgba(33,150,243,.5);
}

.poker-card.flying {
  visibility: hidden;
}

.card-corner {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
  gap: 1px;
}

.card-corner.bottom-right {
  align-self: flex-end;
  transform: rotate(180deg);
}

.card-rank {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-weight: 900;
  font-size: 16px;
  line-height: 1;
  color: #1a0f24;
}

.poker-card.red .card-rank,
.poker-card.red .card-suit {
  color: #cc1122;
}

.card-suit {
  font-size: 14px;
  line-height: 1;
  color: #1a0f24;
}

.poker-card.red .card-suit {
  color: #cc1122;
}

.card-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 36px;
  line-height: 1;
  pointer-events: none;
}
</style>
