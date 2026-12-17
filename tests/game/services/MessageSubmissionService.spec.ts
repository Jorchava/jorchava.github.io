import { describe, expect, it } from 'vitest'
import { createLocalMessageSubmissionService } from '~/game/services/MessageSubmissionService'

describe('MessageSubmissionService (local)', () => {
  const service = createLocalMessageSubmissionService()

  const validInput = {
    persona: 'developer' as const,
    name: 'Test User',
    email: 'test@example.com',

    message: 'Hello, this is a test message.',
  }

  it('accepts valid input', async () => {
    const result = await service.submit(validInput)

    expect(result).toEqual({ ok: true })
  })

  it('accepts valid input without phone', async () => {
    const result = await service.submit(validInput)

    expect(result).toEqual({ ok: true })
  })

  it('rejects empty name', async () => {
    const result = await service.submit({ ...validInput, name: '' })

    expect(result).toEqual({ ok: false, reason: 'Name is required' })
  })

  it('rejects whitespace-only name', async () => {
    const result = await service.submit({ ...validInput, name: '   ' })

    expect(result).toEqual({ ok: false, reason: 'Name is required' })
  })

  it('rejects empty email', async () => {
    const result = await service.submit({ ...validInput, email: '' })

    expect(result).toEqual({ ok: false, reason: 'Email is required' })
  })

  it('rejects empty message', async () => {
    const result = await service.submit({ ...validInput, message: '' })

    expect(result).toEqual({ ok: false, reason: 'Message is required' })
  })

  it('rejects whitespace-only message', async () => {
    const result = await service.submit({ ...validInput, message: '   ' })

    expect(result).toEqual({ ok: false, reason: 'Message is required' })
  })
})
