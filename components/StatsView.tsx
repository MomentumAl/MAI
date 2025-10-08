import React, { useEffect, useRef, useState } from 'react';
import { Chart } from 'chart.js/auto';
import { TrainingPlanData, Workout, PerceivedEffort, UserData } from '../types';
import { BarChartIcon, CheckCircleIcon, StarIcon, MenuIcon, ClockIcon, RunIcon } from './IconComponents';
import { generatePerformanceInsight } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface Props {
  plan: TrainingPlanData;
  userData: UserData;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactElement }> = ({ title, value, icon }) => (
    <div className="bg-white/70 dark:bg-slate-700/60 p-4 rounded-xl border border-amber-200/80 dark:border-slate-600/60 flex items-center gap-4">
        <div className="text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-slate-600 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-amber-800 dark:text-slate-300">{title}</p>
            <p className="text-2xl font-bold text-amber-950 dark:text-slate-50">{value}</p>
        </div>
    </div>
);


const StatsView: React.FC<Props> = ({ plan, userData }) => {
    const effortChartRef = useRef<HTMLCanvasElement>(null);
    const volumeChartRef = useRef<HTMLCanvasElement>(null);
    const [insight, setInsight] = useState<string>('');
    const [isLoadingInsight, setIsLoadingInsight] = useState(true);
    const [volumeMetric, setVolumeMetric] = useState<'duration' | 'distance' | 'count'>('duration');

    const allWorkouts = plan.plan.flatMap(week => week.workouts);
    const relevantWorkouts = allWorkouts.filter(w => !w.type.toLowerCase().includes('descanso'));
    const completedWorkouts = relevantWorkouts.filter(w => w.status === 'completed');

    useEffect(() => {
        const fetchInsight = async () => {
            if (completedWorkouts.length > 0) {
                setIsLoadingInsight(true);
                try {
                    const result = await generatePerformanceInsight(completedWorkouts, userData);
                    setInsight(result);
                } catch (e) {
                    console.error(e);
                    setInsight("No se pudo cargar el análisis en este momento.");
                } finally {
                    setIsLoadingInsight(false);
                }
            } else {
                 setIsLoadingInsight(false);
                 setInsight("Completa tu primer entrenamiento para recibir análisis de la IA.");
            }
        };
        fetchInsight();
    }, [plan, userData]);

    useEffect(() => {
        const chartInstances: Chart[] = [];
        
        const observer = new MutationObserver(() => {
             chartInstances.forEach(chart => chart.destroy());
             createCharts();
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

        const createCharts = () => {
            const isDarkMode = document.documentElement.classList.contains('dark');
            const textColor = isDarkMode ? '#cbd5e1' : '#475569';
            const gridColor = isDarkMode ? 'rgba(71, 85, 105, 0.2)' : 'rgba(203, 213, 225, 0.5)';
            const doughnutBorderColor = isDarkMode ? '#1e293b' : '#ffffff';

            if (effortChartRef.current && completedWorkouts.length > 0) {
                const effortCounts: Record<PerceivedEffort, number> = {
                    facil: completedWorkouts.filter(w => w.perceivedEffort === 'facil').length,
                    perfecto: completedWorkouts.filter(w => w.perceivedEffort === 'perfecto').length,
                    dificil: completedWorkouts.filter(w => w.perceivedEffort === 'dificil').length,
                };

                const ctx = effortChartRef.current.getContext('2d');
                if (ctx) {
                    const effortChart = new Chart(ctx, {
                        type: 'doughnut',
                        data: {
                            labels: ['Fácil', 'Perfecto', 'Difícil'],
                            datasets: [{
                                data: [effortCounts.facil, effortCounts.perfecto, effortCounts.dificil],
                                backgroundColor: ['#38bdf8', '#22c55e', '#ef4444'],
                                borderColor: doughnutBorderColor,
                                borderWidth: 3,
                            }]
                        },
                        options: {
                            responsive: true,
                            plugins: {
                                legend: {
                                    position: 'bottom',
                                    labels: { font: { size: 12 }, color: textColor }
                                }
                            }
                        }
                    });
                    chartInstances.push(effortChart);
                }
            }
            
            if (volumeChartRef.current) {
                let chartData: number[] = [];
                let chartLabel = '';

                switch (volumeMetric) {
                    case 'duration':
                        chartLabel = 'Minutos Entrenados';
                        chartData = plan.plan.map(week =>
                            week.workouts.reduce((acc, w) => acc + (w.status === 'completed' ? w.duration || 0 : 0), 0)
                        );
                        break;
                    case 'distance':
                        chartLabel = 'Kilómetros Recorridos';
                        chartData = plan.plan.map(week =>
                            week.workouts.reduce((acc, w) => acc + (w.status === 'completed' ? w.distance || 0 : 0), 0)
                        );
                        break;
                    case 'count':
                    default:
                        chartLabel = 'Entrenamientos Completados';
                        chartData = plan.plan.map(week =>
                            week.workouts.filter(w => w.status === 'completed' && !w.type.toLowerCase().includes('descanso')).length
                        );
                        break;
                }

                const weeklyLabels = plan.plan.map(week => `S${week.week}`);

                const ctx = volumeChartRef.current.getContext('2d');
                if (ctx) {
                    const volumeChart = new Chart(ctx, {
                        type: 'bar',
                        data: {
                            labels: weeklyLabels,
                            datasets: [{
                                label: chartLabel,
                                data: chartData,
                                backgroundColor: '#16a34a',
                                borderRadius: 4,
                            }]
                        },
                        options: {
                            responsive: true,
                            plugins: { legend: { display: false } },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    ticks: { color: textColor },
                                    grid: { color: gridColor }
                                },
                                x: {
                                    ticks: { color: textColor },
                                    grid: { display: false }
                                }
                            }
                        }
                    });
                     chartInstances.push(volumeChart);
                }
            }
        }
        
        createCharts();

        return () => {
            observer.disconnect();
            chartInstances.forEach(chart => chart.destroy());
        };
    }, [plan, completedWorkouts, volumeMetric]);


    if (completedWorkouts.length === 0) {
      return (
        <div className="bg-amber-100/80 backdrop-blur-md p-8 rounded-2xl shadow-lg border border-amber-300/40 text-center animate-fade-in-up flex flex-col items-center justify-center h-full dark:bg-slate-800/80 dark:border-slate-700/60">
            <div className="mx-auto w-16 h-16 flex items-center justify-center bg-amber-200/70 dark:bg-slate-700 rounded-full">
                <BarChartIcon className="h-8 w-8 text-amber-700 dark:text-amber-400" />
            </div>
            <h2 className="text-2xl font-bold text-amber-950 dark:text-slate-100 mt-6">Tu Panel de Control</h2>
            <p className="text-amber-800 mt-2 max-w-md mx-auto dark:text-slate-400">
                ¡Tu viaje está por comenzar! Completa tu primer entrenamiento para desbloquear tus estadísticas de rendimiento y ver tu progreso en tiempo real.
            </p>
        </div>
      );
    }
    
    const skipped = relevantWorkouts.filter(w => w.status === 'skipped').length;
    const totalAttempted = completedWorkouts.length + skipped;
    const completionRate = totalAttempted > 0 ? Math.round((completedWorkouts.length / totalAttempted) * 100) : 0;
    const totalDuration = completedWorkouts.reduce((acc, w) => acc + (w.duration || 0), 0);
    const totalDistance = completedWorkouts.reduce((acc, w) => acc + (w.distance || 0), 0);
    const totalElevation = completedWorkouts.reduce((acc, w) => acc + (w.elevation || 0), 0);


    return (
        <div className="bg-amber-100/80 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-lg border border-amber-300/40 animate-fade-in-up space-y-8 dark:bg-slate-800/80 dark:border-slate-700/60">
            <div>
                <h2 className="text-2xl font-bold text-amber-950 dark:text-slate-100">Panel de Rendimiento</h2>
                <p className="mt-1 text-sm text-amber-800 dark:text-slate-400">Tu progreso, visualizado y analizado por MAI.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard title="Completados" value={completedWorkouts.length} icon={<CheckCircleIcon />} />
                <StatCard title="Tasa de Éxito" value={`${completionRate}%`} icon={<StarIcon />} />
                <StatCard title="Tiempo Total" value={`${Math.round(totalDuration)} min`} icon={<ClockIcon className="h-5 w-5"/>} />
                <StatCard title="Distancia Total" value={`${totalDistance.toFixed(1)} km`} icon={<RunIcon />} />
                <StatCard title="Elevación Total" value={`${totalElevation} m`} icon={<BarChartIcon className="h-5 w-5 rotate-90"/>} />
                <StatCard title="Omitidos" value={skipped} icon={<MenuIcon className="h-5 w-5"/>} />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2">
                     <h3 className="text-lg font-bold text-amber-950 dark:text-slate-100 mb-4">Distribución de Esfuerzo</h3>
                     <div className="bg-white/70 dark:bg-slate-700/60 p-4 rounded-xl border border-amber-200/80 dark:border-slate-600/60 flex items-center justify-center min-h-[250px]">
                        {completedWorkouts.some(w => w.perceivedEffort) ? (
                            <canvas ref={effortChartRef}></canvas>
                        ) : (
                            <p className="text-sm text-center text-amber-700 dark:text-slate-300 p-4">Registra la sensación de tus entrenamientos para ver este gráfico.</p>
                        )}
                     </div>
                </div>
                <div className="lg:col-span-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-2">
                        <h3 className="text-lg font-bold text-amber-950 dark:text-slate-100">Volumen Semanal</h3>
                        <div className="flex items-center gap-1 bg-amber-200/50 dark:bg-slate-700 p-1 rounded-lg self-start sm:self-center">
                            <button onClick={() => setVolumeMetric('duration')} className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${volumeMetric === 'duration' ? 'bg-white shadow dark:bg-slate-600 text-amber-800 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>Tiempo</button>
                            <button onClick={() => setVolumeMetric('distance')} className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${volumeMetric === 'distance' ? 'bg-white shadow dark:bg-slate-600 text-amber-800 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>Distancia</button>
                            <button onClick={() => setVolumeMetric('count')} className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${volumeMetric === 'count' ? 'bg-white shadow dark:bg-slate-600 text-amber-800 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>Sesiones</button>
                        </div>
                    </div>
                    <div className="bg-white/70 dark:bg-slate-700/60 p-4 rounded-xl border border-amber-200/80 dark:border-slate-600/60 min-h-[250px]">
                        <canvas ref={volumeChartRef}></canvas>
                    </div>
                </div>
            </div>
            
            <div>
                 <h3 className="text-lg font-bold text-amber-950 dark:text-slate-100 mb-4">Análisis del Entrenador</h3>
                 <div className="bg-amber-900/90 dark:bg-slate-900/70 text-white p-5 rounded-2xl shadow-lg border border-amber-700/40 dark:border-slate-700 min-h-[100px] flex items-center justify-center">
                    {isLoadingInsight ? (
                       <div className="flex flex-col items-center gap-3 text-amber-200 dark:text-slate-300">
                           <LoadingSpinner />
                           <span className="text-sm font-semibold mt-2">MAI está analizando tu progreso...</span>
                       </div>
                    ) : (
                       <p className="text-amber-100 dark:text-slate-300 text-sm italic text-center">"{insight}"</p>
                    )}
                 </div>
            </div>

        </div>
    );
};

export default StatsView;