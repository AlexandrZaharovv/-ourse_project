// import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import TournamentSetup from './components/TournamentSetup';
import TeamsInput from './components/TeamsInput';
import ParticipantsInput from './components/ParticipantsInput';
import TournamentView from './components/TournamentView';
import Standings from './components/Standings';
import TeamStandings from './components/TeamStandings';
import PlayerDetails from './components/PlayerDetails';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/setup" replace />} />
          <Route path="setup" element={<TournamentSetup />} />
          <Route path="teams" element={<TeamsInput />} />
          <Route path="participants" element={<ParticipantsInput />} />
          <Route path="tournament" element={<TournamentView />} />
          <Route path="standings" element={<Standings />} />
          <Route path="team-standings" element={<TeamStandings />} />
          <Route path="player/:id" element={<PlayerDetails />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;