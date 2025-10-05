import { Type } from "@google/genai";

export enum AppState {
    FORM,
    LOADING,
    RESULT,
    ERROR
}

export type PlanType = 'one-time' | 'subscription';

export interface UserData {
    name: string;
    email: string;
    age: number | '';
    sex: 'masculino' | 'femenino' | 'otro' | '';
    weight: number | '';
    height: number | '';
    experience: 'principiante' | 'intermedio' | 'avanzado' | '';
    goalDistance: string;
    goalTime: string;
    raceDate: string;
    trainingDays: number | '';
    allowDoubleDays: boolean;
}

export type WorkoutStatus = 'pending' | 'completed' | 'skipped';

export interface Workout {
    id: string;
    day: string;
    date: string;
    type: string;
    description: string;
    status: WorkoutStatus;
}

export interface WeeklyPlan {
    week: number;
    focus: string;
    workouts: Workout[];
}

export interface TrainingPlanData {
    plan: WeeklyPlan[];
}

export interface FormStep {
  id: string;
  title: string;
  emoji?: string;
}