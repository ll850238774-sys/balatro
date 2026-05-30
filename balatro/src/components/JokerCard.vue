<script setup>
// Joker 卡片组件
const props = defineProps({
  joker: Object,     // joker data
  triggered: Boolean, // 正在触发金光动效
  forShop: Boolean,   // 商店中显示
  sold: Boolean,      // 已售出
  highlighted: Boolean, // AI 建议高亮
})
</script>

<template>
  <div
    class="joker-card"
    :class="{
      triggered,
      sold,
      highlighted,
    }"
    :style="{ '--rarity-color': joker.rarityColor }"
  >
    <!-- 稀有度内描边 -->
    <div class="rarity-border" />

    <!-- 卡面图（有图优先），否则 emoji 符号 -->
    <img v-if="joker.image" class="joker-img" :src="joker.image" :alt="joker.name" />
    <div v-else class="joker-art">{{ joker.art }}</div>

    <!-- 名称 -->
    <div class="joker-name">{{ joker.name }}</div>

    <!-- 稀有度标签 -->
    <div class="joker-rarity" :style="{ color: joker.rarityColor }">{{ joker.rarity }}</div>

    <!-- 效果描述（商店显示） -->
    <div v-if="forShop" class="joker-desc">{{ joker.desc }}</div>
  </div>
</template>

<style scoped>
.joker-card {
  width: 140px;
  height: 200px;
  background: linear-gradient(170deg, var(--paper-1) 0%, var(--paper-2) 60%, var(--paper-3) 100%);
  border: 2px solid var(--card-edge);
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,.5), 0 1px 0 rgba(255,255,255,.2) inset;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-shrink: 0;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  user-select: none;
}

/* 四角稀有度内描边 */
.rarity-border {
  position: absolute;
  inset: 4px;
  border: 2px solid var(--rarity-color, #6cb4d3);
  border-radius: 7px;
  pointer-events: none;
  opacity: 0.7;
}

.joker-art {
  font-size: 52px;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,.3));
}

/* 卡面图：填充卡面中部，保留名称/稀有度文字 */
.joker-img {
  width: 104px;
  height: 138px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid rgba(0,0,0,.35);
  box-shadow: 0 2px 6px rgba(0,0,0,.4);
}

.joker-name {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-weight: 800;
  font-size: 13px;
  color: #1a0f24;
  text-align: center;
}

.joker-rarity {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-weight: 700;
  font-size: 11px;
  text-align: center;
}

.joker-desc {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 10px;
  color: #3a2a10;
  text-align: center;
  padding: 0 8px;
  line-height: 1.4;
}

/* 触发金光 */
.joker-card.triggered {
  transform: translateY(-18px) scale(1.15);
  box-shadow: 0 0 20px rgba(255,200,87,.8), 0 0 40px rgba(255,200,87,.4), 0 4px 0 rgba(0,0,0,.5);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

/* 已售出 */
.joker-card.sold {
  opacity: 0.45;
  filter: grayscale(0.5);
}

/* AI 建议高亮 */
.joker-card.highlighted {
  box-shadow: 0 0 16px rgba(168,85,247,.8), 0 0 32px rgba(168,85,247,.4), 0 4px 0 rgba(0,0,0,.5);
  transform: translateY(-4px);
}
</style>
