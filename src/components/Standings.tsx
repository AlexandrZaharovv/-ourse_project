import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tournament, Player } from '../types';
import { loadTournament, clearTournament } from '../utils/storage';
import { calculateBuchholz } from '../utils/swiss';
import './Standings.css';

const Standings: React.FC = () => {
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);

  useEffect(() => {
    const loaded = loadTournament();
    if (!loaded) {
      navigate('/setup');
      return;
    }
    
    const updatedPlayers = calculateBuchholz(loaded.players);
    const sorted = [...updatedPlayers].sort((a, b) => {
      if (a.points !== b.points) return b.points - a.points;
      return b.buchholz - a.buchholz;
    });
    
    setTournament(loaded);
    setPlayers(sorted);
  }, [navigate]);

  const getPlayerTeam = (playerId: string) => {
    const player = tournament?.players.find(p => p.id === playerId);
    if (!player) return '';
    const team = tournament?.teams.find(t => t.id === player.teamId);
    return team ? team.name : '';
  };

  const handleNewTournament = () => {
    clearTournament();
    navigate('/setup');
  };

  if (!tournament) return <div>Загрузка...</div>;

  return (
    <div className="standings-container">
      <div className="standings-card">
        <div className="standings-header">
          <h2>Индивидуальный зачет</h2>
          <h3>{tournament.name}</h3>
          <div className="standings-tabs">
            <button 
              className="tab-btn active"
              onClick={() => navigate('/standings')}
            >
              Индивидуальный
            </button>
            <button 
              className="tab-btn"
              onClick={() => navigate('/team-standings')}
            >
              Командный
            </button>
          </div>
        </div>
        
        <div className="table-wrapper">
          <table className="standings-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Имя</th>
                <th>Команда</th>
                <th>Рейтинг</th>
                <th>Очки</th>
                <th>Бухгольц</th>
              </tr>
            </thead>
            <tbody>
              {players.map((player, index) => (
                <tr key={player.id} onClick={() => navigate(`/player/${player.id}`)}>
                  <td>{index + 1}</td>
                  <td>{player.firstName} {player.lastName}</td>
                  <td>{getPlayerTeam(player.id)}</td>
                  <td>{player.rating}</td>
                  <td>{player.points.toFixed(1)}</td>
                  <td>{player.buchholz.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <button onClick={handleNewTournament} className="btn-primary">
          Начать новый турнир
        </button>
      </div>
    </div>
  );
};

export default Standings;