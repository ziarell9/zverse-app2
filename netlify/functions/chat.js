// This file runs on Netlify's serverless infrastructure.
// It keeps your API key hidden from the user's browser.

exports.handler = async function(event, context) {
  // Only allow POST requests
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    // 1. Parse the incoming message from your website
    const body = JSON.parse(event.body);
    const chatHistory = body.contents;
    const systemInstruction = body.systemInstruction;

    // 2. Get the API Key from Netlify Environment Variables
    // IMPORTANT: You must set 'GEMINI_API_KEY' in your Netlify Site Settings
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error("Missing GEMINI_API_KEY environment variable");
      return { 
        statusCode: 500, 
        body: JSON.stringify({ error: "Server Configuration Error: API Key missing in Netlify settings." }) 
      };
    }

    // 3. Define the Model (using the flash preview for speed)
    const modelName = 'gemini-2.5-flash-preview-09-2025';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    // 4. Call Google Gemini safely
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: chatHistory,
        systemInstruction: systemInstruction
      })
    });

    // 5. Check if Google gave an error
    if (!response.ok) {
        const errorData = await response.text();
        console.error("Google API Error:", errorData);
        return { statusCode: response.status, body: errorData };
    }

    // 6. Return the success data back to your frontend
    const data = await response.json();
    return {
      statusCode: 200,
      body: JSON.stringify(data)
    };

  } catch (error) {
    console.error("Function Error:", error);
    return { 
      statusCode: 500, 
      body: JSON.stringify({ error: error.message }) 
    };
  }
};