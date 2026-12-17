export type Persona = 'client' | 'recruiter' | 'developer'

export interface MessageSubmissionInput {
  persona: Persona
  name: string
  email: string
  phone?: string
  message: string
}

export type SubmissionResult =
  | { ok: true }
  | { ok: false; reason: string }

export interface MessageSubmissionService {
  submit(input: MessageSubmissionInput): Promise<SubmissionResult>
}

export function createLocalMessageSubmissionService(): MessageSubmissionService {
  return {
    async submit(input) {
      if (!input.name.trim()) {
        return { ok: false, reason: 'Name is required' }
      }
      if (!input.email.trim()) {
        return { ok: false, reason: 'Email is required' }
      }
      if (!input.message.trim()) {
        return { ok: false, reason: 'Message is required' }
      }
      return { ok: true }
    },
  }
}
