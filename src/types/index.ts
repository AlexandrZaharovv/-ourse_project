export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  rating: number;
  teamId: string;
  points: number;
  opponents: string[];
  buchholz: number;
}

export interface Team {
  id: string;
  name: string;
  playerIds: string[];
  totalPoints: number;
  bestPlayersCount: number;
}

export interface Match {
  id: string;
  round: number;
  player1Id: string;
  player2Id: string;
  player1Score: number | null;
  player2Score: number | null;
}

export interface Tournament {
  id: string;
  name: string;
  numParticipants: number;
  numTeams: number;
  numRounds: number;
  playersPerTeam: number;
  countingPlayers: number;
  currentRound: number;
  players: Player[];
  teams: Team[];
  matches: Match[];
  createdAt: number;
}

export interface TournamentSetupData {
  name: string;
  numParticipants: number;
  numTeams: number;
  numRounds: number;
  playersPerTeam: number;
  countingPlayers: number;
}