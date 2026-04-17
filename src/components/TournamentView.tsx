import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tournament, Match } from '../types';
import { loadTournament, saveTournament } from '../utils/storage';
import { generateSwissPairs, updatePlayerStats, calculateTeamScores } from '../utils/swiss';
import './TournamentView.css';

type MatchResult = 'win' | 'loss' | 'draw' | null;

interface MatchResultState {
  [matchId: string]: {
    result: MatchResult;
    winner?: string;
  };
}

const TournamentView: React.FC = () => {
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [currentMatches, setCurrentMatches] = useState<Match[]>([]);
  const [results, setResults] = useState<MatchResultState>({});
  const [isLoading, setIsLoading] = useState(true);

  // Функция для загрузки и генерации текущего раунда
  const loadCurrentRound = () => {
    const loaded = loadTournament();
    if (!loaded || loaded.players.length === 0 || loaded.teams.length === 0) {
      navigate('/setup');
      return false;
    }
    
    // Проверяем, завершен ли турнир
    if (loaded.currentRound > loaded.numRounds) {
      setTournament(loaded);
      setIsLoading(false);
      return true;
    }
    
    // Проверяем, есть ли уже матчи для текущего раунда
    const existingMatches = loaded.matches.filter(m => m.round === loaded.currentRound);
    
    if (existingMatches.length === 0) {
      // Генерируем новые пары для текущего раунда
      const pairs = generateSwissPairs(loaded.players, loaded.teams);
      const newMatches: Match[] = pairs.map((pair, idx) => ({
        id: `${loaded.currentRound}-${idx}`,
        round: loaded.currentRound,
        player1Id: pair.player1Id,
        player2Id: pair.player2Id,
        player1Score: null,
        player2Score: null,
      }));
      
      const updated = { 
        ...loaded, 
        matches: [...loaded.matches, ...newMatches] 
      };
      saveTournament(updated);
      setTournament(updated);
      setCurrentMatches(newMatches);
    } else {
      setTournament(loaded);
      setCurrentMatches(existingMatches);
    }
    
    setIsLoading(false);
    return true;
  };

  // Загружаем данные при монтировании и после каждого обновления
  useEffect(() => {
    loadCurrentRound();
  }, [navigate]);

  const getPlayerName = (playerId: string) => {
    if (!playerId) return 'BYE';
    const player = tournament?.players.find(p => p.id === playerId);
    return player ? `${player.firstName} ${player.lastName}` : 'Unknown';
  };

  const getPlayerTeam = (playerId: string) => {
    const player = tournament?.players.find(p => p.id === playerId);
    if (!player) return null;
    const team = tournament?.teams.find(t => t.id === player.teamId);
    return team ? team.name : null;
  };

  const handleResultSelect = (matchId: string, player1Id: string, player2Id: string, result: 'win1' | 'win2' | 'draw') => {
    let newResult: MatchResultState[''] = { result: null };
    
    if (result === 'win1') {
      newResult = { result: 'win', winner: player1Id };
    } else if (result === 'win2') {
      newResult = { result: 'win', winner: player2Id };
    } else if (result === 'draw') {
      newResult = { result: 'draw' };
    }
    
    setResults(prev => ({ ...prev, [matchId]: newResult }));
  };

  const isResultSelected = (matchId: string, resultType: 'win1' | 'win2' | 'draw') => {
    const result = results[matchId];
    if (!result || !result.result) return false;
    
    const match = currentMatches.find(m => m.id === matchId);
    if (!match) return false;
    
    if (resultType === 'draw') return result.result === 'draw';
    if (resultType === 'win1') return result.result === 'win' && result.winner === match.player1Id;
    if (resultType === 'win2') return result.result === 'win' && result.winner === match.player2Id;
    
    return false;
  };

  const submitScores = () => {
    if (!tournament) return;

    // Проверяем, что все матчи имеют результат (кроме BYE)
    const allMatchesHaveResults = currentMatches.every(match => {
      if (!match.player2Id) return true; // BYE матч
      return results[match.id] && results[match.id].result !== null;
    });

    if (!allMatchesHaveResults) {
      alert('Please select a result for all matches');
      return;
    }

    // Преобразуем результаты в числовые очки
    const updatedMatches = currentMatches.map(match => {
      const result = results[match.id];
      if (!result || !result.result) return match;
      
      if (!match.player2Id) {
        // BYE - игрок получает 1 очко
        return { ...match, player1Score: 1, player2Score: 0 };
      }
      
      if (result.result === 'draw') {
        return { ...match, player1Score: 0.5, player2Score: 0.5 };
      } else if (result.result === 'win') {
        if (result.winner === match.player1Id) {
          return { ...match, player1Score: 1, player2Score: 0 };
        } else {
          return { ...match, player1Score: 0, player2Score: 1 };
        }
      }
      
      return match;
    });

    // Обновляем все матчи турнира
    const otherMatches = tournament.matches.filter(m => m.round !== tournament.currentRound);
    const allMatches = [...otherMatches, ...updatedMatches];
    
    // Обновляем статистику игроков
    let updatedPlayers = updatePlayerStats(tournament.players, allMatches);
    let updatedTeams = calculateTeamScores(tournament.teams, updatedPlayers, tournament.countingPlayers);
    
    // Создаем обновленный турнир
    const updatedTournament = {
      ...tournament,
      players: updatedPlayers,
      teams: updatedTeams,
      matches: allMatches,
      currentRound: tournament.currentRound + 1,
    };
    
    // Сохраняем обновленный турнир
    saveTournament(updatedTournament);
    
    // Проверяем, завершен ли турнир
    if (updatedTournament.currentRound > tournament.numRounds) {
      navigate('/standings');
    } else {
      // Очищаем текущее состояние и перезагружаем следующий раунд
      setResults({});
      setCurrentMatches([]);
      setTournament(null);
      setIsLoading(true);
      
      // Принудительно перезагружаем следующий раунд
      setTimeout(() => {
        const loaded = loadTournament();
        if (loaded && loaded.currentRound <= loaded.numRounds) {
          loadCurrentRound();
        } else {
          navigate('/standings');
        }
      }, 100);
    }
  };

  if (isLoading) {
    return (
      <div className="tournament-container">
        <div className="tournament-card">
          <h2>Загрузка турнира...</h2>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="tournament-container">
        <div className="tournament-card">
          <h2>Турнир не найден</h2>
          <button onClick={() => navigate('/setup')} className="btn-primary">
            Создать турнир
          </button>
        </div>
      </div>
    );
  }

  const isLastRound = tournament.currentRound > tournament.numRounds;

  if (isLastRound) {
    return (
      <div className="tournament-container">
        <div className="tournament-card">
          <h2>Турнир завершен!</h2>
          <p>Все {tournament.numRounds} раундов были сыграны.</p>
          <button onClick={() => navigate('/standings')} className="btn-primary">
            Посмотреть финальные результаты
          </button>
        </div>
      </div>
    );
  }

  // Если нет матчей для текущего раунда, показываем сообщение
  if (currentMatches.length === 0) {
    return (
      <div className="tournament-container">
        <div className="tournament-card">
          <h2>Раунд {tournament.currentRound} из {tournament.numRounds}</h2>
          <p>Создание пар для раунад...</p>
          <button onClick={() => loadCurrentRound()} className="btn-primary">
            Создать пары
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tournament-container">
      <div className="tournament-card">
        <h2>Раунд {tournament.currentRound} из {tournament.numRounds}</h2>
        
        <div className="matches-list">
          {currentMatches.map(match => {
            const player1Name = getPlayerName(match.player1Id);
            const player2Name = getPlayerName(match.player2Id);
            const team1Name = getPlayerTeam(match.player1Id);
            const team2Name = getPlayerTeam(match.player2Id);
            const isBye = !match.player2Id;
            
            return (
              <div key={match.id} className="match-card">
                <div className="match-header">
                  <span className="match-round">Матч</span>
                  {!isBye && (
                    <span className="team-badge">
                      {team1Name} против {team2Name}
                    </span>
                  )}
                </div>
                
                <div className="match-players">
                  <div className="player-section">
                    <div className="player-name">{player1Name}</div>
                    {team1Name && <div className="player-team">{team1Name}</div>}
                  </div>
                  
                  <div className="vs-circle">VS</div>
                  
                  <div className="player-section">
                    <div className="player-name">{player2Name}</div>
                    {team2Name && <div className="player-team">{team2Name}</div>}
                  </div>
                </div>
                
                {!isBye ? (
                  <div className="result-buttons">
                    <button
                      className={`result-btn win-btn ${isResultSelected(match.id, 'win1') ? 'selected' : ''}`}
                      onClick={() => handleResultSelect(match.id, match.player1Id, match.player2Id, 'win1')}
                    >
                      🏆 {player1Name} Победил
                    </button>
                    <button
                      className={`result-btn draw-btn ${isResultSelected(match.id, 'draw') ? 'selected' : ''}`}
                      onClick={() => handleResultSelect(match.id, match.player1Id, match.player2Id, 'draw')}
                    >
                      🤝 Ничья
                    </button>
                    <button
                      className={`result-btn win-btn ${isResultSelected(match.id, 'win2') ? 'selected' : ''}`}
                      onClick={() => handleResultSelect(match.id, match.player1Id, match.player2Id, 'win2')}
                    >
                      🏆 {player2Name} Победил
                    </button>
                  </div>
                ) : (
                  <div className="bye-message">
                    <span className="bye-icon">🔄</span>
                    {player1Name} полчил техническую победу и забирает 1 очко
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        <button onClick={submitScores} className="btn-primary submit-btn">
          Закончить раунд {tournament.currentRound}
        </button>
      </div>
    </div>
  );
};

export default TournamentView;