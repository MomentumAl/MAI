import React, { useState, useEffect } from 'react';
import { UserData, TrainingPlanData, Workout } from '../types';
import { SaveIcon, AdjustIcon, ArrowLeftIcon, ArrowRightIcon } from './IconComponents';
import DarkModeToggle from './DarkModeToggle';
import WorkoutDetailModal from './WorkoutDetailModal';


interface Props {
  userData: UserData;
  onUpdate: (data: Partial<UserData>) => void;
  onInitiateReadjust: () => void;
  theme: string;
  setTheme: (theme: string) => void;
  plan: TrainingPlanData | null;
  isSubscribed: boolean;
}

const ProfileView: React.FC<Props> = ({ userData, onUpdate, onInitiateReadjust, theme, setTheme, plan, isSubscribed }) => {
  const [formData, setFormData] = useState(userData);
  const [hasChanged, setHasChanged] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [workoutsByDate, setWorkoutsByDate] = useState<Map<string, Workout[]>>(new Map());

  useEffect(() => {
    setFormData(userData);
  }, [userData]);

  useEffect(() => {
    const changed = JSON.stringify(formData) !== JSON.stringify(userData);
    setHasChanged(changed);
  }, [formData, userData]);
  
  useEffect(() => {
      if (!plan) return;
      const map = new Map<string, Workout[]>();
      plan.plan.forEach(week => {
          week.workouts.forEach(workout => {
              if (!workout.type.toLowerCase().includes('descanso')) {
                const dateStr = workout.date; // YYYY-MM-DD
                if (!map.has(dateStr)) {
                    map.set(dateStr, []);
                }
                map.get(dateStr)!.push(workout);
              }
          });
      });
      setWorkoutsByDate(map);
  }, [plan]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumeric = ['age', 'weight', 'height'].includes(name);
    const processedValue = isNumeric ? (value === '' ? '' : Number(value)) : value;

    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setShowSuccess(false);

    // Simulate network delay for better UX
    setTimeout(() => {
      onUpdate(formData);
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 500);
  };
  
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const generateCalendarGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    // JS getDay(): Sun=0, Mon=1...Sat=6. We want Mon=0.
    const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = lastDayOfMonth.getDate();
    
    const grid = [];

    // Days from previous month
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek; i > 0; i--) {
        grid.push({ day: prevMonthLastDay - i + 1, isCurrentMonth: false, workouts: [] });
    }

    // Days of current month
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const workouts = workoutsByDate.get(dateStr) || [];
        grid.push({ day, isCurrentMonth: true, date: new Date(year, month, day), workouts });
    }
    
    // Days from next month
    const remainingCells = 42 - grid.length; // 6 rows * 7 days grid
    for (let i = 1; i <= remainingCells; i++) {
        grid.push({ day: i, isCurrentMonth: false, workouts: [] });
    }
    return grid;
  };

  const calendarGrid = generateCalendarGrid();
  const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  return (
    <div className="bg-amber-100/80 dark:bg-slate-800/80 p-6 sm:p-8 rounded-2xl shadow-lg border border-amber-300/40 dark:border-slate-700/60 animate-fade-in-up">
        <div className="border-b border-amber-200 dark:border-slate-700 pb-5">
            <h2 className="text-2xl font-bold text-amber-950 dark:text-slate-100">Tu Perfil de Atleta</h2>
            <p className="mt-1 text-sm text-amber-800 dark:text-slate-400">Mantén tus datos actualizados para que la IA ajuste tu plan con precisión.</p>
        </div>
      
        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-1">Nombre</label>
                  <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="block w-full px-4 py-2.5 text-amber-950 bg-white/75 border border-amber-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm" />
                </div>
                 <div>
                  <label htmlFor="email" className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-1">Email</label>
                  <input type="email" name="email" id="email" value={formData.email} disabled className="block w-full px-4 py-2.5 text-slate-500 bg-slate-200/80 dark:bg-slate-700/50 dark:text-slate-400 border border-amber-300 rounded-xl shadow-sm sm:text-sm cursor-not-allowed" />
                </div>
                <div>
                  <label htmlFor="age" className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-1">Edad</label>
                  <input type="number" name="age" id="age" value={formData.age} onChange={handleChange} className="block w-full px-4 py-2.5 bg-white/75 border border-amber-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm" />
                </div>
                <div>
                  <label htmlFor="sex" className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-1">Sexo</label>
                  <select id="sex" name="sex" value={formData.sex} onChange={handleChange} className="block w-full px-3.5 py-2.5 text-base bg-white/75 border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm rounded-xl shadow-sm">
                    <option value="">Selecciona...</option>
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Prefiero no decirlo</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="weight" className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-1">Peso (kg)</label>
                  <input type="number" name="weight" id="weight" value={formData.weight} onChange={handleChange} className="block w-full px-4 py-2.5 bg-white/75 border border-amber-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm" />
                </div>
                <div>
                  <label htmlFor="height" className="block text-sm font-medium text-amber-800 dark:text-slate-300 mb-1">Altura (cm)</label>
                  <input type="number" name="height" id="height" value={formData.height} onChange={handleChange} className="block w-full px-4 py-2.5 bg-white/75 border border-amber-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm" />
                </div>
            </div>
             <div className="pt-5 flex justify-end items-center gap-4">
                {showSuccess && !isSaving && <p className="text-sm text-green-700 dark:text-green-400 animate-fade-in">¡Guardado con éxito!</p>}
                <button
                    type="submit"
                    disabled={!hasChanged || isSaving}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-amber-600 rounded-xl hover:bg-amber-700 disabled:opacity-50 disabled:cursor-wait transition-colors shadow-sm dark:bg-amber-500 dark:hover:bg-amber-600 min-w-[180px]"
                >
                    {isSaving ? (
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    ) : <SaveIcon />}
                    {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                </button>
             </div>
        </form>

        <div className="mt-8 pt-6 border-t border-amber-200 dark:border-slate-700 space-y-6">
            <div>
                <h3 className="text-lg font-bold text-amber-950 dark:text-slate-100">Preferencias</h3>
                 <div className="mt-4">
                    <DarkModeToggle theme={theme} setTheme={setTheme} />
                </div>
            </div>
             <div>
                <h3 className="text-lg font-bold text-amber-950 dark:text-slate-100">Acciones del Plan</h3>
                <p className="mt-1 text-sm text-amber-800 dark:text-slate-400">La vida cambia, tu plan también puede hacerlo. Reajusta tu entrenamiento con base en tu progreso o nuevos objetivos.</p>
                <div className="mt-4">
                    <button
                        type="button"
                        onClick={onInitiateReadjust}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-amber-900 rounded-xl hover:bg-amber-950 transition-colors shadow-sm dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-50"
                    >
                        <AdjustIcon />
                        {isSubscribed ? 'Reajustar Plan (Incluido)' : 'Reajustar Plan de Entrenamiento'}
                    </button>
                </div>
            </div>
        </div>

        <div className="mt-8 pt-6 border-t border-amber-200 dark:border-slate-700">
            <h3 className="text-lg font-bold text-amber-950 dark:text-slate-100">Calendario de Entrenamiento</h3>
            {!plan ? (
                <p className="mt-4 text-sm text-center text-amber-700 dark:text-slate-400 bg-amber-50/70 dark:bg-slate-700/50 p-6 rounded-xl">No hay un plan activo para mostrar en el calendario.</p>
            ) : (
                <div className="bg-white/70 dark:bg-slate-700/60 p-4 rounded-xl border border-amber-200/80 dark:border-slate-600/60 mt-4 md:max-w-2xl lg:max-w-3xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-amber-100 dark:hover:bg-slate-600 transition-colors"><ArrowLeftIcon /></button>
                        <h4 className="font-semibold text-amber-900 dark:text-slate-200 text-center">
                            {currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}
                        </h4>
                        <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-amber-100 dark:hover:bg-slate-600 transition-colors"><ArrowRightIcon /></button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-amber-700 dark:text-slate-400 mb-2">
                        {weekDays.map(day => <div key={day}>{day}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {calendarGrid.map((cell, index) => {
                            const isToday = cell.isCurrentMonth && cell.date && cell.date.toDateString() === new Date().toDateString();
                            const workoutStatus = cell.workouts.length > 0 ? cell.workouts[0].status : null;
                            const statusColor = {
                                completed: 'bg-green-500',
                                skipped: 'bg-orange-500',
                                pending: 'bg-blue-500',
                            }[workoutStatus!] || '';

                            return (
                                <div key={index} className={`aspect-square flex items-center justify-center text-sm ${!cell.isCurrentMonth ? 'text-slate-400 dark:text-slate-600' : 'text-slate-800 dark:text-slate-200'}`}>
                                    <button
                                        onClick={() => cell.workouts.length > 0 && setSelectedWorkout(cell.workouts[0])}
                                        disabled={!cell.isCurrentMonth || cell.workouts.length === 0}
                                        className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-colors duration-150 ${isToday ? 'bg-amber-500 text-white font-bold' : ''} ${cell.isCurrentMonth && cell.workouts.length > 0 ? 'hover:bg-amber-100 dark:hover:bg-slate-600' : ''} disabled:cursor-default disabled:hover:bg-transparent`}
                                    >
                                        <span>{cell.day}</span>
                                        {cell.workouts.length > 0 && cell.isCurrentMonth && (
                                            <div className={`absolute bottom-1 w-1.5 h-1.5 ${statusColor} rounded-full`}></div>
                                        )}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
        
        {selectedWorkout && (
            <WorkoutDetailModal
                workout={selectedWorkout}
                userData={userData}
                onClose={() => setSelectedWorkout(null)}
            />
        )}
    </div>
  );
};

export default ProfileView;