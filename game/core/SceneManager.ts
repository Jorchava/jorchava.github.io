import { ContactScene } from '../scenes/ContactScene'

export class SceneManager {
  private app: unknown
  private currentScene: ContactScene | null = null

  constructor(app: unknown) {
    this.app = app
  }

  async start(name: string) {
    if (this.currentScene) {
      this.currentScene.destroy()
    }
    if (name === 'contact') {
      const scene = new ContactScene()
      await scene.init(this.app)
      this.currentScene = scene
    }
  }

  resize(width: number, height: number) {
    this.currentScene?.resize(width, height)
  }

  destroy() {
    this.currentScene?.destroy()
    this.currentScene = null
  }
}
