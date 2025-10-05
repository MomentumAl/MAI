import React, { useState, useEffect } from 'react';
import { PlanType } from '../types';
import { LockIcon, StarIcon, CheckCircleIcon } from './IconComponents';
import { WOMPI_PUBLIC_KEY } from '../wompiConfig';

// Declara el objeto WompiCheckout que viene del script externo
declare const WompiCheckout: any;

type PaymentTrigger = 'initial' | 'readjust';

interface Props {
  type: PaymentTrigger | null;
  onClose: () => void;
  onPaymentSuccess: (planType: PlanType) => void;
}

const WOMPI_SCRIPT_ID = 'wompi-checkout-script';

const PaymentModal: React.FC<Props> = ({ type, onClose, onPaymentSuccess }) => {
  const [isWompiReady, setIsWompiReady] = useState(false);
  const [processingPlan, setProcessingPlan] = useState<PlanType | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    // Si el script ya existe o WompiCheckout está disponible, no hacemos nada.
    if (document.getElementById(WOMPI_SCRIPT_ID) || typeof WompiCheckout !== 'undefined') {
      setIsWompiReady(true);
      return;
    }

    const script = document.createElement('script');
    script.id = WOMPI_SCRIPT_ID;
    script.src = 'https://checkout.wompi.co/widget.js';
    script.async = true;
    
    script.onload = () => {
      setIsWompiReady(true);
    };

    script.onerror = () => {
      setPaymentError("No se pudo cargar el componente de pago. Por favor, revisa tu conexión a internet.");
    };

    document.body.appendChild(script);

    return () => {
      // Limpia el script si el componente se desmonta, aunque en este caso
      // es mejor dejarlo por si el modal se vuelve a abrir.
      // const existingScript = document.getElementById(WOMPI_SCRIPT_ID);
      // if (existingScript) {
      //   document.body.removeChild(existingScript);
      // }
    };
  }, []);


  const details = {
    initial: {
      title: 'Elige tu Plan',
      description: 'Selecciona la opción que mejor se adapte a tus metas.',
    },
    readjust: {
      title: 'Actualiza tu Plan',
      description: 'Puedes hacer un reajuste único o suscribirte para tener reajustes ilimitados.',
    },
  };

  const modalDetails = type ? details[type] : details.initial;

  const handlePay = (planType: PlanType) => {
    setProcessingPlan(planType);
    setPaymentError(null);

    if (!WOMPI_PUBLIC_KEY) {
        setPaymentError("La configuración de pagos no está completa. Contacta a soporte.");
        console.error("WOMPI_PUBLIC_KEY is not defined in environment variables.");
        setProcessingPlan(null);
        return;
    }
    
    if (typeof WompiCheckout === 'undefined') {
        setPaymentError("El widget de pago no pudo cargarse. Por favor, refresca la página e inténtalo de nuevo.");
        setProcessingPlan(null);
        return;
    }

    const isSubscription = planType === 'subscription';
    // Precios en centavos de COP ($5.000 y $20.000)
    const amountInCents = isSubscription ? 20000_00 : 5000_00; 
    const reference = `mai-${planType}-${Date.now()}`;
    
    const checkout = new WompiCheckout({
      currency: 'COP',
      amountInCents: amountInCents,
      reference: reference,
      publicKey: WOMPI_PUBLIC_KEY,
    });

    checkout.open(function (result: any) {
      setProcessingPlan(null);
      const transaction = result.transaction;

      if (transaction && transaction.status === 'APPROVED') {
        onPaymentSuccess(planType);
      } else {
        console.error('Payment failed or was declined:', result);
        const userMessage = transaction ? `Tu pago fue ${transaction.status.toLowerCase()}.` : 'La transacción no pudo completarse.';
        setPaymentError(`${userMessage} Por favor, revisa tus datos e intenta de nuevo.`);
        setTimeout(() => setPaymentError(null), 7000);
      }
    });
  };

  const PlanOption: React.FC<{
    planType: PlanType;
    title: string;
    price: string;
    priceDetails: string;
    features: string[];
    isRecommended?: boolean;
    buttonText: string;
  }> = ({ planType, title, price, priceDetails, features, isRecommended = false, buttonText }) => {
    
    const isButtonDisabled = !isWompiReady || !!processingPlan;
    
    return (
      <div className={`p-6 rounded-2xl border-2 transition-all ${isRecommended ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200'}`}>
        {isRecommended && (
          <div className="flex justify-center -mt-9 mb-3">
            <span className="inline-flex items-center gap-1.5 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md">
              <StarIcon />
              Recomendado
            </span>
          </div>
        )}
        <h3 className="text-xl font-bold text-slate-800 text-center">{title}</h3>
        <div className="text-center mt-3">
            <span className="text-4xl font-extrabold text-slate-900">{price}</span>
            <span className="text-base font-medium text-slate-500 ml-1">{priceDetails}</span>
        </div>
        <ul className="mt-6 space-y-3 text-sm text-slate-600">
            {features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                    <CheckCircleIcon />
                    <span>{feature}</span>
                </li>
            ))}
        </ul>
        <button
            onClick={() => handlePay(planType)}
            disabled={isButtonDisabled}
            className={`w-full flex items-center justify-center mt-6 px-6 py-3 text-base font-semibold rounded-xl transition-colors shadow-sm ${isRecommended ? 'text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400' : 'text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 disabled:bg-slate-50'} disabled:cursor-wait`}
        >
          <LockIcon />
          <span className="ml-2">{!isWompiReady ? 'Cargando...' : buttonText}</span>
        </button>
      </div>
    );
  };


  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl animate-fade-in-up">
        <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between">
                <div className="text-center w-full">
                    <h2 className="text-2xl font-bold text-slate-900">{modalDetails.title}</h2>
                    <p className="text-sm text-slate-600 mt-1">{modalDetails.description}</p>
                </div>
                <button onClick={onClose} className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <PlanOption 
                    planType='one-time'
                    title='Plan Básico'
                    price='$5.000'
                    priceDetails='COP'
                    features={['Plan de entrenamiento personalizado por IA', 'Seguimiento de progreso semanal', 'Soporte estándar por email']}
                    buttonText='Pagar $5.000'
                />
                <PlanOption 
                    planType='subscription'
                    title='Plan Premium'
                    price='$20.000'
                    priceDetails='/ mes'
                    features={['Todo lo del Plan Básico, y además:', 'Reajustes de plan ILIMITADOS', 'Acceso anticipado a nuevas funciones', 'Soporte prioritario']}
                    isRecommended={true}
                    buttonText='Suscribirme'
                />
            </div>
             {paymentError && (
                <div className="mt-6 text-center bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg p-3 animate-fade-in">
                    <strong>¡Error!</strong> {paymentError}
                </div>
             )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;