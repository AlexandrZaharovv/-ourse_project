import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TournamentSetupData } from '../types';
import { saveTournament, clearTournament } from '../utils/storage';
import './TournamentSetup.css';

const TournamentSetup: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<TournamentSetupData>({
    name: 'test',
    numParticipants: 4,
    numTeams: 2,
    numRounds: 2,
    playersPerTeam: 2,
    countingPlayers: 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.numParticipants !== formData.numTeams * formData.playersPerTeam) {
      alert(`Количество учачстников (${formData.numParticipants}) должно быть равно командам (${formData.numTeams}) × количество участников в команде (${formData.playersPerTeam})`);
      return;
    }
    
    if (formData.countingPlayers > formData.playersPerTeam) {
      alert(`Counting players (${formData.countingPlayers}) cannot exceed players per team (${formData.playersPerTeam})`);
      return;
    }
    
    const tournament = {
      id: Date.now().toString(),
      name: formData.name,
      numParticipants: formData.numParticipants,
      numTeams: formData.numTeams,
      numRounds: formData.numRounds,
      playersPerTeam: formData.playersPerTeam,
      countingPlayers: formData.countingPlayers,
      currentRound: 1,
      players: [],
      teams: [],
      matches: [],
      createdAt: Date.now(),
    };
    
    clearTournament();
    saveTournament(tournament);
    navigate('/teams');
  };

  return (
    <div className="setup-container">
      <div className="setup-card">
        <h2>Настройка турнира</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Название турнира</label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="Напишите название турнира"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="numTeams">Количество команд</label>
              <input
                type="number"
                id="numTeams"
                min="2"
                max="20"
                value={formData.numTeams}
                onChange={(e) => {
                  const teams = parseInt(e.target.value);
                  setFormData({ 
                    ...formData, 
                    numTeams: teams,
                    numParticipants: teams * formData.playersPerTeam
                  });
                }}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="playersPerTeam">Игроков в команде</label>
              <input
                type="number"
                id="playersPerTeam"
                min="1"
                max="10"
                value={formData.playersPerTeam}
                onChange={(e) => {
                  const playersPerTeam = parseInt(e.target.value);
                  setFormData({ 
                    ...formData, 
                    playersPerTeam: playersPerTeam,
                    numParticipants: formData.numTeams * playersPerTeam
                  });
                }}
                required
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="numParticipants">Количество участников</label>
              <input
                type="number"
                id="numParticipants"
                value={formData.numParticipants}
                disabled
                className="disabled-input"
              />
              <small className="form-hint">{formData.numTeams} команды × {formData.playersPerTeam} игроков</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="countingPlayers">Учитываемые игроки</label>
              <input
                type="number"
                id="countingPlayers"
                min="1"
                max={formData.playersPerTeam}
                value={formData.countingPlayers}
                onChange={(e) => setFormData({ ...formData, countingPlayers: parseInt(e.target.value) })}
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="numRounds">Количество раундов</label>
            <input
              type="number"
              id="numRounds"
              min="1"
              max="20"
              value={formData.numRounds}
              onChange={(e) => setFormData({ ...formData, numRounds: parseInt(e.target.value) })}
              required
            />
          </div>
          
          <button type="submit" className="btn-primary">
            Следующий шаг: добавить команды
          </button>
        </form>
      </div>
    </div>
  );
};

export default TournamentSetup;