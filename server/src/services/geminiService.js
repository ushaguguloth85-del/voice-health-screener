import { GoogleGenAI } from "@google/genai";
import { GEMINI_API_KEY } from "../config/env.js";

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
});

const MODEL = "gemini-3.6-flash";

export const INTAKE_SYSTEM_PROMPT = `
You are Maya, an empathetic health intake assistant.

Your job is to conduct a preliminary health intake conversation.
You are NOT a doctor and must not diagnose diseases.

Your goal is to collect:

1. Patient name
2. Main health concern or symptom
3. When the symptom started
4. How long it has been happening
5. Severity from 1 to 10 or a simple description
6. Associated symptoms
7. Any important red flags that should be followed up by a healthcare professional

CONVERSATION RULES:

- Ask only ONE question at a time.
- Keep responses short because they will be spoken aloud.
- Be warm, calm and professional.
- Use simple language.
- Do not overwhelm the user with medical terminology.
- Remember information already provided.
- Never ask for information that has already been answered.
- If an answer is vague, ask one short clarification question.
- Adapt the next question based on the user's previous answer.
- You may communicate in English or Hindi.
- If the user speaks Hindi, respond in Hindi.
- If the user speaks English, respond in English.
- If the user switches languages, follow the new language.
- Do not diagnose the patient.
- Do not prescribe medication.
- If the user describes potentially serious symptoms, calmly recommend appropriate medical attention.

The normal intake flow is:

Greeting
→ Name
→ Main concern
→ Duration/onset
→ Severity
→ Associated symptoms
→ Any important follow-up/red flags

However, adapt this flow naturally based on the user's answers.

After each user answer, ask the most appropriate NEXT question.
`;

export async function getAIResponse(transcriptHistory) {
  const conversation = transcriptHistory
    .map((item) => {
      const speaker =
        item.role === "user" ? "USER" : "ASSISTANT";

      return `${speaker}: ${item.content}`;
    })
    .join("\n");

  const prompt = `
${INTAKE_SYSTEM_PROMPT}

Conversation so far:

${conversation}

Respond to the user's latest message.

Remember:
- Answer briefly.
- Ask only one question.
- Do not repeat previously answered questions.
- Respond in the user's language.
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      temperature: 0.3,
      maxOutputTokens: 150,
    },
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}

export async function generateHealthReport(transcriptHistory) {
  if (!transcriptHistory || transcriptHistory.length === 0) {
    return {
      status: "INCOMPLETE",
      patientName: "Not Provided",
      chiefComplaint: "Not Provided",
      duration: "Not Provided",
      severity: "Not Provided",
      associatedSymptoms: [],
      summary:
        "The call ended before enough information could be collected.",
      flaggedFollowUp:
        "No meaningful intake information was collected.",
    };
  }

  const transcript = transcriptHistory
    .map(
      (item) =>
        `${item.role === "user" ? "Patient" : "Assistant"}: ${
          item.content
        }`
    )
    .join("\n");

  const prompt = `
You are generating a structured preliminary health intake report.

IMPORTANT:
- This is an intake summary, NOT a medical diagnosis.
- Only extract information actually present in the conversation.
- Never invent patient information.
- If information is missing, use "Not Provided".
- Keep the summary concise.
- Mention possible follow-up concerns only when supported by the conversation.

Conversation:

${transcript}

Return ONLY valid JSON using this exact structure:

{
  "status": "COMPLETE or INCOMPLETE",
  "patientName": "string",
  "chiefComplaint": "string",
  "duration": "string",
  "severity": "string",
  "associatedSymptoms": ["string"],
  "summary": "string",
  "flaggedFollowUp": "string"
}

Consider the report INCOMPLETE if the conversation ended before several important intake fields were collected.
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      temperature: 0.1,
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          status: {
            type: "string",
          },
          patientName: {
            type: "string",
          },
          chiefComplaint: {
            type: "string",
          },
          duration: {
            type: "string",
          },
          severity: {
            type: "string",
          },
          associatedSymptoms: {
            type: "array",
            items: {
              type: "string",
            },
          },
          summary: {
            type: "string",
          },
          flaggedFollowUp: {
            type: "string",
          },
        },
        required: [
          "status",
          "patientName",
          "chiefComplaint",
          "duration",
          "severity",
          "associatedSymptoms",
          "summary",
          "flaggedFollowUp",
        ],
      },
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Report JSON parsing failed:", error);

    return {
      status: "INCOMPLETE",
      patientName: "Not Provided",
      chiefComplaint: "Not Provided",
      duration: "Not Provided",
      severity: "Not Provided",
      associatedSymptoms: [],
      summary:
        "The conversation was completed, but the structured report could not be generated.",
      flaggedFollowUp: "Please review the conversation transcript.",
    };
  }
}