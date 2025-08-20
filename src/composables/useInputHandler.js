export function useInputHandler({ onPaddleMove, onSpacePress, onPause }) {
  const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    KeyA: false,
    KeyD: false,
    Space: false,
    Escape: false
  }
  
  let updateInterval = null
  
  const handleKeyDown = (e) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        keys.ArrowLeft = true
        keys.KeyA = true
        e.preventDefault()
        break
      case 'ArrowRight':
      case 'KeyD':
        keys.ArrowRight = true
        keys.KeyD = true
        e.preventDefault()
        break
      case 'Space':
        if (!keys.Space) {
          onSpacePress()
          keys.Space = true
        }
        e.preventDefault()
        break
      case 'Escape':
        if (!keys.Escape) {
          onPause()
          keys.Escape = true
        }
        e.preventDefault()
        break
    }
  }
  
  const handleKeyUp = (e) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        keys.ArrowLeft = false
        keys.KeyA = false
        break
      case 'ArrowRight':
      case 'KeyD':
        keys.ArrowRight = false
        keys.KeyD = false
        break
      case 'Space':
        keys.Space = false
        break
      case 'Escape':
        keys.Escape = false
        break
    }
  }
  
  const updatePaddleMovement = () => {
    if (keys.ArrowLeft || keys.KeyA) {
      onPaddleMove('left')
    }
    if (keys.ArrowRight || keys.KeyD) {
      onPaddleMove('right')
    }
  }
  
  // Initialize event listeners
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  
  // Start update loop for smooth paddle movement
  updateInterval = setInterval(updatePaddleMovement, 16) // ~60fps
  
  // Cleanup function
  const cleanup = () => {
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
    if (updateInterval) {
      clearInterval(updateInterval)
    }
  }
  
  return {
    cleanup
  }
}