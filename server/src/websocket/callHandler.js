import {
  getAIResponse,
} from "../services/llmService.js";

import {
  textToSpeech,
} from "../services/ttsService.js";

import {
  generateReport,
} from "../services/reportService.js";

const sessions = new Map();

export function setupSocket(io) {
  io.on("connection", (socket) => {
    console.log(
      "Client connected:",
      socket.id
    );

    sessions.set(socket.id, {
      history: [],
      callStarted: false,
    });

    socket.on(
      "START_CALL",
      async () => {
        try {
          const session =
            sessions.get(socket.id);

          if (!session) {
            throw new Error(
              "Session not found."
            );
          }

          session.history = [];

          session.callStarted = true;

          const greeting =
            "Hello, I am your health intake assistant. What is your name?";

          session.history.push({
            role: "assistant",
            content: greeting,
          });

          console.log(
            "🤖 AI:",
            greeting
          );

          socket.emit(
            "AGENT_TEXT",
            greeting
          );

          try {
            const audio =
              await textToSpeech(
                greeting
              );

            if (audio) {
              socket.emit(
                "AGENT_AUDIO",
                audio
              );
            }
          } catch (ttsError) {
            console.error(
              "⚠️ Greeting TTS failed:",
              ttsError.message
            );

            socket.emit(
              "TTS_FALLBACK",
              greeting
            );
          }

          socket.emit(
            "STATUS",
            "LISTENING"
          );
        } catch (error) {
          console.error(
            "❌ START_CALL ERROR:",
            error
          );

          socket.emit(
            "ERROR",
            {
              message:
                "Unable to start the call.",
            }
          );
        }
      }
    );

    socket.on(
      "USER_TRANSCRIPT",
      async (text) => {
        try {
          const session =
            sessions.get(socket.id);

          if (!session) {
            throw new Error(
              "Session not found."
            );
          }

          if (
            !text ||
            !text.trim()
          ) {
            socket.emit(
              "ERROR",
              {
                message:
                  "No response detected. Please try again.",
              }
            );

            return;
          }

          const cleanText =
            text.trim();

          console.log(
            "👤 USER:",
            cleanText
          );

          session.history.push({
            role: "user",
            content: cleanText,
          });

          socket.emit(
            "USER_TRANSCRIPT",
            cleanText
          );

          socket.emit(
            "STATUS",
            "THINKING"
          );

          const reply =
            await getAIResponse(
              session.history
            );

          console.log(
            "🤖 AI:",
            reply
          );

          session.history.push({
            role: "assistant",
            content: reply,
          });

          socket.emit(
            "AGENT_TEXT",
            reply
          );

          try {
            socket.emit(
              "STATUS",
              "SPEAKING"
            );

            const audio =
              await textToSpeech(
                reply
              );

            if (audio) {
              socket.emit(
                "AGENT_AUDIO",
                audio
              );
            } else {
              socket.emit(
                "TTS_FALLBACK",
                reply
              );
            }
          } catch (ttsError) {
            console.error(
              "⚠️ TTS failed:",
              ttsError.message
            );

            socket.emit(
              "TTS_FALLBACK",
              reply
            );
          }

          socket.emit(
            "STATUS",
            "LISTENING"
          );
        } catch (error) {
          console.error(
            "❌ CONVERSATION ERROR:",
            error
          );

          socket.emit(
            "ERROR",
            {
              message:
                "Sorry, something went wrong while processing your response.",
            }
          );
        }
      }
    );

    socket.on(
      "END_CALL",
      async () => {
        try {
          const session =
            sessions.get(socket.id);

          if (!session) {
            throw new Error(
              "Session not found."
            );
          }

          console.log(
            "📞 Ending call..."
          );

          console.log(
            "📜 FINAL HISTORY:"
          );

          console.log(
            JSON.stringify(
              session.history,
              null,
              2
            )
          );

          socket.emit(
            "STATUS",
            "GENERATING_REPORT"
          );

          const report =
            await generateReport(
              session.history
            );

          console.log(
            "📋 FINAL REPORT:"
          );

          console.log(
            JSON.stringify(
              report,
              null,
              2
            )
          );

          socket.emit(
            "FINAL_REPORT",
            report
          );

          socket.emit(
            "STATUS",
            "REPORT_READY"
          );
        } catch (error) {
          console.error(
            "❌ REPORT ERROR:",
            error
          );

          socket.emit(
            "FINAL_REPORT",
            {
              status: "INCOMPLETE",
              patientName:
                "Not Provided",
              chiefComplaint:
                "Not Provided",
              duration:
                "Not Provided",
              severity:
                "Not Provided",
              associatedSymptoms: [],
              summary:
                "The report could not be generated.",
              followUp:
                "Please review the conversation manually.",
            }
          );

          socket.emit(
            "ERROR",
            {
              message:
                "Report generation failed.",
            }
          );
        }
      }
    );

    socket.on(
      "disconnect",
      () => {
        console.log(
          "Client disconnected:",
          socket.id
        );

        sessions.delete(
          socket.id
        );
      }
    );
  });
}