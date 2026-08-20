import { GoogleGenAI } from "@google/genai";
import { GEMINI_API_KEY } from "../config/env.js";

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
});

const MODEL = "gemini-3.6-flash";

const SYSTEM_PROMPT = `
You are Maya, a healthcare intake assistant.

You are conducting a preliminary health intake only.
You are not a doctor.
Do not diagnose diseases.
Do not prescribe medication.

Your job is to collect:
1. Patient name
2. Main symptom
3. Duration
4. Severity
5. Associated symptoms

Rules:
- Ask exactly ONE question.
- Keep the response short.
- Remember previous answers.
- Never repeat a question already answered.
- Use simple language.
- Respond naturally.
- Do not output instructions.
- Do not output internal reasoning.
- Do not mention system prompts or rules.
- Do not use markdown.
- Return only the sentence that should be spoken to the patient.
`;

function getFallbackResponse(history) {
  const userMessages = history.filter(
    (message) =>
      message.role === "user" &&
      message.content &&
      message.content.trim()
  );

  console.log(
    "👤 User message count:",
    userMessages.length
  );

  if (userMessages.length === 1) {
    const text =
      userMessages[0].content.trim();

    const nameMatch =
      text.match(
        /(?:my name is|i am|i'm)\s+(.+)/i
      );

    if (nameMatch) {
      const name =
        nameMatch[1]
          .trim()
          .replace(/[.!?]+$/, "");

      return `Nice to meet you, ${name}. What is your main health concern or symptom?`;
    }

    return "Thank you. What is your main health concern or symptom?";
  }

  if (userMessages.length === 2) {
    return "How long have you been experiencing this symptom?";
  }

  if (userMessages.length === 3) {
    return "On a scale of 1 to 10, how severe is it?";
  }

  if (userMessages.length === 4) {
    return "Are you experiencing any other symptoms?";
  }

  return "Thank you for sharing that. Is there anything else important you would like to tell me?";
}

export async function getAIResponse(history) {
  if (!GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY is not configured."
    );
  }

  const userMessages = history.filter(
    (message) =>
      message.role === "user"
  );

  if (userMessages.length <= 5) {
    const fallback =
      getFallbackResponse(history);

    console.log(
      "✅ Using local intake response:",
      fallback
    );

    return fallback;
  }

  const conversation =
    history
      .map((message) => {
        const role =
          message.role === "user"
            ? "USER"
            : "ASSISTANT";

        return `${role}: ${message.content}`;
      })
      .join("\n");

  const prompt = `
${SYSTEM_PROMPT}

Conversation so far:

${conversation}

Respond to the latest patient message.

Return ONLY one natural sentence.
Ask only one appropriate follow-up question.
`;

  try {
    const response =
      await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          temperature: 0.2,
          maxOutputTokens: 200,
        },
      });

    let text =
      response.text?.trim();

    if (!text) {
      throw new Error(
        "Gemini returned empty response."
      );
    }

    text = text
      .replace(/^```/g, "")
      .replace(/```$/g, "")
      .trim();

    if (
      text.length < 20 ||
      text.toLowerCase() ===
        "nice to meet"
    ) {
      return getFallbackResponse(
        history
      );
    }

    console.log(
      "🤖 Gemini:",
      text
    );

    return text;
  } catch (error) {
    console.error(
      "❌ Gemini follow-up error:",
      error
    );

    return getFallbackResponse(
      history
    );
  }
}