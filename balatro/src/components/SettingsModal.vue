<script setup>
import { watch } from 'vue'

const props = defineProps({
  settings: Object,
})

const emit = defineEmits(['close', 'update'])

function update(key, value) {
  emit('update', { ...props.settings, [key]: value })
}

function close() {
  emit('close')
}
</script>

<template>
  <div class="modal-overlay" @click.self="close">
    <div class="modal-card">
      <div class="modal-title">设置</div>

      <div class="settings-list">
        <!-- BGM 音量 -->
        <div class="setting-row">
          <span class="setting-label">BGM 音量</span>
          <div class="slider-wrap">
            <input
              type="range"
              min="0" max="100"
              :value="settings.bgmVolume"
              @input="update('bgmVolume', parseInt($event.target.value))"
              class="slider slider-blue"
            />
            <span class="slider-val">{{ settings.bgmVolume }}</span>
          </div>
        </div>

        <!-- SFX 音量 -->
        <div class="setting-row">
          <span class="setting-label">SFX 音量</span>
          <div class="slider-wrap">
            <input
              type="range"
              min="0" max="100"
              :value="settings.sfxVolume"
              @input="update('sfxVolume', parseInt($event.target.value))"
              class="slider slider-orange"
            />
            <span class="slider-val">{{ settings.sfxVolume }}</span>
          </div>
        </div>

        <!-- 动画速度 -->
        <div class="setting-row">
          <span class="setting-label">动画速度</span>
          <div class="radio-group">
            <button
              v-for="opt in [{ label: '慢', value: 'slow' }, { label: '普通', value: 'normal' }, { label: '快', value: 'fast' }]"
              :key="opt.value"
              class="radio-btn"
              :class="{ active: settings.animSpeed === opt.value }"
              @click="update('animSpeed', opt.value)"
            >{{ opt.label }}</button>
          </div>
        </div>

        <!-- 显示出牌公式预览 -->
        <div class="setting-row">
          <span class="setting-label">显示出牌公式预览</span>
          <div
            class="toggle"
            :class="{ on: settings.showFormulaPreview }"
            @click="update('showFormulaPreview', !settings.showFormulaPreview)"
          >
            <div class="toggle-thumb"></div>
          </div>
        </div>
      </div>

      <!-- 关闭按钮 -->
      <div class="modal-footer">
        <button class="px-btn px-btn-skip close-btn" @click="close">关闭</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-card {
  width: 420px;
  max-width: 90vw;
  background: linear-gradient(180deg, #1e3068 0%, #0a1438 100%);
  border: 2px solid #4a6bff;
  border-radius: 14px;
  padding: 24px 26px;
  box-shadow: 0 12px 32px rgba(0,0,0,.6);
}

.modal-title {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 22px;
  font-weight: 800;
  color: var(--gold);
  text-align: center;
  margin-bottom: 20px;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.setting-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.setting-label {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-dim);
  white-space: nowrap;
}

.slider-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.slider {
  width: 130px;
  height: 4px;
  cursor: pointer;
}
.slider-blue  { accent-color: #4dd6ff; }
.slider-orange { accent-color: #ff8844; }

.slider-val {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: var(--text-dim);
  width: 30px;
  text-align: right;
}

/* Radio 组 */
.radio-group {
  display: flex;
  gap: 5px;
}
.radio-btn {
  padding: 5px 12px;
  border-radius: 6px;
  background: rgba(74,107,255,.15);
  border: 1px solid rgba(74,107,255,.3);
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.15s;
}
.radio-btn.active {
  background: #4a6bff;
  color: #fff;
  border-color: #4a6bff;
}
.radio-btn:hover:not(.active) {
  background: rgba(74,107,255,.3);
  color: var(--text-dim);
}

/* Toggle */
.toggle {
  width: 42px;
  height: 24px;
  background: rgba(74,107,255,.2);
  border: 1px solid rgba(74,107,255,.4);
  border-radius: 12px;
  position: relative;
  cursor: pointer;
  transition: background 0.2s;
}
.toggle.on {
  background: #4a6bff;
}
.toggle-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
}
.toggle.on .toggle-thumb {
  transform: translateX(18px);
}

/* 页脚 */
.modal-footer {
  margin-top: 22px;
  display: flex;
  justify-content: center;
}

.close-btn {
  min-height: 44px;
  padding: 10px 28px;
  font-size: 15px;
}
</style>
