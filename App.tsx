
import React, { useState, useEffect, useCallback } from 'react';
import { AppState, UserData, TrainingPlanData, PlanType } from './types';
import { INITIAL_USER_DATA, FORM_STEPS } from './constants';
import { generateTrainingPlan } from './services/geminiService';

import Header from './components/Header';
import Footer from './components/Footer';
import StepIndicator from './components/StepIndicator';
import Step1Profile from './components/Step1_Profile';
import Step2Experience from './components/Step2_Experience';
import Step3Fitness from './components/Step3_Fitness';
import LoadingScreen from './components/LoadingScreen';
import TrainingPlan from './components/TrainingPlan';
import PaymentModal from './components/PaymentModal';
import TermsOfService from './components/TermsOfService';
import PrivacyPolicy from './components/PrivacyPolicy';
import FeedbackModal from './components/FeedbackModal';

const App: React.FC = () => {
    const [appState, setAppState] = useState<AppState>(AppState.FORM);
    const [currentStep, setCurrentStep] = useState(0);
    const [userData, setUserData] = useState<UserData>(INITIAL_USER_DATA);
    const [trainingPlan, setTrainingPlan] = useState<TrainingPlanData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [emailError, setEmailError] = useState<string | null>(null);

    const [paymentTrigger, setPaymentTrigger] = useState<'initial' | 'readjust' | null>(null);
    const [paidPlanType, setPaidPlanType] = useState<PlanType | null>(null);

    const [isShowingTerms, setIsShowingTerms] = useState(false);
    const [isShowingPrivacy, setIsShowingPrivacy] = useState(false);
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);

    // --- Local Storage Effects ---
    useEffect(() => {
        try {
            const savedState = localStorage.getItem('mai-app-state');
            const savedUserData = localStorage.getItem('mai-user-data');
            const savedPlan = localStorage.getItem('mai-training-plan');
            const savedPaidPlan = localStorage.getItem('mai-paid-plan');

            if (savedState && savedPlan && savedUserData) {
                setAppState(JSON.parse(savedState));
                setUserData(JSON.parse(savedUserData));
                setTrainingPlan(JSON.parse(savedPlan));
                if (savedPaidPlan) setPaidPlanType(JSON.parse(savedPaidPlan));
            } else if (savedUserData) {
                setUserData(JSON.parse(savedUserData));
            }
        } catch (e) {
            console.error("Failed to load state from localStorage", e);
            localStorage.clear(); // Clear corrupted data
        }
    }, []);

    // --- Dynamic SEO Title Effect ---
    useEffect(() => {
        const baseTitle = 'MAI: Momentum Athlete Intelligence';
        let pageTitle = baseTitle;

        if (isShowingTerms) {
            pageTitle = `Términos de Servicio | ${baseTitle}`;
        } else if (isShowingPrivacy) {
            pageTitle = `Política de Privacidad | ${baseTitle}`;
        } else {
            switch (appState) {
                case AppState.FORM:
                    const stepTitle = FORM_STEPS[currentStep]?.title || 'Formulario';
                    pageTitle = `Paso ${currentStep + 1}: ${stepTitle} | ${baseTitle}`;
                    break;
                case AppState.LOADING:
                    pageTitle = `Generando tu Plan... | ${baseTitle}`;
                    break;
                case AppState.RESULT:
                    pageTitle = `Tu Plan de Entrenamiento | ${baseTitle}`;
                    break;
                case AppState.ERROR:
                    pageTitle = `Error | ${baseTitle}`;
                    break;
            }
        }
        
        document.title = pageTitle;

    }, [appState, currentStep, isShowingTerms, isShowingPrivacy]);


    const saveStateToLocalStorage = useCallback((state: AppState, data: UserData, plan: TrainingPlanData | null, paidPlan: PlanType | null) => {
        try {
            localStorage.setItem('mai-app-state', JSON.stringify(state));
            localStorage.setItem('mai-user-data', JSON.stringify(data));
            if (plan) localStorage.setItem('mai-training-plan', JSON.stringify(plan));
            if (paidPlan) localStorage.setItem('mai-paid-plan', JSON.stringify(paidPlan));
        } catch (e) {
            console.error("Failed to save state to localStorage", e);
        }
    }, []);

    const handleUserDataChange = (data: Partial<UserData>) => {
        setUserData(prev => ({ ...prev, ...data }));
        if (data.email !== undefined) {
             validateEmail(data.email);
        }
    };
    
    const validateEmail = (email: string) => {
        if (email.trim() === '') {
            setEmailError(null);
            return true;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setEmailError("Por favor, introduce un email válido.");
            return false;
        }
        setEmailError(null);
        return true;
    };
    
    const isStepValid = (step: number): boolean => {
         switch (step) {
            case 0:
                return userData.name.trim() !== '' && userData.email.trim() !== '' && validateEmail(userData.email) && userData.age !== '' && userData.age > 0;
            case 1:
                return userData.experience !== '' && userData.goalDistance !== '';
            case 2:
                return userData.raceDate !== '' && userData.trainingDays !== '';
            default:
                return false;
        }
    };

    const handleNext = () => {
        if (isStepValid(currentStep)) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        setCurrentStep(prev => prev - 1);
    };

    const handleSubmit = async () => {
        if (isStepValid(currentStep)) {
           setPaymentTrigger('initial');
        }
    };
    
    const handlePaymentSuccess = async (planType: PlanType) => {
      setPaidPlanType(planType);
      setPaymentTrigger(null);
      setAppState(AppState.LOADING);
      setError(null);
      
      try {
        const plan = await generateTrainingPlan(userData);
        setTrainingPlan(plan);
        setAppState(AppState.RESULT);
        saveStateToLocalStorage(AppState.RESULT, userData, plan, planType);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
        setAppState(AppState.ERROR);
      }
    };
    
    const handleReadjust = () => {
        if (paidPlanType === 'subscription') {
            // Re-generate plan for free for subscribers
            setAppState(AppState.LOADING);
            setError(null);
            generateTrainingPlan(userData).then(plan => {
                setTrainingPlan(plan);
                setAppState(AppState.RESULT);
                saveStateToLocalStorage(AppState.RESULT, userData, plan, paidPlanType);
            }).catch(err => {
                setError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
                setAppState(AppState.ERROR);
            });
        } else {
            // Ask for payment for one-time users
            setPaymentTrigger('readjust');
        }
    };
    
    const handlePlanUpdate = (updatedPlan: TrainingPlanData) => {
        setTrainingPlan(updatedPlan);
        saveStateToLocalStorage(appState, userData, updatedPlan, paidPlanType);
    };

    const resetApp = () => {
        localStorage.clear();
        setAppState(AppState.FORM);
        setCurrentStep(0);
        setUserData(INITIAL_USER_DATA);
        setTrainingPlan(null);
        setError(null);
        setPaidPlanType(null);
    };

    const renderFormStep = () => {
        switch (currentStep) {
            case 0:
                return <Step1Profile data={userData} onDataChange={handleUserDataChange} error={emailError || undefined} />;
            case 1:
                return <Step2Experience data={userData} onDataChange={handleUserDataChange} />;
            case 2:
                return <Step3Fitness data={userData} onDataChange={handleUserDataChange} />;
            default:
                return null;
        }
    };

    if (isShowingTerms) return <div className="bg-slate-50 min-h-screen p-4 sm:p-8"><TermsOfService onBack={() => setIsShowingTerms(false)} /></div>;
    if (isShowingPrivacy) return <div className="bg-slate-50 min-h-screen p-4 sm:p-8"><PrivacyPolicy onBack={() => setIsShowingPrivacy(false)} /></div>;


    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header />
            <main className="flex-grow">
                {appState === AppState.FORM && (
                     <div className="container mx-auto px-4 py-8 sm:py-12">
                        <div className="max-w-4xl mx-auto">
                            <div className="flex justify-center mb-10 sm:mb-16">
                                <StepIndicator currentStep={currentStep} steps={FORM_STEPS} />
                            </div>
                             <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 animate-fade-in">
                                {renderFormStep()}
                                <div className="mt-8 pt-6 border-t border-slate-200 flex justify-between items-center">
                                    <button
                                        onClick={handleBack}
                                        disabled={currentStep === 0}
                                        className="px-6 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        Atrás
                                    </button>
                                    {currentStep < FORM_STEPS.length - 1 ? (
                                        <button
                                            onClick={handleNext}
                                            disabled={!isStepValid(currentStep)}
                                            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors shadow-sm"
                                        >
                                            Siguiente
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleSubmit}
                                            disabled={!isStepValid(currentStep)}
                                            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors shadow-sm"
                                        >
                                            Generar Mi Plan
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {appState === AppState.LOADING && (
                    <LoadingScreen />
                )}
                {appState === AppState.RESULT && trainingPlan && (
                    <TrainingPlan 
                        planData={trainingPlan} 
                        userName={userData.name}
                        onUpdatePlan={handlePlanUpdate}
                        onReadjust={handleReadjust}
                        onReset={resetApp}
                    />
                )}
                 {appState === AppState.ERROR && (
                    <div className="flex flex-col justify-center items-center text-center h-full p-8 animate-fade-in">
                        <div className="bg-red-50 p-6 rounded-2xl border border-red-200 max-w-lg">
                            <h2 className="text-xl font-bold text-red-800">¡Ups! Algo salió mal.</h2>
                            <p className="text-red-700 mt-2">{error || "No pudimos generar tu plan. Por favor, intenta de nuevo más tarde."}</p>
                            <button onClick={resetApp} className="mt-6 px-6 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors shadow-sm">
                                Intentar de Nuevo
                            </button>
                        </div>
                    </div>
                )}
            </main>
            <Footer 
                onShowTerms={() => setIsShowingTerms(true)} 
                onShowPrivacy={() => setIsShowingPrivacy(true)}
                onShowFeedback={() => setIsFeedbackModalOpen(true)}
            />
            {paymentTrigger && (
                <PaymentModal
                    type={paymentTrigger}
                    onClose={() => setPaymentTrigger(null)}
                    onPaymentSuccess={handlePaymentSuccess}
                />
            )}
             <FeedbackModal 
                isOpen={isFeedbackModalOpen}
                onClose={() => setIsFeedbackModalOpen(false)}
            />
        </div>
    );
};

export default App;
