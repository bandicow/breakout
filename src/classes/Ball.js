export class Ball {
  constructor(x, y, radius, baseSpeed = 350) {
    this.x = x
    this.y = y
    this.radius = radius
    this.dx = 0
    this.dy = 0
    this.baseSpeed = baseSpeed // base speed in pixels per second
    this.trail = []
    this.maxTrailLength = 10
    this.lastHitBlock = null // Track last hit block to prevent double hits
    this.hitCooldown = 0 // Cooldown timer for block hits
  }
  
  update(deltaTime, speedMultiplier = 1, userSpeedMultiplier = 1) {
    // Update trail
    this.trail.push({ x: this.x, y: this.y })
    if (this.trail.length > this.maxTrailLength) {
      this.trail.shift()
    }
    
    // Update hit cooldown
    if (this.hitCooldown > 0) {
      this.hitCooldown -= deltaTime
    }
    
    // Update position with both speed multipliers
    const effectiveSpeed = this.baseSpeed * speedMultiplier * userSpeedMultiplier
    this.x += this.dx * effectiveSpeed * deltaTime
    this.y += this.dy * effectiveSpeed * deltaTime
  }
  
  draw(ctx) {
    // Draw trail
    this.trail.forEach((point, index) => {
      const alpha = (index / this.trail.length) * 0.5
      const radius = this.radius * (index / this.trail.length)
      
      ctx.beginPath()
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(0, 255, 255, ${alpha})`
      ctx.fill()
    })
    
    // Draw ball with gradient
    const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius)
    gradient.addColorStop(0, '#ffffff')
    gradient.addColorStop(0.5, '#00ffff')
    gradient.addColorStop(1, '#0088ff')
    
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()
    
    // Add glow effect
    ctx.shadowBlur = 20
    ctx.shadowColor = '#00ffff'
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius * 0.8, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    ctx.fill()
    ctx.shadowBlur = 0
  }
}