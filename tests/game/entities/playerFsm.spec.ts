import { describe, expect, it } from 'vitest'
import {
  transition,
  canTransition,
} from '~/game/entities/playerFsm'

describe('Player FSM', () => {
  describe('idle state', () => {
    it('transitions to walking on MOVE_START', () => {
      expect(transition('idle', 'MOVE_START')).toBe('walking')
    })

    it('does not accept INTERACT', () => {
      expect(canTransition('idle', 'INTERACT')).toBe(false)
    })

    it('does not accept CANCEL', () => {
      expect(canTransition('idle', 'CANCEL')).toBe(false)
    })

    it('does not accept CONFIRM', () => {
      expect(canTransition('idle', 'CONFIRM')).toBe(false)
    })

    it('does not accept MOVE_END', () => {
      expect(canTransition('idle', 'MOVE_END')).toBe(false)
    })
  })

  describe('walking state', () => {
    it('transitions to idle on MOVE_END', () => {
      expect(transition('walking', 'MOVE_END')).toBe('idle')
    })

    it('transitions to writing on INTERACT', () => {
      expect(transition('walking', 'INTERACT')).toBe('writing')
    })

    it('does not accept MOVE_START', () => {
      expect(canTransition('walking', 'MOVE_START')).toBe(false)
    })

    it('does not accept CANCEL', () => {
      expect(canTransition('walking', 'CANCEL')).toBe(false)
    })
  })

  describe('writing state', () => {
    it('transitions to idle on CANCEL', () => {
      expect(transition('writing', 'CANCEL')).toBe('idle')
    })

    it('transitions to idle on CONFIRM', () => {
      expect(transition('writing', 'CONFIRM')).toBe('idle')
    })

    it('does not accept MOVE_START', () => {
      expect(canTransition('writing', 'MOVE_START')).toBe(false)
    })

    it('does not accept MOVE_END', () => {
      expect(canTransition('writing', 'MOVE_END')).toBe(false)
    })

    it('does not accept INTERACT', () => {
      expect(canTransition('writing', 'INTERACT')).toBe(false)
    })
  })

  describe('unknown transitions', () => {
    it('returns null for impossible transitions', () => {
      expect(transition('idle', 'INTERACT')).toBeNull()
      expect(transition('idle', 'MOVE_END')).toBeNull()
      expect(transition('writing', 'MOVE_START')).toBeNull()
    })
  })
})
