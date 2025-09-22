import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto text-center">
      <div className="mb-12">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Real-time Multiplayer Quiz
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Create engaging quizzes and compete with friends in real-time!
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="card">
          <div className="text-4xl mb-4">👨‍💻</div>
          <h2 className="text-2xl font-bold mb-4">For Admins</h2>
          <p className="text-gray-600 mb-6">
            Create quizzes, manage questions, and control the game flow in real-time.
          </p>
          {user ? (
            <Link to="/admin" className="btn-primary">
              Go to Dashboard
            </Link>
          ) : (
            <div className="space-y-2">
              <Link to="/register" className="btn-primary block">
                Get Started
              </Link>
              <Link to="/login" className="btn-secondary block">
                Login
              </Link>
            </div>
          )}
        </div>

        <div className="card">
          <div className="text-4xl mb-4">🙋</div>
          <h2 className="text-2xl font-bold mb-4">For Players</h2>
          <p className="text-gray-600 mb-6">
            Join quizzes with a simple code, answer questions, and compete on the leaderboard.
          </p>
          <Link to="/join" className="btn-primary">
            Join Quiz
          </Link>
        </div>
      </div>

      <div className="card">
        <h2 className="text-2xl font-bold mb-6">How it works</h2>
        <div className="grid md:grid-cols-3 gap-6 text-left">
          <div>
            <div className="text-2xl font-bold text-primary-600 mb-2">1. Create</div>
            <p className="text-gray-600">
              Admins create quizzes with multiple choice questions, set timers, and points.
            </p>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary-600 mb-2">2. Share</div>
            <p className="text-gray-600">
              Get a unique 6-digit code to share with players. Up to 30 players can join.
            </p>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary-600 mb-2">3. Play</div>
            <p className="text-gray-600">
              Players join with the code, answer questions in real-time, and see live scores.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
