import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';

const AdminGameControl = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();

  const [gameState, setGameState] = useState({
    quiz: null,
    players: [],
    currentQuestion: null,
    questionIndex: 0,
    totalQuestions: 0,
    isActive: false,
    gameStatus: 'waiting'
  });
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    if (socket && typeof socket.on === 'function' && typeof socket.emit === 'function') {
      // Claim admin role for this quiz code
      socket.emit('admin-join-quiz', { quizCode: code.toUpperCase() });
      // If a quiz already ended previously, fetch stored results
      fetch(`/api/quiz/results/${code.toUpperCase()}`, { headers: { 'Authorization': typeof localStorage !== 'undefined' && localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : '' } })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data && data.finalLeaderboard) {
            setGameState(prev => ({ ...prev, gameStatus: 'ended', isActive: false }));
            setLeaderboard(data.finalLeaderboard);
          }
        })
        .catch(() => {});

      // Always request the current player list on mount
      socket.emit('get-player-list', { quizCode: code.toUpperCase() });
      // Request current leaderboard on mount
      socket.emit('get-leaderboard', { quizCode: code.toUpperCase() });

      // Listen for player list updates
      socket.on('player-list', (players) => {
        setGameState(prev => ({
          ...prev,
          players: players.map((p, idx) => ({
            name: p.name,
            score: p.score || 0,
            id: p.id || `${p.name}-${idx}`
          }))
        }));
      });

      // Listen for leaderboard updates
      socket.on('leaderboard-update', (newLeaderboard) => {
        setLeaderboard(newLeaderboard);
      });

      // Listen for quiz end
      socket.on('quiz-ended', (data) => {
        setGameState(prev => ({
          ...prev,
          gameStatus: 'ended',
          isActive: false
        }));
        setLeaderboard(data.finalLeaderboard || []);
      });
    }

    return () => {
      if (socket && typeof socket.off === 'function') {
        socket.off('player-list');
        socket.off('leaderboard-update');
        socket.off('quiz-ended');
      }
    };
  }, [socket, code]);

  const startQuiz = () => {
    if (socket) {
      socket.emit('start-quiz', { quizCode: code.toUpperCase() });
      setGameState(prev => ({
        ...prev,
        isActive: true,
        gameStatus: 'playing'
      }));
    }
  };

  const nextQuestion = () => {
    if (socket) {
      socket.emit('next-question', { quizCode: code.toUpperCase() });
    }
  };

  const endQuiz = () => {
    if (socket) {
      socket.emit('end-quiz', { quizCode: code.toUpperCase() });
      setGameState(prev => ({
        ...prev,
        gameStatus: 'ended',
        isActive: false
      }));
    }
  };

  const copyQuizCode = () => {
    navigator.clipboard.writeText(code.toUpperCase());
    alert('Quiz code copied to clipboard!');
  };

  if (gameState.gameStatus === 'ended') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card text-center">
          <h1 className="text-4xl font-bold mb-6">Quiz Ended!</h1>
          <h2 className="text-2xl font-semibold mb-4">Final Results</h2>
          <div className="space-y-2 mb-6">
            {leaderboard.map((player, index) => (
              <div
                key={player.name + index}
                className={`p-4 rounded-lg text-black ${
                  index === 0 ? 'bg-yellow-100 border-2 border-yellow-400' :
                  index === 1 ? 'bg-gray-100 border-2 border-gray-400' :
                  index === 2 ? 'bg-orange-100 border-2 border-orange-400' :
                  'bg-white border border-gray-200'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-lg font-medium">
                    #{player.position || index + 1} {player.name}
                  </span>
                  <span className="text-lg font-bold">{player.score} pts</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => navigate('/admin')}
              className="btn-primary"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => window.location.reload()}
              className="btn-secondary"
            >
              Start New Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Quiz Control Panel</h1>
        <div className="flex space-x-2">
          <button
            onClick={copyQuizCode}
            className="btn-secondary"
          >
            Copy Code: {code.toUpperCase()}
          </button>
          <button
            onClick={() => navigate('/admin')}
            className="btn-secondary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Game Controls */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Game Controls</h2>
            {!gameState.isActive ? (
              <div className="text-center">
                <div className="text-6xl mb-4">🎮</div>
                <h3 className="text-2xl font-semibold mb-4">Ready to Start?</h3>
                <p className="text-gray-600 mb-6">
                  {gameState.players.length} player(s) joined. Share the code with more players or start the quiz!
                </p>
                <button
                  onClick={startQuiz}
                  disabled={gameState.players.length === 0}
                  className="btn-primary text-lg px-8 py-3"
                >
                  Start Quiz
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-2">Quiz in Progress</h3>
                  <p className="text-gray-600">
                    Question {gameState.questionIndex + 1} of {gameState.totalQuestions}
                  </p>
                </div>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={nextQuestion}
                    className="btn-primary"
                  >
                    Next Question
                  </button>
                  <button
                    onClick={endQuiz}
                    className="btn-danger"
                  >
                    End Quiz
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Players and Leaderboard */}
        <div className="lg:col-span-1 space-y-6">
          {/* Players List */}
          <div className="card">
            <h3 className="text-lg font-bold mb-4">
              Players ({gameState.players.length}/30)
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {gameState.players.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  No players joined yet
                </p>
              ) : (
                gameState.players.map((player, idx) => (
                  <div key={player.id || player.name + idx} className="p-2 bg-gray-800 rounded text-white">
                    <span className="font-medium">{player.name}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Live Leaderboard */}
          {leaderboard.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-bold mb-4">Live Leaderboard</h3>
              <div className="space-y-2">
                {leaderboard.map((player, index) => (
                  <div
                    key={player.name + index}
                    className={`p-3 rounded-lg text-black ${
                      index === 0 ? 'bg-yellow-100' :
                      index === 1 ? 'bg-gray-100' :
                      index === 2 ? 'bg-orange-100' :
                      'bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">
                        #{index + 1} {player.name}
                      </span>
                      <span className="font-bold">{player.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="card mt-6">
        <h3 className="text-lg font-bold mb-4">Instructions</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <h4 className="font-semibold mb-2">For Players:</h4>
            <ul className="space-y-1">
              <li>• Share the quiz code with players</li>
              <li>• Players join at your-domain.com/join</li>
              <li>• Enter the code and their name</li>
              <li>• Up to 30 players can join</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Game Flow:</h4>
            <ul className="space-y-1">
              <li>• Click "Start Quiz" to begin</li>
              <li>• Questions appear with 10s timer</li>
              <li>• Click "Next Question" to continue</li>
              <li>• "End Quiz" to finish early</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminGameControl;
