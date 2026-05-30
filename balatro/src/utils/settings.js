// 设置持久化 · localStorage key = balatro.settings

const STORAGE_KEY = 'balatro.settings'

const DEFAULT_SETTINGS = {
  bgmVolume: 50,
  sfxVolume: 70,
  animSpeed: 'normal', // slow | normal | fast
  showFormulaPreview: true,
}

// 动画速度倍率
export const SPEED_MULTIPLIER = {
  slow: 1.5,
  normal: 1.0,
  fast: 0.6,
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
    }
  } catch (e) {
    // 读取失败回退默认
  }
  return { ...DEFAULT_SETTINGS }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch (e) {
    // ignore
  }
}
