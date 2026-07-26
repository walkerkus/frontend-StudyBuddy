import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage'; // <-- Import Landing Page baru
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import AddTopic from './pages/AddTopic';
import RuteBelajar from './pages/RuteBelajar';
import Materi from './pages/Materi';
import Flashcard from './pages/Flashcard';
import FinalExam from './pages/FinalExam';
import TanyaAI from './pages/TanyaAI';
import Pomodoro from './pages/Pomodoro';
import Profile from './pages/Profile';
import AdminUsers from './pages/AdminUsers';
import AdminAIMonitor from './pages/AdminAIMonitor';
import AdminRoute from './components/AdminRoute';

import { PomodoroProvider } from './context/PomodoroContext';
import './index.css';

function App() {
  return (
    <PomodoroProvider>
      <BrowserRouter>
        <Routes>
          {/* Ubah path="/" agar menampilkan Landing Page, bukan me-redirect ke /home */}
          <Route path="/" element={<LandingPage />} /> 
          
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/home" element={<Home />} />
          <Route path="/add-topic" element={<AddTopic />} />

          <Route path="/projects/:id/modules" element={<RuteBelajar />} />
          <Route path="/modules/:id" element={<Materi />} />
          <Route path="/flashcards" element={<Flashcard />} />
          <Route path="/projects/:id/exam" element={<FinalExam />} />
          <Route path="/modules/:id/chat" element={<TanyaAI />} />
          <Route path="/tanya-ai" element={<TanyaAI />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/profile" element={<Profile />} />
          
          <Route path="/admin/users" element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          } />
          <Route path="/admin/ai-monitor" element={
            <AdminRoute>
              <AdminAIMonitor />
            </AdminRoute>
          } />
        </Routes>
      </BrowserRouter>
    </PomodoroProvider>
  );
}

export default App;