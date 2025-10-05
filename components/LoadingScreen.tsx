import React, { useState, useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';

const RUNNING_TIPS = [
  "La hidratación es clave. Bebe agua antes, durante y después de correr, incluso si no sientes sed.",
  "Invierte en un buen par de zapatillas para correr. Tus pies y articulaciones te lo agradecerán.",
  "No te olvides del calentamiento. 5-10 minutos de trote suave y estiramientos dinámicos preparan tu cuerpo.",
  "El descanso es parte del entrenamiento. Asegúrate de dormir lo suficiente para una recuperación óptima.",
  "Escucha a tu cuerpo. Si sientes un dolor agudo, es mejor parar y descansar que forzar una lesión.",
  "La consistencia vence a la intensidad. Es mejor correr 3 veces por semana de forma constante que 5 veces una semana y ninguna la siguiente.",
  "Incorpora entrenamiento de fuerza. Fortalecer tu core y piernas previene lesiones y mejora tu eficiencia.",
  "Varía tus rutas y entrenamientos para mantener la motivación y desafiar a tu cuerpo de diferentes maneras.",
  "Controla tu ritmo. Empezar demasiado rápido es un error común. Aprende a correr a un paso conversacional en tus rodajes largos."
];

const LoadingScreen: React.FC = () => {
    const [currentTip, setCurrentTip] = useState(RUNNING_TIPS[0]);

    useEffect(() => {
        const tipInterval = setInterval(() => {
            const currentIndex = RUNNING_TIPS.indexOf(currentTip);
            const nextIndex = (currentIndex + 1) % RUNNING_TIPS.length;
            setCurrentTip(RUNNING_TIPS[nextIndex]);
        }, 4000); // Cambia el consejo cada 4 segundos

        return () => clearInterval(tipInterval);
    }, [currentTip]);

    return (
        <div className="flex flex-col justify-center items-center text-center h-full p-8 animate-fade-in">
            <LoadingSpinner />
            <h2 className="text-xl font-bold text-slate-800 mt-6">Nuestra IA está trabajando con nuestros expertos...</h2>
            <p className="text-slate-500 mt-2 max-w-md">Estamos analizando tus datos para ajustar cada detalle de tu plan. Esto no tomará más de 5 minutos.</p>
            
            <div className="mt-10 bg-slate-100/80 p-4 rounded-xl border border-slate-200 max-w-md w-full shadow-sm">
                <h3 className="text-sm font-semibold text-slate-700 mb-2">💡 Consejo Pro:</h3>
                <p className="text-slate-600 text-sm animate-fade-in" key={currentTip}>
                    {currentTip}
                </p>
            </div>
        </div>
    );
};

export default LoadingScreen;
