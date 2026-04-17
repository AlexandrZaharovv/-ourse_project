import { Player, Match, Team } from '../types';

export const generateSwissPairs = (
  players: Player[], 
  teams: Team[]
): { player1Id: string; player2Id: string }[] => {
  // Отбираем активных игроков
  const activePlayers = [...players];
  
  // Сортируем по очкам (по убыванию), затем по рейтингу
  activePlayers.sort((a, b) => {
    if (a.points !== b.points) return b.points - a.points;
    return b.rating - a.rating;
  });

  const paired: Set<string> = new Set();
  const pairs: { player1Id: string; player2Id: string }[] = [];

  // Создаем карту команда -> игроки для быстрой проверки
  const teamPlayersMap = new Map<string, Set<string>>();
  teams.forEach(team => {
    teamPlayersMap.set(team.id, new Set(team.playerIds));
  });

  const getPlayerTeam = (playerId: string): string | undefined => {
    return teams.find(t => t.playerIds.includes(playerId))?.id;
  };

  for (let i = 0; i < activePlayers.length; i++) {
    const player = activePlayers[i];
    if (paired.has(player.id)) continue;

    let opponent = null;
    const playerTeam = getPlayerTeam(player.id);

    // Ищем соперника из другой команды, с которым игрок еще не играл
    for (let j = i + 1; j < activePlayers.length; j++) {
      const candidate = activePlayers[j];
      const candidateTeam = getPlayerTeam(candidate.id);
      
      if (!paired.has(candidate.id) && 
          !player.opponents.includes(candidate.id) &&
          playerTeam !== candidateTeam) {
        opponent = candidate;
        break;
      }
    }

    // Если не нашли из другой команды, ищем любого (вдруг остались только из одной команды)
    if (!opponent) {
      for (let j = i + 1; j < activePlayers.length; j++) {
        const candidate = activePlayers[j];
        if (!paired.has(candidate.id) && !player.opponents.includes(candidate.id)) {
          opponent = candidate;
          break;
        }
      }
    }

    if (opponent) {
      pairs.push({ player1Id: player.id, player2Id: opponent.id });
      paired.add(player.id);
      paired.add(opponent.id);
    } else if (!paired.has(player.id)) {
      // BYE
      pairs.push({ player1Id: player.id, player2Id: '' });
      paired.add(player.id);
    }
  }

  return pairs;
};

export const calculateBuchholz = (players: Player[]): Player[] => {
  // Создаем карту для быстрого поиска очков игроков
  const playerPoints: Map<string, number> = new Map();
  players.forEach(p => playerPoints.set(p.id, p.points));

  return players.map(player => {
    let buchholz = 0;
    player.opponents.forEach(opponentId => {
      buchholz += playerPoints.get(opponentId) || 0;
    });
    return { ...player, buchholz };
  });
};

export const updatePlayerStats = (players: Player[], matches: Match[]): Player[] => {
  const updatedPlayers = players.map(p => ({
    ...p,
    points: 0,
    opponents: [] as string[],
  }));

  const playerMap = new Map(updatedPlayers.map(p => [p.id, p]));

  matches.forEach(match => {
    if (match.player1Score !== null && match.player2Score !== null) {
      const p1 = playerMap.get(match.player1Id);
      const p2 = playerMap.get(match.player2Id);
      
      if (p1 && p2) {
        // Добавляем оппонентов
        if (!p1.opponents.includes(match.player2Id)) {
          p1.opponents.push(match.player2Id);
        }
        if (!p2.opponents.includes(match.player1Id)) {
          p2.opponents.push(match.player1Id);
        }

        // Начисляем очки
        if (match.player1Score > match.player2Score) {
          p1.points += 1;
        } else if (match.player2Score > match.player1Score) {
          p2.points += 1;
        } else {
          p1.points += 0.5;
          p2.points += 0.5;
        }
      }
    }
  });

  return calculateBuchholz(updatedPlayers);
};

export const calculateTeamScores = (teams: Team[], players: Player[], countingPlayers: number): Team[] => {
  return teams.map(team => {
    // Получаем очки всех игроков команды
    const teamPlayerPoints = team.playerIds
      .map(playerId => players.find(p => p.id === playerId))
      .filter(p => p !== undefined)
      .map(p => p!.points)
      .sort((a, b) => b - a); // Сортируем по убыванию
    
    // Суммируем лучшие результаты
    const bestPoints = teamPlayerPoints.slice(0, countingPlayers);
    const totalPoints = bestPoints.reduce((sum, points) => sum + points, 0);
    
    return {
      ...team,
      totalPoints,
    };
  });
};