import OpenAI from "openai";
import { OPENAI_API_KEY } from "../config/env.js";

let openai = null;

if (OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: OPENAI_API_KEY,
  });
}

export async function textToSpeech(text) {
  console.log("🔊 TTS requested:", text);

  return null;
}