import { transition, canTransition, type PlayerState, type PlayerEventType } from './playerFsm'
import { PLAYER_SPEED, PLAYER_RADIUS, ROOM_WIDTH, ROOM_HEIGHT } from '../config/gameConfig'
import type { InputState } from '../input/InputManager'

export interface PlayerCallbacks {
  onStateChange?: (state: PlayerState) => void
}

export class Player {
  x: number
  y: number
  state: PlayerState = 'idle'
  private callbacks: PlayerCallbacks = {}

  constructor(x: number, y: number) {
    this.x = x
    this.y = y
  }

  setCallbacks(cbs: PlayerCallbacks) {
    this.callbacks = cbs
  }

  get radius(): number {
    return PLAYER_RADIUS
  }

  tryTransition(event: PlayerEventType): boolean {
    if (!canTransition(this.state, event)) return false
    this.state = transition(this.state, event)!
    this.callbacks.onStateChange?.(this.state)
    return true
  }

  update(dt: number, input: InputState) {
    const dx = (Number(input.right) - Number(input.left))
    const dy = (Number(input.down) - Number(input.up))

    if (dx !== 0 || dy !== 0) {
      if (this.state === 'idle') {
        this.tryTransition('MOVE_START')
      }
      if (this.state === 'walking') {
        const len = Math.sqrt(dx * dx + dy * dy)
        const nx = dx / len
        const ny = dy / len
        this.x += nx * PLAYER_SPEED * dt
        this.y += ny * PLAYER_SPEED * dt
        this.x = Math.max(PLAYER_RADIUS, Math.min(ROOM_WIDTH - PLAYER_RADIUS, this.x))
        this.y = Math.max(PLAYER_RADIUS, Math.min(ROOM_HEIGHT - PLAYER_RADIUS, this.y))
      }
    } else if (this.state === 'walking') {
      this.tryTransition('MOVE_END')
    }
  }

  isNearTable(tableX: number, tableY: number, tableW: number, tableH: number, radius: number): boolean {
    const cx = tableX + tableW / 2
    const cy = tableY + tableH / 2
    const dx = this.x - cx
    const dy = this.y - cy
    return Math.sqrt(dx * dx + dy * dy) < radius + Math.max(tableW, tableH) / 2
  }
}
