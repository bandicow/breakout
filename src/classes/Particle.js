export class Particle {
  constructor(x, y, color) {
    this.x = x
    this.y = y
    this.color = color
    
    // Random velocity
    const angle = Math.random() * Math.PI * 2
    const speed = Math.random() * 200 + 100
    this.dx = Math.cos(angle) * speed
    this.dy = Math.sin(angle) * speed
    
    // Particle properties
    this.size = Math.random() * 4 + 2
    this.life = 1
    this.decay = Math.random() * 0.02 + 0.01
    this.gravity = 200
    this.rotation = Math.random() * Math.PI * 2
    this.rotationSpeed = (Math.random() - 0.5) * 10
  }
  
  update(deltaTime) {
    // Update position
    this.x += this.dx * deltaTime
    this.y += this.dy * deltaTime
    
    // Apply gravity
    this.dy += this.gravity * deltaTime
    
    // Apply air resistance
    this.dx *= 0.99
    this.dy *= 0.99
    
    // Update rotation
    this.rotation += this.rotationSpeed * deltaTime
    
    // Decay life
    this.life -= this.decay
    
    // Shrink size as life decreases
    this.size *= 0.98
  }
  
  draw(ctx) {
    if (this.life <= 0) return
    
    ctx.save()
    
    // Set transparency based on life
    ctx.globalAlpha = this.life
    
    // Move to position and rotate
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)
    
    // Determine particle color
    let fillColor = this.color
    if (fillColor.startsWith('#')) {
      // Add transparency to hex color
      fillColor = fillColor + Math.floor(this.life * 255).toString(16).padStart(2, '0')
    } else if (fillColor.startsWith('rgb')) {
      // Convert rgb to rgba
      fillColor = fillColor.replace('rgb', 'rgba').replace(')', `, ${this.life})`)
    }
    
    // Draw particle as a small square with glow
    ctx.shadowBlur = 10
    ctx.shadowColor = this.color
    ctx.fillStyle = fillColor
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size)
    
    // Draw a smaller bright center
    ctx.shadowBlur = 0
    ctx.fillStyle = `rgba(255, 255, 255, ${this.life * 0.8})`
    ctx.fillRect(-this.size / 4, -this.size / 4, this.size / 2, this.size / 2)
    
    ctx.restore()
  }
}