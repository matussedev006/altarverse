import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Biblioteca from './pages/Biblioteca'
import BibliotecaObra from './pages/BibliotecaObra'
import LeitorObra from './pages/LeitorObra'
import Reflexoes from './pages/Reflexoes'
import Comunidade from './pages/Comunidade'

function App() {
  return (
    <Routes>
      <Route
        path="/biblioteca/:workId/ler/:chapterId"
        element={<LeitorObra />}
      />
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/biblioteca/:workId" element={<BibliotecaObra />} />
        <Route path="/biblioteca" element={<Biblioteca />} />
        <Route path="/reflexoes" element={<Reflexoes />} />
        <Route path="/comunidade" element={<Comunidade />} />
        <Route path="/explorar" element={<Home />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
