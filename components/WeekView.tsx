import React, { useState } from 'react';
import jsPDF from 'jspdf';
import { TrainingPlanData, WorkoutStatus, Workout, UserData } from '../types';
import { SwimIcon, RunIcon, CycleIcon, DumbbellIcon, RestIcon, FocusIcon, CalendarIcon, CheckIcon, ArrowLeftIcon, ArrowRightIcon, AdjustIcon, WarningIcon, DownloadIcon } from './IconComponents';
import WorkoutDetailModal from './WorkoutDetailModal';

interface Props {
  plan: TrainingPlanData;
  userName: string;
  isSubscribed: boolean;
  onReset: () => void;
  onUpdateWorkoutStatus: (workoutId: string, status: WorkoutStatus) => void;
  onInitiateReadjust: () => void;
  userData: UserData;
}

const getWorkoutAccent = (type: string): { icon: React.ReactElement; emoji: string; colors: string } => {
    const lowerType = type.toLowerCase();
    
    if (lowerType.startsWith('natación')) {
        return { icon: <SwimIcon />, emoji: '🏊‍♂️', colors: 'bg-teal-100 text-teal-700' };
    }
    if (lowerType.startsWith('running')) {
        return { icon: <RunIcon />, emoji: '🏃‍♀️', colors: 'bg-sky-100 text-sky-700' };
    }
    if (lowerType.startsWith('ciclismo')) {
        return { icon: <CycleIcon />, emoji: '🚴', colors: 'bg-orange-100 text-orange-700' };
    }
    if (lowerType.includes('fuerza') || lowerType.includes('gimnasio')) {
        return { icon: <DumbbellIcon />, emoji: '💪', colors: 'bg-yellow-100 text-yellow-700' };
    }
    if (lowerType.includes('descanso')) {
        return { icon: <RestIcon />, emoji: '😴', colors: 'bg-indigo-100 text-indigo-700' };
    }
    if (lowerType.includes('recuperación')) {
        return { icon: <RunIcon />, emoji: '🧘', colors: 'bg-cyan-100 text-cyan-700'};
    }
    // Default fallback
    return { icon: <RunIcon />, emoji: '🏆', colors: 'bg-amber-100 text-amber-700' };
};

const formatDate = (dateString: string): string => {
    const date = new Date(`${dateString}T00:00:00`);
    return date.toLocaleDateString('es-ES', {
        month: 'long',
        day: 'numeric'
    });
};

const ProgressBar: React.FC<{ progress: number; label: string }> = ({ progress, label }) => (
  <div>
    <div className="flex justify-between mb-1">
      <span className="text-xs font-semibold text-amber-800">{label}</span>
      <span className="text-xs font-semibold text-amber-800">{Math.round(progress)}%</span>
    </div>
    <div className="w-full bg-amber-200 rounded-full h-2.5">
      <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
    </div>
  </div>
);


