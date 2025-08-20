<template>
  <div class="game-menu fade-in">
    <h1 class="game-title neon-text">BREAKOUT</h1>
    <div class="menu-content">
      <div class="high-score">
        <span class="score-label">HIGH SCORE</span>
        <span class="score-value">{{ highScore.toLocaleString() }}</span>
      </div>
      
      <div v-if="!showStageSelect">
        <button class="game-button pulse" @click="showStageSelect = true">
          START GAME
        </button>
        
        <div class="instructions">
          <h3>How to Play</h3>
          <p>← → Arrow Keys or A/D to move paddle</p>
          <p>SPACE to launch ball</p>
          <p>ESC to pause</p>
          <p class="mobile-note">Touch/Drag on mobile devices</p>
        </div>
        
        <div class="features">
          <h3>Features</h3>
          <ul>
            <li>🎮 5 Challenging Stages</li>
            <li>⏱️ 3 Minute Time Limit</li>
            <li>💎 Power-ups & Special Blocks</li>
            <li>✨ Smooth Animations</li>
            <li>🎚️ Adjustable Ball Speed</li>
          </ul>
        </div>
      </div>
      
      <div v-else class="stage-selection">
        <h2>Select Stage</h2>
        <div class="stage-grid">
          <div 
            v-for="stage in stages" 
            :key="stage.number"
            class="stage-card"
            @click="$emit('start-game', stage.number)"
          >
            <div class="stage-number">{{ stage.number }}</div>
            <div class="stage-name">{{ stage.name }}</div>
            <div class="stage-difficulty">
              <span v-for="i in stage.difficulty" :key="i">⭐</span>
            </div>
            <div class="stage-info">
              <span>Speed: {{ stage.speed }}%</span>
            </div>
          </div>
        </div>
        <button class="back-button" @click="showStageSelect = false">
          ← Back
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  highScore: {
    type: Number,
    default: 0
  }
})

defineEmits(['start-game'])

const showStageSelect = ref(false)

const stages = [
  { number: 1, name: 'Classic Start', difficulty: 1, speed: 100 },
  { number: 2, name: 'Diamond Formation', difficulty: 2, speed: 114 },
  { number: 3, name: 'The Fortress', difficulty: 3, speed: 129 },
  { number: 4, name: 'Alien Invasion', difficulty: 4, speed: 143 },
  { number: 5, name: 'Final Challenge', difficulty: 5, speed: 157 }
]
</script>

<style scoped>
.game-menu {
  text-align: center;
  color: white;
  max-width: 600px;
  padding: 40px;
}

.game-title {
  font-size: 72px;
  font-weight: bold;
  margin-bottom: 40px;
  letter-spacing: 8px;
  background: linear-gradient(45deg, #00ffff, #ff00ff);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 30px rgba(0, 255, 255, 0.5));
}

.menu-content {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  padding: 30px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.high-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
}

.score-label {
  font-size: 14px;
  color: #00ffff;
  margin-bottom: 8px;
  letter-spacing: 2px;
}

.score-value {
  font-size: 36px;
  font-weight: bold;
  color: #ffff00;
  text-shadow: 0 0 20px rgba(255, 255, 0, 0.5);
}

.instructions {
  margin-top: 40px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
}

.instructions h3 {
  color: #00ffff;
  margin-bottom: 15px;
  font-size: 20px;
}

.instructions p {
  margin: 10px 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
}

.mobile-note {
  color: #ff00ff !important;
  font-style: italic;
  margin-top: 15px !important;
}

.features {
  margin-top: 30px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
}

.features h3 {
  color: #ff00ff;
  margin-bottom: 15px;
  font-size: 20px;
}

.features ul {
  list-style: none;
  padding: 0;
}

.features li {
  margin: 12px 0;
  color: rgba(255, 255, 255, 0.9);
  font-size: 16px;
}

.stage-selection {
  animation: fadeIn 0.3s ease-out;
}

.stage-selection h2 {
  color: #00ffff;
  margin-bottom: 30px;
  font-size: 28px;
  text-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
}

.stage-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stage-card {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(0, 255, 255, 0.3);
  border-radius: 15px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.stage-card:hover {
  background: rgba(0, 255, 255, 0.2);
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 255, 255, 0.3);
}

.stage-number {
  font-size: 36px;
  font-weight: bold;
  color: #ff00ff;
  margin-bottom: 10px;
  text-shadow: 0 0 15px rgba(255, 0, 255, 0.5);
}

.stage-name {
  font-size: 14px;
  color: white;
  margin-bottom: 10px;
  font-weight: 600;
}

.stage-difficulty {
  margin-bottom: 10px;
  font-size: 16px;
}

.stage-info {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.back-button {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 10px 25px;
  font-size: 16px;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 20px;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(-5px);
}

@media (max-width: 600px) {
  .game-title {
    font-size: 48px;
    letter-spacing: 4px;
  }
  
  .menu-content {
    padding: 20px;
  }
}
</style>