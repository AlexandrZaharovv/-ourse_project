import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Team, Tournament } from '../types';
import { loadTournament, saveTournament } from '../utils/storage';
import './TeamsInput.css';

const TeamsInput: React.FC = () => {
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    const loaded = loadTournament();
    if (!loaded) {
      navigate('/setup');
      return;
    }
    setTournament(loaded);
    if (loaded.teams.length > 0) {
      setTeams(loaded.teams);
    } else {
      // Инициализируем пустые команды
      const initialTeams: Team[] = Array.from({ length: loaded.numTeams }, (_, i) => ({
        id: `team-${i}`,
        name: '',
        playerIds: [],
        totalPoints: 0,
        bestPlayersCount: loaded.countingPlayers,
      }));
      setTeams(initialTeams);
    }
  }, [navigate]);

  const handleTeamChange = (index: number, name: string) => {
    const updated = [...teams];
    updated[index] = { ...updated[index], name };
    setTeams(updated);
  };

  const handleSubmit = () => {
    const isValid = teams.every(team => team.name.trim());
    if (!isValid) {
      alert('Пожалуйста, добавтье имена всем командам');
      return;
    }

    if (tournament) {
      const updatedTournament = { ...tournament, teams };
      saveTournament(updatedTournament);
      navigate('/participants');
    }
  };

  if (!tournament) return <div>Загрузка...</div>;

  return (
    <div className="teams-container">
      <div className="teams-card">
        <h2>Названия команд</h2>
        <p className="info-text">
          Введите названия для {tournament.numTeams} команд
        </p>
        
        <div className="teams-list">
          {teams.map((team, index) => (
            <div key={team.id} className="team-row">
              <label className="team-label">Команда {index + 1}</label>
              <input
                type="text"
                placeholder="Название команды"
                value={team.name}
                onChange={(e) => handleTeamChange(index, e.target.value)}
                className="team-input"
              />
            </div>
          ))}
        </div>
        
        <button onClick={handleSubmit} className="btn-primary">
          Следующий шаг: добавить участников
        </button>
      </div>
    </div>
  );
};

export default TeamsInput;