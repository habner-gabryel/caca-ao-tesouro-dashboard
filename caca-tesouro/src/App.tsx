import { Routes, Route } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { PublicQrPage } from './pages/PublicQrPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { AdminApp } from './pages/AdminApp'

function App() {
  return (
    <Routes>
      <Route path='/' element={<HomePage />} />
      <Route path='/q/:qrId' element={<PublicQrPage />} />
      <Route path='/admin/login' element={<AdminLoginPage />} />
      <Route path='/admin/*' element={<AdminApp />} />
    </Routes>
  )
}

export default App
