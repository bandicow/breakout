<template>
  <div class="game-hud">
    <div class="hud-item">
      <span class="hud-label">SCORE</span>
      <span class="hud-value">{{ score.toLocaleString() }}</span>
    </div>
    
    <div class="hud-item">
      <span class="hud-label">STAGE</span>
      <span class="hud-value stage">{{ stage }}/5</span>
    </div>
    
    <div class="hud-item timer" :class="timerClass">
      <span class="hud-label">TIME</span>
      <span class="hud-value">{{ formattedTime }}</span>
    </div>
    
    <div class="hud-item">
      <span class="hud-label">LIVES</span>
      <div class="lives-display">
        <span v-for="i in 3" :key="i" class="life-icon">
          {{ i <= lives ? '❤️' : '🖤' }}
        </span>
      </div>
    </div>
    
    <div class="hud-item speed-control">
      <span class="hud-label">SPEED</span>
      <div class="speed-slider-container">
        <input 
          type="range" 
          class="speed-slider"
          :value="ballSpeed"
          @input="$emit('speed-change', Number($event.target.value))"
          min="0.5"
          max="2"
          step="0.1"
        />
        <span class="speed-value">{{ (ballSpeed * 100).toFixed(0) }}%</span>
      </div>
    </div>
    
    <button class="menu-button" @click="$emit('return-to-menu')" title="Return to Menu">
      🏠
    </button>
    
    <div v-if="isPaused" class="paused-indicator">
      PAUSED
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  score: {
    type: Number,
    default: 0
  },
  lives: {
    type: Number,
    default: 3
  },
  timeRemaining: {
    type: Number,
    default: 180
  },
  stage: {
    type: Number,
    default: 1
  },
  isPaused: {
    type: Boolean,
    default: false
  },
  ballSpeed: {
    type: Number,
    default: 1
  }
})

defineEmits(['speed-change', 'return-to-menu'])

const formattedTime = computed(() => {
  const minutes = Math.floor(props.timeRemaining / 60)
  const seconds = props.timeRemaining % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
})

const timerClass = computed(() => {
  if (props.timeRemaining <= 30) return 'critical'
  if (props.timeRemaining <= 60) return 'warning'
  return ''
})
</script>

<style scoped>
.game-hud {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 800px;
  padding: 15px 20px;
  margin-bottom: 20px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 15px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 255, 255, 0.2);
  position: relative;
}

.hud-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.hud-label {
  font-size: 12px;
  color: #00ffff;
  letter-spacing: 2px;
  opacity: 0.8;
}

.hud-value {
  font-size: 24px;
  font-weight: bold;
  color: white;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

.hud-value.stage {
  color: #ff00ff;
  text-shadow: 0 0 10px rgba(255, 0, 255, 0.5);
}

.timer.warning .hud-value {
  color: #ffff00;
  text-shadow: 0 0 10px rgba(255, 255, 0, 0.5);
}

.timer.critical .hud-value {
  color: #ff0000;
  text-shadow: 0 0 15px rgba(255, 0, 0, 0.7);
  animation: pulse 0.5s infinite;
}

.lives-display {
  display: flex;
  gap: 5px;
  font-size: 20px;
}

.life-icon {
  transition: all 0.3s ease;
}

.speed-control {
  min-width: 120px;
}

.speed-slider-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.speed-slider {
  width: 100px;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  outline: none;
  transition: background 0.3s;
}

.speed-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #00ffff;
  cursor: pointer;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
}

.speed-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #00ffff;
  cursor: pointer;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
}

.speed-value {
  font-size: 14px;
  color: #00ffff;
  font-weight: bold;
}

.menu-button {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.menu-button:hover {
  background: rgba(0, 255, 255, 0.2);
  transform: scale(1.1);
}

.paused-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 16px;
  font-weight: bold;
  color: #00ffff;
  background: rgba(0, 0, 0, 0.8);
  padding: 5px 15px;
  border-radius: 20px;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.8;
    transform: translate(-50%, -50%) scale(0.95);
  }
}

@media (max-width: 600px) {
  .game-hud {
    padding: 10px;
    gap: 10px;
  }
  
  .hud-label {
    font-size: 10px;
  }
  
  .hud-value {
    font-size: 18px;
  }
  
  .lives-display {
    font-size: 16px;
  }
}
</style>