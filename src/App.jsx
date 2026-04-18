import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import useStore from './store/useStore'
import Layout from './components/Layout'
import Home from './pages/Home'
import Roadmap from './pages/Roadmap'
import Documentation from './pages/Documentation'
import HandsOn from './pages/HandsOn'
import DiagramDetail from './pages/DiagramDetail'

function App() {
  const { theme, language } = useStore()
  const { i18n } = useTranslation()
  
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  useEffect(() => {
    i18n.changeLanguage(language)
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language, i18n])
  
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/roadmap/:category" element={<Roadmap />} />
        <Route path="/diagram/:id" element={<DiagramDetail />} />
        <Route path="/docs" element={<Documentation />} />
        <Route path="/hands-on" element={<HandsOn />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Layout>
  )
}

export default App