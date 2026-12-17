<script setup lang="ts">
import { ref } from 'vue'
import type { Application } from 'pixi.js'
import { Game } from '~/game/core/Game'
import type { GameState } from '~/game/core/Game'

const gameState = ref<GameState>('idle')
const showLetterModal = ref(false)

let game: Game | null = null

async function onAppReady(app: Application) {
  game = new Game()
  game.setCallbacks({
    onStateChange(state) {
      gameState.value = state
      if (state === 'writing') {
        showLetterModal.value = true
      }
    },
  })
  await game.init(app)
}

function handleModalClose() {
  showLetterModal.value = false
  game?.endWriting()
}
</script>

<template>
  <div class="contact-world">
    <PixiCanvas :on-app-ready="onAppReady" />
    <LetterModal v-if="showLetterModal" @close="handleModalClose" />
  </div>
</template>

<style scoped lang="scss">
.contact-world {
  width: 100%;
  height: 100%;
  min-height: 600px;
  position: relative;
}
</style>
