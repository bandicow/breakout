import { ref } from 'vue'
import { PowerUp } from '../classes/PowerUp'
import { Particle } from '../classes/Particle'
import { Ball } from '../classes/Ball'
import { Paddle } from '../classes/Paddle'
import { Block } from '../classes/Block'

export function useGameEngine({ canvas, ctx, stage, onScoreUpdate, onLivesUpdate, onStageComplete, getBallSpeed }) {
  // Game objects
  const paddle = ref(new Paddle(canvas.width / 2, canvas.height - 30, 100, 15))
  const balls = ref([new Ball(canvas.width / 2, canvas.height - 50, 5, stage.ballSpeed || 350)])
  const blocks = ref([])
  const powerUps = ref([])
  const particles = ref([])
  
  // Game state
  const isRunning = ref(false)
  const isPaused = ref(false)
  const ballLaunched = ref(false)
  let animationId = null
  let lastTime = 0
  
  // Active power-ups
  const activePowerUps = ref({
    expandPaddle: { active: false, duration: 0 },
    slowMotion: { active: false, duration: 0 },
    laserGun: { active: false, duration: 0 },
    stickyPaddle: { active: false, uses: 0 },
    shield: { active: false, hits: 0 }
  })
  
  // Initialize blocks from stage
  const initializeBlocks = () => {
    blocks.value = []
    const blockWidth = 75
    const blockHeight = 20
    const padding = 5
    const offsetTop = 60
    const offsetLeft = (canvas.width - (stage.cols * (blockWidth + padding))) / 2
    
    for (let r = 0; r < stage.rows; r++) {
      for (let c = 0; c < stage.cols; c++) {
        const blockType = stage.pattern[r][c]
        if (blockType !== 0) {
          const x = c * (blockWidth + padding) + offsetLeft
          const y = r * (blockHeight + padding) + offsetTop
          blocks.value.push(new Block(x, y, blockWidth, blockHeight, blockType))
        }
      }
    }
    
    // Reset ball when loading new stage
    balls.value = [new Ball(
      canvas.width / 2, 
      canvas.height - 50, 
      5, 
      stage.ballSpeed || 350
    )]
    ballLaunched.value = false
  }
  
  // Game loop
  const gameLoop = (currentTime) => {
    if (!isRunning.value || isPaused.value) return
    
    const deltaTime = (currentTime - lastTime) / 1000
    lastTime = currentTime
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Draw background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, '#0a0a0f')
    gradient.addColorStop(1, '#1a1a2e')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    // Update and draw game objects
    updatePowerUps(deltaTime)
    updateParticles(deltaTime)
    updateBalls(deltaTime)
    updatePowerUpItems(deltaTime)
    
    drawBlocks()
    drawPaddle()
    drawBalls()
    drawPowerUps()
    drawParticles()
    drawShield()
    
    // Check win condition
    if (blocks.value.filter(b => !b.isDestroyed).length === 0) {
      onStageComplete()
      return
    }
    
    // Continue game loop
    animationId = requestAnimationFrame(gameLoop)
  }
  
  // Update balls
  const updateBalls = (deltaTime) => {
    const speed = activePowerUps.value.slowMotion.active ? 0.7 : 1
    const userSpeed = getBallSpeed ? getBallSpeed() : 1
    
    balls.value = balls.value.filter(ball => {
      if (!ballLaunched.value) {
        // Ball follows paddle before launch
        ball.x = paddle.value.x + paddle.value.width / 2
        ball.y = paddle.value.y - ball.radius - 5
        return true
      }
      
      // Update ball position with user speed control
      ball.update(deltaTime, speed, userSpeed)
      
      // Wall collisions
      if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx
        createImpactParticles(ball.x, ball.y, '#00ffff')
      }
      if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy
        createImpactParticles(ball.x, ball.y, '#00ffff')
      }
      
      // Bottom boundary
      if (ball.y - ball.radius > canvas.height) {
        if (activePowerUps.value.shield.active && activePowerUps.value.shield.hits > 0) {
          ball.dy = -ball.dy
          activePowerUps.value.shield.hits--
          if (activePowerUps.value.shield.hits <= 0) {
            activePowerUps.value.shield.active = false
          }
        } else {
          // Ball lost - remove it
          return false
        }
      }
      
      // Paddle collision
      if (checkPaddleCollision(ball)) {
        handlePaddleCollision(ball)
      }
      
      // Block collisions - only hit one block per frame
      if (ball.hitCooldown <= 0) {
        for (let i = 0; i < blocks.value.length; i++) {
          const block = blocks.value[i]
          if (!block.isDestroyed && checkBlockCollision(ball, block)) {
            handleBlockCollision(ball, block)
            ball.hitCooldown = 0.05 // 50ms cooldown
            break // Only hit one block per frame
          }
        }
      }
      
      return true
    })
    
    // Auto-respawn if no balls left
    if (balls.value.length === 0 && paddle.value.lives > 0) {
      ballLaunched.value = false
      paddle.value.lives--
      onLivesUpdate(paddle.value.lives)
      
      if (paddle.value.lives > 0) {
        // Create new ball
        balls.value = [new Ball(
          paddle.value.x + paddle.value.width / 2, 
          paddle.value.y - 10, 
          5, 
          stage.ballSpeed || 350
        )]
      }
    }
  }
  
  // Collision detection
  const checkPaddleCollision = (ball) => {
    return ball.x > paddle.value.x &&
           ball.x < paddle.value.x + paddle.value.width &&
           ball.y + ball.radius > paddle.value.y &&
           ball.y < paddle.value.y + paddle.value.height
  }
  
  const handlePaddleCollision = (ball) => {
    if (activePowerUps.value.stickyPaddle.active && activePowerUps.value.stickyPaddle.uses > 0) {
      ballLaunched.value = false
      activePowerUps.value.stickyPaddle.uses--
      if (activePowerUps.value.stickyPaddle.uses <= 0) {
        activePowerUps.value.stickyPaddle.active = false
      }
      return
    }
    
    // Calculate angle based on where ball hits paddle
    const hitPos = (ball.x - paddle.value.x) / paddle.value.width
    const angle = (hitPos - 0.5) * Math.PI / 3 // -60 to 60 degrees
    
    const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy)
    ball.dx = speed * Math.sin(angle)
    ball.dy = -Math.abs(speed * Math.cos(angle))
    
    createImpactParticles(ball.x, ball.y, '#ff00ff')
  }
  
  const checkBlockCollision = (ball, block) => {
    return ball.x + ball.radius > block.x &&
           ball.x - ball.radius < block.x + block.width &&
           ball.y + ball.radius > block.y &&
           ball.y - ball.radius < block.y + block.height
  }
  
  const handleBlockCollision = (ball, block) => {
    block.hit()
    
    // Bounce ball
    const ballCenterX = ball.x
    const ballCenterY = ball.y
    const blockCenterX = block.x + block.width / 2
    const blockCenterY = block.y + block.height / 2
    
    const dx = ballCenterX - blockCenterX
    const dy = ballCenterY - blockCenterY
    
    if (Math.abs(dx) > Math.abs(dy)) {
      ball.dx = -ball.dx
    } else {
      ball.dy = -ball.dy
    }
    
    // Create particles
    createBlockBreakParticles(block)
    
    if (block.isDestroyed) {
      onScoreUpdate(block.points)
      
      // Spawn power-up if special block
      if (block.hasPowerUp) {
        spawnPowerUp(block.x + block.width / 2, block.y + block.height / 2)
      }
    }
  }
  
  // Power-up system
  const spawnPowerUp = (x, y) => {
    const types = ['multi-ball', 'expand-paddle', 'slow-motion', 'laser-gun', 'sticky-paddle', 'extra-life', 'shield']
    const type = types[Math.floor(Math.random() * types.length)]
    powerUps.value.push(new PowerUp(x, y, type))
  }
  
  const updatePowerUpItems = (deltaTime) => {
    powerUps.value = powerUps.value.filter(powerUp => {
      powerUp.update(deltaTime)
      
      // Check paddle collection
      if (powerUp.x + 15 > paddle.value.x &&
          powerUp.x - 15 < paddle.value.x + paddle.value.width &&
          powerUp.y + 15 > paddle.value.y &&
          powerUp.y - 15 < paddle.value.y + paddle.value.height) {
        activatePowerUp(powerUp.type)
        createImpactParticles(powerUp.x, powerUp.y, '#ffd700')
        return false
      }
      
      // Remove if off screen
      return powerUp.y < canvas.height + 50
    })
  }
  
  const activatePowerUp = (type) => {
    onScoreUpdate(500) // Bonus points for power-up
    
    switch (type) {
      case 'multi-ball':
        const currentBalls = [...balls.value]
        currentBalls.forEach(ball => {
          if (ballLaunched.value) {
            for (let i = 0; i < 2; i++) {
              const newBall = new Ball(ball.x, ball.y, ball.radius, ball.baseSpeed)
              const angle = (Math.random() - 0.5) * Math.PI / 3
              const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy)
              newBall.dx = speed * Math.sin(angle)
              newBall.dy = -Math.abs(speed * Math.cos(angle))
              balls.value.push(newBall)
            }
          }
        })
        break
        
      case 'expand-paddle':
        paddle.value.width = 150
        activePowerUps.value.expandPaddle = { active: true, duration: 10 }
        break
        
      case 'slow-motion':
        activePowerUps.value.slowMotion = { active: true, duration: 8 }
        break
        
      case 'laser-gun':
        activePowerUps.value.laserGun = { active: true, duration: 10 }
        break
        
      case 'sticky-paddle':
        activePowerUps.value.stickyPaddle = { active: true, uses: 3 }
        break
        
      case 'extra-life':
        paddle.value.lives++
        onLivesUpdate(paddle.value.lives)
        break
        
      case 'shield':
        activePowerUps.value.shield = { active: true, hits: 5 }
        break
    }
  }
  
  const updatePowerUps = (deltaTime) => {
    // Update expand paddle
    if (activePowerUps.value.expandPaddle.active) {
      activePowerUps.value.expandPaddle.duration -= deltaTime
      if (activePowerUps.value.expandPaddle.duration <= 0) {
        paddle.value.width = 100
        activePowerUps.value.expandPaddle.active = false
      }
    }
    
    // Update slow motion
    if (activePowerUps.value.slowMotion.active) {
      activePowerUps.value.slowMotion.duration -= deltaTime
      if (activePowerUps.value.slowMotion.duration <= 0) {
        activePowerUps.value.slowMotion.active = false
      }
    }
    
    // Update laser gun
    if (activePowerUps.value.laserGun.active) {
      activePowerUps.value.laserGun.duration -= deltaTime
      if (activePowerUps.value.laserGun.duration <= 0) {
        activePowerUps.value.laserGun.active = false
      }
    }
  }
  
  // Particle effects
  const createImpactParticles = (x, y, color) => {
    for (let i = 0; i < 10; i++) {
      particles.value.push(new Particle(x, y, color))
    }
  }
  
  const createBlockBreakParticles = (block) => {
    for (let i = 0; i < 15; i++) {
      particles.value.push(new Particle(
        block.x + block.width / 2,
        block.y + block.height / 2,
        block.color
      ))
    }
  }
  
  const updateParticles = (deltaTime) => {
    particles.value = particles.value.filter(particle => {
      particle.update(deltaTime)
      return particle.life > 0
    })
  }
  
  // Drawing functions
  const drawPaddle = () => {
    paddle.value.draw(ctx, activePowerUps.value)
  }
  
  const drawBalls = () => {
    balls.value.forEach(ball => ball.draw(ctx))
  }
  
  const drawBlocks = () => {
    blocks.value.forEach(block => {
      if (!block.isDestroyed) {
        block.draw(ctx)
      }
    })
  }
  
  const drawPowerUps = () => {
    powerUps.value.forEach(powerUp => powerUp.draw(ctx))
  }
  
  const drawParticles = () => {
    particles.value.forEach(particle => particle.draw(ctx))
  }
  
  const drawShield = () => {
    if (activePowerUps.value.shield.active) {
      const gradient = ctx.createLinearGradient(0, canvas.height - 10, 0, canvas.height)
      gradient.addColorStop(0, 'rgba(0, 255, 255, 0.5)')
      gradient.addColorStop(1, 'rgba(0, 255, 255, 0.1)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, canvas.height - 10, canvas.width, 10)
      
      // Draw hit counter
      ctx.fillStyle = '#00ffff'
      ctx.font = 'bold 12px Arial'
      ctx.fillText(`Shield: ${activePowerUps.value.shield.hits}`, 10, canvas.height - 15)
    }
  }
  
  // Public methods
  const start = () => {
    initializeBlocks()
    isRunning.value = true
    isPaused.value = false
    lastTime = performance.now()
    gameLoop(lastTime)
  }
  
  const stop = () => {
    isRunning.value = false
    if (animationId) {
      cancelAnimationFrame(animationId)
    }
  }
  
  const pause = () => {
    isPaused.value = true
  }
  
  const resume = () => {
    isPaused.value = false
    lastTime = performance.now()
    gameLoop(lastTime)
  }
  
  const movePaddle = (direction) => {
    const speed = 15
    if (direction === 'left') {
      paddle.value.x = Math.max(0, paddle.value.x - speed)
    } else if (direction === 'right') {
      paddle.value.x = Math.min(canvas.width - paddle.value.width, paddle.value.x + speed)
    }
  }
  
  const setPaddlePosition = (x) => {
    paddle.value.x = Math.max(0, Math.min(canvas.width - paddle.value.width, x - paddle.value.width / 2))
  }
  
  const launchBall = () => {
    if (!ballLaunched.value && balls.value.length > 0) {
      ballLaunched.value = true
      balls.value[0].dx = (Math.random() - 0.5) * 4
      balls.value[0].dy = -5
    }
  }
  
  const loadStage = (newStage) => {
    stage = newStage
    initializeBlocks()
  }
  
  return {
    start,
    stop,
    pause,
    resume,
    movePaddle,
    setPaddlePosition,
    launchBall,
    loadStage
  }
}