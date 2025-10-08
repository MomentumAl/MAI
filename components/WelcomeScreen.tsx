import React from 'react';
import { MaiLogo } from './IconComponents';

interface Props {
  onStart: () => void;
}

const WelcomeScreen: React.FC<Props> = ({ onStart }) => {
  return (
    <div className="w-full max-w-2xl mx-auto text-center animate-fade-in-up">
      <div className="bg-slate-900/60 backdrop-blur-md p-8 sm:p-12 rounded-2xl border border-white/20 shadow-2xl [text-shadow:0_2px_6px_rgba(0,0,0,0.7)]">
        <MaiLogo className="w-24 h-24 mx-auto" />
        <h1 className="mt-6 text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Bienvenido/a a MAI
        </h1>
        <p className="mt-1 text-lg font-medium text-amber-200">
          Momentum Athlete Intelligence
        </p>
        <p className="mt-6 text-lg text-amber-50 max-w-xl mx-auto leading-relaxed">
          Planes de entrenamiento diseñados por <strong className="font-bold text-amber-100">expertos mundiales</strong> y potenciados por <strong className="font-bold text-amber-100">Inteligencia Artificial</strong> para llevarte al siguiente nivel.
        </p>
        <div className="mt-10">
          <button
            onClick={onStart}
            className="px-8 py-3.5 text-base font-semibold text-white bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl hover:from-amber-600 hover:to-orange-700 transition-all duration-300 shadow-lg shadow-black/40 hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Comenzar a Entrenar
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;