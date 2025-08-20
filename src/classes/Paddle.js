export class Paddle {
  constructor(x, y, width, height) {
    this.x = x
    this.y = y
    this.width = width
    this.height = height
    this.lives = 3
    this.glowIntensity = 0
    this.glowDirection = 1
  }
  
  update(deltaTime) {
    // Animate glow effect
    this.glowIntensity += this.glowDirection * deltaTime * 2
    if (this.glowIntensity >= 1) {
      this.glowIntensity = 1
      this.glowDirection = -1
    } else if (this.glowIntensity <= 0) {
      this.glowIntensity = 0
      this.glowDirection = 1
    }
  }
  
  draw(ctx, activePowerUps = {}) {
    // Determine paddle color based on active power-ups
    let primaryColor = '#ff00ff'
    let secondaryColor = '#ff66ff'
    
    if (activePowerUps.expandPaddle?.active) {
      primaryColor = '#00ff00'
      secondaryColor = '#66ff66'
    } else if (activePowerUps.stickyPaddle?.active) {
      primaryColor = '#ffff00'
      secondaryColor = '#ffff66'
    } else if (activePowerUps.laserGun?.active) {
      primaryColor = '#ff0000'
      secondaryColor = '#ff6666'
    }
    
    // Draw paddle with gradient
    const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height)
    gradient.addColorStop(0, secondaryColor)
    gradient.addColorStop(0.5, primaryColor)
    gradient.addColorStop(1, secondaryColor)
    
    // Draw paddle shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.fillRect(this.x + 2, this.y + 2, this.width, this.height)
    
    // Draw main paddle
    ctx.fillStyle = gradient
    ctx.fillRect(this.x, this.y, this.width, this.height)
    
    // Draw paddle edges
    ctx.strokeStyle = primaryColor
    ctx.lineWidth = 2
    ctx.strokeRect(this.x, this.y, this.width, this.height)
    
    // Draw glow effect
    ctx.shadowBlur = 15 + (this.glowIntensity * 10)
    ctx.shadowColor = primaryColor
    ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + this.glowIntensity * 0.3})`
    ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4)
    ctx.shadowBlur = 0
    
    // Draw laser gun if active
    if (activePowerUps.laserGun?.active) {
      // Left laser
      ctx.fillStyle = '#ff0000'
      ctx.fillRect(this.x + 5, this.y - 5, 3, 5)
      ctx.fillRect(this.x + 3, this.y - 8, 7, 3)
      
      // Right laser
      ctx.fillRect(this.x + this.width - 8, this.y - 5, 3, 5)
      ctx.fillRect(this.x + this.width - 10, this.y - 8, 7, 3)
      
      // Laser beam indicators
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)'
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(this.x + 6, this.y - 8)
      ctx.lineTo(this.x + 6, 0)
      ctx.moveTo(this.x + this.width - 6, this.y - 8)
      ctx.lineTo(this.x + this.width - 6, 0)
      ctx.stroke()
      ctx.setLineDash([])
    }
  }
}