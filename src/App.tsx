import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Biblioteca from './pages/Biblioteca'
import BibliotecaObra from './pages/BibliotecaObra'
import LeitorObra from './pages/LeitorObra'
import Reflexoes from './pages/Reflexoes'
import Comunidade from './pages/Comunidade'
import Explorar from './pages/Explorar'
import LoginPage from './features/auth/pages/LoginPage'
import PasswordRecoveryPage from './features/auth/pages/PasswordRecoveryPage'
import RegisterPage from './features/auth/pages/RegisterPage'
import VerifyEmailPage from './features/auth/pages/VerifyEmailPage'
import ProtectedRoute from './features/auth/components/ProtectedRoute'

function App() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route
          path="/biblioteca/:workId/ler/:chapterId"
          element={<LeitorObra />}
        />
      </Route>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/biblioteca/:workId" element={<BibliotecaObra />} />
        <Route path="/biblioteca" element={<Biblioteca />} />
        <Route path="/reflexoes" element={<Reflexoes />} />
        <Route path="/comunidade" element={<Comunidade />} />
        <Route path="/explorar" element={<Explorar />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/recuperar-palavra-passe" element={<PasswordRecoveryPage />} />
        <Route path="/registar" element={<RegisterPage />} />
        <Route path="/registar/verificar-email" element={<VerifyEmailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
