// wompiConfig.ts

// ❗️ IMPORTANTE: Asegúrate de configurar esta variable de entorno en tu
//    plataforma de despliegue (ej. Netlify, Vercel).

// Para desarrollo local, puedes crear un archivo .env y añadir:
// WOMPI_PUBLIC_KEY=pub_test_...

// Para producción, configura la variable en Netlify con tu llave real:
// WOMPI_PUBLIC_KEY=pub_prod_...

export const WOMPI_PUBLIC_KEY = process.env.WOMPI_PUBLIC_KEY;
