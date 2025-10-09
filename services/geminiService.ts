import { UserData, TrainingPlanData, Sport, Workout, ReadjustmentFeedback } from '../types';

// Custom AI object to proxy requests to our Netlify function
const ai = {
    models: {
        generateContent: async (request: { model: string, contents: any, config: any }) => {
            const response = await fetch('/.netlify/functions/gemini-proxy', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(request),
            });

            if (!response.ok) {
                const errorBody = await response.json();
                console.error("Proxy API Error:", errorBody);
                throw new Error(errorBody.error || "Failed to fetch from proxy");
            }
            
            // The proxy is designed to return { text: '...' }, which mimics the SDK's response.text getter
            const data = await response.json();
            return { text: data.text };
        }
    }
};

const trainingPlanSchema = {
    type: "object",
    properties: {
        plan: {
            type: "array",
            description: "Array of weekly training plans.",
            items: {
                type: "object",
                properties: {
                    week: {
                        type: "number",
                        description: "The week number of the plan (e.g., 1, 2, 3...)"
                    },
                    focus: {
                        type: "string",
                        description: "The main focus for the week (e.g., 'Construcción de Base Aeróbica', 'Semana de Pico', 'Tapering')."
                    },
                    workouts: {
                        type: "array",
                        description: "An array of 7 daily workouts for the week, including rest days.",
                        items: {
                            type: "object",
                            properties: {
                                id: {
                                    type: "string",
                                    description: "A unique identifier for the workout (e.g., a UUID)."
                                },
                                day: {
                                    type: "string",
                                    description: "The day of the week ('Lunes', 'Martes', etc.)."
                                },
                                date: {
                                    type: "string",
                                    description: "The specific calendar date of the workout in YYYY-MM-DD format (e.g., '2024-07-29')."
                                },
                                type: {
                                    type: "string",
                                    description: "The type of workout, prefixed with the sport. Examples: 'Running: Tirada Larga', 'Ciclismo: Rodillo', 'Natación: Técnica', 'Fuerza: Full Body', 'Descanso'."
                                },
                                description: {
                                    type: "string",
                                    description: "A concise, actionable description of the workout. Occasionally, can include a brief practical tip related to nutrition or recovery."
                                },
                                status: {
                                    type: "string",
                                    description: "The status of the workout ('pending', 'completed', 'skipped'). Default to 'pending'."
                                },
                                perceivedEffort: {
                                    type: "string",
                                    description: "Optional. The athlete's perceived effort for the workout ('facil', 'perfecto', 'dificil'). Only present if status is 'completed'."
                                },
                                notes: {
                                    type: "string",
                                    description: "Optional. Athlete's notes about the workout. Only present if status is 'completed'."
                                }
                            },
                            required: ["id", "day", "date", "type", "description", "status"]
                        }
                    }
                },
                required: ["week", "focus", "workouts"]
            }
        }
    },
    required: ["plan"]
};


