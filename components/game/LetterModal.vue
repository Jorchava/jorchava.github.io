<script setup lang="ts">
import { ref } from 'vue'
import { createLocalMessageSubmissionService } from '~/game/services/MessageSubmissionService'
import type { SubmissionResult } from '~/game/services/MessageSubmissionService'

const emit = defineEmits<{
  close: []
}>()

const message = ref('')
const result = ref<SubmissionResult | null>(null)
const submitting = ref(false)

const service = createLocalMessageSubmissionService()

async function handleSubmit() {
  submitting.value = true
  result.value = null
  try {
    const res = await service.submit({
      persona: 'developer',
      name: 'Visitor',
      email: 'visitor@example.com',
      message: message.value,
    })
    result.value = res
    if (res.ok) {
      setTimeout(() => emit('close'), 2000)
    }
  } catch {
    result.value = { ok: false, reason: 'Something went wrong. Please try again.' }
  } finally {
    submitting.value = false
  }
}

function handleClose() {
  emit('close')
}
</script>

<template>
  <div
    class="modal-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="Write your letter"
    @click.self="handleClose"
    @keydown.escape="handleClose"
  >
    <div class="modal">
      <h2 class="modal-title">Write Your Letter</h2>

      <p class="modal-persona">Sending as: Developer</p>

      <label class="field" for="letter-message">
        Your message
        <textarea
          id="letter-message"
          v-model="message"
          class="textarea"
          rows="6"
          placeholder="Type your message here..."
          :disabled="submitting || !!result"
        />
      </label>

      <div v-if="result" class="result">
        <p v-if="result.ok" class="result-success">
          Your letter has been sent!
        </p>
        <p v-else class="result-error">
          {{ result.reason }}
        </p>
      </div>

      <div class="actions">
        <button
          v-if="!result"
          type="button"
          class="btn btn-secondary"
          :disabled="submitting"
          @click="handleClose"
        >
          Cancel
        </button>
        <button
          v-if="!result"
          type="button"
          class="btn btn-primary"
          :disabled="submitting || !message.trim()"
          @click="handleSubmit"
        >
          {{ submitting ? 'Sending...' : 'Send Letter' }}
        </button>
        <button
          v-else
          type="button"
          class="btn btn-primary"
          @click="handleClose"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: var(--color-surface, #1e1e2e);
  color: var(--color-text, #e0e0e0);
  border-radius: 8px;
  padding: 1.5rem;
  width: 90%;
  max-width: 480px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.modal-title {
  margin: 0 0 0.25rem;
  font-size: 1.25rem;
}

.modal-persona {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  opacity: 0.7;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  font-size: 0.875rem;
}

.textarea {
  resize: vertical;
  min-height: 120px;
  padding: 0.5rem;
  border: 1px solid var(--color-border, #444);
  border-radius: 4px;
  background: var(--color-bg, #2a2a3e);
  color: var(--color-text, #e0e0e0);
  font-family: inherit;
  font-size: 0.875rem;

  &:focus-visible {
    outline: 2px solid var(--color-secondary, #4fc3f7);
    outline-offset: 1px;
  }

  &:disabled {
    opacity: 0.5;
  }
}

.result {
  margin-top: 0.75rem;
}

.result-success {
  color: #4caf50;
  font-weight: 600;
}

.result-error {
  color: #f44336;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  transition: opacity 0.15s;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--color-secondary, #4fc3f7);
    outline-offset: 2px;
  }
}

.btn-primary {
  background: var(--color-secondary, #4fc3f7);
  color: #000;
}

.btn-secondary {
  background: var(--color-border, #444);
  color: var(--color-text, #e0e0e0);
}
</style>
