import fs from "fs";
import openai from "./openai.js";

export async function speechToText(
  filePath
) {
  try {
    console.log(
      "🎤 Sending audio to Whisper..."
    );

    const transcript =
      await openai.audio.transcriptions.create(
        {
          file:
            fs.createReadStream(
              filePath
            ),

          model: "whisper-1",

          language: "en",
        }
      );

    const text =
      transcript.text?.trim() || "";

    console.log(
      "📝 Whisper transcript:",
      text
    );

    return text;
  } finally {

    if (
      fs.existsSync(filePath)
    ) {
      fs.unlinkSync(
        filePath
      );
    }
  }
}