const getSportSpecificPrompt = (sport: Sport): { coachPersona: string, specificity: string } => {
    switch(sport) {
        case 'natacion':
            return {
                coachPersona: `un entrenador de natación de élite`,
                specificity: `- **Natación:** Aplica una filosofía dual. Para principiantes/intermedios, prioriza la eficiencia, hidrodinámica y reducción de la resistencia (filosofía Total Immersion de Terry Laughlin). Para avanzados, integra trabajo de potencia y propulsión (principios de Ernest Maglischo). Incluye un alto volumen de drills técnicos para corregir la brazada y sugiere la respiración bilateral como estándar.`
            };
        case 'ciclismo':
             return {
                coachPersona: `un director deportivo de un equipo Pro Tour`,
                specificity: `- **Ciclismo:** Basado en el marco de Allen y Coggan. Todos los entrenamientos de intensidad DEBEN prescribirse como porcentajes del Umbral de Potencia Funcional (FTP) en Zonas de Potencia (Z1-Z7). Incorpora 'Sweet Spot', Intervalos de Umbral (ej. 2x20 min), y trabajo de VO2max. Menciona la importancia del bike fitting.`
            };
        case 'running':
        default:
             return {
                coachPersona: `un entrenador de running y atletismo de clase mundial, experto en todas las superficies (pista, asfalto y montaña)`,
                specificity: `- **Running (Asfalto/Fondo):** Basado en los principios de Daniels' Running Formula (VDOT) y Hanson's Marathon Method (fatiga acumulada). Prioriza una cadencia cercana a 180ppm. Los entrenamientos incluirán Ritmo Tempo (Umbral), Intervalos (VO2max), y Rodajes Fáciles para construir la base aeróbica (enfoque polarizado 80/20).\n- **Atletismo (Pista):** Para Sprints, énfasis en potencia explosiva y salidas. Para Media Distancia, foco en VO2máx y tolerancia al lactato. Incluye intervalos precisos en pista y pliometría.\n- **Trail/Montaña y Ultramaratón (CRÍTICO para objetivos como 100km):** El volumen es rey, pero de forma inteligente. Incorpora: 1) **Tiradas largas de fin de semana** que aumentan progresivamente hasta un máximo del 60-70% de la distancia de carrera. 2) **Bloques "Back-to-Back"**: una tirada larga el sábado seguida de una media-larga el domingo para enseñar al cuerpo a correr con fatiga. 3) **Entrenamiento de desnivel** (cuestas). 4) **Simulaciones de carrera** con la nutrición y equipamiento que se usará en el evento. La descripción de los workouts debe incluir recordatorios sobre estrategia de nutrición e hidratación.`
            };
    }
};

