import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import LandingPage from './pages/LandingPage.jsx'
import ChatbotPage from './pages/ChatbotPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import './App.css'

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
           <Route
             path="/chat"
             element={
               <ProtectedRoute>
                 <ChatbotPage />
               </ProtectedRoute>
             }
           />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
