import React from 'react';
import { UserData } from '../types';
import { RACE_DISTANCES, EXPERIENCE_LEVELS } from '../constants';

interface Props {
  data: UserData;
  onDataChange: (data: Partial<UserData>) => void;
}

const Step2Experience: React.FC<Props> = ({ data, onDataChange }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onDataChange({ [e.target.name]: e.target.value });
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-800">🎯 Experiencia y Objetivos</h2>
        <p className="text-slate-500 text-sm mt-1">Cuéntanos sobre tu trayectoria y a dónde quieres llegar.</p>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Nivel de Experiencia</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {EXPERIENCE_LEVELS.map(level => (
            <label
              key={level.id}
              className={`relative flex cursor-pointer rounded-xl border p-4 shadow-sm transition-all ${data.experience === level.id ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500' : 'bg-white border-slate-300 hover:border-slate-400'}`}
            >
              <input type="radio" name="experience" value={level.id} checked={data.experience === level.id} onChange={handleChange} className="sr-only" />
              <span className="flex flex-1">
                <span className="flex flex-col">
                  <span className="block text-sm font-semibold text-slate-900">{level.label}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
        <div>
          <label htmlFor="goalDistance" className="block text-sm font-medium text-slate-700 mb-1">Distancia Objetivo</label>
          <select id="goalDistance" name="goalDistance" value={data.goalDistance} onChange={handleChange} className="block w-full px-3.5 py-2.5 text-base bg-white border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-xl shadow-sm">
            {RACE_DISTANCES.map(distance => (
              <option key={distance} value={distance}>{distance}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="goalTime" className="block text-sm font-medium text-slate-700 mb-1">Meta de Tiempo (ej. 45 min)</label>
          <input type="text" name="goalTime" id="goalTime" value={data.goalTime} onChange={handleChange} className="block w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="Opcional" />
        </div>
      </div>
    </div>
  );
};

export default Step2Experience;