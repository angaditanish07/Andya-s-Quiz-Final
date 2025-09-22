import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await axios.get('/api/quiz/my-quizzes');
      setQuizzes(response.data);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">My Quizzes</h1>
        <Link to="/admin/create" className="btn-primary">
          Create New Quiz
        </Link>
      </div>

      {quizzes.length === 0 ? (
        <div className="card text-center">
          <div className="text-6xl mb-4">📝</div>
          <h2 className="text-2xl font-bold mb-4">No quizzes yet</h2>
          <p className="text-gray-600 mb-6">
            Create your first quiz to get started!
          </p>
          <Link to="/admin/create" className="btn-primary">
            Create Quiz
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {quizzes.map((quiz) => (
            <div key={quiz._id} className="card">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-2">{quiz.title}</h2>
                  {quiz.description && (
                    <p className="text-gray-300 mb-4">{quiz.description}</p>
                  )}
                  <div className="flex items-center space-x-6 text-sm text-gray-400">
                    <span>📊 {quiz.questionsCount} questions</span>
                    <span>⭐ {quiz.totalPoints} total points</span>
                    <span>📅 {formatDate(quiz.createdAt)}</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      quiz.isActive 
                        ? 'bg-success-900/30 text-success-300' 
                        : 'bg-gray-800 text-gray-300'
                    }`}>
                      {quiz.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Link
                    to={`/admin/quiz/${quiz.quizCode}`}
                    className="btn-secondary"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => {
                      // Copy 6-character quiz code to clipboard
                      navigator.clipboard.writeText(quiz.quizCode);
                      alert('Quiz code copied to clipboard!');
                    }}
                    className="btn-primary"
                  >
                    Copy Code
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
