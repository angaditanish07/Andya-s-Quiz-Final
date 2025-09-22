import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';

const GameRoom = () => {
  const { code } = useParams();
  const { socket } = useSocket();
  
  const [gameState, setGameState] = useState({
    quiz: null,
    currentQuestion: null,
    questionIndex: 0,
    totalQuestions: 0,
    timeLeft: 0,
    leaderboard: [],
    gameStatus: 'waiting' // waiting, playing, ended
  });
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [lastAnswerResult, setLastAnswerResult] = useState(null);

  useEffect(() => {
    if (socket) {
      // Listen for game events
      socket.on('joined-quiz', (data) => {
        setGameState(prev => ({
          ...prev,
          quiz: data.quiz,
          gameStatus: 'waiting'
        }));
      });

      socket.on('player-joined', (data) => {
        console.log(`${data.playerName} joined the quiz`);
      });

      socket.on('question-start', (data) => {
        setGameState(prev => ({
          ...prev,
          currentQuestion: data,
          questionIndex: data.questionIndex,
          totalQuestions: data.totalQuestions,
          timeLeft: data.timer,
          gameStatus: 'playing'
        }));
        setSelectedAnswer(null);
        setAnswerSubmitted(false);
        setLastAnswerResult(null);
      });

      // In self-paced mode, we can treat question-end as a transient state; next question comes after submit
      socket.on('question-end', (data) => {
        setGameState(prev => ({
          ...prev,
          gameStatus: 'waiting'
        }));
        setAnswerSubmitted(true);
      });

      socket.on('answer-result', (data) => {
        setLastAnswerResult(data);
        if (data.isCorrect) {
          setPlayerScore(prev => prev + data.points);
        }
      });

      socket.on('leaderboard-update', (leaderboard) => {
        setGameState(prev => ({
          ...prev,
          leaderboard
        }));
      });

      socket.on('quiz-ended', (data) => {
        setGameState(prev => ({
          ...prev,
          gameStatus: 'ended',
          leaderboard: data.finalLeaderboard
        }));
      });

      socket.on('quiz-status', (data) => {
        if (data?.status === 'waiting') {
          setGameState(prev => ({ ...prev, gameStatus: 'waiting' }));
        }
      });

      socket.on('error', (error) => {
        console.error('Game error:', error);
      });
    }

    return () => {
      if (socket) {
        socket.off('joined-quiz');
        socket.off('player-joined');
        socket.off('question-start');
        socket.off('question-end');
        socket.off('answer-result');
        socket.off('leaderboard-update');
        socket.off('quiz-ended');
        socket.off('quiz-status');
        socket.off('error');
      }
    };
  }, [socket]);

  useEffect(() => {
    if (gameState.timeLeft > 0 && gameState.gameStatus === 'playing') {
      const timer = setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          timeLeft: prev.timeLeft - 1
        }));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [gameState.timeLeft, gameState.gameStatus]);

  // On mount or when code changes, request the current game state to recover if route changed
  useEffect(() => {
    if (socket && code) {
      socket.emit('get-current-state', { quizCode: (code || '').toUpperCase() });
    }
  }, [socket, code]);

  const handleAnswerSelect = (answerIndex) => {
    if (!answerSubmitted && gameState.gameStatus === 'playing') {
      setSelectedAnswer(answerIndex);
    }
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer !== null && !answerSubmitted && gameState.gameStatus === 'playing') {
      socket.emit('submit-answer', {
        answer: selectedAnswer,
        timeLeft: gameState.timeLeft
      });
      setAnswerSubmitted(true);
    }
  };

  const handleStopQuiz = () => {
    if (socket) {
      socket.emit('leave-quiz');
      // Also navigate away on ack so the user exits immediately
      socket.once('left-quiz', () => {
        window.location.href = '/';
      });
    }
  };

  const getOptionClass = (optionIndex) => {
    let baseClass = 'option-button';
    
    if (answerSubmitted) {
      if (optionIndex === gameState.currentQuestion?.correctAnswer) {
        baseClass += ' correct';
      } else if (optionIndex === selectedAnswer && !lastAnswerResult?.isCorrect) {
        baseClass += ' incorrect';
      }
    } else if (selectedAnswer === optionIndex) {
      baseClass += ' selected';
    }
    
    return baseClass;
  };

  // Do not block rendering on missing quiz details; render based on gameStatus/currentQuestion

  if (gameState.gameStatus === 'ended') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card text-center">
          <h1 className="text-4xl font-bold mb-6">Quiz Ended!</h1>
          <h2 className="text-2xl font-semibold mb-4">Final Leaderboard</h2>
          
          <div className="space-y-2 mb-6">
            {gameState.leaderboard.map((player, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg text-black ${
                  index === 0 ? 'bg-yellow-100 border-2 border-yellow-400' :
                  index === 1 ? 'bg-gray-100 border-2 border-gray-400' :
                  index === 2 ? 'bg-orange-100 border-2 border-orange-400' :
                  'bg-white border border-gray-200'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-lg font-medium">
                    #{player.position} {player.name}
                  </span>
                  <span className="text-lg font-bold">{player.score} pts</span>
                </div>
              </div>
            ))}
          </div>
          
          <p className="text-gray-600">
            Thanks for playing! Your final score: <span className="font-bold">{playerScore}</span> points
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Game Area */}
        <div className="lg:col-span-2">
          {gameState.gameStatus === 'waiting' && !gameState.currentQuestion && (
            <div className="card text-center">
              <h1 className="text-3xl font-bold mb-4">Waiting for Quiz to Start</h1>
              <p className="text-gray-600 mb-4">
                The host will start the quiz soon. Get ready!
              </p>
              <div className="text-6xl">⏳</div>
            </div>
          )}

          {gameState.currentQuestion && gameState.gameStatus === 'playing' && (
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">
                  Question {gameState.questionIndex + 1} of {gameState.totalQuestions}
                </h2>
                <div className="timer">
                  {gameState.timeLeft}s
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-6">
                  {gameState.currentQuestion.question}
                </h3>
                
                <div className="space-y-3">
                  {gameState.currentQuestion.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleAnswerSelect(index)}
                      className={getOptionClass(index)}
                      disabled={answerSubmitted}
                    >
                      <span className="font-medium mr-2">
                        {String.fromCharCode(65 + index)}.
                      </span>
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {!answerSubmitted && selectedAnswer !== null && (
                <button
                  onClick={handleSubmitAnswer}
                  className="btn-primary w-full"
                >
                  Submit Answer
                </button>
              )}

              {answerSubmitted && lastAnswerResult && (
                <div className={`p-4 rounded-lg ${
                  lastAnswerResult.isCorrect 
                    ? 'bg-success-100 border border-success-400 text-success-700'
                    : 'bg-danger-100 border border-danger-400 text-danger-700'
                }`}>
                  <p className="font-semibold">
                    {lastAnswerResult.isCorrect ? '✅ Correct!' : '❌ Incorrect'}
                  </p>
                  <p>
                    {lastAnswerResult.isCorrect 
                      ? `+${lastAnswerResult.points} points`
                      : `Correct answer: ${String.fromCharCode(65 + lastAnswerResult.correctAnswer)}`
                    }
                  </p>
                </div>
              )}

              <button
                onClick={handleStopQuiz}
                className="btn-danger w-full mt-4"
              >
                Stop Quiz
              </button>
            </div>
          )}

          {gameState.gameStatus === 'waiting' && gameState.currentQuestion && (
            <div className="card text-center">
              <h2 className="text-2xl font-bold mb-4">Question Complete!</h2>
              <p className="text-gray-600">
                Waiting for the next question...
              </p>
            </div>
          )}
        </div>

        {/* Leaderboard Sidebar */}
        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Live Leaderboard</h3>
            <div className="space-y-2">
              {gameState.leaderboard.map((player, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg ${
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
            
            <div className="mt-4 p-3 bg-primary-100 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Your Score:</span>
                <span className="font-bold text-primary-700">{playerScore}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameRoom;
