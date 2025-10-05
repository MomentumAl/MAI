import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-200 sticky top-0 z-40">
      <div className="container mx-auto px-4 py-3 flex items-center">
        <img src="/logo.png" alt="MAI Logo" className="h-10 w-auto" />
        <h1 className="text-2xl font-bold text-slate-900 ml-3 tracking-tight">
          Momentum <span className="text-blue-600">AI</span>
        </h1>
      </div>
    </header>
  );
};

export default Header;