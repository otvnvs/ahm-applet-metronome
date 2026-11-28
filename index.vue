<template>
  <div class="app-container">
    <header class="app-header">
      <button class="icon-btn" @click="goHome" aria-label="Back">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
      </button>
      <h1>Metronome</h1>
      <div class="spacer"></div>
    </header>

    <main class="content-body">
      <!-- Visual Beat Light -->
      <div class="indicator-wrapper">
        <div class="beat-light" :class="{ active: isTicking }"></div>
      </div>

      <!-- BPM Readout -->
      <div class="bpm-display">
        <span class="bpm-value">{{ bpm }}</span>
        <span class="bpm-label">BPM</span>
      </div>

      <!-- Speed Controls -->
      <div class="slider-section">
        <button class="step-btn" @click="adjustBpm(-1)" aria-label="Decrease tempo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>

        <input
          type="range"
          min="30"
          max="240"
          v-model.number="bpm"
          class="bpm-slider"
          aria-label="Tempo slider"
        />

        <button class="step-btn" @click="adjustBpm(1)" aria-label="Increase tempo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
      </div>

      <!-- Start / Stop Button -->
      <button class="toggle-btn" :class="{ running: isPlaying }" @click="togglePlay">
        <svg v-if="!isPlaying" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <polygon points="6 4 20 12 6 20 6 4"></polygon>
        </svg>
        <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <rect x="6" y="6" width="12" height="12" rx="1"></rect>
        </svg>
        <span>{{ isPlaying ? 'Stop' : 'Start' }}</span>
      </button>
    </main>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const bpm = ref(120)
const isPlaying = ref(false)
const isTicking = ref(false)

let audioCtx = null
let schedulerTimer = null
let nextNoteTime = 0

const goHome = () => {
  stopMetronome()
  router.push('/home')
}

const adjustBpm = (delta) => {
  const next = bpm.value + delta
  if (next >= 30 && next <= 240) {
    bpm.value = next
  }
}

const playTickSound = (time) => {
  if (!audioCtx) return

  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()

  osc.type = 'triangle'
  osc.frequency.setValueAtTime(1000, time)
  osc.frequency.exponentialRampToValueAtTime(500, time + 0.03)

  gain.gain.setValueAtTime(0.8, time)
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04)

  osc.connect(gain)
  gain.connect(audioCtx.destination)

  osc.start(time)
  osc.stop(time + 0.04)
}

const triggerVisualPulse = (time) => {
  const delay = Math.max(0, (time - audioCtx.currentTime) * 1000)
  setTimeout(() => {
    if (!isPlaying.value) return
    isTicking.value = true
    setTimeout(() => {
      isTicking.value = false
    }, 90)
  }, delay)
}

const scheduler = () => {
  // Schedule notes 100ms ahead for rock-solid timing
  while (nextNoteTime < audioCtx.currentTime + 0.1) {
    playTickSound(nextNoteTime)
    triggerVisualPulse(nextNoteTime)
    const secondsPerBeat = 60.0 / bpm.value
    nextNoteTime += secondsPerBeat
  }
}

const startMetronome = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }

  isPlaying.value = true
  nextNoteTime = audioCtx.currentTime + 0.02
  scheduler()
  schedulerTimer = setInterval(scheduler, 25)
}

const stopMetronome = () => {
  isPlaying.value = false
  isTicking.value = false
  if (schedulerTimer) {
    clearInterval(schedulerTimer)
    schedulerTimer = null
  }
}

const togglePlay = () => {
  if (isPlaying.value) {
    stopMetronome()
  } else {
    startMetronome()
  }
}

onUnmounted(() => {
  stopMetronome()
  if (audioCtx) {
    audioCtx.close()
  }
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background-color: #0a0a0c;
  color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, sans-serif;
  display: flex;
  flex-direction: column;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #1c1c21;
}

.app-header h1 {
  font-size: 18px;
  font-weight: 500;
  margin: 0;
}

.icon-btn {
  background: transparent;
  border: none;
  color: #a1a1aa;
  padding: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.icon-btn:hover {
  color: #ffffff;
  background-color: #18181b;
}

.spacer {
  width: 40px;
}

.content-body {
  flex: 1;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 36px;
}

.indicator-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72px;
}

.beat-light {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #1c1c21;
  border: 2px solid #2e2e36;
  transition: background-color 0.05s ease, box-shadow 0.05s ease, transform 0.05s ease;
}

.beat-light.active {
  background-color: #38bdf8;
  border-color: #7dd3fc;
  box-shadow: 0 0 28px rgba(56, 189, 248, 0.85);
  transform: scale(1.12);
}

.bpm-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.bpm-value {
  font-size: 64px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.bpm-label {
  font-size: 13px;
  letter-spacing: 2px;
  color: #71717a;
  font-weight: 600;
}

.slider-section {
  width: 100%;
  max-width: 340px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.step-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid #27272a;
  background-color: #141418;
  color: #e4e4e7;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.step-btn:hover {
  background-color: #1f1f26;
  border-color: #3f3f46;
}

.bpm-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  background: #27272a;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
}

.bpm-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #ffffff;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
}

.bpm-slider::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #ffffff;
  border: none;
  cursor: pointer;
}

.toggle-btn {
  width: 100%;
  max-width: 220px;
  height: 54px;
  border-radius: 14px;
  border: none;
  background-color: #38bdf8;
  color: #0a0a0c;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.1s ease;
}

.toggle-btn:active {
  transform: scale(0.98);
}

.toggle-btn.running {
  background-color: #ef4444;
  color: #ffffff;
}
</style>

