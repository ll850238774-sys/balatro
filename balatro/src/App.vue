<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { gsap } from 'gsap'
import SideBar from './components/SideBar.vue'
import PokerCard from './components/PokerCard.vue'
import JokerCard from './components/JokerCard.vue'
import ShopOverlay from './components/ShopOverlay.vue'
import EndOverlay from './components/EndOverlay.vue'
import SettingsModal from './components/SettingsModal.vue'
import { createDeck, shuffle, identifyHand, applyJokers, simulateScore, allSubsets, cardValue } from './utils/gameLogic.js'
import { JOKER_POOL, RARITY_COLORS } from './utils/jokers.js'
import { loadSettings, saveSettings, SPEED_MULTIPLIER } from './utils/settings.js'
import cardBackImg from './assets/card_back.jpg'

// ===== 盲注配置 =====
const BLINDS = [
  { name: '小盲注', target: 300, icon: '🔵', reward: 5 },
  { name: '中盲注', target: 500, icon: '🟡', reward: 5 },
  { name: '大盲注', target: 800, icon: '🔴', reward: 5 },
]

// ===== 设置 =====
const settings = ref(loadSettings())
watch(settings, (v) => saveSettings(v), { deep: true })

const speedMult = computed(() => SPEED_MULTIPLIER[settings.value.animSpeed] || 1)
function dur(ms) { return ms * speedMult.value }

// ===== 游戏状态 =====
const gameState = ref('playing') // playing | shop | won | lost
const currentBlindIndex = ref(0)
const blind = computed(() => BLINDS[currentBlindIndex.value])

const deck = ref([])          // 剩余牌堆
const hand = ref([])          // 手牌
const playedCards = ref([])   // 出牌区显示的牌
const selectedIds = ref(new Set()) // 当前选中的手牌 id

const blindScore = ref(0)     // 累计得分
const displayScore = ref(0)   // RAF 插值显示数字
const handsLeft = ref(4)
const discardsLeft = ref(3)
const coins = ref(0)

const ownedJokers = ref([])   // 持有的 joker 对象
const triggeredJokerIds = ref(new Set()) // 当前触发的 joker id（动效）

// HAND 计分块
const currentChips = ref(0)
const currentMult = ref(0)
const handTypeName = ref('')

// 动画锁
const animating = ref(false)

// 出牌区公式爆出
const showFormula = ref(false)
const formulaData = ref({ chips: 0, mult: 0, score: 0 })

// 飞行中的牌 id（在手牌区隐藏占位）
const flyingCardIds = ref(new Set())

// 商店
const shopJokers = ref([])
const shopSoldIds = ref(new Set())
const shopAiSuggestId = ref(null)
const shopRewardText = ref('')

// 设置 Modal
const showSettings = ref(false)

// AI 状态
const aiThinking = ref(false)

// 出牌区高亮的牌（逐张动效）
const highlightedCardIds = ref(new Set())

// DOM refs
const deckRef = ref(null)
const playAreaRef = ref(null)
const handAreaRef = ref(null)
const chipsAnchorRef = ref(null)
const multAnchorRef = ref(null)
const jokerRowRef = ref(null)

// 别名
const chipsBlockRef = chipsAnchorRef
const multBlockRef  = multAnchorRef

// ===== 选牌 =====
const selectedCount = computed(() => selectedIds.value.size)

function toggleSelect(card) {
  if (animating.value) return
  const ids = new Set(selectedIds.value)
  if (ids.has(card.id)) {
    ids.delete(card.id)
  } else {
    if (ids.size >= 5) return // 最多 5 张
    ids.add(card.id)
  }
  selectedIds.value = ids
}

// ===== 排序 =====
function sortByRank() {
  const rankOrder = { A:14,'K':13,'Q':12,'J':11,'10':10,'9':9,'8':8,'7':7,'6':6,'5':5,'4':4,'3':3,'2':2 }
  hand.value = [...hand.value].sort((a, b) => (rankOrder[b.rank] || 0) - (rankOrder[a.rank] || 0))
}
function sortBySuit() {
  const suitOrder = { '♠':0,'♥':1,'♣':2,'♦':3 }
  hand.value = [...hand.value].sort((a, b) => {
    const sd = (suitOrder[a.suit] || 0) - (suitOrder[b.suit] || 0)
    if (sd !== 0) return sd
    const rankOrder = { A:14,'K':13,'Q':12,'J':11,'10':10,'9':9,'8':8,'7':7,'6':6,'5':5,'4':4,'3':3,'2':2 }
    return (rankOrder[b.rank] || 0) - (rankOrder[a.rank] || 0)
  })
}

