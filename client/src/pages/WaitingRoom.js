import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';

const WaitingRoom = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();

  const [players, setPlayers] = useState([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    if (!socket) return;

    // Ask for current players when entering waiting room
    socket.emit('get-player-list', { quizCode: (code || '').toUpperCase() });

    // If server re-sends quiz details via joined-quiz for late listeners
    const onJoined = (data) => {
      if (data?.quiz?.title) setQuizTitle(data.quiz.title);
    };

    const onPlayerList = (list) => {
      setPlayers(list || []);
    };

    const onPlayerJoined = (data) => {
      // Optimistically request full list to stay in sync
      socket.emit('get-player-list', { quizCode: (code || '').toUpperCase() });
    };

    const onPlayerLeft = () => {
      socket.emit('get-player-list', { quizCode: (code || '').toUpperCase() });
    };

    const onQuestionStart = () => {
      setIsStarting(true);
      navigate(`/game/${(code || '').toUpperCase()}`);
    };

    const onLeft = () => {
      navigate('/');
    };

    socket.on('joined-quiz', onJoined);
    socket.on('player-list', onPlayerList);
    socket.on('player-joined', onPlayerJoined);
    socket.on('player-left', onPlayerLeft);
    socket.on('question-start', onQuestionStart);
    socket.on('left-quiz', onLeft);

    return () => {
      socket.off('joined-quiz', onJoined);
      socket.off('player-list', onPlayerList);
      socket.off('player-joined', onPlayerJoined);
      socket.off('player-left', onPlayerLeft);
      socket.off('question-start', onQuestionStart);
      socket.off('left-quiz', onLeft);
    };
  }, [socket, code, navigate]);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card text-center">
        <h1 className="text-3xl font-bold mb-2">Waiting Room</h1>
        <p className="text-gray-600 mb-6">
          Share code <span className="font-mono font-semibold">{(code || '').toUpperCase()}</span> with players
        </p>
        {quizTitle && (
          <p className="text-lg font-medium mb-4">Quiz: {quizTitle}</p>
        )}

        <div className="mb-6">
          <div className="text-6xl mb-2">⏳</div>
          <p className="text-gray-700">
            {players.length} player{players.length === 1 ? '' : 's'} connected
          </p>
        </div>

        <div className="text-left">
          <h2 className="text-lg font-semibold mb-2">Players</h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {players.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Waiting for players to join…</p>
            ) : (
              players.map((p, idx) => (
                <div key={p.id || p.name + idx} className="p-2 bg-gray-800 rounded text-white">
                  <span className="font-medium">{p.name}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {isStarting && (
          <p className="mt-6 text-primary-600">Starting…</p>
        )}
      </div>
    </div>
  );
};

export default WaitingRoom;


