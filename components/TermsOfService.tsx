import React from 'react';

interface Props {
  onBack: () => void;
}

// --- AVISO LEGAL IMPORTANTE ---
// Este texto es una plantilla y NO constituye asesoría legal. Fue generado por una IA
// para alinearse con principios generales de la ley colombiana. Se recomienda encarecidamente
// consultar con un profesional legal para asegurar el cumplimiento total con la normativa vigente.

const TermsOfService: React.FC<Props> = ({ onBack }) => {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 max-w-4xl mx-auto animate-fade-in">
      <div className="prose prose-slate max-w-none">
        <h1 className="text-3xl font-extrabold text-slate-900">Términos y Condiciones de Uso</h1>
        <p className="lead">Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        <p>
          Bienvenido a MAI. Antes de utilizar nuestros servicios, por favor lee detenidamente los siguientes Términos y Condiciones. Al acceder o utilizar MAI, aceptas vincularte legalmente por este acuerdo.
        </p>

        <h2>1. Definiciones</h2>
        <ul>
            <li><strong>"Servicio"</strong>: Se refiere a la aplicación web MAI (Momentum Athlete Intelligence), incluyendo todas sus funcionalidades, contenido y la generación de planes de entrenamiento.</li>
            <li><strong>"Usuario"</strong> o <strong>"Usted"</strong>: Se refiere a cualquier persona que acceda o utilice el Servicio.</li>
            <li><strong>"Plan de Entrenamiento"</strong>: Se refiere al plan de running personalizado generado por la inteligencia artificial del Servicio basado en los datos proporcionados por el Usuario.</li>
        </ul>

        <h2>2. Aceptación de los Términos</h2>
        <p>
          Al acceder y utilizar el Servicio, usted confirma que ha leído, entendido y aceptado estar sujeto a estos Términos. Si no está de acuerdo con alguna parte de los términos, no deberá acceder ni utilizar el Servicio.
        </p>

        <h2>3. Descripción y Alcance del Servicio</h2>
        <p>
          MAI proporciona planes de entrenamiento de running personalizados generados por inteligencia artificial. Estos planes son sugerencias basadas en algoritmos y la información que usted proporciona.
        </p>
        <p className="font-bold text-red-700 bg-red-50 p-3 rounded-lg">
          <strong>AVISO DE SALUD Y DESCARGO DE RESPONSABILIDAD MÉDICA:</strong> El Servicio no proporciona asesoramiento médico. Los Planes de Entrenamiento son herramientas informativas y no deben sustituir la consulta, el diagnóstico o el tratamiento de un profesional de la salud calificado. Consulte siempre a un médico antes de comenzar cualquier nuevo programa de ejercicios, especialmente si tiene condiciones médicas preexistentes. Usted asume todos los riesgos asociados con la actividad física.
        </p>

        <h2>4. Pagos, Precios y Reembolsos</h2>
        <p>
          El acceso a la generación de Planes de Entrenamiento requiere un pago, que puede ser único ("Plan Básico") o recurrente mensual ("Plan Premium"). Los precios se indican en Pesos Colombianos (COP) y se procesan a través de nuestra pasarela de pagos, Wompi.
        </p>
        <ul>
            <li><strong>Política de No Reembolso:</strong> Dada la naturaleza digital e instantánea de la generación del Plan de Entrenamiento, todas las compras son finales y no reembolsables una vez que el plan ha sido generado y entregado.</li>
            <li><strong>Derecho de Reversión del Pago:</strong> De acuerdo con el Estatuto del Consumidor (Ley 1480 de 2011, Art. 51), usted puede solicitar la reversión de su pago dentro de los cinco (5) días hábiles siguientes a la compra en casos específicos como fraude, operación no solicitada o si el servicio no corresponde a lo solicitado. Para ejercer este derecho, debe notificar a su entidad bancaria y a nosotros a través de <strong>info@getfly.pro</strong>.</li>
        </ul>
        
        <h2>5. Obligaciones del Usuario</h2>
        <ul>
            <li>Proporcionar información veraz, precisa y actualizada durante el proceso de registro y creación del perfil.</li>
            <li>Utilizar el Servicio de manera responsable y para los fines previstos.</li>
            <li>No realizar actividades que puedan comprometer la seguridad o el funcionamiento del Servicio.</li>
            <li>Ser el único responsable de su seguridad y salud al seguir cualquier Plan de Entrenamiento.</li>
        </ul>
        
        <h2>6. Limitación de Responsabilidad</h2>
        <p>
          El Servicio se proporciona "tal cual" y "según disponibilidad". En la máxima medida permitida por la ley colombiana, MAI, sus creadores y afiliados no serán responsables por:
        </p>
         <ul>
            <li>Cualquier lesión, daño físico, problema de salud o muerte que pueda ocurrir como resultado del uso (o mal uso) del Plan de Entrenamiento.</li>
            <li>La exactitud, fiabilidad o idoneidad del Plan de Entrenamiento para sus necesidades específicas. La IA puede cometer errores.</li>
            <li>Daños indirectos, incidentales, especiales, consecuentes o punitivos, incluyendo la pérdida de datos o beneficios.</li>
        </ul>

        <h2>7. Propiedad Intelectual</h2>
        <p>
            Todo el contenido, marcas, logos y software asociados con el Servicio son propiedad exclusiva de MAI. No está permitida su copia, distribución o modificación sin consentimiento previo por escrito.
        </p>
        
        <h2>8. Ley Aplicable y Jurisdicción</h2>
        <p>
          Estos Términos se regirán e interpretarán de acuerdo con las leyes de la República de Colombia. Cualquier disputa que surja en relación con estos Términos será sometida a la jurisdicción de los tribunales competentes de Colombia.
        </p>
        
        <h2>9. Contacto</h2>
        <p>
            Si tiene alguna pregunta sobre estos Términos y Condiciones, puede contactarnos en: <strong>info@getfly.pro</strong>.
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

export default TermsOfService;