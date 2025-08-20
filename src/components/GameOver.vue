<template>
  <div class="game-over fade-in">
    <h1 class="title neon-text">
      {{ victory ? 'VICTORY!' : 'GAME OVER' }}
    </h1>
    
    <div class="score-container">
      <div class="score-item">
        <span class="score-label">YOUR SCORE</span>
        <span class="score-value">{{ score.toLocaleString() }}</span>
      </div>
      
      <div class="score-item" v-if="isNewHighScore">
        <span class="score-label new-record">NEW RECORD!</span>
        <span class="score-value gold">{{ score.toLocaleString() }}</span>
      </div>
      <div class="score-item" v-else>
        <span class="score-label">HIGH SCORE</span>
        <span class="score-value">{{ highScore.toLocaleString() }}</span>
      </div>
    </div>
    
    <div class="message">
      <p v-if="victory" class="victory-message">
        🎉 Congratulations! You've completed all 5 stages! 🎉
      </p>
      <p v-else class="defeat-message">
        {{ getDefeatMessage() }}
      </p>
    </div>
    
    <div class="buttons">
      <button class="game-button" @click="$emit('restart')">
        PLAY AGAIN
      </button>
      <button class="game-button secondary" @click="$emit('menu')">
        MAIN MENU
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  score: {
    type: Number,
    required: true
  },
  highScore: {
    type: Number,
    required: true
  },
  victory: {
    type: Boolean,
    default: false
  }
})

defineEmits(['restart', 'menu'])

const isNewHighScore = computed(() => props.score > props.highScore)

const getDefeatMessage = () => {
  const messages = [
    "Don't give up! Try again!",
    "You can do better next time!",
    "Practice makes perfect!",
    "So close! Give it another shot!",
    "Keep trying, you're getting better!"
  ]
  return messages[Math.floor(Math.random() * messages.length)]
}
</script>

<style scoped>
.game-over {
  text-align: center;
  color: white;
  max-width: 600px;
  padding: 40px;
}

.title {
  font-size: 64px;
  font-weight: bold;
  margin-bottom: 40px;
  letter-spacing: 4px;
}

.game-over h1:has-text("VICTORY!") {
  background: linear-gradient(45deg, #ffd700, #ffed4e);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.score-container {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.score-item {
  background: rgba(255, 255, 255, 0.1);
  padding: 20px 30px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
  min-width: 150px;
}

.score-label {
  display: block;
  font-size: 14px;
  color: #00ffff;
  margin-bottom: 10px;
  letter-spacing: 2px;
}

.score-label.new-record {
  color: #ffd700;
  animation: pulse 1s infinite;
}

.score-value {
  display: block;
  font-size: 32px;
  font-weight: bold;
  color: white;
}

.score-value.gold {
  color: #ffd700;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

.message {
  margin: 30px 0;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
}

.victory-message {
  font-size: 20px;
  color: #ffd700;
  font-weight: bold;
}

.defeat-message {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.9);
}

.buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
  flex-wrap: wrap;
}

.game-button.secondary {
  background: linear-gradient(135deg, #434343 0%, #262626 100%);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.game-button.secondary:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
}

@media (max-width: 600px) {
  .title {
    font-size: 48px;
  }
  
  .score-container {
    flex-direction: column;
    gap: 20px;
  }
  
  .buttons {
    flex-direction: column;
    width: 100%;
  }
  
  .game-button {
    width: 100%;
  }
}
</style>