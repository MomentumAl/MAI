import React from 'react';
import { UserData, Sport } from '../types';

interface Props {
  data: UserData;
  onDataChange: (data: Partial<UserData>) => void;
  errors: { [key: string]: string };
  sports: Sport[];
}

const Step3Fitness: React.FC<Props> = ({ data, onDataChange, errors, sports }) => {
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
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const sportNames = sports.map(sport => ({
      running: 'Running',
      atletismo: 'Atletismo',
      natacion: 'Natación',
      ciclismo: 'Ciclismo'
  }[sport])).join(', ');

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-amber-900 dark:text-amber-200">🗓️ Condición y Disponibilidad <span className="text-amber-700 dark:text-amber-300 font-semibold">({sportNames})</span></h2>
        <p className="text-amber-800 dark:text-slate-400 text-sm mt-1">Información final para ajustar tu plan a la perfección.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="planStartDate" className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-1">Fecha de Inicio del Plan</label>
          <input 
            type="date" 
            name="planStartDate" 
            id="planStartDate" 
            value={data.planStartDate} 
            onChange={handleChange} 
            min={getTodayString()}
            className="block w-full px-4 py-2.5 bg-white/75 border border-amber-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm" 
          />
        </div>
        <div>
          <label htmlFor="raceDate" className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-1">Fecha de Competición Objetivo</label>
          <input 
            type="date" 
            name="raceDate" 
            id="raceDate" 
            value={data.raceDate} 
            onChange={handleChange} 
            min={data.planStartDate || getTodayString()}
            className={`block w-full px-4 py-2.5 bg-white/75 border rounded-xl shadow-sm focus:outline-none focus:ring-2 sm:text-sm ${errors.raceDate ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-amber-300 focus:ring-amber-500 focus:border-amber-500'}`} 
            aria-invalid={!!errors.raceDate}
            aria-describedby="raceDate-error"
          />
           {errors.raceDate && <p id="raceDate-error" className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.raceDate}</p>}
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-2">¿Cuántos días por semana puedes entrenar?</label>
        <div className="mt-2 grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[2, 3, 4, 5, 6, 7].map(day => (
            <button
              key={day}
              type="button"
              onClick={() => handleDaysChange(day)}
              className={`px-3 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                data.trainingDays === day 
                ? 'bg-amber-600 text-white shadow-md dark:bg-amber-500' 
                : 'bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600'
              }`}
            >
              {day}
            </button>
          ))}
        </div>
        {errors.trainingDays && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.trainingDays}</p>}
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
           <div className="w-11 h-6 bg-amber-200 rounded-full peer dark:bg-slate-600 peer-focus:ring-4 peer-focus:ring-amber-300 dark:peer-focus:ring-amber-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-amber-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
          <div className="ml-4">
            <span className="text-sm font-medium text-amber-800 dark:text-slate-300">
              Incluir entrenamientos a doble jornada (opcional)
            </span>
             <p className="text-xs text-amber-800 dark:text-slate-400 mt-1">
              La IA podrá programar dos sesiones en un mismo día en fases clave de tu entrenamiento.
            </p>
          </div>
        </label>
      </div>

    </div>
  );
};

export default Step3Fitness;