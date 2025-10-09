// wompiConfig.ts

// --- LLAVES DE PRUEBAS (Sandbox) ---
const WOMPI_PUBLIC_KEY_TEST = 'pub_test_byTgToTmnJqkYfgnxYcZOvpA8lB8sH2Q';

// --- LLAVES DE PRODUCCIÓN (desde variables de entorno) ---
const WOMPI_PUBLIC_KEY_PROD = import.meta.env.VITE_WOMPI_PROD_PUBLIC_KEY;

// Determinar si estamos en el ambiente de producción
const isProd = import.meta.env.PROD;

/**
 * Llave pública de Wompi a utilizar.
 * Se selecciona dinámicamente basado en el ambiente (Producción o Pruebas).
 */
export const WOMPI_PUBLIC_KEY = isProd && WOMPI_PUBLIC_KEY_PROD ? WOMPI_PUBLIC_KEY_PROD : WOMPI_PUBLIC_KEY_TEST;

// Verificación para el desarrollador
if (isProd && !WOMPI_PUBLIC_KEY_PROD) {
    console.error('¡ATENCIÓN! La variable de entorno VITE_WOMPI_PROD_PUBLIC_KEY no está configurada para producción.');
}

// Mensaje en la consola para verificar qué llaves se están usando
console.log(`Wompi environment: ${isProd && WOMPI_PUBLIC_KEY_PROD ? 'Production' : 'Test'}`);
console.log(`Using Wompi Public Key: ${WOMPI_PUBLIC_KEY}`);
