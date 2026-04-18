import { describe, it, expect, beforeEach } from 'vitest'
import useStore from './useStore'

describe('useStore', () => {
  beforeEach(() => {
    useStore.getState().resetProgress()
  })

  it('should have initial state', () => {
    const state = useStore.getState()
    expect(state.theme).toBe('dark')
    expect(state.language).toBe('en')
    expect(state.progress).toEqual({})
  })

  it('should toggle theme', () => {
    useStore.getState().toggleTheme()
    expect(useStore.getState().theme).toBe('light')
    useStore.getState().toggleTheme()
    expect(useStore.getState().theme).toBe('dark')
  })

  it('should set language', () => {
    useStore.getState().setLanguage('fr')
    expect(useStore.getState().language).toBe('fr')
  })

  it('should track progress', () => {
    useStore.getState().setNodeStatus('test-node', 'completed')
    expect(useStore.getState().getNodeStatus('test-node')).toBe('completed')
  })

  it('should calculate stats', () => {
    const store = useStore.getState()
    store.setNodeStatus('uml-basics', 'completed')
    const stats = useStore.getState().getStats()
    expect(stats.completed).toBe(1)
    expect(stats.total).toBeGreaterThan(0)
  })
})
