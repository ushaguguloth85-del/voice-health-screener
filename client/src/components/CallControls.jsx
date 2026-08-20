function CallControls({
  connected,
  status,
  onStart,
  onEnd,
}) {
  const isCallActive =
    ![
      "IDLE",
      "CONNECTED",
      "REPORT_READY",
      "ERROR",
    ].includes(status);

  return (
    <div
      style={{
        display: "flex",
        gap: "12px",
        marginTop: "20px",
      }}
    >
      <button
        onClick={onStart}
        disabled={!connected || isCallActive}
        style={{
          padding: "12px 20px",
          fontSize: "16px",
          cursor:
            !connected || isCallActive
              ? "not-allowed"
              : "pointer",
        }}
      >
        📞 Start Call
      </button>

      <button
        onClick={onEnd}
        disabled={!isCallActive}
        style={{
          padding: "12px 20px",
          fontSize: "16px",
          cursor:
            isCallActive
              ? "pointer"
              : "not-allowed",
        }}
      >
        🛑 End Call
      </button>
    </div>
  );
}

export default CallControls;