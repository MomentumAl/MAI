import { Type } from "@google/genai";

export enum AppState {
    WELCOME,
    SPORT_SELECTION,
    FORM,
    LOADING,
    RESULT,
    ERROR
}

export type PlanType = 'one-time' | 'subscription';

export type AppView = 'Hoy' | 'Semana' | 'Historial' | 'Estadísticas' | 'Logros' | 'Perfil';

export type Sport = 'natacion' | 'running' | 'ciclismo';

export type TimeGoalUnit = 'segundos' | 'minutos' | 'horas' | '';

export interface TimeGoal {
    value: string;
    unit: TimeGoalUnit;
}

export interface UserData {
    name: string;
    email: string;
    age: number | '';
    sex: 'masculino' | 'femenino' | 'otro' | '';
    weight: number | '';
    height: number | '';
    experience: 'principiante' | 'intermedio' | 'avanzado' | '';
    goals: Partial<Record<Sport, string>>;
    goalTimes: Partial<Record<Sport, TimeGoal>>;
    sportDistribution: Partial<Record<Sport, number>>;
    raceDate: string;
    planStartDate: string;
    trainingDays: number | '';
    allowDoubleDays: boolean;
    selectedSports: Sport[];
}

export type WorkoutStatus = 'pending' | 'completed' | 'skipped';

export type PerceivedEffort = 'facil' | 'perfecto' | 'dificil';

export interface Workout {
    id: string;
    day: string;
    date: string;
    type: string;
    description: string;
    status: WorkoutStatus;
    perceivedEffort?: PerceivedEffort;
    notes?: string;
    distance?: number; // en km
    duration?: number; // en minutos
    elevation?: number; // en metros
}

export interface WeeklyPlan {
    week: number;
    focus: string;
    workouts: Workout[];
}

// FIX: Export the TrainingPlanData interface to fix import errors.
export interface TrainingPlanData {
    plan: WeeklyPlan[];
}

export interface FormStep {
  id: string;
  title: string;
  emoji?: string;
}

export interface ReadjustmentFeedback {
    reason: string;
    details: string;
}