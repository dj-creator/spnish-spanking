import { HashRouter, Route, Routes, useParams } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import LessonPage from './pages/Lesson'
import Review from './pages/Review'
import Dictionary from './pages/Dictionary'
import Conjugate from './pages/Conjugate'
import Videos from './pages/Videos'
import Translate from './pages/Translate'
import Songs from './pages/Songs'
import Diary from './pages/Diary'
import Workbook from './pages/Workbook'
import { ConjCourseHome, ConjReview, ConjUnitPage } from './pages/ConjCourse'

function LessonRoute() {
  const { id } = useParams()
  // A fresh lesson player whenever the lesson changes.
  return <LessonPage key={id} />
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="leccion/:id" element={<LessonRoute />} />
          <Route path="repasar" element={<Review />} />
          <Route path="diccionario" element={<Dictionary />} />
          <Route path="diccionario/:word" element={<Dictionary />} />
          <Route path="conjugar" element={<Conjugate />} />
          <Route path="conjugar/curso" element={<ConjCourseHome />} />
          <Route path="conjugar/curso/:unit" element={<ConjUnitPage />} />
          <Route path="conjugar/curso/:unit/:view" element={<ConjUnitPage />} />
          <Route path="conjugar/repaso" element={<ConjReview />} />
          <Route path="conjugar/:verb" element={<Conjugate />} />
          <Route path="videos" element={<Videos />} />
          <Route path="traductor" element={<Translate />} />
          <Route path="diario" element={<Diary />} />
          <Route path="cuaderno" element={<Workbook />} />
          <Route path="canciones" element={<Songs />} />
          <Route path="canciones/:id" element={<Songs />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