// ===== 飞字工具 =====
function spawnFlyText(text, color, fromEl) {
  if (!fromEl) return
  const rect = fromEl.getBoundingClientRect()
  const el = document.createElement('div')
  el.className = 'fly-text'
  el.textContent = text
  el.style.color = color
  el.style.left = (rect.left + rect.width / 2 - 20) + 'px'
  el.style.top = (rect.top - 10) + 'px'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 700)
}

// GSAP 飞字飞向目标块
function flyTextToTarget(text, color, fromEl, toEl) {
  if (!fromEl || !toEl) return
  const fromRect = fromEl.getBoundingClientRect()
  const toRect = toEl.getBoundingClientRect()
  const el = document.createElement('div')
  el.textContent = text
  el.style.cssText = `
    position: fixed;
    z-index: 9999;
    pointer-events: none;
    font-weight: 900;
    font-size: 20px;
    color: ${color};
    left: ${fromRect.left + fromRect.width/2}px;
    top: ${fromRect.top}px;
    transform: translate(-50%, -50%);
    text-shadow: 0 0 8px ${color};
  `
  document.body.appendChild(el)
  gsap.to(el, {
    x: toRect.left + toRect.width/2 - (fromRect.left + fromRect.width/2),
    y: toRect.top + toRect.height/2 - fromRect.top,
    opacity: 0,
    scale: 0.6,
    duration: dur(400) / 1000,
    ease: 'power2.in',
    onComplete: () => el.remove(),
  })
}

