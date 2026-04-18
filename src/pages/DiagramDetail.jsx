import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import mermaid from 'mermaid'
import { useTranslation } from 'react-i18next'
import { 
  ArrowLeft, ExternalLink, CheckCircle, Circle, Clock, 
  Copy, Check, ChevronRight, BookOpen, Code, Play, X
} from 'lucide-react'
import useStore from '../store/useStore'

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  themeVariables: {
    primaryColor: '#0ea5e9',
    primaryTextColor: '#fff',
    primaryBorderColor: '#0284c7',
    lineColor: '#64748b',
    secondaryColor: '#9333ea',
    background: '#0f172a',
    mainBkg: '#1e293b',
    nodeBorder: '#334155',
    titleColor: '#f1f5f9'
  }
})

const levelColors = {
  beginner: { bg: '#22c55e', light: '#dcfce7', text: '#16a34a' },
  intermediate: { bg: '#f59e0b', light: '#fef3c7', text: '#d97706' },
  advanced: { bg: '#ef4444', light: '#fee2e2', text: '#dc2626' }
}

function DiagramDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { data, getNodeStatus, setNodeStatus, language } = useStore()
  const [diagram, setDiagram] = useState(null)
  const [copied, setCopied] = useState(false)
  const containerRef = useRef(null)

  const getLocalized = (obj, field) => {
    if (language === 'ar' && obj[`${field}_ar`]) return obj[`${field}_ar`]
    if (language === 'fr' && obj[`${field}_fr`]) return obj[`${field}_fr`]
    return obj[field]
  }
  
  const diagramData = [
    ...data.diagramTypes.structure,
    ...data.diagramTypes.behavior
  ].find(d => d.id === id)
  
  const nodeStatus = getNodeStatus(id)
  
  const renderDiagram = async (code) => {
    if (!code) return
    try {
      const uniqueId = `diagram-${id}-${Date.now()}`
      const { svg } = await mermaid.render(uniqueId, code)
      setDiagram(svg)
    } catch (err) {
      console.error('Mermaid render error:', err)
    }
  }
  
  useEffect(() => {
    if (diagramData?.example) {
      renderDiagram(diagramData.example)
    }
  }, [diagramData?.example])
  
  useEffect(() => {
    if (containerRef.current && diagram) {
      containerRef.current.innerHTML = diagram
    }
  }, [diagram])
  
  if (!diagramData) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
          Diagram not found
        </h1>
        <Link to="/docs" className="btn-primary">
          Back to Documentation
        </Link>
      </div>
    )
  }
  
  const colors = levelColors[diagramData.level] || levelColors.beginner
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(diagramData.example || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  const handleStatusChange = (status) => {
    setNodeStatus(id, status)
  }
  
  const relatedDiagrams = [
    ...data.diagramTypes.structure,
    ...data.diagramTypes.behavior
  ].filter(d => d.id !== id)
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-primary-500 mb-4"
        >
          <ArrowLeft className={`w-4 h-4 ${language === 'ar' ? 'rotate-180' : ''}`} />
          {t('roadmap.all')}
        </button>
        
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className={language === 'ar' ? 'text-right' : ''}>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
                {getLocalized(diagramData, 'name')}
              </h1>
              <span 
                className="px-3 py-1 rounded-full text-sm font-medium capitalize"
                style={{ backgroundColor: colors.light, color: colors.text }}
              >
                {t(`roadmap.${diagramData.level}`)}
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl">
              {getLocalized(diagramData, 'purpose')}
            </p>
            <p className="text-sm text-slate-500 mt-2">
              Spec Reference: {diagramData.specRef}
            </p>
          </div>
          
          {/* Progress Actions */}
          <div className="flex flex-wrap gap-2">
            {['pending', 'in_progress', 'completed', 'skipped'].map((status) => (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  nodeStatus === status
                    ? 'bg-primary-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t(`roadmap.status.${status}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Preview */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
                {t('handsOn.preview')}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 text-sm"
                >
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  {t('handsOn.copy')}
                </button>
                <Link
                  to="/hands-on"
                  className="flex items-center gap-2 px-3 py-1 rounded-lg bg-primary-500 text-white hover:bg-primary-600 text-sm"
                >
                  <Play className="w-4 h-4" />
                  {t('handsOn.editor')}
                </Link>
              </div>
            </div>
            
            <div className="bg-slate-900 dark:bg-slate-950 rounded-xl p-4 min-h-[300px] flex items-center justify-center">
              {diagram ? (
                <div 
                  ref={containerRef}
                  className="w-full overflow-auto"
                  dangerouslySetInnerHTML={{ __html: diagram }}
                  dir="ltr"
                />
              ) : (
                <p className="text-slate-500">Rendering diagram...</p>
              )}
            </div>
          </div>
          
          {/* Key Elements */}
          <div className="card p-6">
            <h2 className={`text-lg font-semibold text-slate-800 dark:text-white mb-4 ${language === 'ar' ? 'text-right' : ''}`}>
              {t('roadmap.keyElements')}
            </h2>
            <div className={`flex flex-wrap gap-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
              {diagramData.keyNotations?.map((notation, index) => (
                <span
                  key={index}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  {notation}
                </span>
              ))}
            </div>
          </div>
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Links */}
          <div className="card p-4">
            <h3 className={`font-semibold text-slate-800 dark:text-white mb-3 ${language === 'ar' ? 'text-right' : ''}`}>{t('handsOn.external')}</h3>
            <div className="space-y-2">
              <a
                href="https://uml-two.vercel.app/"
                target="_blank"
                rel="noopener"
                className={`flex items-center justify-between p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 ${language === 'ar' ? 'flex-row-reverse' : ''}`}
              >
                <span className="text-sm text-slate-600 dark:text-slate-300">UML 2.5 Guide</span>
                <ExternalLink className={`w-4 h-4 text-slate-400 ${language === 'ar' ? 'rotate-180' : ''}`} />
              </a>
            </div>
          </div>
          
          {/* Related Diagrams */}
          <div className="card p-4">
            <h3 className={`font-semibold text-slate-800 dark:text-white mb-3 ${language === 'ar' ? 'text-right' : ''}`}>Related Diagrams</h3>
            <div className="space-y-2">
              {relatedDiagrams.slice(0, 5).map((related) => (
                <Link
                  key={related.id}
                  to={`/diagram/${related.id}`}
                  className={`flex items-center justify-between p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 ${language === 'ar' ? 'flex-row-reverse' : ''}`}
                >
                  <span className="text-sm text-slate-600 dark:text-slate-300">{getLocalized(related, 'name')}</span>
                  <ChevronRight className={`w-4 h-4 text-slate-400 ${language === 'ar' ? 'rotate-180' : ''}`} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiagramDetail