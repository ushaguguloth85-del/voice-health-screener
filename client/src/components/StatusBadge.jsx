function StatusBadge({
  status,
}) {
  const statusInfo = {
    IDLE: {
      label: "Idle",
      icon: "⚪",
    },

    CONNECTING: {
      label: "Connecting...",
      icon: "🔄",
    },

    CONNECTED: {
      label: "Connected",
      icon: "🟢",
    },

    LISTENING: {
      label: "Listening...",
      icon: "🎤",
    },

    THINKING: {
      label: "Thinking...",
      icon: "🧠",
    },

    SPEAKING: {
      label: "Speaking...",
      icon: "🔊",
    },

    GENERATING_REPORT: {
      label: "Generating report...",
      icon: "📋",
    },

    REPORT_READY: {
      label: "Report Ready",
      icon: "✅",
    },

    ENDED: {
      label: "Call Ended",
      icon: "🔴",
    },

    ERROR: {
      label: "Error",
      icon: "❌",
    },
  };

  const current =
    statusInfo[status] ||
    statusInfo.IDLE;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 14px",
        borderRadius: "20px",
        background: "#f1f1f1",
        fontWeight: "600",
        marginBottom: "20px",
      }}
    >
      <span>
        {current.icon}
      </span>

      <span>
        {current.label}
      </span>
    </div>
  );
}

export default StatusBadge;