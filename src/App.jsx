import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import DestinationDetailPage from './pages/DestinationDetailPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import Header from './components/Header.jsx'

export default function App() {
  return (
    <div className="min-h-screen bg-neutral-bg">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/"                    element={<HomePage />} />
          <Route path="/destination/:id"     element={<DestinationDetailPage />} />
          <Route path="/admin"               element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  )
}
