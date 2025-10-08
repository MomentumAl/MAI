import React from 'react';
import { MaiLogo } from './IconComponents';

interface Props {
  onShowLegal: (type: 'terms' | 'privacy') => void;
  onShowFeedback: () => void;
}

const Footer: React.FC<Props> = ({ onShowLegal, onShowFeedback }) => {
  return (
    <footer className="w-full py-6 mt-auto">
      <div className="container mx-auto px-4 text-center">
        <div className="bg-slate-100/50 backdrop-blur-sm rounded-2xl py-4 px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <MaiLogo />
            <p className="text-xs text-slate-600">
              &copy; {new Date().getFullYear()} MAI: Momentum Athlete Intelligence.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onShowFeedback} className="text-xs text-slate-600 hover:text-amber-700 transition-colors">
              Feedback
            </button>
            <span className="text-slate-400">|</span>
            <button onClick={() => onShowLegal('terms')} className="text-xs text-slate-600 hover:text-amber-700 transition-colors">
              Términos de Servicio
            </button>
            <span className="text-slate-400">|</span>
            <button onClick={() => onShowLegal('privacy')} className="text-xs text-slate-600 hover:text-amber-700 transition-colors">
              Política de Privacidad
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
