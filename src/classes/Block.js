export class Block {
  constructor(x, y, width, height, type) {
    this.x = x
    this.y = y
    this.width = width
    this.height = height
    this.type = type
    this.isDestroyed = false
    this.breakAnimation = 0
    this.shakeX = 0
    this.shakeY = 0
    
    // Block properties based on type
    this.setupBlockProperties()
  }
  
  setupBlockProperties() {
    const blockTypes = {
      1: { color: '#ff0000', hits: 1, points: 100, hasPowerUp: false }, // Red
      2: { color: '#ff8800', hits: 1, points: 100, hasPowerUp: false }, // Orange
      3: { color: '#ffff00', hits: 1, points: 100, hasPowerUp: false }, // Yellow
      4: { color: '#00ff00', hits: 1, points: 100, hasPowerUp: false }, // Green
      5: { color: '#00ffff', hits: 1, points: 100, hasPowerUp: false }, // Cyan
      6: { color: '#0088ff', hits: 1, points: 100, hasPowerUp: false }, // Blue
      7: { color: '#8800ff', hits: 1, points: 100, hasPowerUp: false }, // Purple
      8: { color: '#ff00ff', hits: 1, points: 100, hasPowerUp: false }, // Pink
      9: { color: '#888888', hits: 2, points: 200, hasPowerUp: false }, // Gray (2 hits)
      10: { color: '#ffd700', hits: 1, points: 500, hasPowerUp: true }  // Gold (power-up)
    }
    
    const props = blockTypes[this.type] || blockTypes[1]
    this.color = props.color
    this.hits = props.hits
    this.maxHits = props.hits
    this.points = props.points
    this.hasPowerUp = props.hasPowerUp
  }
  
  hit() {
    this.hits--
    this.breakAnimation = 0.3
    
    // Create shake effect
    this.shakeX = (Math.random() - 0.5) * 4
    this.shakeY = (Math.random() - 0.5) * 4
    
    if (this.hits <= 0) {
      this.isDestroyed = true
    } else {
      // Darken color for damaged blocks
      this.updateColorForDamage()
    }
  }
  
  updateColorForDamage() {
    // Darken the color based on damage
    const damageRatio = this.hits / this.maxHits
    const rgb = this.hexToRgb(this.color)
    
    this.color = `rgb(${Math.floor(rgb.r * damageRatio)}, ${Math.floor(rgb.g * damageRatio)}, ${Math.floor(rgb.b * damageRatio)})`
  }
  
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 }
  }
  
  update(deltaTime) {
    // Update shake animation
    if (this.shakeX !== 0 || this.shakeY !== 0) {
      this.shakeX *= 0.9
      this.shakeY *= 0.9
      
      if (Math.abs(this.shakeX) < 0.1) this.shakeX = 0
      if (Math.abs(this.shakeY) < 0.1) this.shakeY = 0
    }
    
    // Update break animation
    if (this.breakAnimation > 0) {
      this.breakAnimation -= deltaTime
    }
  }
  
  draw(ctx) {
    const drawX = this.x + this.shakeX
    const drawY = this.y + this.shakeY
    
    // Draw shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.fillRect(drawX + 2, drawY + 2, this.width, this.height)
    
    // Create gradient based on block color
    const gradient = ctx.createLinearGradient(drawX, drawY, drawX, drawY + this.height)
    const baseColor = this.color
    
    // Lighter at top, darker at bottom
    gradient.addColorStop(0, this.lightenColor(baseColor, 30))
    gradient.addColorStop(0.5, baseColor)
    gradient.addColorStop(1, this.darkenColor(baseColor, 30))
    
    // Draw main block
    ctx.fillStyle = gradient
    ctx.fillRect(drawX, drawY, this.width, this.height)
    
    // Draw border
    ctx.strokeStyle = this.darkenColor(baseColor, 50)
    ctx.lineWidth = 2
    ctx.strokeRect(drawX, drawY, this.width, this.height)
    
    // Draw inner highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.lineWidth = 1
    ctx.strokeRect(drawX + 2, drawY + 2, this.width - 4, this.height - 4)
    
    // Draw crack pattern if damaged
    if (this.hits < this.maxHits && this.hits > 0) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      
      // Draw cracks
      const centerX = drawX + this.width / 2
      const centerY = drawY + this.height / 2
      
      for (let i = 0; i < 3; i++) {
        const angle = (Math.PI * 2 / 3) * i + Math.random() * 0.5
        const endX = centerX + Math.cos(angle) * (this.width / 2)
        const endY = centerY + Math.sin(angle) * (this.height / 2)
        
        ctx.moveTo(centerX, centerY)
        ctx.lineTo(endX, endY)
      }
      
      ctx.stroke()
    }
    
    // Draw power-up indicator
    if (this.hasPowerUp) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.font = 'bold 14px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('⭐', drawX + this.width / 2, drawY + this.height / 2)
    }
    
    // Draw hit counter for multi-hit blocks
    if (this.maxHits > 1 && this.hits > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.font = 'bold 12px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(this.hits.toString(), drawX + this.width / 2, drawY + this.height / 2)
    }
  }
  
  lightenColor(color, percent) {
    // Simple color lightening
    if (color.startsWith('rgb')) {
      const values = color.match(/\d+/g)
      const r = Math.min(255, parseInt(values[0]) + percent)
      const g = Math.min(255, parseInt(values[1]) + percent)
      const b = Math.min(255, parseInt(values[2]) + percent)
      return `rgb(${r}, ${g}, ${b})`
    }
    return color
  }
  
  darkenColor(color, percent) {
    // Simple color darkening
    if (color.startsWith('rgb')) {
      const values = color.match(/\d+/g)
      const r = Math.max(0, parseInt(values[0]) - percent)
      const g = Math.max(0, parseInt(values[1]) - percent)
      const b = Math.max(0, parseInt(values[2]) - percent)
      return `rgb(${r}, ${g}, ${b})`
    } else if (color.startsWith('#')) {
      const rgb = this.hexToRgb(color)
      const r = Math.max(0, rgb.r - percent)
      const g = Math.max(0, rgb.g - percent)
      const b = Math.max(0, rgb.b - percent)
      return `rgb(${r}, ${g}, ${b})`
    }
    return color
  }
}