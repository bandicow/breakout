export class PowerUp {
  constructor(x, y, type) {
    this.x = x
    this.y = y
    this.type = type
    this.dy = 100 // Fall speed in pixels per second
    this.size = 30
    this.rotation = 0
    this.pulse = 0
    
    // Set power-up properties
    this.setupPowerUpProperties()
  }
  
  setupPowerUpProperties() {
    const powerUpTypes = {
      'multi-ball': {
        color: '#00ffff',
        icon: '⚡',
        name: 'Multi Ball'
      },
      'expand-paddle': {
        color: '#00ff00',
        icon: '↔️',
        name: 'Expand'
      },
      'slow-motion': {
        color: '#ffff00',
        icon: '⏱️',
        name: 'Slow Mo'
      },
      'laser-gun': {
        color: '#ff0000',
        icon: '🔫',
        name: 'Laser'
      },
      'sticky-paddle': {
        color: '#ff00ff',
        icon: '🎯',
        name: 'Sticky'
      },
      'extra-life': {
        color: '#ff69b4',
        icon: '❤️',
        name: 'Extra Life'
      },
      'shield': {
        color: '#0088ff',
        icon: '🛡️',
        name: 'Shield'
      }
    }
    
    const props = powerUpTypes[this.type] || powerUpTypes['extra-life']
    this.color = props.color
    this.icon = props.icon
    this.name = props.name
  }
  
  update(deltaTime) {
    // Fall down
    this.y += this.dy * deltaTime
    
    // Rotate
    this.rotation += deltaTime * 2
    
    // Pulse effect
    this.pulse += deltaTime * 4
  }
  
  draw(ctx) {
    ctx.save()
    
    // Move to position and rotate
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)
    
    // Draw outer glow
    const glowSize = this.size + Math.sin(this.pulse) * 5
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize)
    gradient.addColorStop(0, this.color)
    gradient.addColorStop(0.5, this.color + '88')
    gradient.addColorStop(1, this.color + '00')
    
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(0, 0, glowSize, 0, Math.PI * 2)
    ctx.fill()
    
    // Draw main circle
    const mainGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size / 2)
    mainGradient.addColorStop(0, '#ffffff')
    mainGradient.addColorStop(0.7, this.color)
    mainGradient.addColorStop(1, this.darkenColor(this.color, 50))
    
    ctx.fillStyle = mainGradient
    ctx.beginPath()
    ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2)
    ctx.fill()
    
    // Draw border
    ctx.strokeStyle = this.darkenColor(this.color, 70)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2)
    ctx.stroke()
    
    // Reset rotation for icon
    ctx.rotate(-this.rotation)
    
    // Draw icon
    ctx.fillStyle = '#ffffff'
    ctx.font = `bold ${this.size * 0.7}px Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(this.icon, 0, 0)
    
    // Draw name label below
    ctx.fillStyle = this.color
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 3
    ctx.font = 'bold 10px Arial'
    ctx.strokeText(this.name, 0, this.size / 2 + 10)
    ctx.fillText(this.name, 0, this.size / 2 + 10)
    
    ctx.restore()
  }
  
  darkenColor(color, percent) {
    // Convert hex to RGB if needed
    let r, g, b
    
    if (color.startsWith('#')) {
      const hex = color.slice(1)
      r = parseInt(hex.substr(0, 2), 16)
      g = parseInt(hex.substr(2, 2), 16)
      b = parseInt(hex.substr(4, 2), 16)
    } else {
      return color
    }
    
    // Darken
    r = Math.max(0, r - percent)
    g = Math.max(0, g - percent)
    b = Math.max(0, b - percent)
    
    // Convert back to hex
    const toHex = (n) => n.toString(16).padStart(2, '0')
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`
  }
}