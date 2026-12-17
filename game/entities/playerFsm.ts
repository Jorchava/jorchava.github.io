export type PlayerState = 'idle' | 'walking' | 'writing'

export type PlayerEventType = 'MOVE_START' | 'MOVE_END' | 'INTERACT' | 'CANCEL' | 'CONFIRM'

export interface PlayerTransition {
  from: PlayerState
  event: PlayerEventType
  to: PlayerState
}

const TRANSITIONS: PlayerTransition[] = [
  { from: 'idle', event: 'MOVE_START', to: 'walking' },
  { from: 'walking', event: 'MOVE_END', to: 'idle' },
  { from: 'walking', event: 'INTERACT', to: 'writing' },
  { from: 'writing', event: 'CANCEL', to: 'idle' },
  { from: 'writing', event: 'CONFIRM', to: 'idle' },
]

export function canTransition(state: PlayerState, event: PlayerEventType): boolean {
  return TRANSITIONS.some((t) => t.from === state && t.event === event)
}

export function transition(state: PlayerState, event: PlayerEventType): PlayerState | null {
  const found = TRANSITIONS.find((t) => t.from === state && t.event === event)
  return found ? found.to : null
}
