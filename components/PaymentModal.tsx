import React, { useState, useEffect } from 'react';
import { PlanType } from '../types';
import { LockIcon, StarIcon, CheckCircleIcon } from './IconComponents';
import { WOMPI_PUBLIC_KEY } from '../wompiConfig';

// El nombre correcto del objeto global es WidgetCheckout
declare const WidgetCheckout: any;

type PaymentTrigger = 'initial' | 'readjust';

interface Props {
  type: PaymentTrigger | null;
  onClose: () => void;
  onPaymentSuccess: (planType: PlanType) => void;
  numberOfSports: number;
}

const PaymentModal: React.FC<Props> = ({ type, onClose, onPaymentSuccess, numberOfSports }) => {
  const [isWompiReady, setIsWompiReady] = useState(false);
  const [processingPlan, setProcessingPlan] = useState<PlanType | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    // Verificamos si WidgetCheckout está listo
    if (typeof WidgetCheckout !== 'undefined') {
      setIsWompiReady(true);
      return;
    }

    const intervalId = setInterval(() => {
      if (typeof WidgetCheckout !== 'undefined') {
        setIsWompiReady(true);
        clearInterval(intervalId);
      }
    }, 500);

    return () => clearInterval(intervalId);
  }, []);

  const details = {
    initial: { title: 'Elige tu Plan', description: 'Selecciona la opción que mejor se adapte a tus metas.' },
    readjust: { title: 'Actualiza tu Plan', description: 'Puedes hacer un reajuste único o suscribirte para tener reajustes ilimitados.' },
  };
  const modalDetails = type ? details[type] : details.initial;

  const handlePay = async (planType: PlanType) => {
    setProcessingPlan(planType);
    setPaymentError(null);

    // Usamos WidgetCheckout para la verificación
    if (typeof WidgetCheckout === 'undefined') {
        setPaymentError("El widget de pago no pudo cargarse. Por favor, refresca la página e inténtalo de nuevo.");
        setProcessingPlan(null);
        return;
    }

    const isSubscription = planType === 'subscription';
    const basePricePerSport = 5000;
    const oneTimePrice = (numberOfSports || 1) * basePricePerSport;
    const amountInCents = isSubscription ? 20000_00 : oneTimePrice * 100;
    const reference = `mai-${planType}-${Date.now()}`;
    const currency = 'COP';

    let integritySignature = '';
    try {
      const response = await fetch('/.netlify/functions/generate-wompi-signature', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reference: reference,
          amountInCents: amountInCents,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server error');
      }

      const { signature } = await response.json();
      integritySignature = signature;

    } catch (error: any) {
      console.error("Error fetching integrity signature:", error);
      setPaymentError(`No se pudo obtener la firma de seguridad para el pago: ${error.message}`);
      setProcessingPlan(null);
      return;
    }
    
    // Usamos new WidgetCheckout para crear la instancia
    const checkout = new WidgetCheckout({
      currency: currency,
      amountInCents: amountInCents,
      reference: reference,
      publicKey: WOMPI_PUBLIC_KEY,
      redirectUrl: window.location.href,
      signature: {
        integrity: integritySignature
      }
    });

    checkout.open(function (result: any) {
      setProcessingPlan(null);
      const transaction = result.transaction;
      if (transaction && transaction.status === 'APPROVED') {
        onPaymentSuccess(planType);
      } else {
        const userMessage = transaction ? `Tu pago fue ${transaction.status.toLowerCase()}.` : 'La transacción no pudo completarse.';
        setPaymentError(`${userMessage} Por favor, revisa tus datos e intenta de nuevo.`);
        setTimeout(() => setPaymentError(null), 7000);
      }
    });
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(value);

  const oneTimePlanPrice = (numberOfSports || 1) * 5000;

  const PlanOption: React.FC<{
    planType: PlanType; title: string; price: string; priceDetails: string;
    features: string[]; isRecommended?: boolean; buttonText: string;
  }> = ({ planType, title, price, priceDetails, features, isRecommended = false, buttonText }) => {
    const isButtonDisabled = !isWompiReady || !!processingPlan;
    return (
      <div className={`p-6 rounded-2xl border-2 transition-all ${isRecommended ? 'border-amber-600 bg-amber-50/50 dark:bg-slate-700/40 dark:border-amber-500' : 'border-amber-200 dark:border-slate-700'}`}>
        {isRecommended && (
          <div className="flex justify-center -mt-9 mb-3">
            <span className="inline-flex items-center gap-1.5 bg-amber-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md dark:bg-amber-500"><StarIcon /> Recomendado</span>
          </div>
        )}
        <h3 className="text-xl font-bold text-amber-900 text-center dark:text-slate-100">{title}</h3>
        <div className="text-center mt-3">
            <span className="text-4xl font-extrabold text-amber-950 dark:text-white">{price}</span>
            <span className="text-base font-medium text-amber-600 ml-1 dark:text-amber-400">{priceDetails}</span>
        </div>
        <ul className="mt-6 space-y-3 text-sm text-amber-700 dark:text-slate-300">
            {features.map((feature, i) => (<li key={i} className="flex items-start gap-3"><CheckCircleIcon /><span>{feature}</span></li>))}
        </ul>
        <button onClick={() => handlePay(planType)} disabled={isButtonDisabled}
            className={`w-full flex items-center justify-center mt-6 px-6 py-3 text-base font-semibold rounded-xl transition-colors shadow-sm ${isRecommended ? 'text-white bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 dark:bg-amber-500 dark:hover:bg-amber-600' : 'text-amber-900 bg-white hover:bg-amber-100 border border-amber-300 disabled:bg-amber-50 dark:text-slate-100 dark:bg-slate-700 dark:border-slate-600 dark:hover:bg-slate-600'} disabled:cursor-wait`}>
          <LockIcon /><span className="ml-2">{!isWompiReady ? 'Cargando...' : buttonText}</span>
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-2xl animate-fade-in-up">
        <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between">
                <div className="text-center w-full">
                    <h2 className="text-2xl font-bold text-amber-950 dark:text-slate-100">{modalDetails.title}</h2>
                    <p className="text-sm text-amber-700 mt-1 dark:text-slate-400">{modalDetails.description}</p>
                </div>
                <button onClick={onClose} className="absolute top-4 right-4 p-1.5 text-amber-400 hover:text-amber-600 rounded-full hover:bg-amber-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <PlanOption 
                    planType='one-time' title='Plan Básico' price={formatCurrency(oneTimePlanPrice)} priceDetails='COP'
                    features={[`Plan de IA para ${numberOfSports} deporte(s)`, 'Seguimiento de progreso semanal', 'Soporte estándar por email']}
                    buttonText={`Pagar ${formatCurrency(oneTimePlanPrice)}`}
                />
                <PlanOption 
                    planType='subscription' title='Plan Premium' price='$20.000' priceDetails='/ mes'
                    features={['Todo lo del Plan Básico, y además:', 'Reajustes de plan ILIMITADOS', 'Acceso anticipado a nuevas funciones', 'Soporte prioritario']}
                    isRecommended={true} buttonText='Suscribirme'
                />
            </div>
             {paymentError && (
                <div className="mt-6 text-center bg-red-50 dark:bg-red-500/20 border border-red-200 dark:border-red-500/30 text-red-800 dark:text-red-300 text-sm rounded-lg p-3 animate-fade-in">
                    <strong>¡Error!</strong> {paymentError}
                </div>
             )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;