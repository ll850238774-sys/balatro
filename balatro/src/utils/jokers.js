// Joker 候选库 · 共 6 张 · 数值锁定

// Joker 卡面图（有图则优先于 emoji art 渲染）
import heartCollectorImg from '../assets/jokers/heart_collector.jpg'

export const JOKER_POOL = [
  {
    id: 'jester',
    name: '小丑',
    rarity: '普通',
    price: 3,
    art: '🃏',
    desc: '每手 +4 倍率',
    rarityColor: '#6cb4d3',
    effectType: 'addMult',
    applyEffect({ chips, mult, cards }) {
      return { chips, mult: mult + 4 }
    },
  },
  {
    id: 'scholar',
    name: '学者',
    rarity: '普通',
    price: 3,
    art: '📖',
    desc: '打出的牌每张 A：+4 倍率',
    rarityColor: '#6cb4d3',
    effectType: 'addMult',
    applyEffect({ chips, mult, cards }) {
      const aces = cards.filter(c => c.rank === 'A').length
      return { chips, mult: mult + aces * 4 }
    },
  },
  {
    id: 'heartCollector',
    name: '红心收藏家',
    rarity: '稀有',
    price: 5,
    art: '❤️',
    image: heartCollectorImg,
    desc: '打出的牌里含 ♥ 时，倍率 ×4',
    rarityColor: '#e34b6f',
    effectType: 'multiply',
    applyEffect({ chips, mult, cards }) {
      const hasHeart = cards.some(c => c.suit === '♥')
      return { chips, mult: hasHeart ? mult * 4 : mult }
    },
  },
  {
    id: 'clubLover',
    name: '梅花爱好者',
    rarity: '稀有',
    price: 5,
    art: '♣',
    desc: '打出的牌里含 ♣ 时，倍率 ×4',
    rarityColor: '#e34b6f',
    effectType: 'multiply',
    applyEffect({ chips, mult, cards }) {
      const hasClub = cards.some(c => c.suit === '♣')
      return { chips, mult: hasClub ? mult * 4 : mult }
    },
  },
  {
    id: 'royalHead',
    name: '皇家头牌',
    rarity: '稀有',
    price: 5,
    art: '👑',
    desc: '打出的牌里含 J/Q/K 时，倍率 ×10',
    rarityColor: '#e34b6f',
    effectType: 'multiply',
    applyEffect({ chips, mult, cards }) {
      const hasRoyal = cards.some(c => ['J', 'Q', 'K'].includes(c.rank))
      return { chips, mult: hasRoyal ? mult * 10 : mult }
    },
  },
  {
    id: 'sfMaster',
    name: '同花顺大师',
    rarity: '传说',
    price: 8,
    art: '🔥',
    desc: '打出同花顺时 +50 倍率',
    rarityColor: '#b577ff',
    effectType: 'addMult',
    applyEffect({ chips, mult, cards, handType }) {
      // handType 在调用时传入
      return { chips, mult: mult + (handType === '同花顺' ? 50 : 0) }
    },
  },
]

// 稀有度颜色
export const RARITY_COLORS = {
  '普通': '#6cb4d3',
  '罕见': '#5bc97a',
  '稀有': '#e34b6f',
  '传说': '#b577ff',
}
