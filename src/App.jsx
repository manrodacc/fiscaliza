import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider } from './context/AppProvider'
import { Shell, Loading } from './components/UI'
import { Inicio, Temas, Progreso, Encuesta, Verifica, NoEncontrado } from './pages/PublicPages'
import Modulo from './pages/Modulo'
import Calculadora from './pages/Calculadora'
import './App.css'

const Admin = lazy(() => import('./admin/Admin'))

function AppRoutes() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return <Routes>
    <Route path="/admin/*" element={<Suspense fallback={<Loading />}><Admin /></Suspense>} />
    <Route element={<Shell />}>
      <Route index element={<Inicio />} />
      <Route path="temas" element={<Temas />} />
      <Route path="modulo/:slug" element={<Modulo />} />
      <Route path="progreso" element={<Progreso />} />
      <Route path="calculadora" element={<Calculadora />} />
      <Route path="encuesta" element={<Encuesta />} />
      <Route path="verifica" element={<Verifica />} />
      <Route path="*" element={<NoEncontrado />} />
    </Route>
  </Routes>
}

export default function App() {
  return <BrowserRouter><AppProvider><AppRoutes /></AppProvider></BrowserRouter>
}
