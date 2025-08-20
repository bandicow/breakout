<template>
  <div id="game-container">
    <GameMenu v-if="gameState === 'menu'" @start-game="startGame" :highScore="highScore" />
    <GameCanvas 
      v-else-if="gameState === 'playing'" 
      @game-over="handleGameOver"
      @stage-complete="handleStageComplete"
      :currentStage="currentStage"
    />
    <GameOver 
      v-else-if="gameState === 'gameover'" 
      :score="finalScore"
      :highScore="highScore"
      :victory="victory"
      @restart="restartGame"
      @menu="showMenu"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import GameMenu from './components/GameMenu.vue'
import GameCanvas from './components/GameCanvas.vue'
import GameOver from './components/GameOver.vue'

const gameState = ref('menu')
const currentStage = ref(1)
const finalScore = ref(0)
const highScore = ref(0)
const victory = ref(false)

onMounted(() => {
  // Load high score from localStorage
  const savedHighScore = localStorage.getItem('breakout-highscore')
  if (savedHighScore) {
    highScore.value = parseInt(savedHighScore)
  }
})

const startGame = (stage = 1) => {
  currentStage.value = stage
  gameState.value = 'playing'
}

const handleGameOver = (data) => {
  finalScore.value = data.score
  victory.value = data.victory
  
  // Check if returning to menu directly
  if (data.returnToMenu) {
    gameState.value = 'menu'
    return
  }
  
  // Update high score
  if (data.score > highScore.value) {
    highScore.value = data.score
    localStorage.setItem('breakout-highscore', data.score.toString())
  }
  
  gameState.value = 'gameover'
}

const handleStageComplete = () => {
  if (currentStage.value < 5) {
    currentStage.value++
  } else {
    // Victory! Completed all stages
    handleGameOver({ score: finalScore.value, victory: true })
  }
}

const restartGame = () => {
  startGame(1)
}

const showMenu = () => {
  gameState.value = 'menu'
}
</script>

<style scoped>
#game-container {
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1e1e2e 0%, #2d2d44 100%);
  font-family: 'Arial', sans-serif;
}
</style>