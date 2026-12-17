export interface InputState {
  up: boolean
  down: boolean
  left: boolean
  right: boolean
  interact: boolean
}

const keys = new Map<string, boolean>()

function isKeyDown(key: string): boolean {
  return keys.get(key) === true
}

function handleKeyDown(e: KeyboardEvent) {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 'a', 'A', 's', 'S', 'd', 'D', 'e', 'E', ' '].includes(e.key)) {
    e.preventDefault()
  }
  keys.set(e.key, true)
}

function handleKeyUp(e: KeyboardEvent) {
  keys.set(e.key, false)
}

export const InputManager = {
  init() {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
  },

  destroy() {
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
    keys.clear()
  },

  getState(): InputState {
    return {
      up: isKeyDown('ArrowUp') || isKeyDown('w') || isKeyDown('W'),
      down: isKeyDown('ArrowDown') || isKeyDown('s') || isKeyDown('S'),
      left: isKeyDown('ArrowLeft') || isKeyDown('a') || isKeyDown('A'),
      right: isKeyDown('ArrowRight') || isKeyDown('d') || isKeyDown('D'),
      interact: isKeyDown('e') || isKeyDown('E') || isKeyDown(' '),
    }
  },
}
