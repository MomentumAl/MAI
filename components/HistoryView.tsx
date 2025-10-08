import React from 'react';
import { TrainingPlanData, Workout, WorkoutStatus, PerceivedEffort } from '../types';
import { ClockIcon, SwimIcon, RunIcon, CycleIcon, DumbbellIcon, RestIcon, CheckIcon } from './IconComponents';

interface Props {
  plan: TrainingPlanData;
}

const getWorkoutAccent = (type: string): { icon: React.ReactElement; } => {
    const lowerType = type.toLowerCase();
    if (lowerType.startsWith('natación')) return { icon: <SwimIcon /> };
    if (lowerType.startsWith('running')) return { icon: <RunIcon /> };
    if (lowerType.startsWith('ciclismo')) return { icon: <CycleIcon /> };
    if (lowerType.includes('fuerza')) return { icon: <DumbbellIcon /> };
    if (lowerType.includes('descanso')) return { icon: <RestIcon /> };
    if (lowerType.includes('recuperación')) return { icon: <RunIcon /> };
    return { icon: <RunIcon /> };
};

const formatDate = (dateString: string): string => {
    const date = new Date(`${dateString}T00:00:00`);
    return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric'
    });
};

const EffortBadge: React.FC<{ effort: PerceivedEffort }> = ({ effort }) => {
    const styles = {
        facil: 'bg-sky-100 text-sky-800',
        perfecto: 'bg-green-100 text-green-800',
        dificil: 'bg-red-100 text-red-800',
    };
    const darkStyles = {
        facil: 'dark:bg-sky-500/20 dark:text-sky-300',
        perfecto: 'dark:bg-green-500/20 dark:text-green-300',
        dificil: 'dark:bg-red-500/20 dark:text-red-300',
    }
    return <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${styles[effort]} ${darkStyles[effort]}`}>{effort.charAt(0).toUpperCase() + effort.slice(1)}</span>;
}

const StatusBadge: React.FC<{ status: WorkoutStatus, effort?: PerceivedEffort }> = ({ status, effort }) => {
    switch (status) {
        case 'completed':
            return effort ? <EffortBadge effort={effort} /> : <span className="text-xs font-semibold inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300"><CheckIcon /> <span className="ml-1">Completado</span></span>;
        case 'skipped':
            return <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300">Omitido</span>;
        default:
            return <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 dark:bg-slate-600 dark:text-slate-200">Pendiente</span>;
    }
}

const HistoryView: React.FC<Props> = ({ plan }) => {
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const pastWorkouts = plan.plan
    .flatMap(week => week.workouts)
    .filter(workout => new Date(`${workout.date}T00:00:00`) <= today)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const workoutsByWeek = pastWorkouts.reduce((acc, workout) => {
    const weekData = plan.plan.find(w => w.workouts.some(wo => wo.id === workout.id));
    if (weekData) {
      const weekNumber = weekData.week;
      if (!acc[weekNumber]) {
        acc[weekNumber] = [];
      }
      acc[weekNumber].push(workout);
    }
    return acc;
  }, {} as Record<number, Workout[]>);

  const sortedWeeks = Object.keys(workoutsByWeek)
    .map(Number)
    .sort((a, b) => b - a);

  if (pastWorkouts.length === 0) {
      return (
        <div className="bg-amber-100/80 backdrop-blur-md p-8 rounded-2xl shadow-lg border border-amber-300/40 text-center animate-fade-in-up flex flex-col items-center justify-center h-full dark:bg-slate-800/80 dark:border-slate-700/60">
            <div className="mx-auto w-16 h-16 flex items-center justify-center bg-amber-200/70 dark:bg-slate-700 rounded-full">
                <ClockIcon className="h-8 w-8 text-amber-700 dark:text-amber-400" />
            </div>
            <h2 className="text-2xl font-bold text-amber-950 dark:text-slate-100 mt-6">Tu Bitácora de Viaje</h2>
            <p className="text-amber-800 dark:text-slate-400 mt-2 max-w-md mx-auto">
                Cada entrenamiento que completes aparecerá aquí, construyendo la historia de tu dedicación. ¡El primer capítulo empieza hoy!
            </p>
        </div>
      )
  }

  return (
    <div className="bg-amber-100/80 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-lg border border-amber-300/40 animate-fade-in-up dark:bg-slate-800/80 dark:border-slate-700/60">
        <div className="border-b border-amber-200 dark:border-slate-700 pb-5 mb-6">
            <h2 className="text-2xl font-bold text-amber-950 dark:text-slate-100">Historial de Entrenamientos</h2>
            <p className="mt-1 text-sm text-amber-800 dark:text-slate-400">Tu bitácora de esfuerzo y dedicación.</p>
        </div>
        <div className="space-y-6">
            {sortedWeeks.map(weekNumber => {
                const weekData = plan.plan.find(w => w.week === weekNumber);
                return (
                    <div key={weekNumber} className="bg-white/70 dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-amber-200/80 dark:border-slate-700">
                        <h3 className="text-lg font-bold text-amber-900 dark:text-slate-100 mb-3">Semana {weekNumber}</h3>
                        <p className="text-sm text-amber-800 dark:text-slate-300 mb-4 -mt-2 border-b border-amber-200 dark:border-slate-700 pb-3">Foco: {weekData?.focus}</p>
                        <div className="space-y-3">
                            {workoutsByWeek[weekNumber].map(workout => {
                                const { icon } = getWorkoutAccent(workout.type);
                                return (
                                    <div key={workout.id} className="bg-amber-50/50 dark:bg-slate-700/50 p-3 rounded-xl flex flex-col gap-2">
                                        <div className="flex items-start sm:items-center gap-4 flex-col sm:flex-row w-full">
                                            <div className="flex items-center gap-3 flex-grow">
                                                <div className="text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-slate-600 p-2.5 rounded-full">{icon}</div>
                                                <div>
                                                    <p className="font-semibold text-amber-900 dark:text-slate-200">{workout.type}</p>
                                                    <p className="text-xs text-amber-800 dark:text-slate-400">{formatDate(workout.date)}</p>
                                                </div>
                                            </div>
                                            <div className="sm:ml-auto flex-shrink-0 self-end sm:self-center">
                                                <StatusBadge status={workout.status} effort={workout.perceivedEffort} />
                                            </div>
                                        </div>
                                        {(workout.notes || workout.distance || workout.duration || workout.elevation) && (
                                            <div className="w-full pl-2 sm:pl-12 space-y-2 pt-2 border-t border-amber-200/50 dark:border-slate-600/50">
                                                {workout.status === 'completed' && (workout.duration || workout.distance || workout.elevation) && (
                                                    <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-amber-800 dark:text-slate-300">
                                                        {workout.duration && <span><strong className="font-semibold">Duración:</strong> {workout.duration} min</span>}
                                                        {workout.distance && <span><strong className="font-semibold">Distancia:</strong> {workout.distance} km</span>}
                                                        {workout.elevation && <span><strong className="font-semibold">Elevación:</strong> {workout.elevation} m</span>}
                                                    </div>
                                                )}
                                                {workout.notes && (
                                                    <p className="text-xs text-amber-700 dark:text-slate-300">
                                                       <span className="font-semibold">Nota:</span> "{workout.notes}"
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )
            })}
        </div>
    </div>
  );
};

export default HistoryView;