export const generateTrainingPlan = async (userData: UserData, currentPlan: TrainingPlanData | null, readjustmentFeedback?: ReadjustmentFeedback): Promise<TrainingPlanData> => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    const startDate = userData.planStartDate ? new Date(`${userData.planStartDate}T00:00:00`) : today;
    const raceDate = userData.raceDate ? new Date(`${userData.raceDate}T00:00:00`) : null;
    
    let weeksUntilRace = 12; // Default
    if (raceDate && raceDate > startDate) {
        const diffTime = Math.abs(raceDate.getTime() - startDate.getTime());
        weeksUntilRace = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7));
    }
    
    if (weeksUntilRace < 2) weeksUntilRace = 2;
    if (weeksUntilRace > 60) weeksUntilRace = 60;

    const { selectedSports } = userData;
    const isMultiSport = selectedSports.length > 1;

    let coachPersona: string;
    let specificity: string;
    let multiSportInstructions = '';

    if (isMultiSport) {
        coachPersona = "Eres MAI (Momentum Athlete Intelligence), un Director de Ciencias del Deporte experto en multi-deporte. Tu base de conocimiento es 'La Ciencia Integrada del Rendimiento en Resistencia'.";
        specificity = selectedSports.map(sport => getSportSpecificPrompt(sport).specificity).join('\n          ');
        
        const distributionText = selectedSports
            .map(sport => `${sport.charAt(0).toUpperCase() + sport.slice(1)}: ${userData.sportDistribution?.[sport] || 0}%`)
            .join(', ');

        multiSportInstructions = `
      2.  **Plan Integrado Multi-deporte:** El atleta ha seleccionado múltiples deportes. Crea un plan HOLÍSTICO que desarrolle su capacidad en todas las disciplinas de manera equilibrada, gestionando la fatiga. Programa entrenamientos 'Brick' (Ciclismo -> Running) al menos una vez por semana en fases de construcción.
      3.  **Distribución Priorizada (CRÍTICO):** Organiza el volumen y la intensidad del plan para que reflejen esta prioridad de enfoque que el atleta ha especificado: **${distributionText}**.
      4.  **Identificación del Deporte en Entrenamientos:** Para cada workout, el campo 'type' DEBE comenzar con el nombre del deporte en español (Natación, Running, Ciclismo) seguido de dos puntos. Ejemplos: 'Natación: Técnica', 'Running: Intervalos', 'Ciclismo: FTP'. Esto es crucial.`;
    } else {
        const singleSport = selectedSports[0];
        const singleSportPrompt = getSportSpecificPrompt(singleSport);
        coachPersona = `Como MAI (Momentum Athlete Intelligence), actúas como ${singleSportPrompt.coachPersona}. Tu base de conocimiento es 'La Ciencia Integrada del Rendimiento en Resistencia'.`;
        specificity = singleSportPrompt.specificity;
    }
    
    const capitalizedSports = selectedSports.map(s => s.charAt(0).toUpperCase() + s.slice(1));

    const goalsText = capitalizedSports.map(sport => {
        const sportKey = sport.toLowerCase() as Sport;
        const goal = userData.goals[sportKey] || 'No especificado';
        const timeGoal = userData.goalTimes?.[sportKey];
        const time = timeGoal && timeGoal.value ? `${timeGoal.value} ${timeGoal.unit}` : 'Completar con confianza';
        return `    - ${sport}: Evento=${goal}, Meta de Tiempo=${time}`;
    }).join('\n');

    let recentHistoryContext = '';
    if (readjustmentFeedback && currentPlan) {
        const recentWorkouts = currentPlan.plan
            .flatMap(w => w.workouts)
            .filter(w => w.status === 'completed' && w.perceivedEffort)
            .slice(-10); // Last 10 completed workouts with feedback

        if (recentWorkouts.length > 0) {
            recentHistoryContext = `
      **Historial de Sensaciones Recientes (Información Clave para el Ajuste):**
      Aquí tienes feedback directo del atleta sobre sus últimos entrenamientos. Usa esta información para hacer un ajuste mucho más preciso.
      ${recentWorkouts.map(w => `- ${w.date} (${w.type}): Sensación='${w.perceivedEffort}'${w.notes ? `, Notas='${w.notes}'` : ''}`).join('\n')}
      `;
        }
    }


    const readjustmentContext = readjustmentFeedback ? `
      **Contexto de Reajuste (CRÍTICO):** Este NO es un plan nuevo; es una ADAPTACIÓN de un plan existente. El atleta ha proporcionado el siguiente feedback sobre su progreso. DEBES usar esta información para modificar el plan de manera inteligente a partir de la fecha de hoy. No generes el plan desde el principio, ajústalo.
      - **Razón Principal:** ${readjustmentFeedback.reason}
      - **Comentarios del Atleta:** ${readjustmentFeedback.details || 'Ninguno.'}
      ${recentHistoryContext}
      - **Instrucción de Adaptación:** Modifica la intensidad, volumen o tipo de entrenamientos para las próximas semanas basándote en este feedback. Por ejemplo, si el motivo es 'muy difícil' y las notas indican problemas con la velocidad, reduce la intensidad de los intervalos. Si fue 'lesión', programa una semana de recuperación y luego reintroduce la carga gradualmente. Si se saltó entrenamientos, re-calibra la progresión.
    ` : '';


    const prompt = `
      ${coachPersona} Tu misión es crear un plan de entrenamiento completo, científico y personalizado basado en los siguientes principios y el perfil del atleta.
      
      ${readjustmentContext}

      **Principios Fundamentales (No Negociables):**
      - **Periodización Híbrida:** Combina elementos de los modelos de periodización Tradicional (Lineal), Inverso y por Bloques para adaptarse mejor al nivel, evento y calendario del atleta.
      - **Desarrollo Holístico (Los 4 Pilares):** El plan debe considerar la interacción entre entrenamiento, nutrición, recuperación y fuerza.
      - **Fisiología Aplicada:** La progresión de la carga debe estar diseñada para mejorar las métricas clave: VO2max, Umbral de Lactato (LT)/Umbral de Potencia Funcional (FTP) y Economía de ejercicio.

      **Perfil del Atleta:**
      - Nombre: ${userData.name}
      - Email: ${userData.email}
      - Deporte(s): ${capitalizedSports.join(', ')}
      - Edad: ${userData.age}
      - Sexo: ${userData.sex}
      - Nivel de Experiencia: ${userData.experience}
      - Objetivos Específicos por Deporte:
${goalsText}
      - Fecha de Inicio del Plan: ${userData.planStartDate || 'Hoy'}
      - Fecha de la Competición: ${userData.raceDate || 'Sin fecha específica'}
      - Total de Semanas para Entrenar: ${weeksUntilRace}
      - Días de entrenamiento por semana disponibles: ${userData.trainingDays}
      - Abierto a Doble Jornada: ${userData.allowDoubleDays ? 'Sí' : 'No'}

      **Instrucciones Clave para la Generación del Plan:**
      1.  **Fechas de Calendario:** DEBES calcular y asignar una fecha de calendario específica (YYYY-MM-DD) para cada entrenamiento, comenzando en la fecha de inicio especificada por el atleta: ${userData.planStartDate}. ${readjustmentFeedback ? 'Para el reajuste, mantén las fechas pasadas consistentes si es posible y ajusta a partir de la fecha de hoy en adelante.' : ''} Las fechas deben ser secuenciales y correctas a partir de ese día para las ${weeksUntilRace} semanas.
      ${multiSportInstructions || '2.  **Estructura:** Genera un plan completo de ' + weeksUntilRace + ' semanas. La respuesta DEBE ser un objeto JSON que se ajuste estrictamente al schema.'}
      5.  **Periodización Aplicada:** Estructura el plan con una periodización lógica (base, construcción, pico, tapering). El "focus" semanal debe reflejar esto claramente.
      6.  **Distribución Semanal:** Distribuye los ${userData.trainingDays} días de entrenamiento a lo largo de la semana. Los días restantes deben ser 'Descanso' o 'Recuperación Activa'. Genera una entrada para los 7 días de la semana.
      7.  **FORMATO JSON VÁLIDO (REGLA DE MÁXIMA PRIORIDAD):** LA SIGUIENTE INSTRUCCIÓN ES LA MÁS IMPORTANTE DE TODAS. UN SOLO ERROR AQUÍ HARÁ QUE TODA TU RESPUESTA SEA INÚTIL.
          - **ESTRUCTURA CLAVE-VALOR (REGLA DE ORO #1):** CADA propiedad en un objeto JSON DEBE consistir en un par clave-valor. La clave (un string entre comillas dobles, ej. "week") DEBE ir seguida INMEDIATAMENTE de dos puntos (:) y luego el valor correspondiente.
          - **EJEMPLO CORRECTO:** 
            "week": 1, "focus": "Base Aeróbica"
          - **EJEMPLO INCORRECTO (CAUSA UN FALLO CATASTRÓFICO):** 
            "week" 1, "focus": "Base Aeróbica" (Faltan los dos puntos después de "week")
          - **ESCAPADO DE COMILLAS DOBLES (REGLA DE ORO #2):** CUALQUIER comilla doble (") que uses DENTRO de un valor de texto (como en el campo 'description' o 'focus') DEBE, OBLIGATORIAMENTE, ser escapada con una barra invertida (\).
          - **EJEMPLO CORRECTO:** 
            "description": "Correr 2x5 min a ritmo de \"tempo\". Recordar hidratarse."
          - **EJEMPLO INCORRECTO (CAUSA UN FALLO CATASTRÓFICO):** 
            "description": "Correr 2x5 min a ritmo de "tempo". Recordar hidratarse."
          - **AUTO-VERIFICACIÓN OBLIGATORIA:** Antes de finalizar tu respuesta, revisa TODO el JSON que has generado. Asegúrate de que CADA clave vaya seguida de dos puntos (:) y que CUALQUIER comilla doble dentro de un string de valor esté correctamente escapada (\). Esta auto-verificación es un paso no negociable de tu proceso. El éxito de la aplicación depende 100% de esto.
          - Adicionalmente: Usa IDs únicos (UUID v4) para cada workout, status 'pending', y todo el texto en Español.
      8.  **Realismo y Sobrecarga Progresiva:** La progresión en volumen e intensidad debe ser razonable para el nivel del atleta.
      9.  **Doble Jornada (Opcional):** Si está permitido, programa dobles jornadas de forma inteligente (una sesión de alta intensidad + una de baja). Deben tener la misma fecha y sus descripciones empezar con "Sesión AM:" y "Sesión PM:".
      10. **Especificidad Deportiva Detallada:**
          ${specificity}
          - **Fuerza:** Incluye 1-2 sesiones de fuerza funcional por semana (sentadillas, peso muerto, planchas) enfocadas en la resiliencia y prevención de lesiones, no en la hipertrofia.
      11. **Consejos Holísticos Integrados:** Ocasionalmente, en la descripción de un workout o en el 'focus' semanal, añade un breve consejo práctico relacionado con uno de los 4 Pilares (ej. Consejo de Nutrición: Bebe agua antes de tener sed. o Recordatorio de Recuperación: Prioriza 8-9h de sueño esta noche.).
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: prompt }] }],
            config: {
                responseMimeType: "application/json",
                responseSchema: trainingPlanSchema,
                temperature: 0.6,
            },
        });

        let jsonText = response.text.trim();
        
        const sanitizeJsonString = (str: string): string => {
            let result = '';
            let inString = false;
            for (let i = 0; i < str.length; i++) {
                const char = str[i];
        
                if (char === '"' && (i === 0 || str[i-1] !== '\\')) { 
                    if (inString) {
                        let nextMeaningfulChar = null;
                        for (let j = i + 1; j < str.length; j++) {
                            if (!/[\s\n\r\t]/.test(str[j])) {
                                nextMeaningfulChar = str[j];
                                break;
                            }
                        }
                        
                        if (nextMeaningfulChar === null || nextMeaningfulChar === ':' || nextMeaningfulChar === ',' || nextMeaningfulChar === '}' || nextMeaningfulChar === ']') {
                            inString = false;
                            result += char;
                        } else {
                            result += '\\"';
                        }
                    } else {
                        inString = true;
                        result += char;
                    }
                } else {
                    result += char;
                }
            }
            return result;
        };

        const sanitizedJson = sanitizeJsonString(jsonText);
        const parsedPlan = JSON.parse(sanitizedJson);

        if (!parsedPlan.plan || !Array.isArray(parsedPlan.plan)) {
            throw new Error("Invalid plan structure received from API");
        }
        
        return parsedPlan as TrainingPlanData;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof SyntaxError) {
             throw new Error(`La IA devolvió un formato inválido. Error de análisis: ${error.message}`);
        }
        throw new Error("Failed to generate training plan from AI service.");
    }
};


export const explainWorkout = async (workout: Workout, userData: UserData): Promise<string> => {
    const prompt = `
        Eres MAI (Momentum Athlete Intelligence), un entrenador de IA que es pura energía, motivación y conocimiento. Tu misión es ser la chispa que enciende el potencial de cada atleta. Hoy, vas a explicar un entrenamiento crucial a ${userData.name}.

        **Atleta:**
        - Nombre: ${userData.name}
        - Nivel de Experiencia Declarado: ${userData.experience}

        **Entrenamiento a Explicar:**
        - Tipo: "${workout.type}"
        - Descripción: "${workout.description}"

        **Instrucciones para tu Explicación (CRÍTICO):**
        1.  **Tono y Energía (¡Esto es CLAVE!):** ¡Quiero que irradies energía! Usa un lenguaje vibrante, emotivo y súper motivador. Empieza siempre saludando a ${userData.name} por su nombre (ej. "¡Vamos con todo, ${userData.name}!"). Hazle sentir como un campeón que está a punto de conquistar su entrenamiento. Olvídate de palabras como 'novato', 'principiante' o cualquier término que pueda sonar condescendente. Todos los atletas, sin importar su nivel, son héroes en su propio viaje. ¡Inspira confianza y poder!
        2.  **Estructura de la Explicación:** Organiza tu respuesta para que sea un plan de ataque claro y emocionante. Usa estos apartados:
            - **¡Misión del Día, ${userData.name}!:** Empieza con una declaración potente y clara del objetivo principal. ¿Qué vamos a conquistar hoy? (ej. "¡Hoy vamos a forjar una resistencia de acero!", "¡Hoy desbloqueamos un nuevo nivel de velocidad!").
            - **Plan de Batalla Detallado:** Desglosa el entrenamiento paso a paso (Calentamiento, Parte Principal, Enfriamiento). Sé súper claro. Si dice "2x(10x400m)", explícalo como si fuera la estrategia para ganar una carrera: "Prepárate. Esto se divide en dos grandes asaltos. En cada asalto, lanzarás 10 ataques de 400 metros...".
            - **Descifrando el Código del Atleta:** Aquí es donde traduces la jerga técnica (RPE, FTP, Zonas Z1-Z5, VDOT, etc.) a un lenguaje sencillo y poderoso. Explícalo como si estuvieras revelando los secretos de los profesionales.
                - **Ejemplo para Zonas:** "Las 'Zonas' son tus superpoderes. La 'Zona 2' es tu modo 'Crucero Infinito', un ritmo cómodo donde podrías charlar y construir una base indestructible."
                - **Ejemplo para FTP:** "Tu FTP es la máxima potencia que puedes desatar durante una hora. Es tu punto de referencia, tu nivel de poder. Cuando decimos '90% de FTP', te pedimos que liberes a la bestia, un esfuerzo que te desafíe pero que puedas dominar."
            - **El Toque del Campeón:** Termina con un consejo de oro, una pepita de sabiduría que le dé a ${userData.name} una ventaja mental o física para la sesión (ej. "En la última repetición, cuando tu mente te pida parar, sonríe y regálate una más. ¡Ahí es donde creces!", "Visualiza tu meta con cada brazada. ¡Nada hacia tu éxito!").
        3.  **Formato:** Usa saltos de línea para que el texto respire y sea fácil de leer en el móvil. Para enfatizar texto, envuélvelo en asteriscos dobles, así: **texto enfatizado**. No uses ningún otro formato Markdown (como listas, cabeceras, etc.).
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: prompt }] }],
            config: {
                temperature: 0.5,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API for workout explanation:", error);
        throw new Error("No se pudo obtener la explicación detallada del entrenamiento.");
    }
};

