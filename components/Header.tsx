import React from 'react';
import { MaiLogo } from './IconComponents';

const Header: React.FC = () => {
  return (
    <header className="bg-amber-100/80 backdrop-blur-lg shadow-sm border-b border-amber-300/40 sticky top-0 z-40 dark:bg-slate-900/80 dark:border-slate-700/60">
      <div className="container mx-auto px-4 py-3 flex items-center">
        <MaiLogo />
        <h1 className="text-2xl font-bold text-amber-950 ml-2 tracking-tight dark:text-slate-50">
          MAI
        </h1>
        <span className="text-sm font-medium text-amber-800 ml-2 hidden sm:inline dark:text-slate-400">Momentum Athlete Intelligence</span>
      </div>
    </header>
  );
};

export default Header;