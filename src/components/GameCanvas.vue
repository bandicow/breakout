<template>
  <div class="game-canvas-container">
    <GameHUD 
      :score="score"
      :lives="lives"
      :timeRemaining="timeRemaining"
      :stage="currentStage"
      :isPaused="isPaused"
      :ballSpeed="ballSpeed"
      @speed-change="handleSpeedChange"
      @return-to-menu="returnToMenu"
    />
    <canvas 
      ref="gameCanvas"
      :width="canvasWidth"
      :height="canvasHeight"
      @mousemove="handleMouseMove"
      @touchmove="handleTouchMove"
      @click="handleClick"
    ></canvas>
    <div v-if="isPaused" class="pause-overlay">
      <div class="pause-content">
        <h2>PAUSED</h2>
        <p>Press ESC or Click to Resume</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import GameHUD from './GameHUD.vue'
import { useGameEngine } from '../composables/useGameEngine'
import { useInputHandler } from '../composables/useInputHandler'
import { stages } from '../data/stages'

const props = defineProps({
  currentStage: {
    type: Number,
    default: 1
  }
})

const emit = defineEmits(['game-over', 'stage-complete'])

// Canvas setup
const gameCanvas = ref(null)
const canvasWidth = 800
const canvasHeight = 600

// Game state
const score = ref(0)
const lives = ref(3)
const timeRemaining = ref(180) // 3 minutes = 180 seconds
const isPaused = ref(false)
const ballSpeed = ref(1) // User-controlled speed multiplier

// Game engine
let gameEngine = null
let inputHandler = null
let gameTimer = null

onMounted(() => {
  if (!gameCanvas.value) return
  
  const ctx = gameCanvas.value.getContext('2d')
  
  // Initialize game engine
  gameEngine = useGameEngine({
    canvas: gameCanvas.value,
    ctx,
    stage: stages[props.currentStage - 1],
    onScoreUpdate: (points) => {
      score.value += points
    },
    onLivesUpdate: (newLives) => {
      lives.value = newLives
      if (newLives <= 0) {
        gameOver(false)
      }
    },
    onStageComplete: () => {
      stageComplete()
    },
    getBallSpeed: () => ballSpeed.value
  })
  
  // Initialize input handler
  inputHandler = useInputHandler({
    onPaddleMove: (direction) => {
      if (!isPaused.value && gameEngine) {
        gameEngine.movePaddle(direction)
      }
    },
    onSpacePress: () => {
      if (!isPaused.value && gameEngine) {
        gameEngine.launchBall()
      }
    },
    onPause: () => {
      togglePause()
    }
  })
  
  // Start the game
  startGame()
})

onUnmounted(() => {
  // Cleanup
  if (gameEngine) {
    gameEngine.stop()
  }
  if (inputHandler) {
    inputHandler.cleanup()
  }
  if (gameTimer) {
    clearInterval(gameTimer)
  }
})

const startGame = () => {
  // Reset game state
  score.value = 0
  lives.value = 3
  timeRemaining.value = 180
  isPaused.value = false
  
  // Start game engine
  if (gameEngine) {
    gameEngine.start()
  }
  
  // Start timer
  startTimer()
}

const startTimer = () => {
  if (gameTimer) {
    clearInterval(gameTimer)
  }
  
  gameTimer = setInterval(() => {
    if (!isPaused.value && timeRemaining.value > 0) {
      timeRemaining.value--
      if (timeRemaining.value === 0) {
        gameOver(false)
      }
    }
  }, 1000)
}

const togglePause = () => {
  isPaused.value = !isPaused.value
  if (gameEngine) {
    if (isPaused.value) {
      gameEngine.pause()
    } else {
      gameEngine.resume()
    }
  }
}

const handleMouseMove = (e) => {
  if (!isPaused.value && gameEngine) {
    const rect = gameCanvas.value.getBoundingClientRect()
    const x = e.clientX - rect.left
    gameEngine.setPaddlePosition(x)
  }
}

const handleTouchMove = (e) => {
  e.preventDefault()
  if (!isPaused.value && gameEngine && e.touches.length > 0) {
    const rect = gameCanvas.value.getBoundingClientRect()
    const x = e.touches[0].clientX - rect.left
    gameEngine.setPaddlePosition(x)
  }
}

const handleClick = () => {
  if (isPaused.value) {
    togglePause()
  } else if (gameEngine) {
    gameEngine.launchBall()
  }
}

const gameOver = (victory) => {
  if (gameEngine) {
    gameEngine.stop()
  }
  if (gameTimer) {
    clearInterval(gameTimer)
  }
  
  emit('game-over', {
    score: score.value,
    victory
  })
}

const stageComplete = () => {
  if (props.currentStage >= 5) {
    // All stages completed - victory!
    gameOver(true)
  } else {
    // Move to next stage
    emit('stage-complete')
  }
}

// Watch for stage changes
watch(() => props.currentStage, (newStage) => {
  if (gameEngine && stages[newStage - 1]) {
    gameEngine.loadStage(stages[newStage - 1])
    startGame()
  }
})

const handleSpeedChange = (newSpeed) => {
  ballSpeed.value = newSpeed
}

const returnToMenu = () => {
  if (gameEngine) {
    gameEngine.stop()
  }
  if (gameTimer) {
    clearInterval(gameTimer)
  }
  emit('game-over', {
    score: score.value,
    victory: false,
    returnToMenu: true
  })
}
</script>

<style scoped>
.game-canvas-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}

canvas {
  border: 2px solid rgba(0, 255, 255, 0.3);
  border-radius: 10px;
  background: linear-gradient(180deg, #0a0a0f 0%, #1a1a2e 100%);
  box-shadow: 
    inset 0 0 20px rgba(0, 255, 255, 0.1),
    0 0 30px rgba(0, 255, 255, 0.2);
  cursor: none;
}

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 20px;
  backdrop-filter: blur(5px);
}

.pause-content {
  text-align: center;
  color: white;
}

.pause-content h2 {
  font-size: 48px;
  margin-bottom: 20px;
  color: #00ffff;
  text-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
  animation: pulse 2s infinite;
}

.pause-content p {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.8);
}

@media (max-width: 850px) {
  canvas {
    max-width: 100%;
    height: auto;
  }
}
</style>