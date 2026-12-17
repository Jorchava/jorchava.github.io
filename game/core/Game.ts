import { SceneManager } from './SceneManager'
import { InputManager } from '../input/InputManager'

export type GameState = 'idle' | 'writing'

export interface GameCallbacks {
  onStateChange?: (state: GameState) => void
}

export class Game {
  private sceneManager: SceneManager | null = null
  private callbacks: GameCallbacks = {}

  setCallbacks(cbs: GameCallbacks) {
    this.callbacks = cbs
  }

  async init(app: unknown) {
    this.sceneManager = new SceneManager(app)
    InputManager.init()
    await this.sceneManager.start('contact')
  }

  endWriting() {
    this.callbacks.onStateChange?.('idle')
  }

  resize(width: number, height: number) {
    this.sceneManager?.resize(width, height)
  }

  destroy() {
    InputManager.destroy()
    this.sceneManager?.destroy()
    this.sceneManager = null
  }
}
