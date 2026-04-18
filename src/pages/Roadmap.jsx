import { useState, useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ReactFlow, 
  Background, 
  Controls, 
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { 
  X, CheckCircle, Circle, Clock, ChevronRight, 
  Eye, ArrowLeft, Filter, Layers, GitBranch
} from 'lucide-react'
import useStore from '../store/useStore'

const levelColors = {
  beginner: { bg: '#22c55e', light: '#dcfce7', dark: '#166534' },
  intermediate: { bg: '#f59e0b', light: '#fef3c7', dark: '#92400e' },
  advanced: { bg: '#ef4444', light: '#fee2e2', dark: '#991b1b' }
}

function RoadmapNode({ data, selected }) {
  const { onNodeClick, language } = data
  const colors = levelColors[data.level] || levelColors.beginner

  const getLocalized = (obj, field) => {
    if (language === 'ar' && obj[`${field}_ar`]) return obj[`${field}_ar`]
    if (language === 'fr' && obj[`${field}_fr`]) return obj[`${field}_fr`]
    return obj[field]
  }
  
  return (
    <div 
      className={`px-4 py-3 rounded-xl min-w-[180px] cursor-pointer transition-all ${
        selected 
          ? 'ring-2 ring-primary-500 shadow-lg shadow-primary-500/30' 
          : 'hover:ring-2 hover:ring-primary-300 shadow-md'
      } ${data.status === 'completed' ? 'bg-green-50 dark:bg-green-900/20' : 'bg-white dark:bg-slate-800'}`}
      style={{ 
        borderLeft: `4px solid ${colors.bg}`,
        backgroundColor: data.status === 'completed' ? colors.light : undefined,
        borderColor: data.status === 'completed' ? '#22c55e' : undefined
      }}
      onClick={(e) => {
        e.stopPropagation()
        onNodeClick?.(data)
      }}
    >
      <Handle type="target" position={language === 'ar' ? Position.Right : Position.Left} className="!bg-slate-400" />
      
      <div className="flex items-start gap-2">
        {data.status === 'completed' && (
          <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
        )}
        {data.status === 'in_progress' && (
          <Clock className="w-4 h-4 text-amber-500 mt-1 flex-shrink-0 animate-pulse" />
        )}
        {data.status === 'pending' && (
          <Circle className="w-4 h-4 text-slate-300 mt-1 flex-shrink-0" />
        )}
        
        <div className="flex-1 min-w-0">
          <div 
            className={`text-sm font-semibold text-slate-800 dark:text-white truncate ${language === 'ar' ? 'text-right' : ''}`}
            style={{ color: data.status === 'completed' ? '#16a34a' : undefined }}
          >
            {getLocalized(data, 'label')}
          </div>
          <div className={`text-xs text-slate-500 mt-1 truncate ${language === 'ar' ? 'text-right' : ''}`}>
            {data.type === 'diagram' ? data.diagramType : data.level}
          </div>
        </div>
      </div>
      
      <Handle type="source" position={language === 'ar' ? Position.Left : Position.Right} className="!bg-slate-400" />
    </div>
  )
}

const nodeTypes = {
  roadmap: RoadmapNode
}

function Roadmap() {
  const { category } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { 
    data, 
    getNodeStatus, 
    setNodeStatus,
    selectedNode, 
    setSelectedNode,
    setActiveLevel,
    activeLevel,
    language
  } = useStore()
  
  const [showModal, setShowModal] = useState(false)

  const getLocalized = (obj, field) => {
    if (language === 'ar' && obj[`${field}_ar`]) return obj[`${field}_ar`]
    if (language === 'fr' && obj[`${field}_fr`]) return obj[`${field}_fr`]
    return obj[field]
  }
  
  const initialNodes = useMemo(() => {
    const nodes = data.nodes.map((node, index) => {
      const status = getNodeStatus(node.id)
      
      let x = 0
      let y = index * 80 - (data.nodes.length * 40)
      
      if (category === 'structure') {
        const structDiagram = data.diagramTypes.structure.find(d => d.id === node.id)
        if (!structDiagram) return null
      } else if (category === 'behavior') {
        const behaviorDiagram = data.diagramTypes.behavior.find(d => d.id === node.id)
        if (!behaviorDiagram) return null
      }
      
      if (node.level === 'beginner') x = 50
      else if (node.level === 'intermediate') x = 300
      else if (node.level === 'advanced') x = 550
      
      if (node.type === 'concept') x = 50
      if (node.parent) {
        const parentNode = data.nodes.find(n => n.id === node.parent)
        if (parentNode) {
          const parentIndex = data.nodes.indexOf(parentNode)
          y = parentIndex * 80 - (data.nodes.length * 40) + 60
        }
      }
      
      return {
        id: node.id,
        type: 'roadmap',
        position: { x, y },
        data: { 
          ...node, 
          status,
          language,
          onNodeClick: handleNodeClick 
        }
      }
    }).filter(Boolean)
    
    return nodes
  }, [data, category, getNodeStatus, language])
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  
  function handleNodeClick(node) {
    setSelectedNode(node)
    setShowModal(true)
  }
  
  function handleStatusChange(status) {
    if (selectedNode) {
      setNodeStatus(selectedNode.id, status)
      setNodes((nds) => 
        nds.map((n) => 
          n.id === selectedNode.id 
            ? { ...n, data: { ...n.data, status } }
            : n
        )
      )
    }
  }
  
  const categories = [
    { id: null, label: t('roadmap.all'), icon: Layers },
    { id: 'structure', label: t('roadmap.structural'), icon: Layers },
    { id: 'behavior', label: t('roadmap.behavioral'), icon: GitBranch },
  ]
  
  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/')}
              className={`p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 ${language === 'ar' ? 'rotate-180' : ''}`}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className={language === 'ar' ? 'text-right' : ''}>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                {category === 'structure' ? t('docs.structural') : 
                 category === 'behavior' ? t('docs.behavioral') : 
                 t('roadmap.title')}
              </h1>
              <p className="text-sm text-slate-500">
                {t('roadmap.subtitle')}
              </p>
            </div>
          </div>
          
          {/* Level Filters */}
          <div className="flex items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id || 'all'}
                onClick={() => navigate(cat.id ? `/roadmap/${cat.id}` : '/roadmap')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  (category === cat.id) || (!category && !cat.id)
                    ? 'bg-primary-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* Level Legend */}
        <div className="max-w-7xl mx-auto mt-4 flex items-center gap-4">
          {Object.entries(levelColors).map(([level, colors]) => (
            <button
              key={level}
              onClick={() => setActiveLevel(activeLevel === level ? null : level)}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                activeLevel === level 
                  ? 'bg-slate-200 dark:bg-slate-700'
                  : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: colors.bg }}
              />
              <span className="capitalize text-slate-600 dark:text-slate-300">{t(`roadmap.${level}`)}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* React Flow Canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => handleNodeClick(node.data)}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.3}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#e2e8f0" gap={20} size={1} className="dark:stroke-slate-700" />
          <Controls 
            className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg shadow-md"
            showInteractive={false}
          />
        </ReactFlow>
      </div>
      
      {/* Node Detail Modal */}
      <AnimatePresence>
        {showModal && selectedNode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between p-6 border-b border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: levelColors[selectedNode.level]?.light }}
                  >
                    <span 
                      className="text-lg font-bold"
                      style={{ color: levelColors[selectedNode.level]?.bg }}
                    >
                      {getLocalized(selectedNode, 'label').charAt(0)}
                    </span>
                  </div>
                  <div className={language === 'ar' ? 'text-right' : ''}>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                      {getLocalized(selectedNode, 'label')}
                    </h2>
                    <p className="text-sm text-slate-500 capitalize">
                      {t(`roadmap.${selectedNode.level}`)} • {selectedNode.type}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              
              {/* Content */}
              <div className="p-6 overflow-y-auto max-h-[50vh]">
                <p className={`text-slate-600 dark:text-slate-300 mb-6 ${language === 'ar' ? 'text-right' : ''}`}>
                  {getLocalized(selectedNode, 'description') || getLocalized(selectedNode.content || {}, 'purpose')}
                </p>
                
                {selectedNode.content && (
                  <div className="space-y-4">
                    {selectedNode.content.elements && (
                      <div>
                        <h3 className={`font-semibold text-slate-800 dark:text-white mb-2 ${language === 'ar' ? 'text-right' : ''}`}>{t('roadmap.keyElements')}</h3>
                        <div className={`flex flex-wrap gap-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                          {selectedNode.content.elements.map((el, i) => (
                            <span 
                              key={i}
                              className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-sm text-slate-600 dark:text-slate-200"
                            >
                              {el}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Actions */}
              <div className={`p-6 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-3 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                <div className="flex gap-2 flex-1">
                  {['pending', 'in_progress', 'completed', 'skipped'].map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(status)}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedNode.status === status
                          ? 'bg-primary-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                      }`}
                    >
                      <span className="capitalize">{t(`roadmap.status.${status}`)}</span>
                    </button>
                  ))}
                </div>
                
                {selectedNode.type === 'diagram' && (
                  <button
                    onClick={() => {
                      navigate(`/diagram/${selectedNode.id}`)
                      setShowModal(false)
                    }}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    {t('roadmap.viewDetails')}
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Roadmap