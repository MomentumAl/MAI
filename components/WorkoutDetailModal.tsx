import React, { useState, useEffect } from 'react';
import { Workout, UserData } from '../types';
import { explainWorkout } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface Props {
  workout: Workout;
  userData: UserData;
  onClose: () => void;
}

const WorkoutDetailModal: React.FC<Props> = ({ workout, userData, onClose }) => {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExplanation = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await explainWorkout(workout, userData);
        setExplanation(result);
      } catch (err) {
        setError("No se pudo cargar la explicación detallada. Por favor, inténtalo de nuevo más tarde.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExplanation();
  }, [workout, userData]);

  const renderFormattedText = (text: string) => {
    if (!text) return null;
    const parts = text.split('**');
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} className="font-bold text-amber-950">{part}</strong>;
      }
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" 
      aria-modal="true" 
      role="dialog"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl animate-fade-in-up max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
      >
        <div className="p-6 sm:p-8 border-b border-amber-200">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-amber-950">{workout.type}</h2>
              <p className="text-sm text-amber-700 mt-1">{workout.day}, {workout.date}</p>
            </div>
            <button onClick={onClose} className="p-1.5 text-amber-400 hover:text-amber-600 rounded-full hover:bg-amber-100 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
        
        <div className="p-6 sm:p-8 overflow-y-auto">
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4 mb-6">
              <h3 className="font-semibold text-amber-900">Descripción Original:</h3>
              <p className="text-sm text-amber-800 italic">"{workout.description}"</p>
          </div>
          
          {isLoading && (
            <div className="text-center py-10">
              <LoadingSpinner />
              <p className="mt-4 text-amber-800">Analizando tu entrenamiento...</p>
            </div>
          )}

          {error && (
            <div className="text-center bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg p-4">
              <strong>¡Error!</strong> {error}
            </div>
          )}
          
          {explanation && (
            <div className="prose prose-sm prose-amber max-w-none text-amber-800">
              <h3 className="text-amber-950 !mb-2 !font-bold">Guía Detallada del Entrenamiento</h3>
              <p className="whitespace-pre-wrap font-sans">
                {renderFormattedText(explanation)}
              </p>
            </div>
          )}
        </div>
        <div className="p-4 bg-amber-50/60 border-t border-amber-200 rounded-b-2xl flex justify-end">
             <button
                onClick={onClose}
                className="px-5 py-2 text-sm font-semibold text-white bg-amber-600 rounded-xl hover:bg-amber-700 transition-colors shadow-sm"
              >
                Entendido
              </button>
        </div>
      </div>
    </div>
  );
};

export default WorkoutDetailModal;