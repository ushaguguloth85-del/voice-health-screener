import { useEffect, useRef, useState } from "react";
import socket from "./hooks/useWebSocket";
import HealthReport from "./components/HealthReport";

function App() {
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("Idle");

  const [message, setMessage] = useState("");
  const [agentText, setAgentText] = useState("");

  const [conversation, setConversation] =
    useState([]);

  const [report, setReport] = useState(null);

  const [callStarted, setCallStarted] =
    useState(false);

  const recognitionRef =
    useRef(null);

  // SOCKET CONNECTION

  useEffect(() => {
    const handleConnect = () => {
      console.log("Socket connected");

      setConnected(true);
      setStatus("Idle");
    };

    const handleDisconnect = () => {
      console.log("Socket disconnected");

      setConnected(false);
      setStatus("Disconnected");
    };

    const handleAgentText = (text) => {
      console.log("AI:", text);

      setAgentText(text);

      setConversation((previous) => [
        ...previous,
        {
          role: "assistant",
          content: text,
        },
      ]);

      setStatus("Speaking");
      speak(text);
    };

    const handleFinalReport = (data) => {
      console.log("Final report:", data);

      setReport(data);

      setStatus("Report Ready");
    };

    const handleError = (error) => {
      console.error(
        "SERVER ERROR:",
        error
      );

      setStatus("Error");
    };

    socket.on(
      "connect",
      handleConnect
    );

    socket.on(
      "disconnect",
      handleDisconnect
    );

    socket.on(
      "AGENT_TEXT",
      handleAgentText
    );

    socket.on(
      "FINAL_REPORT",
      handleFinalReport
    );

    socket.on(
      "ERROR",
      handleError
    );

    if (socket.connected) {
      setConnected(true);
    }

    return () => {
      socket.off(
        "connect",
        handleConnect
      );

      socket.off(
        "disconnect",
        handleDisconnect
      );

      socket.off(
        "AGENT_TEXT",
        handleAgentText
      );

      socket.off(
        "FINAL_REPORT",
        handleFinalReport
      );

      socket.off(
        "ERROR",
        handleError
      );
    };
  }, []);

  // SPEECH SYNTHESIS

  const speak = (text) => {
    if (!text) {
      return;
    }

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(
        text
      );

    utterance.lang =
      detectLanguage(text);

    utterance.rate = 0.95;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setStatus("Speaking");
    };

    utterance.onend = () => {
      if (callStarted) {
        setStatus("Listening");
      }
    };

    utterance.onerror = () => {
      console.warn(
        "Browser speech synthesis failed."
      );

      if (callStarted) {
        setStatus("Listening");
      }
    };

    window.speechSynthesis.speak(
      utterance
    );
  };

  const detectLanguage = (text) => {
    const hindiCharacters =
      /[\u0900-\u097F]/;

    if (
      hindiCharacters.test(text)
    ) {
      return "hi-IN";
    }

    return "en-IN";
  };

  // SPEECH RECOGNITION
   
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatus("Error");

      alert(
        "Speech recognition is not supported in this browser. Please use Google Chrome."
      );

      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
      }
    }

    const recognition =
      new SpeechRecognition();

    recognition.lang = "en-IN";

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log(
        "Speech recognition started"
      );

      setStatus("Listening");
    };

    recognition.onresult = (
      event
    ) => {
      const text =
        event.results[0][0].transcript.trim();

      if (!text) {
        setStatus("Listening");
        return;
      }

      console.log(
        "USER:",
        text
      );

      setMessage(text);

      setConversation(
        (previous) => [
          ...previous,
          {
            role: "user",
            content: text,
          },
        ]
      );

      setStatus("Thinking");

      socket.emit(
        "USER_TRANSCRIPT",
        text
      );
    };

    recognition.onerror = (
      event
    ) => {
      console.error(
        "Speech recognition error:",
        event.error
      );

      if (
        event.error ===
          "no-speech" ||
        event.error ===
          "aborted"
      ) {
        if (callStarted) {
          setStatus("Listening");
        }

        return;
      }

      setStatus("Error");
    };

    recognition.onend = () => {
      console.log(
        "Speech recognition ended"
      );
    };

    recognitionRef.current =
      recognition;

    try {
      recognition.start();
    } catch (error) {
      console.warn(
        "Recognition could not start:",
        error
      );
    }
  };

  // START CALL

  const startCall = () => {
    if (!connected) {
      alert(
        "Server is not connected. Please start the backend server first."
      );

      return;
    }
    setReport(null);

    setConversation([]);

    setAgentText("");

    setMessage("");

    setCallStarted(true);

    setStatus("Connecting");

    socket.emit("START_CALL");
  };

  // END CALL
   
  const endCall = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
      }
    }

    // Stop speech.
   
    window.speechSynthesis.cancel();

    setCallStarted(false);

    setStatus("Generating Report");

    socket.emit("END_CALL");
  };

   // SEND TEXT
   
  const sendMessage = () => {
    const text =
      message.trim();

    if (!text) {
      return;
    }

    if (!connected) {
      return;
    }

    console.log(
      "USER TEXT:",
      text
    );

    setConversation(
      (previous) => [
        ...previous,
        {
          role: "user",
          content: text,
        },
      ]
    );

    setStatus("Thinking");

    socket.emit(
      "USER_TRANSCRIPT",
      text
    );

    setMessage("");
  };

  // Allow Enter key to send.
 
  const handleKeyDown = (
    event
  ) => {
    if (
      event.key === "Enter"
    ) {
      sendMessage();
    }
  };

  // STATUS DISPLAY

  const getStatusIcon = () => {
    switch (status) {
      case "Listening":
        return "🎤";

      case "Thinking":
        return "🤔";

      case "Speaking":
        return "🔊";

      case "Report Ready":
        return "✅";

      case "Error":
        return "❌";

      case "Connecting":
        return "🔄";

      default:
        return "⏸️";
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "#f4f7fb",
        padding: "30px",
        fontFamily:
          "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >

        <div
          style={{
            background:
              "#ffffff",
            padding: "25px",
            borderRadius:
              "12px",
            marginBottom:
              "20px",
            boxShadow:
              "0 3px 10px rgba(0,0,0,0.08)",
          }}
        >
          <h1
            style={{
              marginTop: 0,
            }}
          >
            🏥 Voice Health
            Screener
          </h1>

          <p>
            AI-powered health
            intake assistant
          </p>

          <div
            style={{
              marginTop:
                "15px",
              fontWeight:
                "bold",
            }}
          >
            Connection:{" "}
            {connected
              ? "🟢 Connected"
              : "🔴 Disconnected"}
          </div>

          <div
            style={{
              marginTop:
                "10px",
              fontWeight:
                "bold",
            }}
          >
            Status:{" "}
            {getStatusIcon()}{" "}
            {status}
          </div>
        </div>

        <div
          style={{
            background:
              "#ffffff",
            padding: "25px",
            borderRadius:
              "12px",
            marginBottom:
              "20px",
            boxShadow:
              "0 3px 10px rgba(0,0,0,0.08)",
          }}
        >
          <button
            onClick={
              startCall
            }
            disabled={
              callStarted
            }
            style={{
              padding:
                "12px 20px",
              marginRight:
                "10px",
              cursor:
                callStarted
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            📞 Start Call
          </button>

          <button
            onClick={
              endCall
            }
            disabled={
              !callStarted
            }
            style={{
              padding:
                "12px 20px",
              cursor:
                !callStarted
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            🛑 End Call
          </button>
        </div>

        {agentText && (
          <div
            style={{
              background:
                "#ffffff",
              padding: "25px",
              borderRadius:
                "12px",
              marginBottom:
                "20px",
              boxShadow:
                "0 3px 10px rgba(0,0,0,0.08)",
            }}
          >
            <h2>
              🤖 AI Assistant
            </h2>

            <p>
              {agentText}
            </p>
          </div>
        )}

        {callStarted && (
          <div
            style={{
              background:
                "#ffffff",
              padding: "25px",
              borderRadius:
                "12px",
              marginBottom:
                "20px",
              textAlign:
                "center",
              boxShadow:
                "0 3px 10px rgba(0,0,0,0.08)",
            }}
          >
            <div
              style={{
                fontSize:
                  "45px",
              }}
            >
              🎤
            </div>

            <p>
              {status ===
              "Listening"
                ? "I'm listening... Please speak."
                : status}
            </p>

            <button
              onClick={
                startListening
              }
            >
              🎤 Speak
            </button>
          </div>
        )}

        <div
          style={{
            background:
              "#ffffff",
            padding: "25px",
            borderRadius:
              "12px",
            marginBottom:
              "20px",
            boxShadow:
              "0 3px 10px rgba(0,0,0,0.08)",
          }}
        >
          <h3>
            Type a Response
          </h3>

          <input
            value={message}
            onChange={(event) =>
              setMessage(
                event.target.value
              )
            }
            onKeyDown={
              handleKeyDown
            }
            placeholder="Type your response..."
            style={{
              width:
                "70%",
              padding:
                "12px",
              marginRight:
                "10px",
              border:
                "1px solid #ccc",
              borderRadius:
                "6px",
            }}
          />

          <button
            onClick={
              sendMessage
            }
            style={{
              padding:
                "12px 18px",
            }}
          >
            Send
          </button>
        </div>

        {conversation.length >
          0 && (
          <div
            style={{
              background:
                "#ffffff",
              padding:
                "25px",
              borderRadius:
                "12px",
              marginBottom:
                "20px",
              boxShadow:
                "0 3px 10px rgba(0,0,0,0.08)",
            }}
          >
            <h2>
              💬 Conversation
            </h2>

            {conversation.map(
              (
                item,
                index
              ) => (
                <div
                  key={index}
                  style={{
                    marginBottom:
                      "15px",
                    padding:
                      "10px",
                    borderRadius:
                      "8px",
                    background:
                      item.role ===
                      "user"
                        ? "#eef6ff"
                        : "#f5f5f5",
                  }}
                >
                  <strong>
                    {item.role ===
                    "user"
                      ? "You:"
                      : "AI:"}
                  </strong>

                  <span
                    style={{
                      marginLeft:
                        "8px",
                    }}
                  >
                    {
                      item.content
                    }
                  </span>
                </div>
              )
            )}
          </div>
        )}

        <HealthReport
          report={report}
        />

        <div
          style={{
            marginTop:
              "20px",
            padding:
              "15px",
            background:
              "#fff8e1",
            borderRadius:
              "8px",
            fontSize:
              "13px",
            color:
              "#555",
          }}
        >
          <strong>
            Disclaimer:
          </strong>{" "}
          This application
          provides preliminary
          health intake
          information only. It
          is not a medical
          diagnosis and should
          not replace advice
          from a qualified
          healthcare
          professional.
        </div>
      </div>
    </div>
  );
}

export default App;