<script setup>
import { ref, computed } from 'vue'
import JokerCard from './JokerCard.vue'

const props = defineProps({
  shopJokers: Array,    // 3 张展示 joker 对象
  soldIds: Set,         // 已售出的 joker id
  coins: Number,
  jokerCount: Number,   // 当前持有数
  aiSuggestId: String,  // AI 建议的 joker id
  rewardText: String,   // "通关奖励到账！金币 $X · Joker 槽 X/5"
})

const emit = defineEmits(['buy', 'skip', 'aiSuggest'])

function canBuy(joker) {
  if (props.soldIds.has(joker.id)) return false
  if (props.coins < joker.price) return false
  if (props.jokerCount >= 5) return false
  return true
}

function btnText(joker) {
  if (props.soldIds.has(joker.id)) return '已售出'
  if (props.jokerCount >= 5) return '槽满了'
  if (props.coins < joker.price) return '钱不够'
  return `购买 $${joker.price}`
}

function btnDisabled(joker) {
  return props.soldIds.has(joker.id) || !canBuy(joker)
}
</script>

<template>
  <div class="shop-overlay">
    <div class="shop-content">
      <!-- 标题 -->
      <h2 class="shop-title">商店</h2>
      <p class="shop-subtitle">{{ rewardText }}</p>

      <!-- 3 张 Joker -->
      <div class="shop-jokers">
        <div
          v-for="joker in shopJokers"
          :key="joker.id"
          class="shop-joker-col"
        >
          <JokerCard
            :joker="joker"
            :sold="soldIds.has(joker.id)"
            :highlighted="aiSuggestId === joker.id"
            forShop
          />
          <button
            class="px-btn buy-btn"
            :class="{
              'buy-active': canBuy(joker),
              'buy-sold': soldIds.has(joker.id),
              'buy-disabled': !canBuy(joker) && !soldIds.has(joker.id),
            }"
            :disabled="btnDisabled(joker)"
            @click="emit('buy', joker)"
          >
            {{ btnText(joker) }}
          </button>
        </div>
      </div>

      <!-- 底部操作 -->
      <div class="shop-footer">
        <button class="px-btn px-btn-ai ai-btn" @click="emit('aiSuggest')">
          🤖 AI 建议
        </button>
        <button class="px-btn px-btn-skip skip-btn" @click="emit('skip')">
          跳过 →
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shop-overlay {
  position: absolute;
  inset: 0;
  background: rgba(5, 8, 24, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.shop-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  max-width: 600px;
  width: 100%;
  padding: 20px;
}

.shop-title {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 32px;
  font-weight: 900;
  color: var(--gold);
  text-align: center;
}

.shop-subtitle {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-dim);
  text-align: center;
}

.shop-jokers {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.shop-joker-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.buy-btn {
  width: 140px;
  min-height: 44px;
  font-size: 13px;
  padding: 10px 12px;
  font-weight: 800;
}

.buy-active {
  background: linear-gradient(180deg, #34d399 0%, #10b981 50%, #059669 100%);
  box-shadow: 0 4px 0 #047857, 0 6px 14px rgba(16,185,129,.3), inset 0 1px 0 rgba(255,255,255,.3);
}

.buy-sold {
  background: rgba(74,107,255,.1);
  border: 1px solid rgba(74,107,255,.2);
  color: var(--muted);
  box-shadow: none;
}

.buy-disabled {
  background: rgba(74,107,255,.1);
  border: 1px solid rgba(74,107,255,.2);
  color: var(--muted);
  box-shadow: none;
}

.shop-footer {
  display: flex;
  gap: 16px;
  align-items: center;
  margin-top: 8px;
}

.ai-btn {
  font-size: 14px;
  padding: 12px 20px;
  min-height: 48px;
}

.skip-btn {
  min-width: 160px;
  font-size: 15px;
}
</style>
