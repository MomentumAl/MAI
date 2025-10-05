import React from 'react';
import { UserData } from '../types';

interface Props {
  data: UserData;
  onDataChange: (data: Partial<UserData>) => void;
  error?: string;
}

const Step1Profile: React.FC<Props> = ({ data, onDataChange, error }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumeric = ['age', 'weight', 'height'].includes(name);
    onDataChange({ [name]: isNumeric ? (value === '' ? '' : Number(value)) : value });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-800">📝 Tu Perfil Básico</h2>
        <p className="text-slate-500 text-sm mt-1">Empecemos con algunos datos básicos para personalizar tu experiencia.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
          <input type="text" name="name" id="name" value={data.name} onChange={handleChange} className="block w-full px-4 py-2.5 text-slate-900 bg-white border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="Tu nombre" />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input 
            type="email" 
            name="email" 
            id="email" 
            value={data.email} 
            onChange={handleChange} 
            className={`block w-full px-4 py-2.5 text-slate-900 bg-white border rounded-xl shadow-sm focus:outline-none focus:ring-2 sm:text-sm ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-slate-300 focus:ring-blue-500 focus:border-blue-500'}`} 
            placeholder="tu@email.com" 
            aria-invalid={!!error}
            aria-describedby="email-error"
          />
          {error && <p id="email-error" className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
        <div>
          <label htmlFor="age" className="block text-sm font-medium text-slate-700 mb-1">Edad</label>
          <input type="number" name="age" id="age" value={data.age} onChange={handleChange} className="block w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="30" />
        </div>
        <div>
          <label htmlFor="sex" className="block text-sm font-medium text-slate-700 mb-1">Sexo</label>
          <select id="sex" name="sex" value={data.sex} onChange={handleChange} className="block w-full px-3.5 py-2.5 text-base bg-white border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-xl shadow-sm">
            <option value="">Selecciona...</option>
            <option value="masculino">Masculino</option>
            <option value="femenino">Femenino</option>
            <option value="otro">Prefiero no decirlo</option>
          </select>
        </div>
        <div>
          <label htmlFor="weight" className="block text-sm font-medium text-slate-700 mb-1">Peso (kg)</label>
          <input type="number" name="weight" id="weight" value={data.weight} onChange={handleChange} className="block w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="70" />
        </div>
        <div>
          <label htmlFor="height" className="block text-sm font-medium text-slate-700 mb-1">Altura (cm)</label>
          <input type="number" name="height" id="height" value={data.height} onChange={handleChange} className="block w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="175" />
        </div>
      </div>
    </div>
  );
};

export default Step1Profile;