import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import './Layout.css';

const Layout: React.FC = () => {
  const location = useLocation();

  // Функция для проверки, активна ли вкладка
  const isActive = (path: string) => {
    if (path === '/standings') {
      // Вкладка Standings активна для обоих путей: /standings и /team-standings
      return location.pathname === '/standings' || location.pathname === '/team-standings';
    }
    return location.pathname === path;
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/" className="nav-brand">
            Лично-командный турнир
          </Link>
          <div className="nav-links">
            <Link to="/setup" className={isActive('/setup') ? 'active' : ''}>
              Настройка турнира
            </Link>
            <Link to="/teams" className={isActive('/teams') ? 'active' : ''}>
              Команды
            </Link>
            <Link to="/participants" className={isActive('/participants') ? 'active' : ''}>
              Участники
            </Link>
            <Link to="/tournament" className={isActive('/tournament') ? 'active' : ''}>
              Турнир
            </Link>
            <Link to="/standings" className={isActive('/standings') ? 'active' : ''}>
              Результаты
            </Link>
          </div>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;