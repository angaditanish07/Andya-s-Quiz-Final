import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';

const JoinQuiz = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  
  const [formData, setFormData] = useState({
    quizCode: code || '',
    playerName: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (socket) {
      console.log('Socket connected:', socket.connected);
      
      socket.on('joined-quiz', (data) => {
        console.log('Successfully joined quiz:', data);
        navigate(`/wait/${(formData.quizCode || '').toUpperCase()}`);
      });

      socket.on('quiz-error', (error) => {
        console.error('Socket error:', error);
        setError(error?.message || 'Unable to join quiz');
        setLoading(false);
      });
    }

    return () => {
      if (socket) {
        socket.off('joined-quiz');
        socket.off('quiz-error');
      }
    };
  }, [socket, formData.quizCode, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.quizCode.trim() || !formData.playerName.trim()) {
      setError('Please enter both quiz code and your name');
      setLoading(false);
      return;
    }

    if (formData.quizCode.length < 6) {
      setError('Please enter a valid quiz code');
      setLoading(false);
      return;
    }

    console.log('Emitting join-quiz event:', {
      quizCode: formData.quizCode,
      playerName: formData.playerName.trim()
    });
    
    socket.emit('join-quiz', {
      quizCode: formData.quizCode.toLowerCase(),
      playerName: formData.playerName.trim()
    });

    // Add timeout to handle stuck loading
    setTimeout(() => {
      if (loading) {
        setError('Connection timeout. Please try again.');
        setLoading(false);
      }
    }, 10000); // 10 second timeout
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="card">
        <h1 className="text-3xl font-bold text-center mb-6">Join Quiz</h1>
        
        {error && (
          <div className="bg-danger-100 border border-danger-400 text-danger-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="quizCode" className="block text-sm font-medium text-gray-700 mb-1">
              Quiz Code
            </label>
            <input
              type="text"
              id="quizCode"
              name="quizCode"
              value={formData.quizCode}
              onChange={handleChange}
              required
              className="input-field text-center text-lg font-mono"
              placeholder="Enter quiz code"
            />
            <p className="text-sm text-gray-500 mt-1">
              Enter the quiz code shared by the quiz host
            </p>
          </div>

          <div>
            <label htmlFor="playerName" className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              id="playerName"
              name="playerName"
              value={formData.playerName}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="Enter your name"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Joining...' : 'Join Quiz'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have a quiz code?{' '}
            <a href="/" className="text-primary-600 hover:text-primary-700">
              Go back home
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default JoinQuiz;
