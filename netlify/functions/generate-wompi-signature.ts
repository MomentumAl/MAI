import type { Handler, HandlerEvent, HandlerContext } from "@netlify/functions";
import crypto from "crypto";

const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  try {
    const { reference, amountInCents } = JSON.parse(event.body || "{}");

    if (!reference || !amountInCents) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing required parameters: reference and amountInCents" }),
      };
    }

    const integritySecret = process.env.WOMPI_TEST_INTEGRITY_SECRET;
    if (!integritySecret) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Server configuration error: Missing integrity secret" }),
      };
    }

    const currency = "COP"; // Hardcoded as it's the only one supported by Wompi for now
    const concatenation = `${reference}${amountInCents}${currency}${integritySecret}`;

    const hash = crypto.createHash("sha256").update(concatenation).digest("hex");

    return {
      statusCode: 200,
      body: JSON.stringify({ signature: hash }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "An internal server error occurred." }),
    };
  }
};

export { handler };