// ===== RAF 数字插值 =====
function animateScore(from, to, durationMs) {
  const start = performance.now()
  function step(now) {
    const t = Math.min(1, (now - start) / durationMs)
    displayScore.value = Math.round(from + (to - from) * t)
    if (t < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

// ===== 发牌动画：从牌堆飞入手牌槽 =====
async function dealCardsAnimated(newCards, targetHandLength) {
  // 先把新牌加进 hand（不可见，flying 状态）
  const startLen = hand.value.length
  const flyIds = new Set(flyingCardIds.value)
  for (const c of newCards) flyIds.add(c.id)
  flyingCardIds.value = flyIds

  hand.value = [...hand.value, ...newCards]

  await nextTick()

  // 获取牌堆位置
  const deckEl = deckRef.value
  if (!deckEl) {
    // fallback: 直接显示
    const newFlyIds = new Set(flyingCardIds.value)
    for (const c of newCards) newFlyIds.delete(c.id)
    flyingCardIds.value = newFlyIds
    return
  }
  const deckRect = deckEl.getBoundingClientRect()

  // 逐张飞入
  for (let i = 0; i < newCards.length; i++) {
    const card = newCards[i]
    await new Promise(resolve => setTimeout(resolve, dur(60) * i))

    // 找到目标手牌 DOM
    const cardEls = handAreaRef.value?.querySelectorAll('.poker-card')
    const targetIdx = startLen + i
    const targetEl = cardEls ? cardEls[targetIdx] : null

    if (!targetEl) {
      // fallback
      const newFlyIds = new Set(flyingCardIds.value)
      newFlyIds.delete(card.id)
      flyingCardIds.value = newFlyIds
      resolve && resolve()
      continue
    }

    const targetRect = targetEl.getBoundingClientRect()

    // 创建克隆牌用于飞行动画
    const clone = document.createElement('div')
    clone.style.cssText = `
      position: fixed;
      z-index: 8000;
      pointer-events: none;
      width: 100px;
      height: 145px;
      background-image: url(${cardBackImg});
      background-size: cover;
      background-position: center;
      border: 2px solid #1a0f24;
      border-radius: 9px;
      left: ${deckRect.left + (deckRect.width - 100)/2}px;
      top: ${deckRect.top + (deckRect.height - 145)/2}px;
      box-shadow: 0 4px 10px rgba(0,0,0,.5);
    `
    document.body.appendChild(clone)

    const deltaX = targetRect.left - deckRect.left - (deckRect.width - 100)/2
    const deltaY = targetRect.top - deckRect.top - (deckRect.height - 145)/2

    gsap.to(clone, {
      x: deltaX,
      y: deltaY,
      duration: dur(400) / 1000,
      ease: 'power2.out',
      onComplete: () => {
        clone.remove()
        // 显示真实牌
        const newFlyIds = new Set(flyingCardIds.value)
        newFlyIds.delete(card.id)
        flyingCardIds.value = newFlyIds
      }
    })
  }

  // 等最后一张飞完
  await new Promise(resolve => setTimeout(resolve, dur(60) * (newCards.length - 1) + dur(400) + 50))
}

// ===== 初始化 / 重置 =====
function initGame() {
  const d = shuffle(createDeck())
  // 先取 8 张手牌，其余留牌堆
  const initialHand = d.slice(0, 8)
  deck.value = d.slice(8)
  hand.value = []
  playedCards.value = []
  selectedIds.value = new Set()
  blindScore.value = 0
  displayScore.value = 0
  handsLeft.value = 4
  discardsLeft.value = 3
  coins.value = 0
  ownedJokers.value = []
  triggeredJokerIds.value = new Set()
  currentChips.value = 0
  currentMult.value = 0
  handTypeName.value = ''
  animating.value = false
  showFormula.value = false
  flyingCardIds.value = new Set()
  shopSoldIds.value = new Set()
  shopAiSuggestId.value = null
  gameState.value = 'playing'
  currentBlindIndex.value = 0
  aiThinking.value = false

  // 发牌动画
  nextTick(() => {
    dealCardsAnimated(initialHand, 8)
  })
}

function startNewBlind() {
  const d = shuffle(createDeck())
  const initialHand = d.slice(0, 8)
  deck.value = d.slice(8)
  hand.value = []
  playedCards.value = []
  selectedIds.value = new Set()
  blindScore.value = 0
  displayScore.value = 0
  handsLeft.value = 4
  discardsLeft.value = 3
  triggeredJokerIds.value = new Set()
  currentChips.value = 0
  currentMult.value = 0
  handTypeName.value = ''
  animating.value = false
  showFormula.value = false
  flyingCardIds.value = new Set()
  aiThinking.value = false
  highlightedCardIds.value = new Set()

  nextTick(() => {
    dealCardsAnimated(initialHand, 8)
  })
}

// ===== 弃牌 =====
async function handleDiscard() {
  if (animating.value) return
  if (discardsLeft.value <= 0) return
  if (selectedIds.value.size === 0) return

  animating.value = true
  const discardIds = new Set(selectedIds.value)

  // 移除选中的牌
  hand.value = hand.value.filter(c => !discardIds.has(c.id))
  selectedIds.value = new Set()
  discardsLeft.value--

  // 从牌堆补牌
  const needed = 8 - hand.value.length
  const newCards = []
  for (let i = 0; i < needed && deck.value.length > 0; i++) {
    newCards.push(deck.value.shift())
  }

  if (newCards.length > 0) {
    await dealCardsAnimated(newCards, hand.value.length + newCards.length)
  }

  animating.value = false
}

// ===== 出牌 =====
async function handlePlay() {
  if (animating.value) return
  if (selectedIds.value.size === 0) return
  if (handsLeft.value <= 0) return

  animating.value = true

  const playCards = hand.value.filter(c => selectedIds.value.has(c.id))
  const remainHand = hand.value.filter(c => !selectedIds.value.has(c.id))

  // ---- 步骤 1：飞牌到出牌区 ----
  // 标记选中牌为 flying（隐藏原位占位）
  const flyIds = new Set(flyingCardIds.value)
  for (const c of playCards) flyIds.add(c.id)
  flyingCardIds.value = flyIds

  // 获取出牌区位置
  await nextTick()
  const playAreaEl = playAreaRef.value
  const playAreaRect = playAreaEl ? playAreaEl.getBoundingClientRect() : null

  // 对每张选中牌做飞行克隆
  const clones = []
  for (let i = 0; i < playCards.length; i++) {
    const card = playCards[i]
    // 找原始牌的 DOM 元素
    const cardEls = handAreaRef.value?.querySelectorAll('.poker-card')
    const originalIdx = hand.value.findIndex(c => c.id === card.id)
    const originalEl = cardEls ? cardEls[originalIdx] : null
    const fromRect = originalEl ? originalEl.getBoundingClientRect() : null

    if (!fromRect || !playAreaRect) continue

    // 目标位置：出牌区中央横向分散
    const targetX = playAreaRect.left + playAreaRect.width / 2 - (playCards.length * 108) / 2 + i * 108
    const targetY = playAreaRect.top + playAreaRect.height / 2 - 72

    const clone = document.createElement('div')
    clone.style.cssText = `
      position: fixed;
      z-index: 8000;
      pointer-events: none;
      width: 100px;
      height: 145px;
      background: linear-gradient(180deg, #fff8e1, #f7e9c4);
      border: 2px solid #1a0f24;
      border-radius: 9px;
      left: ${fromRect.left}px;
      top: ${fromRect.top}px;
      box-shadow: 0 3px 8px rgba(0,0,0,.5);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
    `
    clone.textContent = card.suit
    document.body.appendChild(clone)
    clones.push({ clone, card, targetX, targetY })
  }

  // 全部同时飞
  const flyPromises = clones.map(({ clone, targetX, targetY }) =>
    new Promise(resolve => {
      gsap.to(clone, {
        left: targetX,
        top: targetY,
        duration: dur(350) / 1000,
        ease: 'power2.out',
        onComplete: resolve,
      })
    })
  )
  await Promise.all(flyPromises)

  // 清理克隆
  for (const { clone } of clones) clone.remove()

  // 把手牌里的飞牌移除，显示出牌区
  hand.value = remainHand
  selectedIds.value = new Set()
  const newFlyIds = new Set(flyingCardIds.value)
  for (const c of playCards) newFlyIds.delete(c.id)
  flyingCardIds.value = newFlyIds

  playedCards.value = [...playCards]

  // ---- 步骤 2：识别牌型，设初始 chips/mult ----
  const handType = identifyHand(playCards)
  handTypeName.value = handType.name
  let chips = handType.chips
  let mult = handType.mult
  currentChips.value = chips
  currentMult.value = mult
  showFormula.value = false

  await new Promise(r => setTimeout(r, dur(200)))

  // ---- 步骤 3：逐张高亮 + 飞字 chips ----
  const hIds = new Set()
  for (let i = 0; i < playCards.length; i++) {
    await new Promise(r => setTimeout(r, dur(150)))
    hIds.add(playCards[i].id)
    highlightedCardIds.value = new Set(hIds)
    chips += playCards[i].value
    currentChips.value = chips

    // 飞字 +N 向 chips 块
    const playCardEls = playAreaEl?.querySelectorAll('.poker-card')
    if (playCardEls && chipsBlockRef.value) {
      flyTextToTarget(`+${playCards[i].value}`, '#4dd6ff', playCardEls[i], chipsBlockRef.value)
    }
  }

  await new Promise(r => setTimeout(r, dur(200)))

  // ---- 步骤 4：Joker 触发（逐个展示动效，同时精确累计） ----
  // 构造带 handType 上下文的 joker wrapper
  function makeJokerWrapper(j) {
    return {
      ...j,
      applyEffect: (ctx) => {
        const pool = JOKER_POOL.find(p => p.id === j.id)
        return pool ? pool.applyEffect({ ...ctx, handType: handType.name }) : ctx
      }
    }
  }

  // 先算出每个 joker 的增量（用于飞字显示）
  let runChips = chips
  let runMult = mult
  const jokerTriggers = []
  for (const j of ownedJokers.value) {
    const wrapper = makeJokerWrapper(j)
    const before = { chips: runChips, mult: runMult }
    const after = wrapper.applyEffect({ chips: runChips, mult: runMult, cards: playCards })
    const dc = after.chips - before.chips
    const dm = after.mult - before.mult
    runChips = after.chips
    runMult = after.mult
    if (dc !== 0 || dm !== 0) {
      jokerTriggers.push({ joker: j, chipsDelta: dc, multDelta: dm, afterMult: runMult })
    }
  }

  for (const trig of jokerTriggers) {
    await new Promise(r => setTimeout(r, dur(300)))
    const newTriggered = new Set(triggeredJokerIds.value)
    newTriggered.add(trig.joker.id)
    triggeredJokerIds.value = newTriggered

    mult = trig.afterMult
    currentMult.value = mult

    // 飞字向 mult 块
    const jokerEls = jokerRowRef.value?.querySelectorAll('.joker-card')
    const jokerIdx = ownedJokers.value.findIndex(j => j.id === trig.joker.id)
    if (jokerEls && jokerEls[jokerIdx] && multBlockRef.value) {
      const multText = trig.multDelta > 0 ? `+${trig.multDelta} Mult` : `×Joker`
      flyTextToTarget(multText, '#ff8844', jokerEls[jokerIdx], multBlockRef.value)
    }

    await new Promise(r => setTimeout(r, dur(500)))
    const resetTriggered = new Set(triggeredJokerIds.value)
    resetTriggered.delete(trig.joker.id)
    triggeredJokerIds.value = resetTriggered
  }

  const finalChips = runChips
  const finalMult = runMult
  const score = finalChips * finalMult

  currentChips.value = finalChips
  currentMult.value = finalMult

  // ---- 步骤 5：公式爆出 ----
  formulaData.value = { chips: finalChips, mult: finalMult, score }
  showFormula.value = true
  await new Promise(r => setTimeout(r, dur(800)))

  // ---- 步骤 6：blindScore 累加 ----
  showFormula.value = false
  const oldScore = blindScore.value
  blindScore.value += score
  animateScore(oldScore, blindScore.value, dur(600))
  handsLeft.value--

  await new Promise(r => setTimeout(r, dur(400)))

  // 清理出牌区
  playedCards.value = []
  highlightedCardIds.value = new Set()

  // ---- 步骤 7：补牌 ----
  const needed = 8 - hand.value.length
  const newCards = []
  for (let i = 0; i < needed && deck.value.length > 0; i++) {
    newCards.push(deck.value.shift())
  }
  if (newCards.length > 0) {
    await dealCardsAnimated(newCards, hand.value.length + newCards.length)
  }

  animating.value = false

  // ---- 步骤 8：判断通关/失败 ----
  if (blindScore.value >= blind.value.target) {
    // 通关
    await new Promise(r => setTimeout(r, dur(300)))
    enterShopOrWin()
  } else if (handsLeft.value <= 0) {
    gameState.value = 'lost'
  }
}

function enterShopOrWin() {
  // 通关奖励
  const reward = blind.value.reward + handsLeft.value * 1
  coins.value += reward

  if (currentBlindIndex.value >= BLINDS.length - 1) {
    // 最后一关通关 → won
    gameState.value = 'won'
  } else {
    // 进商店
    shopSoldIds.value = new Set()
    shopAiSuggestId.value = null
    shopRewardText.value = `通关奖励到账！金币 $${coins.value} · Joker 槽 ${ownedJokers.value.length}/5`
    shopJokers.value = pickShopJokers()
    gameState.value = 'shop'
  }
}

function pickShopJokers() {
  const shuffled = shuffle([...JOKER_POOL])
  return shuffled.slice(0, 3)
}

// ===== 商店操作 =====
function buyJoker(joker) {
  if (coins.value < joker.price) return
  if (ownedJokers.value.length >= 5) return
  if (shopSoldIds.value.has(joker.id)) return

  coins.value -= joker.price
  ownedJokers.value = [...ownedJokers.value, joker]
  const ids = new Set(shopSoldIds.value)
  ids.add(joker.id)
  shopSoldIds.value = ids
  shopAiSuggestId.value = null
}

function skipShop() {
  currentBlindIndex.value++
  startNewBlind()
  gameState.value = 'playing'
}

function aiSuggestShop() {
  // 找性价比最高（每 $1 单位增益最低价格 Joker）
  const available = shopJokers.value.filter(j =>
    !shopSoldIds.value.has(j.id) &&
    coins.value >= j.price &&
    ownedJokers.value.length < 5
  )
  if (available.length === 0) {
    shopAiSuggestId.value = null
    return
  }
  // 按价格排序，价格最低的是性价比最高
  const best = available.reduce((a, b) => a.price <= b.price ? a : b)
  shopAiSuggestId.value = best.id
}

// ===== AI 出牌 =====
async function handleAI() {
  if (animating.value || aiThinking.value) return
  if (gameState.value !== 'playing') return

  aiThinking.value = true
  await new Promise(r => setTimeout(r, dur(800)))

  let bestCards
  if (hand.value.length <= 5) {
    bestCards = [...hand.value]
  } else {
    const subsets = allSubsets(hand.value, 5)
    let bestScore = -1
    bestCards = [hand.value[0]]
    for (const subset of subsets) {
      const ht = identifyHand(subset)
      const s = simulateScore(subset, ownedJokers.value.map(j => ({
        ...j,
        applyEffect: (ctx) => {
          const pool = JOKER_POOL.find(p => p.id === j.id)
          return pool ? pool.applyEffect({ ...ctx, handType: ht.name }) : ctx
        }
      })))
      if (s > bestScore) {
        bestScore = s
        bestCards = subset
      }
    }
  }

  // 设为选中
  selectedIds.value = new Set(bestCards.map(c => c.id))
  aiThinking.value = false

  await new Promise(r => setTimeout(r, 200))
  await handlePlay()
}

// ===== 重新开始 =====
function restart() {
  initGame()
}

// ===== 初始化 =====
onMounted(() => {
  initGame()
})

// ===== 出牌区预览文本 =====
const playAreaEmptyText = computed(() => {
  if (settings.value.showFormulaPreview && selectedIds.value.size > 0) {
    const selected = hand.value.filter(c => selectedIds.value.has(c.id))
    const ht = identifyHand(selected)
    const baseChips = ht.chips + selected.reduce((s, c) => s + c.value, 0)
    const baseMult = ht.mult
    const result = applyJokers(baseChips, baseMult, selected, ownedJokers.value.map(j => ({
      ...j,
      applyEffect: (ctx) => JOKER_POOL.find(p => p.id === j.id)?.applyEffect({ ...ctx, handType: ht.name }) ?? ctx
    })))
    return `${result.chips} × ${result.mult} = ${result.chips * result.mult}`
  }
  return null
})
</script>

<template>
  <div class="game-root">
    <!-- 设置按钮（右上角浮层） -->
    <button
      class="px-btn px-btn-settings settings-gear"
      @click="showSettings = true"
      title="设置"
    >⚙️</button>

    <!-- 设置 Modal -->
    <SettingsModal
      v-if="showSettings"
      :settings="settings"
      @close="showSettings = false"
      @update="v => { settings.value = v; saveSettings(v) }"
    />

    <!-- 主布局 -->
    <div class="game-layout">
      <!-- 左 Sidebar -->
      <div class="sidebar-wrapper" style="position:relative;height:100vh;flex-shrink:0;">
        <!-- 飞字锚点（chips/mult 块的近似位置） -->
        <div ref="chipsAnchorRef" style="position:absolute;bottom:180px;left:40%;width:1px;height:1px;pointer-events:none;"></div>
        <div ref="multAnchorRef"  style="position:absolute;bottom:180px;left:70%;width:1px;height:1px;pointer-events:none;"></div>
        <SideBar
          :blind="blind"
          :blindIndex="currentBlindIndex"
          :blindScore="blindScore"
          :displayScore="displayScore"
          :currentChips="currentChips"
          :currentMult="currentMult"
          :handTypeName="handTypeName"
          :handsLeft="handsLeft"
          :discardsLeft="discardsLeft"
          :coins="coins"
          @restart="restart"
        />
      </div>

      <!-- 右主区 -->
      <main class="main-area">

        <!-- ===== 第 1 段：Joker 区 ===== -->
        <section class="section-jokers">
          <div class="section-header">
            <span class="joker-title pixel">JOKERS · {{ ownedJokers.length }}/5</span>
          </div>
          <div class="joker-row" ref="jokerRowRef">
            <!-- 持有的 Joker -->
            <JokerCard
              v-for="j in ownedJokers"
              :key="j.id"
              :joker="j"
              :triggered="triggeredJokerIds.has(j.id)"
            />
            <!-- 空槽 -->
            <div
              v-for="i in (5 - ownedJokers.length)"
              :key="'empty-' + i"
              class="joker-slot-empty"
            >
              <span class="slot-plus">+</span>
              <span class="slot-label">空槽</span>
            </div>
          </div>
        </section>

        <!-- ===== 第 2 段：出牌区 ===== -->
        <section class="section-play" ref="playAreaRef">
          <div class="section-header">
            <span class="play-area-label">出牌区</span>
          </div>

          <!-- 已出的牌 -->
          <div class="played-cards" v-if="playedCards.length > 0">
            <PokerCard
              v-for="c in playedCards"
              :key="c.id"
              :card="c"
              :highlighted="highlightedCardIds.has(c.id)"
            />
          </div>

          <!-- 空态提示 -->
          <div v-else class="play-empty-hint">
            <template v-if="playAreaEmptyText">
              <span class="formula-preview">{{ playAreaEmptyText }}</span>
            </template>
            <template v-else>
              选择手牌组成牌型（1-5 张）
            </template>
          </div>

          <!-- 公式爆出 -->
          <Transition name="formula">
            <div v-if="showFormula" class="formula-pop">
              <span class="ff-chips">{{ formulaData.chips }}</span>
              <span class="ff-x">×</span>
              <span class="ff-mult">{{ formulaData.mult }}</span>
              <span class="ff-eq">=</span>
              <span class="ff-score">{{ formulaData.score }}</span>
            </div>
          </Transition>

          <!-- 牌堆（absolute 内嵌出牌区） -->
          <div class="deck-pile" ref="deckRef" :style="{ '--card-back-img': `url(${cardBackImg})` }">
            <div class="deck-layer deck-layer-3"></div>
            <div class="deck-layer deck-layer-2"></div>
            <div class="deck-layer deck-layer-1"></div>
            <div class="deck-count vt323">{{ deck.length }}/52</div>
          </div>
        </section>

        <!-- ===== 第 3 段：手牌 + 按钮 ===== -->
        <section class="section-hand" v-show="gameState === 'playing'">
          <!-- 标题行 -->
          <div class="hand-header">
            <span class="hand-label-text">手牌</span>
            <span class="hand-count-text">已选 {{ selectedCount }} / 5 张</span>
          </div>

          <!-- 手牌 -->
          <div class="hand-cards" ref="handAreaRef">
            <PokerCard
              v-for="c in hand"
              :key="c.id"
              :card="c"
              :selected="selectedIds.has(c.id)"
              :flying="flyingCardIds.has(c.id)"
              @click="toggleSelect"
            />
          </div>

          <!-- 按钮行 -->
          <div class="action-buttons">
            <!-- 出牌 -->
            <button
              class="px-btn px-btn-play"
              :disabled="selectedCount === 0 || animating || handsLeft <= 0"
              @click="handlePlay"
            >
              出牌 ({{ selectedCount }})
            </button>

            <!-- 弃牌 -->
            <button
              class="px-btn px-btn-discard"
              :disabled="selectedCount === 0 || discardsLeft <= 0 || animating"
              @click="handleDiscard"
            >
              弃牌 ({{ discardsLeft }})
            </button>

            <!-- 按点排序 -->
            <button
              class="px-btn px-btn-sort"
              :disabled="animating"
              @click="sortByRank"
            >
              按点排序
            </button>

            <!-- 按花排序 -->
            <button
              class="px-btn px-btn-sort"
              :disabled="animating"
              @click="sortBySuit"
            >
              按花排序
            </button>

            <!-- AI 出牌 -->
            <button
              class="px-btn px-btn-ai"
              :class="{ thinking: aiThinking }"
              :disabled="animating || aiThinking || handsLeft <= 0"
              @click="handleAI"
            >
              {{ aiThinking ? '🤔 AI 思考中…' : '🤖 AI 出牌' }}
            </button>
          </div>
        </section>

        <!-- 商店/结束时手牌区占位（不显示） -->
        <section class="section-hand section-hand-hidden" v-show="gameState !== 'playing'"></section>

        <!-- 商店/结束覆盖层（覆盖整个右主区，牌堆随之被遮挡） -->
        <ShopOverlay
          v-if="gameState === 'shop'"
          :shopJokers="shopJokers"
          :soldIds="shopSoldIds"
          :coins="coins"
          :jokerCount="ownedJokers.length"
          :aiSuggestId="shopAiSuggestId"
          :rewardText="shopRewardText"
          @buy="buyJoker"
          @skip="skipShop"
          @aiSuggest="aiSuggestShop"
        />
        <EndOverlay
          v-if="gameState === 'won' || gameState === 'lost'"
          :won="gameState === 'won'"
          :coins="coins"
          :ownedJokers="ownedJokers"
          @restart="restart"
        />

      </main>
    </div>
  </div>
</template>

<style scoped>
.game-root {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  position: relative;
}

/* 设置按钮浮层 */
.settings-gear {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 100;
  border-radius: 12px;
}

/* 主布局：左 sidebar + 右主区 */
.game-layout {
  display: flex;
  width: 100%;
  height: 100%;
}

/* 右主区 */
.main-area {
  flex: 1;
  display: grid;
  grid-template-rows: 230px 1fr 280px;
  overflow: hidden;
  min-width: 0;
  position: relative;
}

/* ===== 三段样式 ===== */
/* 第 1 段：Joker 区 */
.section-jokers {
  background: rgba(15, 23, 42, .6);
  padding: 10px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
}

/* 第 2 段：出牌区 */
.section-play {
  background: rgba(5, 8, 24, .5);
  padding: 10px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
  overflow: hidden;
  min-height: 0;
}

/* 第 3 段：手牌+按钮 */
.section-hand {
  padding: 6px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: hidden;
  padding-top: 36px;
}

.section-hand-hidden {
  visibility: hidden;
}

/* 段标题 */
.section-header {
  flex-shrink: 0;
}

/* Joker 标题 */
.joker-title {
  font-size: 14px;
  color: var(--gold);
  text-shadow: 2px 2px 0 #000;
  letter-spacing: 1px;
}

/* Joker 行 */
.joker-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  flex-shrink: 0;
}

/* 空槽 */
.joker-slot-empty {
  width: 140px;
  height: 200px;
  border: 2px dashed rgba(79,70,229,.4);
  border-radius: 10px;
  background: rgba(79,70,229,.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.slot-plus {
  font-size: 24px;
  color: var(--muted);
  line-height: 1;
  font-family: 'Inter', sans-serif;
}
.slot-label {
  font-size: 12px;
  color: var(--muted);
  font-family: 'Inter', 'PingFang SC', sans-serif;
  margin-top: 4px;
}

/* 出牌区标题 */
.play-area-label {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}

/* 已出牌横排 */
.played-cards {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  flex-shrink: 0;
}

/* 出牌区空态 */
.play-empty-hint {
  color: var(--muted);
  opacity: 0.55;
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  pointer-events: none;
}

.formula-preview {
  font-family: 'Press Start 2P', monospace;
  font-size: 16px;
  color: #4dd6ff;
  opacity: 1;
}

/* 公式爆出 */
.formula-pop {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 50;
  pointer-events: none;
  display: flex;
  align-items: baseline;
  gap: 10px;
  background: rgba(5, 8, 24, 0.9);
  border: 2px solid rgba(74,107,255,.6);
  border-radius: 14px;
  padding: 14px 24px;
  white-space: nowrap;
  box-shadow: 0 0 32px rgba(74,107,255,.4);
}

.ff-chips { font-family: 'Press Start 2P', monospace; font-size: 40px; color: #4dd6ff; }
.ff-x     { font-family: 'Press Start 2P', monospace; font-size: 28px; color: var(--text-dim); }
.ff-mult  { font-family: 'Press Start 2P', monospace; font-size: 40px; color: #ff8844; }
.ff-eq    { font-family: 'Press Start 2P', monospace; font-size: 28px; color: var(--text-dim); }
.ff-score { font-family: 'Press Start 2P', monospace; font-size: 52px; color: var(--gold); }

/* 公式 Transition */
.formula-enter-active { animation: formulaPop 0.3s ease-out forwards; }
.formula-leave-active { transition: opacity 0.3s; }
.formula-leave-to    { opacity: 0; }

@keyframes formulaPop {
  0%  { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
  60% { opacity: 1; transform: translate(-50%, -50%) scale(1.08); }
  100%{ transform: translate(-50%, -50%) scale(1); }
}

/* 牌堆 */
.deck-pile {
  position: absolute;
  bottom: 16px;
  right: 16px;
  width: 90px;
  height: 130px;
  z-index: 2;
  pointer-events: none;
}

.deck-layer {
  position: absolute;
  width: 90px;
  height: 130px;
  background-image: var(--card-back-img);
  background-size: cover;
  background-position: center;
  border: 2px solid #1a0f24;
  border-radius: 8px;
  box-shadow: 0 3px 8px rgba(0,0,0,.5);
}
.deck-layer-3 { transform: translate(-6px, 6px); opacity: 0.5; }
.deck-layer-2 { transform: translate(-3px, 3px); opacity: 0.75; }
.deck-layer-1 { transform: translate(0, 0); }

.deck-count {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 15px;
  color: var(--gold);
  white-space: nowrap;
}

/* 手牌标题 */
.hand-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
}
.hand-label-text {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 800;
  color: var(--gold);
}
.hand-count-text {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}

/* 手牌横排 */
.hand-cards {
  display: flex;
  gap: 8px;
  justify-content: center;
  align-items: flex-end;
  flex-shrink: 0;
  flex-wrap: nowrap;
}

/* 按钮行 */
.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: nowrap;
  padding-right: 130px;
  margin-top: auto;
}

/* refs for fly text */
:global(.chips-block-ref) {}
:global(.mult-block-ref) {}

/* 字体 */
.vt323 { font-family: 'VT323', monospace; }
.pixel  { font-family: 'Press Start 2P', monospace; }
</style>
