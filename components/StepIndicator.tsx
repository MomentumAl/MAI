import React from 'react';
import { FormStep } from '../types';

interface StepIndicatorProps {
  currentStep: number;
  steps: FormStep[];
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, steps }) => {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center">
        {steps.map((step, stepIdx) => (
          <li key={step.title} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-24 sm:pr-48' : ''}`}>
            {stepIdx < currentStep ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-blue-600" />
                </div>
                <div className="relative w-9 h-9 flex items-center justify-center bg-blue-600 rounded-full">
                  <svg className="w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </>
            ) : stepIdx === currentStep ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-slate-200" />
                </div>
                <div className="relative w-9 h-9 flex items-center justify-center bg-white border-2 border-blue-600 rounded-full" aria-current="step">
                  <span className="h-2.5 w-2.5 bg-blue-600 rounded-full" aria-hidden="true" />
                </div>
                <div className="absolute top-11 left-1/2 -translate-x-1/2 w-32 text-center">
                    <span className="text-xs sm:text-sm font-semibold text-blue-600">{step.emoji} {step.title}</span>
                </div>
              </>
            ) : (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-slate-200" />
                </div>
                <div className="group relative w-9 h-9 flex items-center justify-center bg-white border-2 border-slate-300 rounded-full">
                   <span className="h-2.5 w-2.5 bg-transparent rounded-full" aria-hidden="true" />
                </div>
                 <div className="absolute top-11 left-1/2 -translate-x-1/2 w-32 text-center">
                    <span className="text-xs sm:text-sm font-medium text-slate-500">{step.title}</span>
                </div>
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default StepIndicator;