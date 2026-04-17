import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tournament, Team } from '../types';
import { loadTournament } from '../utils/storage';
import { calculateTeamScores } from '../utils/swiss';
import './TeamStandings.css';

const TeamStandings: React.FC = () => {
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    const loaded = loadTournament();
    if (!loaded) {
      navigate('/setup');
      return;
    }
    
    const updatedTeams = calculateTeamScores(loaded.teams, loaded.players, loaded.countingPlayers);
    const sorted = [...updatedTeams].sort((a, b) => b.totalPoints - a.totalPoints);
    
    setTournament(loaded);
    setTeams(sorted);
  }, [navigate]);

  const getTeamPlayers = (teamId: string) => {
    if (!tournament) return [];
    const teamPlayers = tournament.players.filter(p => p.teamId === teamId);
    return teamPlayers.sort((a, b) => b.points - a.points);
  };

  if (!tournament) return <div>Загрузка...</div>;

  return (
    <div className="team-standings-container">
      <div className="team-standings-card">
        <div className="standings-header">
          <h2>Командный зачет</h2>
          <h3>{tournament.name}</h3>
          <div className="standings-tabs">
            <button 
              className="tab-btn"
              onClick={() => navigate('/standings')}
            >
              Индивидуальный
            </button>
            <button 
              className="tab-btn active"
              onClick={() => navigate('/team-standings')}
            >
              Командный
            </button>
          </div>
          <p className="counting-info">
            Лучшие {tournament.countingPlayers} игроки из каждой команды
          </p>
        </div>
        
        <div className="teams-list">
          {teams.map((team, index) => {
            const teamPlayers = getTeamPlayers(team.id);
            const countingPlayers = teamPlayers.slice(0, tournament.countingPlayers);
            const nonCountingPlayers = teamPlayers.slice(tournament.countingPlayers);
            
            return (
              <div key={team.id} className="team-card">
                <div className="team-header">
                  <div className="team-rank">#{index + 1}</div>
                  <div className="team-info">
                    <div className="team-name">{team.name}</div>
                    <div className="team-total">Суммарный счёт: {team.totalPoints.toFixed(1)}</div>
                  </div>
                </div>
                
                <div className="team-players">
                  <div className="players-section">
                    <div className="section-title">Учитываемые игроки ({tournament.countingPlayers})</div>
                    {countingPlayers.map(player => (
                      <div 
                        key={player.id} 
                        className="player-item counting"
                        onClick={() => navigate(`/player/${player.id}`)}
                      >
                        <span className="player-name">
                          {player.firstName} {player.lastName}
                        </span>
                        <span className="player-points">{player.points.toFixed(1)} очков</span>
                      </div>
                    ))}
                  </div>
                  
                  {nonCountingPlayers.length > 0 && (
                    <div className="players-section">
                      <div className="section-title">Другие игроки</div>
                      {nonCountingPlayers.map(player => (
                        <div 
                          key={player.id} 
                          className="player-item"
                          onClick={() => navigate(`/player/${player.id}`)}
                        >
                          <span className="player-name">
                            {player.firstName} {player.lastName}
                          </span>
                          <span className="player-points">{player.points.toFixed(1)} очков</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TeamStandings;