import React from 'react';

interface Props {
  onBack: () => void;
}

// --- AVISO LEGAL IMPORTANTE ---
// Este texto es una plantilla y NO constituye asesoría legal. Fue generado por una IA
// para alinearse con los principios de la Ley 1581 de 2012 (Habeas Data) de Colombia. 
// Se recomienda encarecidamente consultar con un profesional legal para asegurar el 
// cumplimiento total con la normativa vigente.

const PrivacyPolicy: React.FC<Props> = ({ onBack }) => {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 max-w-4xl mx-auto animate-fade-in">
      <div className="prose prose-slate max-w-none">
        <h1 className="text-3xl font-extrabold text-slate-900">Política de Tratamiento de Datos Personales</h1>
        <p className="lead">Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        <p>
          En MAI, estamos comprometidos con la protección de tu privacidad y el tratamiento responsable de tus datos personales, en cumplimiento con la Ley 1581 de 2012 y el Decreto 1377 de 2013 de la República de Colombia.
        </p>

        <h2>1. Responsable del Tratamiento de Datos</h2>
        <p>
          El responsable del tratamiento de los datos personales recopilados a través de la aplicación MAI es:
        </p>
        <ul>
            <li><strong>Nombre:</strong> GetFly</li>
            <li><strong>Domicilio:</strong> Medellín, Antioquia, Colombia</li>
            <li><strong>Correo Electrónico de Contacto:</strong> info@getfly.pro</li>
        </ul>

        <h2>2. Datos Personales que Recopilamos</h2>
        <p>
          Recopilamos la información que nos proporcionas directamente al completar el formulario para generar tu plan de entrenamiento. Esta información incluye:
        </p>
        <ul>
            <li><strong>Datos de Identificación:</strong> Nombre y dirección de correo electrónico.</li>
            <li><strong>Datos Demográficos y Físicos:</strong> Edad, sexo, peso y altura.</li>
            <li><strong>Datos sobre tu Actividad Deportiva:</strong> Nivel de experiencia, distancia objetivo, meta de tiempo, fecha de carrera y disponibilidad para entrenar.</li>
        </ul>

        <h2>3. Finalidad del Tratamiento de Datos</h2>
        <p>
          Al aceptar esta política, autorizas expresamente a MAI para tratar tus datos personales para las siguientes finalidades:
        </p>
        <ul>
            <li><strong>Generación del Plan de Entrenamiento:</strong> Utilizar tus datos para alimentar el modelo de inteligencia artificial y generar un plan de running personalizado.</li>
            <li><strong>Procesamiento de Pagos:</strong> Compartir la información necesaria con nuestra pasarela de pagos (Wompi) para gestionar tu compra.</li>
            <li><strong>Comunicaciones de Servicio:</strong> Enviarte comunicaciones transaccionales relacionadas con tu compra o tu plan a tu correo electrónico (ej. confirmación de pago).</li>
            <li><strong>Soporte y Mejora:</strong> Analizar la información de forma anónima para mejorar la calidad y precisión de nuestro servicio.</li>
        </ul>

        <h2>4. Almacenamiento y Transferencia de Datos</h2>
        <ul>
            <li><strong>Almacenamiento Local:</strong> Para tu comodidad, tu perfil de usuario y tu plan de entrenamiento se guardan en el almacenamiento local (`localStorage`) de tu navegador. Esto te permite retomar tu progreso sin volver a ingresar tus datos. Esta información reside en tu dispositivo y no en nuestros servidores.</li>
            <li><strong>Transferencia a Terceros:</strong> Para poder funcionar, transferimos tus datos a los siguientes proveedores de servicios:
                <ul>
                    <li><strong>Google Gemini API:</strong> Los datos de tu perfil son enviados a la API de Google para la generación del plan de entrenamiento. Este tratamiento está sujeto a la <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Política de Privacidad de Google</a>.</li>
                    <li><strong>Wompi:</strong> La información de pago es gestionada directamente por Wompi, y su tratamiento está sujeto a sus propias políticas de seguridad y privacidad.</li>
                </ul>
            </li>
        </ul>

        <h2>5. Sus Derechos como Titular de los Datos (Habeas Data)</h2>
        <p>
          De acuerdo con la Ley 1581 de 2012, tienes los siguientes derechos:
        </p>
         <ul>
            <li><strong>Conocer, actualizar y rectificar</strong> tus datos personales.</li>
            <li><strong>Solicitar prueba</strong> de la autorización otorgada para el tratamiento.</li>
            <li><strong>Ser informado</strong> sobre el uso que se le ha dado a tus datos.</li>
            <li><strong>Presentar quejas</strong> ante la Superintendencia de Industria y Comercio (SIC) por infracciones a la ley.</li>
            <li><strong>Revocar la autorización y/o solicitar la supresión</strong> de tus datos cuando no se respeten los principios, derechos y garantías constitucionales y legales.</li>
        </ul>
        <p>
            <strong>¿Cómo ejercer tus derechos en MAI?</strong> Dado que no almacenamos tus datos en una base de datos central, la forma más directa de ejercer tu derecho a la supresión es eliminando los datos del sitio web desde la configuración de tu navegador. Alternativamente, la función "Crear un Nuevo Plan" limpia el almacenamiento local, eliminando así tu perfil y plan anteriores de tu dispositivo. Para cualquier consulta, puedes escribirnos a nuestro correo de contacto.
        </p>

        <h2>6. Seguridad de la Información</h2>
        <p>
          Adoptamos medidas técnicas y administrativas razonables para proteger tus datos. Sin embargo, ninguna transmisión por Internet o sistema de almacenamiento electrónico es 100% seguro.
        </p>
      </div>
      <div className="mt-8 pt-6 border-t border-slate-200 text-center">
        <button
          onClick={onBack}
          className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
        >
          Volver a la aplicación
        </button>
      </div>
    </div>
  );
};

export default PrivacyPolicy;