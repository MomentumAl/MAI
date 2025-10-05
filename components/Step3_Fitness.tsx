import React from 'react';
import { UserData } from '../types';

interface Props {
  data: UserData;
  onDataChange: (data: Partial<UserData>) => void;
}

const Step3Fitness: React.FC<Props> = ({ data, onDataChange }) => {
   const handleDaysChange = (days: number) => {
    onDataChange({ trainingDays: days });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     onDataChange({ [e.target.name]: e.target.value });
  }

  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate() + 1).padStart(2, '0'); // Start from tomorrow
    return `${year}-${month}-${day}`;
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-800">🗓️ Condición y Disponibilidad</h2>
        <p className="text-slate-500 text-sm mt-1">Información final para ajustar tu plan a la perfección.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="raceDate" className="block text-sm font-medium text-slate-700 mb-1">Fecha de Carrera Objetivo</label>
          <input 
            type="date" 
            name="raceDate" 
            id="raceDate" 
            value={data.raceDate} 
            onChange={handleChange} 
            min={getTodayString()}
            className="block w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" 
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">¿Cuántos días por semana puedes entrenar?</label>
        <div className="mt-2 grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[2, 3, 4, 5, 6, 7].map(day => (
            <button
              key={day}
              type="button"
              onClick={() => handleDaysChange(day)}
              className={`px-3 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                data.trainingDays === day 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="relative inline-flex items-start cursor-pointer">
          <input
            type="checkbox"
            name="allowDoubleDays"
            checked={data.allowDoubleDays}
            onChange={(e) => onDataChange({ allowDoubleDays: e.target.checked })}
            className="sr-only peer"
          />
           <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          <div className="ml-4">
            <span className="text-sm font-medium text-slate-700">
              Incluir entrenamientos a doble jornada (opcional)
            </span>
             <p className="text-xs text-slate-500 mt-1">
              La IA podrá programar dos sesiones en un mismo día en fases clave de tu entrenamiento.
            </p>
          </div>
        </label>
      </div>

    </div>
  );
};

export default Step3Fitness;