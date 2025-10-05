import { UserData, TrainingPlanData } from '../types';

export const generateTrainingPlan = async (userData: UserData): Promise<TrainingPlanData> => {
    try {
        const response = await fetch('/api/generate-plan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('Serverless function error response:', errorBody);
            throw new Error(`El servidor respondió con un error: ${response.status}`);
        }

        const parsedPlan = await response.json();

        if (!parsedPlan.plan || !Array.isArray(parsedPlan.plan)) {
            throw new Error("La estructura del plan recibida del servidor es inválida.");
        }
        
        return parsedPlan as TrainingPlanData;

    } catch (error) {
        console.error("Error al llamar a la función serverless:", error);
        throw new Error("No se pudo generar el plan de entrenamiento desde el servicio de IA.");
    }
};
