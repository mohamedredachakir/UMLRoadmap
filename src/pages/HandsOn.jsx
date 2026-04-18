import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import mermaid from 'mermaid'
import { useTranslation } from 'react-i18next'
import { Play, Copy, Check, RefreshCw, ChevronDown, ExternalLink, Code } from 'lucide-react'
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
    tertiaryColor: '#1e293b',
    background: '#0f172a',
    mainBkg: '#1e293b',
    nodeBorder: '#334155',
    clusterBkg: '#1e293b',
    clusterBorder: '#334155',
    titleColor: '#f1f5f9',
    edgeLabelBackground: '#0f172a'
  }
})

const diagramTemplates = {
  class: {
    name: 'Class Diagram',
    code: `classDiagram
class Animal {
  +String name
  +int age
  +makeSound()
}
class Dog {
  +bark()
}
class Cat {
  +meow()
}
Dog --|> Animal
Cat --|> Animal`
  },
  sequence: {
    name: 'Sequence Diagram',
    code: `sequenceDiagram
participant User
participant System
participant Database
User->>System: Login Request
System->>Database: Validate Credentials
Database-->>System: User Data
System-->>User: Login Success`
  },
  activity: {
    name: 'Activity Diagram',
    code: `activityDiagram
start
:User Login;
if (Valid Credentials) then (yes)
  :Create Session;
  :Redirect to Dashboard;
else (no)
  :Show Error Message;
endif
stop`
  },
  state: {
    name: 'State Machine',
    code: `stateDiagram-v2
[*] --> Idle
Idle --> Processing: Start
Processing --> Complete: Done
Complete --> [*]`
  },
  useCase: {
    name: 'Use Case Diagram',
    code: `useCaseDiagram
actor User
actor Admin
usecase Login
usecase ViewDashboard
usecase ManageUsers
User --> Login
User --> ViewDashboard
Admin --> ManageUsers
ViewDashboard ..> Login : <<include>>`
  },
  component: {
    name: 'Component Diagram',
    code: `componentDiagram
component API {
  port 8080
}
component Service
component Database
API -> Service
Service -> Database : JDBC`
  },
  object: {
    name: 'Object Diagram',
    code: `objectDiagram
object user1 : User {
  name = "John"
  email = "john@example.com"
}
object order1 : Order {
  id = 1001
  total = 99.99
}
user1 -- order1 : places`
  },
  deployment: {
    name: 'Deployment Diagram',
    code: `deploymentDiagram
node AppServer
node DatabaseServer
artifact App.war
artifact DB script
AppServer -- App.war : deploys
AppServer -- DatabaseServer : connects`
  }
}

function HandsOn() {
  const { t } = useTranslation()
  const { mermaidCode, setMermaidCode, language } = useStore()
  const [diagram, setDiagram] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState('class')
  const [showTemplates, setShowTemplates] = useState(false)
  const containerRef = useRef(null)
  
  const renderDiagram = async () => {
    if (!mermaidCode.trim()) {
      setError('Please enter some Mermaid code')
      setDiagram(null)
      return
    }
    
    try {
      setError(null)
      const id = 'mermaid-diagram-' + Date.now()
      const { svg } = await mermaid.render(id, mermaidCode)
      setDiagram(svg)
    } catch (err) {
      setError(err.message || 'Failed to render diagram')
      setDiagram(null)
    }
  }
  
  useEffect(() => {
    renderDiagram()
  }, [])
  
  useEffect(() => {
    const container = containerRef.current
    if (container && diagram) {
      container.innerHTML = diagram
    }
  }, [diagram])
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(mermaidCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  const handleTemplateSelect = (key) => {
    setSelectedTemplate(key)
    setMermaidCode(diagramTemplates[key].code)
    setShowTemplates(false)
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold text-slate-800 dark:text-white mb-4">
          {t('handsOn.title')}
        </h1>
        <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          {t('handsOn.subtitle')}
        </p>
      </motion.div>
      
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Editor */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code className="w-5 h-5 text-primary-500" />
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
                {t('handsOn.editor')}
              </h2>
            </div>
            
            {/* Template Selector */}
            <div className="relative">
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors"
              >
                {t('handsOn.templates')}
                <ChevronDown className="w-4 h-4" />
              </button>
              
              {showTemplates && (
                <div className={`absolute ${language === 'ar' ? 'left-0' : 'right-0'} mt-2 w-48 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-10`}>
                  {Object.entries(diagramTemplates).map(([key, template]) => (
                    <button
                      key={key}
                      onClick={() => handleTemplateSelect(key)}
                      className={`w-full px-4 py-2 ${language === 'ar' ? 'text-right' : 'text-left'} text-sm hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300`}
                    >
                      {template.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="relative">
            <textarea
              value={mermaidCode}
              onChange={(e) => setMermaidCode(e.target.value)}
              placeholder="Enter Mermaid diagram code..."
              className={`w-full h-96 p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 ${language === 'ar' ? 'text-right' : 'text-left'}`}
              spellCheck={false}
              dir="ltr"
            />
            
            <button
              onClick={handleCopy}
              className={`absolute top-4 ${language === 'ar' ? 'left-4' : 'right-4'} p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors`}
              title={t('handsOn.copy')}
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={renderDiagram}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              {t('handsOn.render')}
            </button>
            
            <button
              onClick={() => setMermaidCode(diagramTemplates[selectedTemplate].code)}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            
            <a
              href="https://mermaid.js.org/intro/"
              target="_blank"
              rel="noopener"
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              {t('handsOn.docs')}
            </a>
          </div>
          
          {/* Diagram Examples */}
          <div className="card p-4">
            <h3 className="font-semibold text-slate-800 dark:text-white mb-3">{t('handsOn.examples')}</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(diagramTemplates).map(([key, template]) => (
                <button
                  key={key}
                  onClick={() => handleTemplateSelect(key)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedTemplate === key
                      ? 'bg-primary-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {template.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Preview */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Play className="w-5 h-5 text-green-500" />
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
              {t('handsOn.preview')}
            </h2>
          </div>
          
          <div className="card p-4 min-h-[500px] flex items-center justify-center bg-slate-900 dark:bg-slate-950">
            {diagram ? (
              <div 
                ref={containerRef}
                className="w-full overflow-auto"
                dangerouslySetInnerHTML={{ __html: diagram }}
              />
            ) : (
              <div className="text-center text-slate-500">
                <Code className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Enter code and click Render to preview</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default HandsOn