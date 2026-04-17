import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tournament, Match } from '../types';
import { loadTournament } from '../utils/storage';
import './PlayerDetails.css';

const PlayerDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [player, setPlayer] = useState<any>(null);
  const [playerMatches, setPlayerMatches] = useState<Match[]>([]);

  useEffect(() => {
    const loaded = loadTournament();
    if (!loaded || !id) {
      navigate('/setup');
      return;
    }
    
    const found = loaded.players.find(p => p.id === id);
    if (!found) {
      navigate('/standings');
      return;
    }
    
    setTournament(loaded);
    setPlayer(found);
    
    const matches = loaded.matches.filter(
      m => m.player1Id === id || m.player2Id === id
    ).sort((a, b) => a.round - b.round);
    
    setPlayerMatches(matches);
  }, [id, navigate]);

  const getOpponentName = (match: Match) => {
    const opponentId = match.player1Id === id ? match.player2Id : match.player1Id;
    if (!opponentId) return 'BYE';
    const opponent = tournament?.players.find(p => p.id === opponentId);
    return opponent ? `${opponent.firstName} ${opponent.lastName}` : 'Unknown';
  };

  const getOpponentTeam = (match: Match) => {
    const opponentId = match.player1Id === id ? match.player2Id : match.player1Id;
    if (!opponentId) return null;
    const opponent = tournament?.players.find(p => p.id === opponentId);
    if (!opponent) return null;
    const team = tournament?.teams.find(t => t.id === opponent.teamId);
    return team ? team.name : null;
  };

  const getPlayerScore = (match: Match) => {
    if (match.player1Score === null || match.player2Score === null) return 'Pending';
    const isPlayer1 = match.player1Id === id;
    const score = isPlayer1 ? match.player1Score : match.player2Score;
    const opponentScore = isPlayer1 ? match.player2Score : match.player1Score;
    return `${score} - ${opponentScore}`;
  };

  const getResult = (match: Match) => {
    if (match.player1Score === null || match.player2Score === null) return '-';
    const isPlayer1 = match.player1Id === id;
    const playerScore = isPlayer1 ? match.player1Score : match.player2Score;
    const opponentScore = isPlayer1 ? match.player2Score : match.player1Score;
    
    if (playerScore > opponentScore) return 'Win';
    if (playerScore < opponentScore) return 'Loss';
    return 'Draw';
  };

  const getPlayerTeam = () => {
    if (!player || !tournament) return '';
    const team = tournament.teams.find(t => t.id === player.teamId);
    return team ? team.name : '';
  };

  if (!tournament || !player) return <div>Загрузка...</div>;

  return (
    <div className="player-details-container">
      <div className="player-details-card">
        <button onClick={() => navigate('/standings')} className="back-button">
          ← Назад к результатам
        </button>
        
        <div className="player-header">
          <h2>{player.firstName} {player.lastName}</h2>
          <div className="player-team-badge">{getPlayerTeam()}</div>
          <div className="player-stats">
            <div className="stat">
              <span className="stat-label">Рейтинг:</span>
              <span className="stat-value">{player.rating}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Очки:</span>
              <span className="stat-value">{player.points.toFixed(1)}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Бухгольц:</span>
              <span className="stat-value">{player.buchholz.toFixed(1)}</span>
            </div>
          </div>
        </div>
        
        <h3>История матча</h3>
        <div className="matches-history">
          <table className="matches-table">
            <thead>
              <tr>
                <th>Раунд</th>
                <th>Оппонент</th>
                <th>Команда оппонента</th>
                <th>Очки</th>
                <th>Результат</th>
              </tr>
            </thead>
            <tbody>
              {playerMatches.map(match => (
                <tr key={match.id}>
                  <td>{match.round}</td>
                  <td>{getOpponentName(match)}</td>
                  <td>{getOpponentTeam(match) || '-'}</td>
                  <td>{getPlayerScore(match)}</td>
                  <td className={`result-${getResult(match).toLowerCase()}`}>
                    {getResult(match)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PlayerDetails;