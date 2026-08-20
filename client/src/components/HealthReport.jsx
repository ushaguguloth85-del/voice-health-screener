function HealthReport({ report }) {
  if (!report) {
    return null;
  }

  const isComplete =
    report.status === "COMPLETE";

  return (
    <div
      className="health-report"
      style={{
        marginTop: "30px",
        padding: "25px",
        borderRadius: "12px",
        background: "#ffffff",
        border: "1px solid #ddd",
        boxShadow:
          "0 4px 12px rgba(0,0,0,0.08)",
      }}
    >
      <h2
        style={{
          marginTop: 0,
        }}
      >
        🏥 Health Intake Report
      </h2>

      <div
        style={{
          padding: "12px",
          borderRadius: "8px",
          marginBottom: "20px",
          background: isComplete
            ? "#e8f5e9"
            : "#fff8e1",
        }}
      >
        <strong>
          Assessment Status:
        </strong>{" "}
        {isComplete
          ? "✅ Complete"
          : "⚠️ Incomplete"}
      </div>

      <ReportField
        title="Patient Name"
        value={
          report.patientName
        }
      />

      <ReportField
        title="Main Concern"
        value={
          report.chiefComplaint
        }
      />

      <ReportField
        title="Duration"
        value={
          report.duration
        }
      />

      <ReportField
        title="Severity"
        value={
          report.severity
        }
      />

      <h3>
        Associated Symptoms
      </h3>

      {Array.isArray(
        report.associatedSymptoms
      ) &&
      report.associatedSymptoms
        .length > 0 ? (
        <ul>
          {report.associatedSymptoms.map(
            (
              symptom,
              index
            ) => (
              <li
                key={index}
                style={{
                  marginBottom:
                    "5px",
                }}
              >
                {symptom}
              </li>
            )
          )}
        </ul>
      ) : (
        <p>
          No associated symptoms
          reported.
        </p>
      )}

      <h3>
        Summary
      </h3>

      <p>
        {report.summary ||
          "No summary available."}
      </p>

      <h3>
        Recommended Follow-Up
      </h3>

      <p>
        {report.followUp ||
          "Please review the information with a qualified healthcare professional."}
      </p>

      <div
        style={{
          marginTop: "25px",
          padding: "12px",
          borderRadius: "8px",
          background: "#f5f5f5",
          fontSize: "13px",
          color: "#555",
        }}
      >
        <strong>
          Disclaimer:
        </strong>{" "}
        This application provides
        preliminary health intake
        information only. It is not
        a medical diagnosis and
        should not replace advice
        from a qualified healthcare
        professional.
      </div>
    </div>
  );
}

//Reusable report field

function ReportField({
  title,
  value,
}) {
  return (
    <div
      style={{
        marginBottom: "18px",
      }}
    >
      <h3>{title}</h3>

      <p
        style={{
          marginTop: "5px",
        }}
      >
        {value &&
        value !==
          "Not Provided"
          ? value
          : "Not Provided"}
      </p>
    </div>
  );
}

export default HealthReport;