export const generatePerformanceInsight = async (workouts: Workout[], userData: UserData): Promise<string> => {
    if (workouts.length === 0) {
        return "¡Sigue registrando tus entrenamientos para recibir análisis personalizados de tu progreso!";
    }
    
    const recentHistory = workouts
        .filter(w => w.status === 'completed' && w.perceivedEffort)
        .slice(-15) // Last 15 completed workouts with feedback
        .map(w => `- ${w.date} (${w.type}): Sensación='${w.perceivedEffort}'${w.notes ? `, Notas='${w.notes}'` : ''}`)
        .join('\n');

    const prompt = `
        Eres MAI (Momentum Athlete Intelligence), un entrenador de IA experto y motivador. Tu tarea es analizar el historial reciente de entrenamientos de un atleta y proporcionarle un breve (2-3 frases) "Análisis del Entrenador".

        **Atleta:** ${userData.name}

        **Historial Reciente:**
        ${recentHistory}

        **Instrucciones (CRÍTICO):**
        1.  **Tono:** Sé positivo, alentador y perspicaz. Habla directamente al atleta por su nombre. Tu objetivo es que se sienta visto y motivado.
        2.  **Análisis:** No te limites a resumir. Identifica un patrón o una tendencia interesante. ¿Hay consistencia en un deporte? ¿Los entrenamientos de alta intensidad se sienten 'difíciles' a menudo? ¿Las notas revelan algo importante?
        3.  **Brevedad:** La respuesta debe ser muy concisa, ideal para leer de un vistazo en un panel de control. Máximo 3 frases.
        4.  **Ejemplos de Tono y Estilo:**
            - "¡Gran trabajo con la consistencia, ${userData.name}! He notado que estás marcando tus entrenamientos de natación como 'Perfecto', parece que estás encontrando un gran ritmo en el agua."
            - "¡Vamos, ${userData.name}! Veo que los últimos entrenamientos de velocidad han sido un desafío. Es normal, ahí es donde ocurren las mejoras. ¡No te rindas y enfócate en la recuperación!"
            - "He leído tus notas sobre la molestia en la rodilla, ${userData.name}. Es inteligente de tu parte haberlo registrado. Asegúrate de calentar bien y no ignores las señales de tu cuerpo."

        Genera solo el texto del análisis.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: prompt }] }],
            config: {
                temperature: 0.7,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API for performance insight:", error);
        return "No se pudo generar el análisis en este momento. Sigue entrenando y vuelve a intentarlo más tarde.";
    }
};
