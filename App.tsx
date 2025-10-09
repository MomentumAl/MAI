import React, { useState, useEffect } from 'react';
import './index.css';
import { AppState, UserData, Sport, TrainingPlanData, WorkoutStatus, AppView, ReadjustmentFeedback, Workout, PerceivedEffort, PlanType } from './types';
import { INITIAL_USER_DATA, FORM_STEPS, SPORT_NAMES } from './constants';
import { generateTrainingPlan } from './services/geminiService';

// Import Components
import Header from './components/Header';
import Footer from './components/Footer';
import SportSelection from './components/SportSelection';
import StepIndicator from './components/StepIndicator';
import Step1Profile from './components/Step1_Profile';
import Step2Experience from './components/Step2_Experience';
import Step3Fitness from './components/Step3_Fitness';
import LoadingScreen from './components/LoadingScreen';
import PaymentModal from './components/PaymentModal';
import LegalModal from './components/LegalModal';
import FeedbackModal from './components/FeedbackModal';
import ReadjustmentModal from './components/ReadjustmentModal';
import ConfirmationModal from './components/ConfirmationModal';
import BottomNavBar from './components/BottomNavBar';
import TodayView from './components/TodayView';
import WeekView from './components/WeekView';
import HistoryView from './components/HistoryView';
import StatsView from './components/StatsView';
import AchievementsView from './components/AchievementsView';
import ProfileView from './components/ProfileView';
import LogWorkoutModal from './components/LogWorkoutModal';
import InteractiveTour from './components/InteractiveTour';
import WelcomeScreen from './components/WelcomeScreen';
import ExperienceInfoModal from './components/ExperienceInfoModal';
import { TERMS_OF_SERVICE, PRIVACY_POLICY } from './legalContent';
import { AdjustIcon } from './components/IconComponents';

