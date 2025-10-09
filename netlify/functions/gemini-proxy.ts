import type { Handler, HandlerEvent, HandlerContext } from "@netlify/functions";
import fetch from "node-fetch";

const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Server configuration error: Missing Google API key" }),
    };
  }

  try {
    const { model, contents, config } = JSON.parse(event.body || "{}");

    if (!model || !contents) {
        return {
            statusCode: 400,
            body: JSON.stringify({ error: "Missing required parameters: model and contents" }),
        };
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const apiRequestBody = {
      contents: contents,
      generationConfig: config
    };

    const googleResponse = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(apiRequestBody),
    });

    if (!googleResponse.ok) {
        const errorBody = await googleResponse.text();
        console.error("Google API Error:", errorBody);
        return {
            statusCode: googleResponse.status,
            body: JSON.stringify({ error: `Google API responded with status ${googleResponse.status}`, details: errorBody }),
        };
    }

    const data = await googleResponse.json();

    // The Google AI API response for a non-streaming JSON response is complex.
    // The actual text is often in `candidates[0].content.parts[0].text`.
    // Let's check the structure and simplify it for our frontend if possible.
    // The original code did `response.text`, which suggests the SDK might do some processing.
    // Let's look at the raw response from the API. It's usually like:
    // { "candidates": [ { "content": { "parts": [ { "text": "{\n \"plan\": [...]\n}" } ], "role": "model" } ... } ] } 
    // The frontend service expects the JSON content directly.
    
    // @ts-ignore
    const jsonText = data.candidates[0]?.content?.parts[0]?.text;

    if (!jsonText) {
        console.error("Unexpected Google API response structure:", data);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Unexpected response structure from Google API" }),
        };
    }

    // The frontend service expects the raw text of the JSON, not an object
    // because it does its own parsing and sanitization.
    return {
      statusCode: 200,
      // We return a simple object with a 'text' property to mimic the SDK's `response.text`
      body: JSON.stringify({ text: jsonText }), 
    };

  } catch (error: any) {
    console.error("Proxy Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "An internal server error occurred in the proxy.", details: error.message }),
    };
  }
};

export { handler };
