import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Player, Tournament, Team } from '../types';
import { loadTournament, saveTournament } from '../utils/storage';
import './ParticipantsInput.css';

const ParticipantsInput: React.FC = () => {
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    const loaded = loadTournament();
    if (!loaded || loaded.teams.length === 0) {
      navigate('/setup');
      return;
    }
    setTournament(loaded);
    setTeams(loaded.teams);
    
    if (loaded.players.length > 0) {
      setPlayers(loaded.players);
    } else {
      // Инициализируем пустых игроков
      const initialPlayers: Player[] = [];
      for (let i = 0; i < loaded.numParticipants; i++) {
        initialPlayers.push({
          id: `player-${i}`,
          firstName: '',
          lastName: '',
          rating: 1,
          teamId: '',
          points: 0,
          opponents: [],
          buchholz: 0,
        });
      }
      setPlayers(initialPlayers);
    }
  }, [navigate]);

  // Функция для подсчета текущего количества игроков в каждой команде
  const getTeamPlayerCounts = (): Map<string, number> => {
    const counts = new Map<string, number>();
    teams.forEach(team => {
      counts.set(team.id, 0);
    });
    
    players.forEach(player => {
      if (player.teamId) {
        counts.set(player.teamId, (counts.get(player.teamId) || 0) + 1);
      }
    });
    
    return counts;
  };

  // Функция для получения доступных команд для конкретного игрока
  const getAvailableTeamsForPlayer = (playerIndex: number): { teamId: string; teamName: string; currentCount: number }[] => {
    if (!tournament) return [];
    
    const counts = getTeamPlayerCounts();
    const currentPlayerTeam = players[playerIndex].teamId;
    
    // Все команды, которые либо не заполнены, либо это текущая команда игрока
    return teams.map(team => ({
      teamId: team.id,
      teamName: team.name,
      currentCount: counts.get(team.id) || 0,
      isAvailable: (counts.get(team.id) || 0) < tournament.playersPerTeam || currentPlayerTeam === team.id
    })).filter(team => team.isAvailable);
  };

  const handlePlayerChange = (index: number, field: keyof Player, value: string | number) => {
    const updated = [...players];
    updated[index] = { ...updated[index], [field]: value };
    setPlayers(updated);
  };

  const handleTeamAssignment = (index: number, teamId: string) => {
    const updated = [...players];
    updated[index] = { ...updated[index], teamId };
    setPlayers(updated);
  };

  const handleSubmit = () => {
    if (!tournament) return;

    // Проверяем, что все поля заполнены
    const isValid = players.every(p => 
      p.firstName.trim() && p.lastName.trim() && p.teamId
    );
    
    if (!isValid) {
      alert('Please fill in all participant names and assign them to teams');
      return;
    }

    // Проверяем, что в каждой команде правильное количество игроков
    const teamCounts = new Map<string, number>();
    players.forEach(p => {
      teamCounts.set(p.teamId, (teamCounts.get(p.teamId) || 0) + 1);
    });

    const hasCorrectCounts = teams.every(team => 
      teamCounts.get(team.id) === tournament.playersPerTeam
    );

    if (!hasCorrectCounts) {
      alert(`Each team must have exactly ${tournament.playersPerTeam} players`);
      return;
    }

    // Обновляем команды с ID игроков
    const updatedTeams = teams.map(team => ({
      ...team,
      playerIds: players.filter(p => p.teamId === team.id).map(p => p.id),
    }));

    const updatedTournament = { 
      ...tournament, 
      players,
      teams: updatedTeams,
    };
    
    saveTournament(updatedTournament);
    navigate('/tournament');
  };

  if (!tournament) return <div>Загрузка...</div>;

  const playersPerTeam = tournament.playersPerTeam;
  const teamCounts = getTeamPlayerCounts();

  return (
    <div className="participants-container">
      <div className="participants-card">
        <h2>Участники</h2>
        <p className="info-text">
          Добавить {tournament.numParticipants} участника ({playersPerTeam} в команду)
        </p>
        
        {/* Отображение заполненности команд */}
        <div className="teams-status">
          {teams.map(team => {
            const count = teamCounts.get(team.id) || 0;
            const isFull = count === playersPerTeam;
            return (
              <div key={team.id} className={`team-status-badge ${isFull ? 'full' : 'available'}`}>
                {team.name}: {count}/{playersPerTeam}
              </div>
            );
          })}
        </div>
        
        <div className="players-list">
          <div className="players-header">
            <div>Имя</div>
            <div>Фамилия</div>
            <div>Рейтинг</div>
            <div>Команда</div>
          </div>
          
          {players.map((player, index) => {
            const availableTeamsForPlayer = getAvailableTeamsForPlayer(index);
            
            return (
              <div key={player.id} className="player-row">
                <input
                  type="text"
                  placeholder="Имя"
                  value={player.firstName}
                  onChange={(e) => handlePlayerChange(index, 'firstName', e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Фамилия"
                  value={player.lastName}
                  onChange={(e) => handlePlayerChange(index, 'lastName', e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Рейтинг"
                  value={player.rating}
                  onChange={(e) => handlePlayerChange(index, 'rating', parseInt(e.target.value))}
                />
                <select
                  value={player.teamId}
                  onChange={(e) => handleTeamAssignment(index, e.target.value)}
                  className={!player.teamId ? 'empty-select' : ''}
                >
                  <option value="">Выбрать команду</option>
                  {availableTeamsForPlayer.map(team => (
                    <option key={team.teamId} value={team.teamId}>
                      {team.teamName}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
        
        <button onClick={handleSubmit} className="btn-primary">
          Начать турнир
        </button>
      </div>
    </div>
  );
};

export default ParticipantsInput;