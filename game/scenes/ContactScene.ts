import { Container, Graphics, type Application } from 'pixi.js'
import { InputManager } from '../input/InputManager'
import { Player } from '../entities/Player'
import {
  ROOM_WIDTH,
  ROOM_HEIGHT,
  TABLE_X,
  TABLE_Y,
  TABLE_WIDTH,
  TABLE_HEIGHT,
  INTERACTION_RADIUS,
} from '../config/gameConfig'

export interface ContactSceneCallbacks {
  onWritingRequest?: () => void
}

export class ContactScene {
  private app: Application | null = null
  private container: Container = new Container()
  private player: Player = new Player(ROOM_WIDTH / 2, ROOM_HEIGHT / 2)
  private playerGfx: Graphics = new Graphics()
  private roomGfx: Graphics = new Graphics()
  private tableGfx: Graphics = new Graphics()
  private callbacks: ContactSceneCallbacks = {}
  private interactionText: Graphics | null = null
  private wasNearTable = false
  private lastInteractKey = false
  private boundUpdate: () => void

  constructor() {
    this.boundUpdate = this.update.bind(this)
  }

  setCallbacks(cbs: ContactSceneCallbacks) {
    this.callbacks = cbs
  }

  async init(app: unknown) {
    const pixiApp = app as Application
    this.app = pixiApp
    this.drawRoom()
    this.drawTable()
    this.drawPlayer()
    this.container.addChild(this.roomGfx, this.tableGfx, this.playerGfx)
    pixiApp.stage.addChild(this.container)
    pixiApp.ticker.add(this.boundUpdate)
  }

  private drawRoom() {
    const g = this.roomGfx
    g.clear()
    g.rect(0, 0, ROOM_WIDTH, ROOM_HEIGHT).fill({ color: 0x2a2a3e })
    g.rect(0, 0, ROOM_WIDTH, ROOM_HEIGHT).stroke({ width: 4, color: 0x4a4a6e })
  }

  private drawTable() {
    const g = this.tableGfx
    g.clear()
    g.rect(TABLE_X, TABLE_Y, TABLE_WIDTH, TABLE_HEIGHT).fill({ color: 0x8b5e3c })
    g.rect(TABLE_X, TABLE_Y, TABLE_WIDTH, TABLE_HEIGHT).stroke({ width: 2, color: 0x6b3e1c })
  }

  private drawPlayer() {
    const g = this.playerGfx
    g.clear()
    g.circle(0, 0, 16).fill({ color: 0x4fc3f7 })
    g.circle(0, 0, 16).stroke({ width: 2, color: 0x2b9fd4 })
  }

  private drawInteractionPrompt(x: number, y: number) {
    if (this.interactionText) {
      this.container.removeChild(this.interactionText)
      this.interactionText.destroy()
    }
    const g = new Graphics()
    g.circle(0, 0, 8).fill({ color: 0xffd54f })
    g.position.set(x, y - 30)
    this.interactionText = g
    this.container.addChild(g)
  }

  private clearInteractionPrompt() {
    if (this.interactionText) {
      this.container.removeChild(this.interactionText)
      this.interactionText.destroy()
      this.interactionText = null
    }
  }

  private update() {
    if (!this.app) return
    const input = InputManager.getState()
    const dt = this.app.ticker.deltaMS / 1000

    this.player.update(dt, input)

    this.playerGfx.position.set(this.player.x, this.player.y)

    const nearTable = this.player.isNearTable(
      TABLE_X, TABLE_Y, TABLE_WIDTH, TABLE_HEIGHT, INTERACTION_RADIUS,
    )

    if (nearTable && this.player.state !== 'writing') {
      if (!this.wasNearTable) {
        this.drawInteractionPrompt(this.player.x, this.player.y)
      }
      const interactNow = input.interact
      if (interactNow && !this.lastInteractKey && this.player.state === 'walking') {
        this.player.tryTransition('INTERACT')
        this.clearInteractionPrompt()
        this.callbacks.onWritingRequest?.()
      }
      this.lastInteractKey = interactNow
    } else {
      if (this.wasNearTable) {
        this.clearInteractionPrompt()
      }
    }
    this.wasNearTable = nearTable
  }

  resize(_width: number, _height: number) {
  }

  destroy() {
    this.app?.ticker.remove(this.boundUpdate)
    this.container.removeFromParent()
    this.container.destroy({ children: true })
    this.app = null
  }
}
