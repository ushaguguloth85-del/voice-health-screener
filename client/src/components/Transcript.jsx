function Transcript({
  transcript = [],
}) {
  return (
    <div
      style={{
        marginTop: "20px",
      }}
    >
      <h2>
        Conversation
      </h2>

      {transcript.length ===
      0 ? (
        <p>
          No conversation yet.
        </p>
      ) : (
        <div>
          {transcript.map(
            (
              message,
              index
            ) => (
              <div
                key={index}
                style={{
                  marginBottom:
                    "12px",
                }}
              >
                <strong>
                  {message.role ===
                  "user"
                    ? "You"
                    : "AI"}
                  :
                </strong>{" "}
                {message.content}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default Transcript;