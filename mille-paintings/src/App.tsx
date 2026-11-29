import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AiGuide } from './components/AiGuide'
import { FlashToast } from './components/FlashToast'
import { ScrollToTop } from './components/ScrollToTop'
import { Seo } from './components/Seo'
import { SiteHeader } from './components/SiteHeader'
import { AuthProvider } from './data/AuthProvider'
import { PaintingsProvider } from './data/PaintingsProvider'
import { I18nProvider, useI18n } from './i18n/I18nContext'
import { AuthPage } from './pages/AuthPage'
import { CollectionPage } from './pages/CollectionPage'
import { GalleryPage } from './pages/GalleryPage'
import { HomePage } from './pages/HomePage'
import { PaintingPage } from './pages/PaintingPage'
import { PreferencesPage } from './pages/PreferencesPage'
import { TodayPage } from './pages/TodayPage'
import './App.css'

function Footer() {
  const { t } = useI18n()
  return (
    <footer className="site-footer">
      <p>{t('footer')}</p>
    </footer>
  )
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Seo />
      <FlashToast />
      <div className="app-shell">
        <SiteHeader />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/today" element={<TodayPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/collection" element={<CollectionPage />} />
          <Route path="/preferences" element={<PreferencesPage />} />
          <Route path="/account" element={<AuthPage />} />
          <Route path="/painting/:id" element={<PaintingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
        <AiGuide />
      </div>
    </>
  )
}

export default function App() {
  // GitHub Pages has no SPA rewrite → HashRouter under /PRD/mille/.
  // Vercel (and local) use clean paths with BrowserRouter.
  const useHash = import.meta.env.BASE_URL.includes('/PRD/mille')
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined

  return (
    <I18nProvider>
      <AuthProvider>
        <PaintingsProvider>
          {useHash ? (
            <HashRouter>
              <AppRoutes />
            </HashRouter>
          ) : (
            <BrowserRouter basename={basename === '/' ? undefined : basename}>
              <AppRoutes />
            </BrowserRouter>
          )}
        </PaintingsProvider>
      </AuthProvider>
    </I18nProvider>
  )
}
