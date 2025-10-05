import React from 'react';

interface FooterProps {
  onShowTerms: () => void;
  onShowPrivacy: () => void;
  onShowFeedback: () => void;
}

const Footer: React.FC<FooterProps> = ({ onShowTerms, onShowPrivacy, onShowFeedback }) => {
  return (
    <footer className="bg-slate-50 border-t border-slate-200">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <div className="mb-4 md:mb-0">
            <h3 className="text-lg font-bold text-slate-800">Momentum AI</h3>
            <p className="text-sm text-slate-500 mt-1">Tu entrenador de running personal, potenciado por IA.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-sm">
             <button onClick={onShowFeedback} className="text-slate-600 hover:text-blue-600 transition-colors">
              Enviar Feedback
            </button>
            <button onClick={onShowTerms} className="text-slate-600 hover:text-blue-600 transition-colors">
              Términos de Servicio
            </button>
            <button onClick={onShowPrivacy} className="text-slate-600 hover:text-blue-600 transition-colors">
              Política de Privacidad
            </button>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} Momentum AI. Todos los derechos reservados.</p>
          <p className="mt-1">
            Planes generados por IA. Consulta siempre a un profesional antes de empezar un nuevo programa de ejercicio.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
