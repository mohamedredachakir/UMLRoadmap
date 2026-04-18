import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Search, ChevronDown, ChevronRight, BookOpen, Layers, GitBranch, ExternalLink, FileText, Loader2, Download } from 'lucide-react'
import useStore from '../store/useStore'
import umlData from '../data/umlData.json'
import { extractTextFromPDF } from '../utils/pdfParser'

function Documentation() {
  const { t } = useTranslation()
  const { searchQuery, setSearchQuery, language } = useStore()
  const [expandedSection, setExpandedSection] = useState('glossary')
  const [expandedTerm, setExpandedTerm] = useState(null)
  const [pdfContent, setPdfContent] = useState({ 'one.pdf': '', 'two.pdf': '' })
  const [loadingPdf, setLoadingPdf] = useState(null)

  const getLocalized = (obj, field) => {
    if (language === 'ar' && obj[`${field}_ar`]) return obj[`${field}_ar`]
    if (language === 'fr' && obj[`${field}_fr`]) return obj[`${field}_fr`]
    return obj[field]
  }
  
  const filteredGlossary = umlData.glossary.filter(term => {
    const termVal = getLocalized(term, 'term').toLowerCase()
    const defVal = getLocalized(term, 'definition').toLowerCase()
    const query = searchQuery.toLowerCase()
    return termVal.includes(query) || defVal.includes(query)
  })
  
  const sections = [
    { id: 'glossary', label: t('docs.glossary'), icon: BookOpen },
    { id: 'structure', label: t('docs.structural'), icon: Layers },
    { id: 'behavior', label: t('docs.behavioral'), icon: GitBranch },
    { id: 'pdfs', label: 'PDF Reference', icon: FileText },
  ]
  
  const handleLoadPdf = async (filename) => {
    if (pdfContent[filename]) return
    setLoadingPdf(filename)
    try {
      const text = await extractTextFromPDF(`/${filename}`)
      setPdfContent(prev => ({ ...prev, [filename]: text }))
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingPdf(null)
    }
  }
  
  const getDiagramByType = (type) => {
    return type === 'structure' ? umlData.diagramTypes.structure : umlData.diagramTypes.behavior
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold text-slate-800 dark:text-white mb-4">
          {t('docs.title')}
        </h1>
        <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          {t('docs.subtitle')}
        </p>
      </motion.div>
      
      {/* Search */}
      <div className="max-w-xl mx-auto mb-12">
        <div className="relative">
          <Search className={`absolute ${language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400`} />
          <input
            type="text"
            placeholder={t('docs.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full ${language === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-lg`}
          />
        </div>
      </div>
      
      {/* Tabs */}
      <div className="flex justify-center gap-2 mb-8 flex-wrap">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setExpandedSection(section.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors ${
              expandedSection === section.id
                ? 'bg-primary-500 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <section.icon className="w-5 h-5" />
            {section.label}
          </button>
        ))}
      </div>
      
      {/* Content */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="card p-4 sticky top-24">
            <h3 className="font-semibold text-slate-800 dark:text-white mb-4">
              {t('docs.quickNav')}
            </h3>
            
            {expandedSection === 'glossary' && (
              <div className="space-y-1 max-h-96 overflow-y-auto">
                {filteredGlossary.map((term) => (
                  <button
                    key={term.term}
                    onClick={() => setExpandedTerm(expandedTerm === term.term ? null : term.term)}
                    className={`w-full ${language === 'ar' ? 'text-right' : 'text-left'} px-3 py-2 rounded-lg text-sm transition-colors ${
                      expandedTerm === term.term
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {getLocalized(term, 'term')}
                  </button>
                ))}
              </div>
            )}
            
            {(expandedSection === 'structure' || expandedSection === 'behavior') && (
              <div className="space-y-1">
                {getDiagramByType(expandedSection).map((diagram) => (
                  <Link
                    key={diagram.id}
                    to={`/diagram/${diagram.id}`}
                    className={`block ${language === 'ar' ? 'text-right' : 'text-left'} px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300`}
                  >
                    {getLocalized(diagram, 'name')}
                  </Link>
                ))}
              </div>
            )}

            {expandedSection === 'pdfs' && (
              <div className="space-y-2">
                {['one.pdf', 'two.pdf'].map((filename) => (
                  <button
                    key={filename}
                    onClick={() => handleLoadPdf(filename)}
                    className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary-500" />
                      <span className="text-sm font-medium">{filename}</span>
                    </div>
                    {loadingPdf === filename ? (
                      <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                    ) : (
                      <ChevronRight className={`w-4 h-4 text-slate-400 ${language === 'ar' ? 'rotate-180' : ''}`} />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Glossary View */}
          {expandedSection === 'glossary' && (
            <div className="space-y-4">
              <AnimatePresence>
                {filteredGlossary.map((term, index) => (
                  <motion.div
                    key={term.term}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="card"
                  >
                    <button
                      onClick={() => setExpandedTerm(expandedTerm === term.term ? null : term.term)}
                      className="w-full text-left p-4 flex items-center justify-between"
                    >
                      <div className={language === 'ar' ? 'text-right' : ''}>
                        <h3 className="font-semibold text-slate-800 dark:text-white">
                          {getLocalized(term, 'term')}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                           {term.specRef}
                        </p>
                      </div>
                      {expandedTerm === term.term ? (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                       ) : (
                        <ChevronRight className={`w-5 h-5 text-slate-400 ${language === 'ar' ? 'rotate-180' : ''}`} />
                      )}
                    </button>
                    
                    <AnimatePresence>
                      {expandedTerm === term.term && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className={`px-4 pb-4 ${language === 'ar' ? 'text-right' : ''}`}
                        >
                          <p className="text-slate-600 dark:text-slate-300">
                            {getLocalized(term, 'definition')}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
          
          {/* Structure/Behavior Diagrams View */}
          {(expandedSection === 'structure' || expandedSection === 'behavior') && (
            <div className="grid sm:grid-cols-2 gap-4">
              {getDiagramByType(expandedSection).map((diagram, index) => (
                <motion.div
                  key={diagram.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    to={`/diagram/${diagram.id}`}
                    className="card card-hover p-6 block h-full"
                  >
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                      style={{ 
                        backgroundColor: diagram.level === 'beginner' ? '#dcfce7' : 
                                       diagram.level === 'intermediate' ? '#fef3c7' : '#fee2e2'
                      }}
                    >
                      <span 
                        className="text-lg font-bold"
                        style={{ 
                          color: diagram.level === 'beginner' ? '#16a34a' : 
                                 diagram.level === 'intermediate' ? '#d97706' : '#dc2626'
                        }}
                      >
                        {getLocalized(diagram, 'name').charAt(0)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-slate-800 dark:text-white mb-2">
                      {getLocalized(diagram, 'name')}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                      {getLocalized(diagram, 'purpose')}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500 capitalize px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-700">
                        {t(`roadmap.${diagram.level}`)}
                      </span>
                      <ExternalLink className={`w-4 h-4 text-slate-400 ${language === 'ar' ? 'rotate-180' : ''}`} />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* PDF View */}
          {expandedSection === 'pdfs' && (
            <div className="space-y-6">
              {Object.entries(pdfContent).map(([filename, text]) => (
                text && (
                  <motion.div
                    key={filename}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card overflow-hidden"
                  >
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary-500" />
                        {filename}
                      </h3>
                      <a href={`/${filename}`} download className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                        <Download className="w-4 h-4 text-slate-500" />
                      </a>
                    </div>
                    <div className="p-4 max-h-96 overflow-y-auto bg-slate-950 text-slate-300 font-mono text-xs whitespace-pre-wrap">
                      {text}
                    </div>
                  </motion.div>
                )
              ))}
              {!Object.values(pdfContent).some(t => t) && (
                <div className="text-center py-12 text-slate-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Select a PDF from the sidebar to extract and view its content.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Documentation