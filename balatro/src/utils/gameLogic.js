// 游戏核心逻辑 · 牌组 / 牌型识别 / 计分

export const SUITS = ['♠', '♥', '♣', '♦']
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

// 点数值
export function cardValue(rank) {
  if (rank === 'A') return 11
  if (['J', 'Q', 'K'].includes(rank)) return 10
  return parseInt(rank)
}

// 生成 52 张牌
export function createDeck() {
  const deck = []
  let id = 0
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ id: id++, suit, rank, value: cardValue(rank) })
    }
  }
  return deck
}

// Fisher-Yates 洗牌
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 牌型定义（按基础筹码降序）
const HAND_TYPES = [
  { name: '同花顺', chips: 100, mult: 8 },
  { name: '四条',   chips: 60,  mult: 7 },
  { name: '葫芦',   chips: 40,  mult: 4 },
  { name: '同花',   chips: 35,  mult: 4 },
  { name: '顺子',   chips: 30,  mult: 4 },
  { name: '三条',   chips: 30,  mult: 3 },
  { name: '两对',   chips: 20,  mult: 2 },
  { name: '对子',   chips: 10,  mult: 2 },
  { name: '高牌',   chips: 5,   mult: 1 },
]

// 排名顺序（用于顺子判断）
const RANK_ORDER = { A: 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, J: 11, Q: 12, K: 13 }

function rankNum(rank) {
  return RANK_ORDER[rank]
}

export function identifyHand(cards) {
  if (!cards || cards.length === 0) return HAND_TYPES[8] // 高牌

  const n = cards.length
  const suits = cards.map(c => c.suit)
  const ranks = cards.map(c => c.rank)
  const nums = ranks.map(r => rankNum(r)).sort((a, b) => a - b)

  // 花色统计
  const allSameSuit = suits.every(s => s === suits[0])

  // 是否是顺子（含 A-low 和 A-high）
  function isStraight(numArr) {
    if (numArr.length !== 5) return false
    const sorted = [...numArr].sort((a, b) => a - b)
    // 普通顺子
    let normal = true
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] !== sorted[i-1] + 1) { normal = false; break }
    }
    if (normal) return true
    // A-low: A=1,2,3,4,5 → [1,2,3,4,5] 或 A=14 用高牌替代 → 检查 [1,2,3,4,5]
    // nums 里 A 已编码为 1，所以 [1,2,3,4,5] 就是 A2345
    // A-high: 10,J,Q,K,A → [10,11,12,13,1] → sort → [1,10,11,12,13]
    // 检测 A-high 特殊情况
    if (sorted[0] === 1 && sorted[1] === 10 && sorted[2] === 11 && sorted[3] === 12 && sorted[4] === 13) return true
    return false
  }

  // 点数计数
  const rankCount = {}
  for (const r of ranks) {
    rankCount[r] = (rankCount[r] || 0) + 1
  }
  const counts = Object.values(rankCount).sort((a, b) => b - a)

  const straight5 = n === 5 && isStraight(nums)
  const flush5 = n === 5 && allSameSuit

  if (straight5 && flush5) return HAND_TYPES[0] // 同花顺
  if (counts[0] === 4) return HAND_TYPES[1]      // 四条
  if (counts[0] === 3 && counts[1] === 2) return HAND_TYPES[2] // 葫芦
  if (flush5) return HAND_TYPES[3]               // 同花
  if (straight5) return HAND_TYPES[4]            // 顺子
  if (counts[0] === 3) return HAND_TYPES[5]      // 三条
  if (counts[0] === 2 && counts[1] === 2) return HAND_TYPES[6] // 两对
  if (counts[0] === 2) return HAND_TYPES[7]      // 对子
  return HAND_TYPES[8]                           // 高牌
}

// 应用 Joker 效果，返回修改后的 { chips, mult }
// triggered 记录哪些 joker 被触发（用于动效）
export function applyJokers(chips, mult, cards, jokers) {
  let c = chips
  let m = mult
  const triggered = []

  for (const joker of jokers) {
    const before = { c, m }
    const result = joker.applyEffect({ chips: c, mult: m, cards })
    c = result.chips
    m = result.mult

    // 记录效果文案
    const deltaChips = c - before.c
    const deltaMult = m - before.m
    if (deltaChips !== 0 || deltaMult !== 0) {
      triggered.push({
        joker,
        chipsDelta: deltaChips,
        multDelta: deltaMult,
        // 区分 +N 还是 ×N（mult 乘法用除法倒推）
        isMultiply: joker.effectType === 'multiply',
      })
    }
  }

  return { chips: c, mult: m, triggered }
}

// 模拟计算一组牌 + jokers 的得分（用于 AI）
// jokers 应当已经是包含正确 applyEffect 的 wrapper
export function simulateScore(cards, jokers) {
  const handType = identifyHand(cards)
  const baseChips = handType.chips + cards.reduce((s, c) => s + c.value, 0)
  const baseMult = handType.mult
  const { chips, mult } = applyJokers(baseChips, baseMult, cards, jokers)
  return chips * mult
}

// 枚举所有 1-5 张子集
export function allSubsets(cards, maxSize = 5) {
  const result = []
  const n = cards.length
  const limit = Math.min(maxSize, n)

  function combine(start, current, size) {
    if (current.length === size) {
      result.push([...current])
      return
    }
    for (let i = start; i < n - (size - current.length - 1); i++) {
      current.push(cards[i])
      combine(i + 1, current, size)
      current.pop()
    }
  }

  for (let size = 1; size <= limit; size++) {
    combine(0, [], size)
  }
  return result
}
