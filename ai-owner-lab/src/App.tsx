import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Curriculum } from './pages/Curriculum'
import { DayLessonPage } from './pages/DayLesson'
import { Glossary } from './pages/Glossary'
import { UseCases } from './pages/UseCases'
import { OpsPlaybook } from './pages/OpsPlaybook'
import { Career } from './pages/Career'
import { Tracker } from './pages/Tracker'
import { Notebook } from './pages/Notebook'
import { NotesPublicHtml } from './pages/NotesPublicHtml'
import { Flashcards } from './pages/Flashcards'
import { FlashcardReview } from './pages/FlashcardReview'

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="curriculum" element={<Curriculum />} />
            <Route path="tracker" element={<Tracker />} />
            <Route path="notebook" element={<Notebook />} />
            <Route path="notes-html" element={<NotesPublicHtml />} />
            <Route path="day/:day" element={<DayLessonPage />} />
            <Route path="glossary" element={<Glossary />} />
            <Route path="use-cases" element={<UseCases />} />
            <Route path="ops" element={<OpsPlaybook />} />
            <Route path="career" element={<Career />} />
            <Route path="flashcards" element={<Flashcards />} />
            <Route path="flashcards/:fieldId" element={<FlashcardReview />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </HashRouter>
  )
}
