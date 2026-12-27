const { PLATFORM_CONFIG } = require("../../config/platform.config");

// Free-tier Gemma through Google's API. Key goes in a header, never in the URL, so it cannot land in access logs.
async function completeWithGemma({ systemPrompt, userPrompt, timeoutMs = 9000 }) {
  const { googleApiKey, gemmaModel } = PLATFORM_CONFIG.ai;
  if (!googleApiKey) {
    throw new Error("Google AI API key not configured");
  }

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${gemmaModel}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": googleApiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0, maxOutputTokens: 1024 }
    }),
    signal: AbortSignal.timeout(timeoutMs)
  });

  if (!response.ok) {
    throw new Error(`Gemma request failed (${response.status})`);
  }

  const payload = await response.json();
  // Gemma 4 returns its reasoning as separate parts flagged `thought`; only the answer parts matter.
  const content = (payload?.candidates?.[0]?.content?.parts || [])
    .filter((part) => !part.thought)
    .map((part) => part.text || "")
    .join("")
    .trim();
  if (!content) {
    throw new Error("Gemma returned empty content");
  }

  return { provider: "google", model: gemmaModel, content };
}

module.exports = { completeWithGemma };
