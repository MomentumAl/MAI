import { FormStep, UserData } from './types';

export const RACE_DISTANCES: string[] = [
    '100m',
    '200m',
    '400m',
    '800m',
    '1500m/Milla',
    '5k',
    '10k',
    'Medio Maratón',
    'Maratón',
    'Ultramaratón (50k+)'
];

export const EXPERIENCE_LEVELS: { id: 'principiante' | 'intermedio' | 'avanzado'; label: string }[] = [
    { id: 'principiante', label: 'Principiante' },
    { id: 'intermedio', label: 'Intermedio' },
    { id: 'avanzado', label: 'Avanzado' },
];

export const FORM_STEPS: FormStep[] = [
    { id: 'profile', title: 'Perfil Básico', emoji: '📝' },
    { id: 'experience', title: 'Experiencia y Objetivos', emoji: '🎯' },
    { id: 'fitness', title: 'Condición y Disponibilidad', emoji: '🗓️' },
];

export const INITIAL_USER_DATA: UserData = {
    name: '',
    email: '',
    age: '',
    sex: '',
    weight: '',
    height: '',
    experience: '',
    goalDistance: '5k',
    goalTime: '',
    raceDate: '',
    trainingDays: '',
    allowDoubleDays: false,
};