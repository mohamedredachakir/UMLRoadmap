import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Mermaid
vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: '<svg></svg>' }),
  },
}))

// Mock React Flow
vi.mock('@xyflow/react', () => ({
  ReactFlow: ({ children }) => <div>{children}</div>,
  Background: () => null,
  Controls: () => null,
  MiniMap: () => null,
  useNodesState: (initial) => [initial, vi.fn(), vi.fn()],
  useEdgesState: (initial) => [initial, vi.fn(), vi.fn()],
  MarkerType: { ArrowClosed: 'arrowclosed' },
  Position: { Left: 'left', Right: 'right' },
  Handle: () => null,
}))
