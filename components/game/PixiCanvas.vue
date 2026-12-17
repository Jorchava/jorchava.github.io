<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Application } from 'pixi.js'

const props = defineProps<{
  onAppReady?: (app: Application) => void | Promise<void>
}>()

const container = ref<HTMLDivElement>()
let app: Application | null = null

onMounted(async () => {
  app = new Application()

  await app.init({
    resizeTo: container.value,
    background: 0x1a1a2e,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  })

  container.value?.appendChild(app.canvas)

  if (props.onAppReady) {
    await props.onAppReady(app)
  }
})

onUnmounted(() => {
  if (app) {
    app.destroy(true)
    app = null
  }
})
</script>

<template>
  <div ref="container" class="pixi-canvas" />
</template>

<style scoped lang="scss">
.pixi-canvas {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  canvas {
    display: block;
    max-width: 100%;
    max-height: 100%;
  }
}
</style>