const WeekView: React.FC<Props> = ({ plan, userName, isSubscribed, onReset, onUpdateWorkoutStatus, onInitiateReadjust, userData }) => {
  const [currentWeekIndex, setCurrentWeekIndex] = useState(0);
  const [showReadjustPrompt, setShowReadjustPrompt] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const currentWeekData = plan.plan[currentWeekIndex];

  const handleSkipWorkout = (workoutId: string) => {
    onUpdateWorkoutStatus(workoutId, 'skipped');
    setShowReadjustPrompt(true);
  };

  const goToNextWeek = () => {
    if (currentWeekIndex < plan.plan.length - 1) {
      setCurrentWeekIndex(currentWeekIndex + 1);
    }
  };

  const goToPrevWeek = () => {
    if (currentWeekIndex > 0) {
      setCurrentWeekIndex(currentWeekIndex - 1);
    }
  };

  const handleWeekSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentWeekIndex(parseInt(e.target.value, 10));
  };


  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
        const doc = new jsPDF('p', 'pt', 'letter');
        const margin = 40;
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        let y = margin;
        
        // Fetch and convert logo to base64
        const logoUrl = 'https://iili.io/Kj2dlmG.png';
        const response = await fetch(logoUrl);
        const blob = await response.blob();
        const reader = new FileReader();
        const logoDataUrl = await new Promise<string>(resolve => {
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
        });

        const addHeader = () => {
            // Reset y for new page
            y = margin;
            
            // Add logo
            doc.addImage(logoDataUrl, 'PNG', margin, y - 10, 35, 35);
    
            // Main Title
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(22);
            doc.setTextColor(20, 30, 40);
            doc.text('Plan de Entrenamiento MAI', margin + 45, y + 15);
    
            // Subtitle (Athlete Name)
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            doc.setTextColor(100, 110, 120);
            doc.text(`Atleta: ${userName}`, pageWidth - margin, y + 15, { align: 'right' });
    
            y += 60; // Increase y to move down past the header section
        };
        
        const addFooter = (pageNumber: number) => {
            const footerText = `Página ${pageNumber} | Generado por MAI: Momentum Athlete Intelligence`;
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text(footerText, pageWidth / 2, pageHeight - 20, { align: 'center' });
        };

        addHeader();
        let pageCount = 1;
        addFooter(pageCount);

        plan.plan.forEach((week) => {
            const weekTitle = `Semana ${week.week}: ${week.focus}`;
            const splitTitle = doc.splitTextToSize(weekTitle, pageWidth - margin * 2);
            
            if (y > pageHeight - margin * 4) {
                doc.addPage();
                pageCount++;
                addHeader();
                addFooter(pageCount);
            }

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(16);
            doc.setTextColor(40, 50, 60);
            doc.text(splitTitle, margin, y);
            y += (splitTitle.length * 18) + 10;

            week.workouts.forEach((workout) => {
                const workoutHeader = `${workout.day} (${workout.date}) - ${workout.type}`;
                const splitDescription = doc.splitTextToSize(workout.description, pageWidth - margin * 2 - 10);
                
                const estimatedHeight = 18 + (splitDescription.length * 12) + 15;
                if (y > pageHeight - margin - estimatedHeight) {
                    doc.addPage();
                    pageCount++;
                    addHeader();
                    addFooter(pageCount);
                }

                doc.setFont('helvetica', 'bold');
                doc.setFontSize(11);
                doc.setTextColor(60, 70, 80);
                doc.text(workoutHeader, margin, y);
                y += 18;
                
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
                doc.setTextColor(80, 90, 100);
                doc.text(splitDescription, margin + 10, y);
                y += (splitDescription.length * 12) + 15;
            });

            y += 20; // Extra space between weeks
        });

        doc.save(`plan-mai-${userName.toLowerCase().replace(/\s/g, '-')}.pdf`);
    } catch (error) {
        console.error("Error generating PDF:", error);
        // Here you could show an error message to the user
    } finally {
        setIsDownloading(false);
    }
  };

  const sortedWorkouts = currentWeekData.workouts.sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    if(dateA === dateB) {
        if (a.description.startsWith("Sesión AM:")) return -1;
        if (a.description.startsWith("Sesión PM:")) return 1;
    }
    return dateA - dateB;
  });

  const workoutsForWeek = currentWeekData.workouts.filter(w => !w.type.toLowerCase().includes('descanso'));
  const completedInWeek = workoutsForWeek.filter(w => w.status === 'completed').length;
  const weeklyProgress = workoutsForWeek.length > 0 ? (completedInWeek / workoutsForWeek.length) * 100 : 0;

  const allWorkouts = plan.plan.flatMap(week => week.workouts).filter(w => !w.type.toLowerCase().includes('descanso'));
  const totalCompleted = allWorkouts.filter(w => w.status === 'completed').length;
  const totalProgress = allWorkouts.length > 0 ? (totalCompleted / allWorkouts.length) * 100 : 0;


  return (
    <div className="bg-amber-100/80 backdrop-blur-md p-4 sm:p-6 rounded-2xl shadow-lg border border-amber-300/40 animate-fade-in">
      <div className="text-center border-b border-amber-200 pb-6 mb-6">
        <h2 className="text-3xl font-extrabold text-amber-950">¡Tu Plan está Listo, {userName}!</h2>
        <p className="mt-2 text-amber-800">Aquí tienes tu hoja de ruta hacia el éxito. ¡A por ello!</p>
      </div>
      
      <div className="px-2 sm:px-4 mb-6">
        <h3 className="text-base font-bold text-amber-900 mb-3 text-center sm:text-left">Progreso General</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProgressBar progress={weeklyProgress} label="Progreso Semanal" />
            <ProgressBar progress={totalProgress} label="Progreso Total del Plan" />
        </div>
      </div>

      <div className="bg-amber-50/60 p-4 sm:p-6 rounded-xl border border-amber-200/50">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-4">
            <div className="flex items-center gap-4">
                <div className="bg-amber-100 text-amber-700 p-3 rounded-full hidden sm:flex"><CalendarIcon /></div>
                <div>
                    <h3 className="text-xl font-bold text-amber-900">Semana {currentWeekData.week} <span className="text-amber-500 font-medium">de {plan.plan.length}</span></h3>
                    <div className="flex items-center gap-2 text-sm text-amber-800 mt-1">
                        <FocusIcon />
                        <span className="font-semibold">Foco:</span>
                        <span>{currentWeekData.focus}</span>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button onClick={goToPrevWeek} disabled={currentWeekIndex === 0} className="p-2 rounded-full bg-white/75 border border-amber-300 text-amber-600 hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed">
                    <ArrowLeftIcon />
                </button>
                 <select 
                    value={currentWeekIndex} 
                    onChange={handleWeekSelect} 
                    className="py-2 px-3 text-sm font-semibold bg-white/75 border border-amber-300 rounded-lg text-amber-800 focus:ring-amber-500 focus:border-amber-500"
                    aria-label="Seleccionar semana"
                 >
                    {plan.plan.map((week, index) => (
                        <option key={week.week} value={index}>
                            Semana {week.week}
                        </option>
                    ))}
                </select>
                <button onClick={goToNextWeek} disabled={currentWeekIndex === plan.plan.length - 1} className="p-2 rounded-full bg-white/75 border border-amber-300 text-amber-600 hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed">
                    <ArrowRightIcon />
                </button>
            </div>
        </div>
        
        {showReadjustPrompt && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg my-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
                <div className="flex items-start">
                    <div className="flex-shrink-0 pt-0.5">
                        <WarningIcon />
                    </div>
                    <div className="ml-3">
                        <h4 className="font-bold text-yellow-900">¿Necesitas un ajuste?</h4>
                        <p className="text-yellow-800 text-sm mt-1">
                            ¡No hay problema! La IA puede adaptar tu plan a tu progreso actual para que sigas por el buen camino.
                        </p>
                    </div>
                </div>
                <button 
                    onClick={onInitiateReadjust} 
                    className="w-full sm:w-auto bg-amber-900 text-white font-semibold text-sm px-4 py-2 rounded-xl hover:bg-amber-950 transition-colors flex-shrink-0 shadow-sm self-end sm:self-center"
                >
                    {isSubscribed ? 'Reajustar Plan (Incluido)' : 'Reajustar Plan'}
                </button>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {sortedWorkouts.map(workout => {
                const accent = getWorkoutAccent(workout.type);
                const isRest = workout.type.toLowerCase().includes('descanso');
                const cardStyle = workout.status === 'completed' 
                    ? 'bg-green-100/80 border-green-300/80' 
                    : workout.status === 'skipped'
                        ? 'bg-yellow-100/80 border-yellow-300/80 opacity-90'
                        : 'bg-white/60 border-amber-200/80 shadow-sm';

                return (
                    <div key={workout.id} className={`p-4 rounded-xl flex flex-col justify-between transition-all duration-300 border ${cardStyle}`}>
                        <div>
                            <div className="flex items-center justify-between">
                                <p className="font-bold text-amber-900 text-lg">{workout.day}, <span className="text-base font-medium text-amber-800">{formatDate(workout.date)}</span></p>
                                <p className={`text-xs font-semibold uppercase tracking-wider px-2 py-1 rounded-full ${accent.colors}`}>{accent.emoji} {workout.type}</p>
                            </div>
                            <p className={`mt-3 text-sm text-amber-800 min-h-[40px] ${workout.status === 'completed' ? 'line-through' : ''}`}>{workout.description}</p>
                        </div>
                        <div className="mt-4">
                             {!isRest && (
                                <>
                                    {workout.status === 'pending' && (
                                        <div className="flex items-center gap-2">
                                            <button 
                                                onClick={() => onUpdateWorkoutStatus(workout.id, 'completed')}
                                                className="w-full flex items-center justify-center gap-2 text-xs font-semibold py-2 rounded-lg transition-colors bg-green-100 text-green-800 hover:bg-green-200"
                                            >
                                               Completado ✅
                                            </button>
                                            <button 
                                                onClick={() => handleSkipWorkout(workout.id)}
                                                className="w-full flex items-center justify-center gap-2 text-xs font-semibold py-2 rounded-lg transition-colors bg-amber-100 text-amber-800 hover:bg-amber-200"
                                            >
                                               No lo hice ❌
                                            </button>
                                        </div>
                                    )}
                                    {workout.status === 'completed' && (
                                        <div className="w-full flex items-center justify-center gap-2 text-xs font-semibold py-2 rounded-lg bg-green-100 text-green-800 cursor-default">
                                            <CheckIcon /> Completado
                                        </div>
                                    )}
                                     {workout.status === 'skipped' && (
                                        <div className="w-full flex items-center justify-center gap-2 text-xs font-semibold py-2 rounded-lg bg-yellow-100 text-yellow-800 cursor-default">
                                            Omitido
                                        </div>
                                    )}
                                </>
                             )}
                            <button onClick={() => setSelectedWorkout(workout)} className="mt-2 w-full text-center text-xs font-semibold text-amber-700 hover:text-amber-900 py-1.5 rounded-lg hover:bg-amber-100/80 transition-colors">
                                Ver Detalles
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-amber-200 flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
            onClick={onInitiateReadjust}
            className="w-full sm:w-auto px-6 py-3 font-semibold text-white bg-amber-900 rounded-xl hover:bg-amber-950 transition-colors shadow flex items-center justify-center gap-2"
        >
            <AdjustIcon />
            {isSubscribed ? 'Reajustar Plan (Incluido)' : 'Reajustar Plan'}
        </button>
         <button
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            className="w-full sm:w-auto px-6 py-3 font-semibold text-amber-900 bg-white/80 border border-amber-300 rounded-xl hover:bg-white transition-colors shadow flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
        >
            <DownloadIcon />
            {isDownloading ? 'Generando PDF...' : 'Descargar Plan (PDF)'}
        </button>
        <button
          onClick={onReset}
          className="w-full sm:w-auto px-6 py-3 font-semibold text-amber-700 bg-amber-100 rounded-xl hover:bg-amber-200 transition-colors"
        >
          Crear un Nuevo Plan
        </button>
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

export default WeekView;