import React, { useState, useMemo } from 'react';
import { TrainingPlanData, Workout, WorkoutStatus } from '../types';

const WorkoutCard: React.FC<{ workout: Workout, onStatusChange: (id: string, status: WorkoutStatus) => void }> = ({ workout, onStatusChange }) => {
  return (
    <div className={`p-4 rounded-xl shadow-sm transition-all border ${workout.status === 'completed' ? 'bg-green-50 border-green-200' : workout.status === 'skipped' ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{workout.day} - {workout.date}</p>
          <h4 className="text-lg font-bold text-slate-800 mt-1">{workout.type}</h4>
        </div>
        <div className="flex items-center gap-2">
           <button onClick={() => onStatusChange(workout.id, 'completed')} className={`p-1.5 rounded-full transition-colors ${workout.status === 'completed' ? 'bg-green-500 text-white' : 'bg-slate-100 hover:bg-green-100 text-slate-500'}`} title="Marcar como completado">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
          </button>
          <button onClick={() => onStatusChange(workout.id, 'skipped')} className={`p-1.5 rounded-full transition-colors ${workout.status === 'skipped' ? 'bg-red-500 text-white' : 'bg-slate-100 hover:bg-red-100 text-slate-500'}`} title="Marcar como saltado">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
          </button>
           <button onClick={() => onStatusChange(workout.id, 'pending')} className={`p-1.5 rounded-full transition-colors ${workout.status === 'pending' ? 'bg-slate-500 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-500'}`} title="Marcar como pendiente">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path d="M8 5a1 1 0 100 2h5.586l-1.293 1.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L13.586 6H8z" /><path d="M12 15a1 1 0 100-2H6.414l1.293-1.293a1 1 0 10-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L6.414 14H12z" /></svg>
          </button>
        </div>
      </div>
      <p className="text-slate-600 mt-2 text-sm whitespace-pre-line">{workout.description}</p>
    </div>
  );
};

interface TrainingPlanProps {
  planData: TrainingPlanData;
  userName: string;
  onUpdatePlan: (updatedPlan: TrainingPlanData) => void;
  onReadjust: () => void;
  onReset: () => void;
}

const TrainingPlan: React.FC<TrainingPlanProps> = ({ planData, userName, onUpdatePlan, onReadjust, onReset }) => {
  const [selectedWeek, setSelectedWeek] = useState(0);

  const handleStatusChange = (workoutId: string, newStatus: WorkoutStatus) => {
    const updatedPlan = {
      ...planData,
      plan: planData.plan.map(week => ({
        ...week,
        workouts: week.workouts.map(workout =>
          workout.id === workoutId ? { ...workout, status: newStatus } : workout
        ),
      })),
    };
    onUpdatePlan(updatedPlan);
  };

  const currentWeekData = planData.plan[selectedWeek];

  const totalWorkouts = useMemo(() => planData.plan.flat().flatMap(w => w.workouts).length, [planData]);
  const completedWorkouts = useMemo(() => planData.plan.flat().flatMap(w => w.workouts).filter(w => w.status === 'completed').length, [planData]);
  const progressPercentage = totalWorkouts > 0 ? (completedWorkouts / totalWorkouts) * 100 : 0;

  if (!planData || !planData.plan || planData.plan.length === 0) {
    return (
      <div className="text-center p-8">
        <h2 className="text-xl font-bold">No se encontró un plan de entrenamiento.</h2>
        <button onClick={onReset} className="mt-4 px-6 py-2 text-white bg-blue-600 rounded-lg">
          Crear un nuevo plan
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900">Tu Plan de Entrenamiento, {userName}</h1>
                    <p className="text-slate-500 mt-1">¡Es hora de moverse! Sigue tu plan y marca tu progreso.</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={onReadjust} className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                        Reajustar Plan
                    </button>
                    <button onClick={onReset} className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
                        Nuevo Plan
                    </button>
                </div>
            </div>

            <div className="mt-6">
                <h3 className="text-sm font-semibold text-slate-800">Progreso Total</h3>
                <div className="w-full bg-slate-200 rounded-full h-2.5 mt-2">
                    <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
                </div>
                <p className="text-xs text-slate-500 text-right mt-1">{completedWorkouts} de {totalWorkouts} entrenamientos completados</p>
            </div>

            <div className="mt-6">
                <div className="border-b border-slate-200">
                    <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Weeks">
                        {planData.plan.map((week, index) => (
                            <button
                                key={week.week}
                                onClick={() => setSelectedWeek(index)}
                                className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${selectedWeek === index ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
                            >
                                Semana {week.week}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            <div className="mt-6">
                <h3 className="text-xl font-bold text-slate-800">Foco Semanal: <span className="text-blue-600">{currentWeekData.focus}</span></h3>
                <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                    {currentWeekData.workouts.map(workout => (
                        <WorkoutCard key={workout.id} workout={workout} onStatusChange={handleStatusChange} />
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};

export default TrainingPlan;
