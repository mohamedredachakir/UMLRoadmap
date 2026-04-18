import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Map, BookOpen, Code, CheckCircle, Layers, GitBranch, Play } from 'lucide-react'
import useStore from '../store/useStore'

function Home() {
  const { data, getStats, language } = useStore()
  const { t } = useTranslation()
  const stats = getStats()

  const getLocalized = (obj, field) => {
    if (language === 'ar' && obj[`${field}_ar`]) return obj[`${field}_ar`]
    if (language === 'fr' && obj[`${field}_fr`]) return obj[`${field}_fr`]
    return obj[field]
  }
  
  const features = [
    {
      icon: Map,
      title: t('home.features.roadmap'),
      description: t('home.subtitle'),
      link: '/roadmap',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: BookOpen,
      title: t('docs.title'),
      description: t('docs.subtitle'),
      link: '/docs',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Code,
      title: t('home.features.practice'),
      description: t('handsOn.subtitle'),
      link: '/hands-on',
      color: 'from-green-500 to-emerald-500'
    }
  ]
  
  const diagramCategories = [
    {
      title: t('docs.structural'),
      description: 'Show static structure of your system',
      icon: Layers,
      count: data.diagramTypes.structure.length,
      diagrams: data.diagramTypes.structure,
      color: 'bg-blue-500'
    },
    {
      title: t('docs.behavioral'),
      description: 'Show dynamic behavior over time',
      icon: GitBranch,
      count: data.diagramTypes.behavior.length,
      diagrams: data.diagramTypes.behavior,
      color: 'bg-purple-500'
    }
  ]
  
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-transparent to-accent-500/10 dark:from-primary-500/5"></div>
        <div className={`absolute top-20 ${language === 'ar' ? 'right-10' : 'left-10'} w-72 h-72 bg-primary-500/20 rounded-full blur-3xl`}></div>
        <div className={`absolute bottom-20 ${language === 'ar' ? 'left-10' : 'right-10'} w-96 h-96 bg-accent-500/20 rounded-full blur-3xl`}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
              Based on OMG UML 2.5.1 Specification
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-slate-800 dark:text-white mb-6">
              {t('home.title')}
            </h1>
            
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10">
              {t('home.subtitle')}
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/roadmap" className="btn-primary flex items-center gap-2 text-lg px-8 py-3">
                {t('home.startRoadmap')} <ArrowRight className={`w-5 h-5 ${language === 'ar' ? 'rotate-180' : ''}`} />
              </Link>
              <Link to="/docs" className="btn-secondary text-lg px-8 py-3">
                {t('home.viewDocs')}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
      
      {/* Progress Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className={`flex items-center gap-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-500">{stats.percentage}%</div>
                <div className="text-sm text-slate-500">{t('roadmap.status.completed')}</div>
              </div>
              <div className="hidden md:block w-px h-12 bg-slate-200 dark:bg-slate-700"></div>
              <div className={`grid grid-cols-3 gap-4 text-center ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                <div>
                  <div className="text-2xl font-bold text-green-500">{stats.completed}</div>
                  <div className="text-xs text-slate-500">{t('roadmap.status.completed')}</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-amber-500">{stats.inProgress}</div>
                  <div className="text-xs text-slate-500">{t('roadmap.status.in_progress')}</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-400">{stats.total - stats.completed - stats.inProgress}</div>
                  <div className="text-xs text-slate-500">{t('roadmap.status.pending')}</div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 min-w-32">
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all"
                  style={{ width: `${stats.percentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
      
      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <Link 
                to={feature.link}
                className={`card card-hover p-6 block group h-full ${language === 'ar' ? 'text-right' : ''}`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 ${language === 'ar' ? 'ml-auto' : ''}`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2 group-hover:text-primary-500 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm">
                  {feature.description}
                </p>
                <div className={`mt-4 flex items-center text-primary-500 font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  {t('roadmap.viewDetails')} <ArrowRight className={`w-4 h-4 ${language === 'ar' ? 'mr-1 rotate-180' : 'ml-1'} group-hover:translate-x-1 transition-transform`} />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
      
      {/* Diagram Types Overview */}
      <section className="bg-white dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-white mb-4">
              {t('home.features.diagrams')}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              {t('docs.subtitle')}
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {diagramCategories.map((category, index) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="card p-6"
              >
                <div className={`flex items-center gap-3 mb-4 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-10 h-10 rounded-lg ${category.color} flex items-center justify-center`}>
                    <category.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className={language === 'ar' ? 'text-right' : ''}>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
                      {category.title}
                    </h3>
                    <p className="text-sm text-slate-500">{category.count} {t('home.features.diagrams').split(' ')[1]}</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {category.diagrams.map((diagram) => (
                    <Link
                      key={diagram.id}
                      to={`/diagram/${diagram.id}`}
                      className={`flex items-center justify-between p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${language === 'ar' ? 'flex-row-reverse' : ''}`}
                    >
                      <span className="text-slate-700 dark:text-slate-200">{getLocalized(diagram, 'name')}</span>
                      <ArrowRight className={`w-4 h-4 text-slate-400 ${language === 'ar' ? 'rotate-180' : ''}`} />
                    </Link>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* External Resources */}
      <section className="bg-slate-100 dark:bg-slate-800/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-6">
            {data.resources.map((resource) => (
              <a
                key={resource.id}
                href={resource.url}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-slate-700 dark:text-slate-200 hover:text-primary-500 transition-colors"
              >
                <span>{resource.name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home