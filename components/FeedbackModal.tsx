import React from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

// ===================================================================================
// ACCIÓN REQUERIDA:
// 1. Ve a https://tally.so/ (es gratis) y crea un formulario para tu feedback.
// 2. Publica el formulario y copia el enlace que te dan.
// 3. Pega ese enlace aquí abajo.
// ===================================================================================
const TALLY_FORM_URL = 'https://tally.so/embed/wdBlQq?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1';


const FeedbackModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" 
        aria-modal="true" 
        role="dialog"
        onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg h-3/4 max-h-[600px] animate-fade-in-up flex flex-col"
        onClick={e => e.stopPropagation()} // Evita que el clic dentro del modal lo cierre
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 flex-shrink-0">
          <h2 className="text-lg font-bold text-slate-900">Danos tu opinión</h2>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="flex-grow overflow-auto">
            {TALLY_FORM_URL.includes('...') ? (
                <div className="p-8 text-center text-slate-600">
                    <h3 className="font-bold text-lg text-slate-800">Configuración Requerida</h3>
                    <p className="mt-2">El desarrollador necesita configurar la URL del formulario de feedback en el archivo <code className="bg-slate-100 text-slate-800 px-1 py-0.5 rounded text-sm">components/FeedbackModal.tsx</code>.</p>
                </div>
            ) : (
                <iframe
                    src={TALLY_FORM_URL}
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    marginHeight={0}
                    marginWidth={0}
                    title="Formulario de Feedback"
                    className="w-full h-full"
                ></iframe>
            )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;