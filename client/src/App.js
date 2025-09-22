import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import CreateQuiz from './pages/CreateQuiz';
import JoinQuiz from './pages/JoinQuiz';
import GameRoom from './pages/GameRoom';
import AdminGameControl from './pages/AdminGameControl';
import WaitingRoom from './pages/WaitingRoom';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="min-h-screen bg-gray-900 flex flex-col">
            <Navbar />
            <main className="container mx-auto px-4 py-8 flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/join" element={<JoinQuiz />} />
                <Route path="/join/:code" element={<JoinQuiz />} />
                <Route path="/wait/:code" element={<WaitingRoom />} />
                <Route path="/game/:code" element={<GameRoom />} />
                
                <Route path="/admin" element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin/create" element={
                  <ProtectedRoute>
                    <CreateQuiz />
                  </ProtectedRoute>
                } />
                <Route path="/admin/quiz/:code" element={
                  <ProtectedRoute>
                    <AdminGameControl />
                  </ProtectedRoute>
                } />
              </Routes>
            </main>
            <footer className="border-t border-gray-800 text-gray-400 text-xs py-4">
              <div className="container mx-auto px-4 text-center">
                Created by tanish angadi
              </div>
            </footer>
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