const App: React.FC = () => {
    // Main state
    const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
    const [userData, setUserData] = useState<UserData>(INITIAL_USER_DATA);
    const [trainingPlan, setTrainingPlan] = useState<TrainingPlanData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isSubscribed, setIsSubscribed] = useState(false); // Default to NOT subscribed for launch
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    
    // Form state
    const [formStep, setFormStep] = useState(0);
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

    // Modal states
    const [paymentTrigger, setPaymentTrigger] = useState<'initial' | 'readjust' | null>(null);
    const [legalModalType, setLegalModalType] = useState<'terms' | 'privacy' | null>(null);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [showReadjustModal, setShowReadjustModal] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [showChangeSportsConfirm, setShowChangeSportsConfirm] = useState(false);
    const [showResumeConfirm, setShowResumeConfirm] = useState(false); // New for auto-save
    const [workoutToLog, setWorkoutToLog] = useState<Workout | null>(null);
    const [readjustmentFeedback, setReadjustmentFeedback] = useState<ReadjustmentFeedback | null>(null);
    const [showFatigueWarning, setShowFatigueWarning] = useState(false);
    const [showExperienceInfoModal, setShowExperienceInfoModal] = useState(false);


    // Result view state
    const [activeView, setActiveView] = useState<AppView>('Hoy');
    
    // Tour state
    const [isTourOpen, setIsTourOpen] = useState(false);

    // Load state from localStorage on initial render
    useEffect(() => {
        try {
            const savedState = localStorage.getItem('mai-app-state');
            const savedUserData = localStorage.getItem('mai-user-data');
            const savedPlan = localStorage.getItem('mai-training-plan');
            const hasSeenTour = localStorage.getItem('mai-tour-seen');
            const savedFormData = localStorage.getItem('mai-form-data');
            const savedFormStep = localStorage.getItem('mai-form-step');
            const savedSubscription = localStorage.getItem('mai-subscription-status');

            if (savedState && savedPlan && savedUserData) {
                setAppState(JSON.parse(savedState));
                setUserData(JSON.parse(savedUserData));
                setTrainingPlan(JSON.parse(savedPlan));
                setIsSubscribed(savedSubscription === 'true');
                if (!hasSeenTour) {
                    setIsTourOpen(true);
                }
            } else if (savedFormData && savedFormStep) {
                setShowResumeConfirm(true);
            } else {
                 setAppState(AppState.WELCOME);
            }
        } catch (e) {
            console.error("Failed to load state from localStorage", e);
            handleReset(true);
        }
    }, []);
    
     // Auto-save form progress
    useEffect(() => {
        if (appState === AppState.FORM) {
            try {
                localStorage.setItem('mai-form-data', JSON.stringify(userData));
                localStorage.setItem('mai-form-step', JSON.stringify(formStep));
            } catch (e) {
                console.error("Failed to save form progress to localStorage", e);
            }
        }
    }, [userData, formStep, appState]);

    // Save state to localStorage whenever it changes
    const saveState = (state: AppState, user: UserData, plan: TrainingPlanData | null, subscription: boolean) => {
        try {
            // Do not save the WELCOME state
            if (state === AppState.WELCOME) return;
            localStorage.setItem('mai-app-state', JSON.stringify(state));
            localStorage.setItem('mai-user-data', JSON.stringify(user));
            if(plan) localStorage.setItem('mai-training-plan', JSON.stringify(plan));
            localStorage.setItem('mai-subscription-status', JSON.stringify(subscription));
        } catch (e) {
            console.error("Failed to save state to localStorage", e);
        }
    };
    
    // Effect for theme changes
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);
    
    const clearFormProgress = () => {
        localStorage.removeItem('mai-form-data');
        localStorage.removeItem('mai-form-step');
    };

    const handleResume = () => {
        const savedFormData = localStorage.getItem('mai-form-data');
        const savedFormStep = localStorage.getItem('mai-form-step');
        if (savedFormData && savedFormStep) {
            setUserData(JSON.parse(savedFormData));
            setFormStep(JSON.parse(savedFormStep));
            setAppState(AppState.FORM);
        }
        setShowResumeConfirm(false);
    };

    const handleDiscardResume = () => {
        clearFormProgress();
        setShowResumeConfirm(false);
        setAppState(AppState.WELCOME);
    };


    const handleDataChange = (data: Partial<UserData>) => {
        setUserData(prev => ({ ...prev, ...data }));
    };
    
    const handleWelcomeStart = () => {
       setAppState(AppState.SPORT_SELECTION)
       saveState(AppState.SPORT_SELECTION, userData, null, isSubscribed);
    };

    const handleConfirmSelection = (sports: Sport[]) => {
        setUserData(prev => ({ ...prev, selectedSports: sports, sportDistribution: sports.length > 0 ? sports.reduce((acc, sport) => ({...acc, [sport]: Math.round(100/sports.length)}), {}) : {} }));
        setAppState(AppState.FORM);
    };

    const validateStep = (step: number): boolean => {
        const newErrors: { [key: string]: string } = {};
        switch (step) {
            case 0: // Profile
                if (!userData.name.trim()) newErrors.name = 'El nombre es obligatorio.';
                if (!userData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
                    newErrors.email = 'Por favor, introduce un email válido.';
                }
                if (!userData.age) {
                    newErrors.age = 'La edad es obligatoria.';
                } else if (userData.age < 12 || userData.age > 100) {
                    newErrors.age = 'La edad debe estar entre 12 y 100.';
                }
                if (!userData.sex) newErrors.sex = 'El sexo es obligatorio.';
                if (!userData.weight) {
                    newErrors.weight = 'El peso es obligatorio.';
                } else if (userData.weight < 30 || userData.weight > 200) {
                    newErrors.weight = 'El peso debe ser un valor realista.';
                }
                if (!userData.height) {
                    newErrors.height = 'La altura es obligatoria.';
                } else if (userData.height < 100 || userData.height > 250) {
                    newErrors.height = 'La altura debe ser un valor realista.';
                }
                break;
            case 1: // Experience & Goals
                if (!userData.experience) newErrors.experience = 'Debes seleccionar tu nivel de experiencia.';
                
                userData.selectedSports.forEach(sport => {
                    if (!userData.goals[sport]) {
                        newErrors[`goal_${sport}`] = `Debes seleccionar un objetivo para ${SPORT_NAMES[sport]}.`;
                    }
                });
                break;
            case 2: // Fitness & Availability
                if (!userData.raceDate) {
                    newErrors.raceDate = 'Debes seleccionar una fecha de competición.';
                } else if (userData.planStartDate && new Date(userData.raceDate) <= new Date(userData.planStartDate)) {
                    newErrors.raceDate = 'La fecha de competición debe ser posterior a la fecha de inicio.';
                }
                
                if (!userData.trainingDays) newErrors.trainingDays = 'Debes seleccionar cuántos días entrenarás.';
                break;
        }
        setFormErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNextStep = () => {
        if (validateStep(formStep)) {
            setFormStep(prev => prev + 1);
        }
    };
    const handlePrevStep = () => setFormStep(prev => prev - 1);
    
    const calculateWeeks = () => {
        if (!userData.raceDate || !userData.planStartDate) return null;
        const start = new Date(userData.planStartDate);
        const end = new Date(userData.raceDate);
        if (end <= start) return null;
        const diffTime = Math.abs(end.getTime() - start.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7));
    };

    const handleSubmit = async (feedbackForReadjust?: ReadjustmentFeedback) => {
        if (validateStep(formStep) || feedbackForReadjust) {
            const finalUserData = { ...userData };
            if (!finalUserData.planStartDate) {
                finalUserData.planStartDate = new Date().toISOString().split('T')[0];
            }

            setUserData(finalUserData);
            setError(null);
            setAppState(AppState.LOADING);
            
            try {
                const plan = await generateTrainingPlan(finalUserData, feedbackForReadjust ? trainingPlan : null, feedbackForReadjust);
                setTrainingPlan(plan);
                setAppState(AppState.RESULT);
                saveState(AppState.RESULT, finalUserData, plan, isSubscribed);
                clearFormProgress(); // Clear saved form data on success
                if(!localStorage.getItem('mai-tour-seen')) {
                    setActiveView('Hoy');
                    setIsTourOpen(true);
                }
            } catch (e: any) {
                setError(e.message || "Ocurrió un error inesperado al generar tu plan.");
                setAppState(AppState.ERROR);
            }
        }
    };
    
    const handlePaymentSuccess = (planType: PlanType) => {
        if (planType === 'subscription') {
            setIsSubscribed(true);
        }
        
        if (paymentTrigger === 'initial') {
            handleSubmit();
        } else if (paymentTrigger === 'readjust' && readjustmentFeedback) {
            handleSubmit(readjustmentFeedback);
        }

        setPaymentTrigger(null);
        setReadjustmentFeedback(null);
    };

    const handleInitiatePlanGeneration = () => {
        if (validateStep(formStep)) {
            if (!isSubscribed) {
                setPaymentTrigger('initial');
            } else {
                handleSubmit();
            }
        }
    };

    const handleInitiateReadjust = () => {
        setShowReadjustModal(true);
    };

    const handleConfirmReadjust = (feedback: ReadjustmentFeedback) => {
        setShowReadjustModal(false);
        if (!isSubscribed) {
            setReadjustmentFeedback(feedback);
            setPaymentTrigger('readjust');
        } else {
            handleSubmit(feedback);
        }
    };

    const handleUpdateWorkoutStatus = (workoutId: string, status: WorkoutStatus) => {
        if (!trainingPlan) return;
        
        let updatedPlan = { ...trainingPlan };
        let workoutToUpdate: Workout | null = null;
    
        updatedPlan = {
            ...trainingPlan,
            plan: trainingPlan.plan.map(week => ({
                ...week,
                workouts: week.workouts.map(workout => {
                    if (workout.id === workoutId) {
                        workoutToUpdate = workout;
                        if (status === 'completed' && !workout.perceivedEffort) {
                           setWorkoutToLog(workout);
                           return workout;
                        }
                        if (status !== 'completed') {
                            const { perceivedEffort, notes, distance, duration, elevation, ...rest } = workout;
                            return { ...rest, status };
                        }
                        return { ...workout, status };
                    }
                    return workout;
                })
            }))
        };
    
        setTrainingPlan(updatedPlan);
        saveState(appState, userData, updatedPlan, isSubscribed);
    };
    
    const checkFatigue = (updatedPlan: TrainingPlanData) => {
        const allWorkouts = updatedPlan.plan.flatMap(week => week.workouts);
        const completedWorkouts = allWorkouts
            .filter(w => w.status === 'completed' && w.perceivedEffort)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
        if (completedWorkouts.length >= 3) {
            const lastThree = completedWorkouts.slice(0, 3);
            if (lastThree.every(w => w.perceivedEffort === 'dificil')) {
                setShowFatigueWarning(true);
            }
        }
    };

    const handleLogWorkout = (workoutId: string, effort: PerceivedEffort, notes: string, distance?: number, duration?: number, elevation?: number) => {
        if (!trainingPlan) return;
        const updatedPlan = {
            ...trainingPlan,
            plan: trainingPlan.plan.map(week => ({
                ...week,
                workouts: week.workouts.map(workout =>
                    workout.id === workoutId
                        ? { ...workout, status: 'completed' as WorkoutStatus, perceivedEffort: effort, notes, distance, duration, elevation }
                        : workout
                )
            }))
        };
        setTrainingPlan(updatedPlan);
        saveState(appState, userData, updatedPlan, isSubscribed);
        setWorkoutToLog(null);
        checkFatigue(updatedPlan);
    };
    
    const handleUpdateUserData = (data: Partial<UserData>) => {
        const newUserData = { ...userData, ...data };
        setUserData(newUserData);
        saveState(appState, newUserData, trainingPlan, isSubscribed);
    };

    const handleReset = (confirmed = false) => {
        if (!confirmed) {
            setShowResetConfirm(true);
            return;
        }
        localStorage.removeItem('mai-app-state');
        localStorage.removeItem('mai-user-data');
        localStorage.removeItem('mai-training-plan');
        localStorage.removeItem('mai-subscription-status');
        clearFormProgress();
        setAppState(AppState.SPORT_SELECTION);
        setUserData(INITIAL_USER_DATA);
        setTrainingPlan(null);
        setError(null);
        setFormStep(0);
        setIsSubscribed(false);
        setShowResetConfirm(false);
    };
    
    const handleBackToSportSelection = () => {
        setUserData(INITIAL_USER_DATA);
        setFormStep(0);
        setFormErrors({});
        clearFormProgress();
        setAppState(AppState.SPORT_SELECTION);
        setShowChangeSportsConfirm(false);
    }

    const renderFormStep = () => {
        switch(formStep) {
            case 0:
                return <Step1Profile data={userData} onDataChange={handleDataChange} errors={formErrors} sports={userData.selectedSports} />;
            case 1:
                return <Step2Experience data={userData} onDataChange={handleDataChange} errors={formErrors} sports={userData.selectedSports} onShowInfo={() => setShowExperienceInfoModal(true)} />;
            case 2:
                return <Step3Fitness data={userData} onDataChange={handleDataChange} errors={formErrors} sports={userData.selectedSports} />;
            default:
                return null;
        }
    };

    const renderContent = () => {
        switch(appState) {
            case AppState.WELCOME:
                return <WelcomeScreen onStart={handleWelcomeStart} />;
            case AppState.SPORT_SELECTION:
                return <SportSelection onConfirmSelection={handleConfirmSelection} />;
            case AppState.FORM:
                return (
                    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fade-in-up">
                        <StepIndicator currentStep={formStep} steps={FORM_STEPS} />
                        <div className="relative bg-amber-100/80 backdrop-blur-md p-6 sm:p-10 rounded-2xl shadow-lg border border-amber-300/40">
                            <button 
                                onClick={() => setShowChangeSportsConfirm(true)}
                                className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-100 rounded-full hover:bg-amber-200 transition-colors shadow-sm border border-amber-300/60 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600"
                            >
                                <AdjustIcon className="h-4 w-4" />
                                Cambiar Deportes
                            </button>
                            {renderFormStep()}
                            <div className="mt-10 flex justify-between items-center">
                                <button
                                    onClick={handlePrevStep}
                                    disabled={formStep === 0}
                                    className="px-6 py-2.5 font-semibold text-amber-700 bg-amber-100 rounded-xl hover:bg-amber-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Atrás
                                </button>
                                {formStep < FORM_STEPS.length - 1 ? (
                                     <button
                                        onClick={handleNextStep}
                                        className="px-6 py-2.5 font-semibold text-white bg-amber-600 rounded-xl hover:bg-amber-700 transition-colors shadow-md"
                                     >
                                        Siguiente
                                     </button>
                                ) : (
                                    <button
                                        onClick={handleInitiatePlanGeneration}
                                        className="px-6 py-2.5 font-semibold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-colors shadow-lg"
                                    >
                                        ¡Generar mi Plan!
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                );
            case AppState.LOADING:
                return <LoadingScreen selectedSports={userData.selectedSports} planDurationInWeeks={calculateWeeks()} />;
            case AppState.RESULT:
                if (!trainingPlan) {
                    setError("No se encontró un plan de entrenamiento. Por favor, crea uno nuevo.");
                    setAppState(AppState.ERROR);
                    return null;
                }
                const mainContent: Record<AppView, React.ReactNode> = {
                    'Hoy': <TodayView plan={trainingPlan} onUpdateWorkoutStatus={handleUpdateWorkoutStatus} userData={userData} />,
                    'Semana': <WeekView plan={trainingPlan} userName={userData.name} isSubscribed={isSubscribed} onReset={() => handleReset(true)} onUpdateWorkoutStatus={handleUpdateWorkoutStatus} onInitiateReadjust={handleInitiateReadjust} userData={userData} />,
                    'Historial': <HistoryView plan={trainingPlan} />,
                    'Estadísticas': <StatsView plan={trainingPlan} userData={userData}/>,
                    'Logros': <AchievementsView plan={trainingPlan} />,
                    'Perfil': <ProfileView userData={userData} onUpdate={handleUpdateUserData} onInitiateReadjust={handleInitiateReadjust} theme={theme} setTheme={setTheme} plan={trainingPlan} isSubscribed={isSubscribed}/>,
                };
                return (
                    <div className="md:pl-24 pb-20 md:pb-0 w-full animate-fade-in" key={activeView}>
                        {mainContent[activeView]}
                    </div>
                );
            case AppState.ERROR:
                return (
                    <div className="text-center bg-red-50 dark:bg-red-900/40 p-8 rounded-2xl shadow-lg border border-red-200 dark:border-red-500/30">
                        <h2 className="text-2xl font-bold text-red-800 dark:text-red-300">¡Ups! Algo salió mal</h2>
                        <p className="text-red-700 dark:text-red-400 mt-2 max-w-md mx-auto">
                            {error || "La IA está experimentando una alta demanda o se produjo un error de red. Por favor, intenta generar tu plan de nuevo en unos momentos."}
                        </p>
                        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                            <button onClick={() => handleSubmit()} className="px-6 py-2.5 font-semibold text-white bg-amber-600 rounded-lg hover:bg-amber-700">
                                Reintentar
                            </button>
                             <button onClick={() => handleReset(true)} className="px-6 py-2 font-semibold text-red-800 bg-red-100 rounded-lg hover:bg-red-200 dark:bg-red-500/20 dark:text-red-200 dark:hover:bg-red-500/30">
                                Empezar de Nuevo
                            </button>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };
    
    const tourSteps = [
      {
        position: 'center' as const,
        title: "¡Bienvenido/a a MAI!",
        content: "Esta es tu nueva central de entrenamiento. Permítenos mostrarte rápidamente las funciones clave."
      },
      {
        selector: '[data-tour-id="today-view-nav"]',
        position: 'right' as const,
        title: "Vista de 'Hoy'",
        content: "Aquí verás tu entrenamiento del día y un resumen de lo que viene en la semana. ¡Tu punto de partida diario!"
      },
      {
        selector: '[data-tour-id="today-complete-workout-btn"]',
        position: 'bottom' as const,
        title: "Completa tus Entrenamientos",
        content: "Después de cada sesión, márcala como '¡Hecho!' para registrar tu progreso y darnos feedback sobre cómo te sentiste."
      },
      {
        selector: '[data-tour-id="week-view-nav"]',
        position: 'right' as const,
        title: "Vista de 'Semana'",
        content: "Explora tu plan completo semana a semana. Aquí puedes ver el panorama general, navegar entre semanas y reajustar tu plan si es necesario."
      },
      {
        selector: '[data-tour-id="profile-view-nav"]',
        position: 'right' as const,
        title: "Tu Perfil",
        content: "Mantén tus datos actualizados aquí. También puedes cambiar a modo oscuro y reajustar tu plan en cualquier momento."
      },
      {
        position: 'center' as const,
        title: "¡Todo listo!",
        content: "Ya conoces lo básico. Explora las demás secciones como Historial, Estadísticas y Logros para sacar el máximo provecho. ¡A entrenar!"
      },
    ];

    return (
        <div className="min-h-screen dark:bg-slate-900 text-slate-800 dark:text-slate-200 flex flex-col">
            {appState !== AppState.WELCOME && <Header />}
            {appState === AppState.RESULT && <BottomNavBar activeView={activeView} setActiveView={setActiveView} />}
            <main className="flex-grow container mx-auto px-4 py-8 sm:py-12 flex items-center justify-center">
                {renderContent()}
            </main>
            
            {/* Modals */}
            {paymentTrigger && (
                <PaymentModal
                    type={paymentTrigger}
                    onClose={() => setPaymentTrigger(null)}
                    onPaymentSuccess={handlePaymentSuccess}
                    numberOfSports={userData.selectedSports.length}
                />
            )}
            {legalModalType && (
                 <LegalModal
                    title={legalModalType === 'terms' ? 'Términos de Servicio' : 'Política de Privacidad'}
                    content={legalModalType === 'terms' ? TERMS_OF_SERVICE : PRIVACY_POLICY}
                    onClose={() => setLegalModalType(null)}
                />
            )}
            {showExperienceInfoModal && <ExperienceInfoModal onClose={() => setShowExperienceInfoModal(false)} />}
            {showFeedbackModal && <FeedbackModal onClose={() => setShowFeedbackModal(false)} />}
            {showReadjustModal && <ReadjustmentModal onClose={() => setShowReadjustModal(false)} onConfirm={handleConfirmReadjust} />}
            {showResetConfirm && (
                <ConfirmationModal
                    title="¿Crear un Nuevo Plan?"
                    message="Esto eliminará tu plan actual y los datos del formulario. ¿Estás seguro de que quieres continuar?"
                    confirmText="Sí, crear nuevo plan"
                    cancelText="Cancelar"
                    onConfirm={() => handleReset(true)}
                    onClose={() => setShowResetConfirm(false)}
                />
            )}
            {showChangeSportsConfirm && (
                 <ConfirmationModal
                    title="¿Cambiar de Deportes?"
                    message="Tu progreso en el formulario actual se perderá y volverás a la pantalla de selección de deportes. ¿Estás seguro?"
                    confirmText="Sí, cambiar"
                    cancelText="Cancelar"
                    onConfirm={handleBackToSportSelection}
                    onClose={() => setShowChangeSportsConfirm(false)}
                />
            )}
            {showResumeConfirm && (
                 <ConfirmationModal
                    title="¿Continuar donde lo dejaste?"
                    message="Hemos encontrado un formulario sin terminar. ¿Quieres continuar rellenándolo?"
                    confirmText="Sí, continuar"
                    cancelText="No, empezar de nuevo"
                    onConfirm={handleResume}
                    onClose={handleDiscardResume}
                />
            )}
            {showFatigueWarning && (
                 <ConfirmationModal
                    title="¡Atención, Atleta!"
                    message="Hemos notado que tus últimos tres entrenamientos han sido 'difíciles'. Esto podría ser una señal de fatiga. ¿Te gustaría reajustar tu plan para enfocarte en la recuperación?"
                    confirmText="Sí, Reajustar"
                    cancelText="No, Seguir Así"
                    onConfirm={() => {
                        setShowFatigueWarning(false);
                        handleInitiateReadjust();
                    }}
                    onClose={() => setShowFatigueWarning(false)}
                />
            )}
            {workoutToLog && (
                <LogWorkoutModal
                    workout={workoutToLog}
                    onClose={() => setWorkoutToLog(null)}
                    onLog={handleLogWorkout}
                />
            )}
            <InteractiveTour 
                steps={tourSteps} 
                isOpen={isTourOpen} 
                onClose={() => {
                    setIsTourOpen(false);
                    localStorage.setItem('mai-tour-seen', 'true');
                }}
            />

            {appState !== AppState.WELCOME && <Footer onShowLegal={setLegalModalType} onShowFeedback={() => setShowFeedbackModal(true)} />}
        </div>
    );
};

export default App;