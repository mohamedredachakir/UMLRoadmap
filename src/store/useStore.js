import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import umlData from '../data/umlData.json'

const useStore = create(
  persist(
    (set, get) => ({
      // Theme
      theme: 'dark',
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      
      // Language
      language: 'en',
      setLanguage: (lang) => set({ language: lang }),
      
      // Progress tracking
      progress: {},
      
      setNodeStatus: (nodeId, status) => set((state) => ({
        progress: {
          ...state.progress,
          [nodeId]: status
        }
      })),
      
      getNodeStatus: (nodeId) => get().progress[nodeId] || 'pending',
      
      resetProgress: () => set({ progress: {} }),
      
      // Stats
      getStats: () => {
        const progress = get().progress
        const nodes = umlData.nodes
        const completed = Object.values(progress).filter(s => s === 'completed').length
        const inProgress = Object.values(progress).filter(s => s === 'in_progress').length
        const skipped = Object.values(progress).filter(s => s === 'skipped').length
        const total = nodes.length
        return { completed, inProgress, skipped, total, percentage: Math.round((completed / total) * 100) }
      },
      
      // Selected node for modal
      selectedNode: null,
      setSelectedNode: (node) => set({ selectedNode: node }),
      
      // Search
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      // Filter
      activeLevel: null,
      setActiveLevel: (level) => set({ activeLevel: level }),
      
      activeCategory: null,
      setActiveCategory: (category) => set({ activeCategory: category }),
      
      // Diagram modal
      diagramModalOpen: false,
      setDiagramModalOpen: (open) => set({ diagramModalOpen: open }),
      diagramModalContent: null,
      setDiagramModalContent: (content) => set({ diagramModalContent: content }),
      
      // Zoom/Pan
      zoom: 1,
      setZoom: (zoom) => set({ zoom }),
      
      // Mermaid examples
      mermaidCode: 'classDiagram\nclass Animal {\n  +String name\n  +makeSound()\n}\nclass Dog {\n  +bark()\n}\nDog --|> Animal',
      setMermaidCode: (code) => set({ mermaidCode: code }),
      
      // Expand roadmap nodes
      expandedNodes: {},
      toggleExpanded: (nodeId) => set((state) => ({
        expandedNodes: {
          ...state.expandedNodes,
          [nodeId]: !state.expandedNodes[nodeId]
        }
      })),
      
      // Mobile menu
      mobileMenuOpen: false,
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
      
      // Data
      data: umlData,
      
      // Get filtered nodes
      getFilteredNodes: () => {
        const { searchQuery, activeLevel, activeCategory, language } = get()
        let nodes = [...umlData.nodes]
        
        const getLocalized = (obj, field) => {
          if (language === 'ar' && obj[`${field}_ar`]) return obj[`${field}_ar`]
          if (language === 'fr' && obj[`${field}_fr`]) return obj[`${field}_fr`]
          return obj[field]
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase()
          nodes = nodes.filter(n => {
            const label = getLocalized(n, 'label') || ''
            const desc = getLocalized(n, 'description') || ''
            return label.toLowerCase().includes(query) || desc.toLowerCase().includes(query)
          })
        }
        
        if (activeLevel) {
          nodes = nodes.filter(n => n.level === activeLevel)
        }
        
        if (activeCategory === 'structure') {
          nodes = nodes.filter(n => n.type === 'diagram' && umlData.diagramTypes.structure.find(d => d.id === n.id))
        } else if (activeCategory === 'behavior') {
          nodes = nodes.filter(n => n.type === 'diagram' && umlData.diagramTypes.behavior.find(d => d.id === n.id))
        }
        
        return nodes
      }
    }),
    {
      name: 'uml-roadmap-storage',
      partialize: (state) => ({
        progress: state.progress,
        theme: state.theme,
        language: state.language,
        expandedNodes: state.expandedNodes
      })
    }
  )
)

export default useStore