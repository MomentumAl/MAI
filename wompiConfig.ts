// wompiConfig.ts

// FORZANDO MODO DE PRUEBAS PARA ESTE DESPLIEGUE
// Se usará la llave de pruebas sin importar el ambiente.

// --- LLAVES DE PRUEBAS (Sandbox) ---
const WOMPI_PUBLIC_KEY_TEST = 'pub_test_byTgToTmnJqkYfgnxYcZOvpA8lB8sH2Q';

// --- LLAVES DE PRODUCCIÓN (cuando las necesitemos) ---
// const WOMPI_PUBLIC_KEY_PROD = 'pub_prod_ryvpc0DxAa7PJjFI5B1BbnyjKHLpDDsZ';

/**
 * Llaves exportadas para ser usadas en la aplicación.
 * Forzadas a TEST para este despliegue de prueba.
 */
export const WOMPI_PUBLIC_KEY = WOMPI_PUBLIC_KEY_TEST;

// Mensaje en la consola para verificar qué llaves se están usando
console.log(`Wompi environment: Forced Test`);
console.log(`Using Wompi Public Key: ${WOMPI_PUBLIC_KEY}`);
