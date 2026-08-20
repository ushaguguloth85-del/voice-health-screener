function getUserMessages(history) {
  return history.filter(
    (message) =>
      message.role === "user" &&
      message.content &&
      message.content.trim()
  );
}

function cleanComplaint(text) {
  if (!text) {
    return "Not Provided";
  }

  return text
    .trim()
    .replace(
      /^(i have|i'm having|i am having|i feel|i'm feeling|i am feeling|my main concern is|my concern is)\s+/i,
      ""
    )
    .replace(/[.!?]+$/, "")
    .trim();
}

function extractPatientName(text) {
  if (!text) {
    return "Not Provided";
  }

  const patterns = [
    /my name is\s+(.+)/i,
    /i am\s+([a-zA-Z][a-zA-Z\s'-]*)/i,
    /i'm\s+([a-zA-Z][a-zA-Z\s'-]*)/i,
    /this is\s+([a-zA-Z][a-zA-Z\s'-]*)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      return match[1]
        .trim()
        .replace(/[.!?]+$/, "");
    }
  }

  return "Not Provided";
}

function extractSeverity(text) {
  if (!text) {
    return null;
  }

  const match = text.match(
    /\b(10|[1-9])\b/
  );

  if (!match) {
    return null;
  }

  const number = Number(match[1]);

  if (number >= 1 && number <= 10) {
    return `${number}/10`;
  }

  return null;
}

function extractDuration(text) {
  if (!text) {
    return null;
  }

  const original = text.trim();

  const patterns = [
    /since\s+(.+)/i,

    /for\s+(.+)/i,

    /(\d+\s+(?:second|seconds|minute|minutes|hour|hours|day|days|week|weeks|month|months|year|years))/i,

    /(yesterday|today|last night|this morning|this afternoon)/i,
  ];

  for (const pattern of patterns) {
    const match = original.match(pattern);

    if (!match) {
      continue;
    }

    let result = match[0].trim();

    result = result.replace(
      /^since\s+/i,
      "Since "
    );

    result = result.replace(
      /^for\s+/i,
      "For "
    );

    return result;
  }

  return null;
}

function hasNoAssociatedSymptoms(text) {
  if (!text) {
    return true;
  }

  return /^(no|none|nothing|no other symptoms|no other symptom|not really|that's all|that is all|nope)$/i.test(
    text.trim()
  );
}

function extractAssociatedSymptoms(
  history
) {
  const userMessages =
    getUserMessages(history);

  const symptoms = [];

  for (
    let i = 4;
    i < userMessages.length;
    i++
  ) {
    const text =
      userMessages[i].content.trim();

    if (
      !text ||
      hasNoAssociatedSymptoms(text)
    ) {
      continue;
    }

    if (
      /^(thank you|thanks|that's all|that is all)$/i.test(
        text
      )
    ) {
      continue;
    }

    symptoms.push(text);
  }

  return symptoms;
}

function findChiefComplaint(
  userMessages
) {
  if (userMessages.length < 2) {
    return "Not Provided";
  }

  const complaint =
    userMessages[1]?.content;

  if (!complaint) {
    return "Not Provided";
  }

  return cleanComplaint(complaint);
}

function findDuration(
  userMessages
) {
  for (
    const message of userMessages
  ) {
    const duration =
      extractDuration(
        message.content
      );

    if (duration) {
      return duration;
    }
  }

  return "Not Provided";
}

function findSeverity(
  userMessages
) {
 
  for (
    let i = 2;
    i < userMessages.length;
    i++
  ) {
    const severity =
      extractSeverity(
        userMessages[i].content
      );

    if (severity) {
      return severity;
    }
  }

  return "Not Provided";
}

function isAssessmentComplete(
  patientName,
  chiefComplaint,
  duration,
  severity
) {
  return (
    patientName !== "Not Provided" &&
    chiefComplaint !== "Not Provided" &&
    duration !== "Not Provided" &&
    severity !== "Not Provided"
  );
}

function generateSummary({
  patientName,
  chiefComplaint,
  duration,
  severity,
  associatedSymptoms,
}) {
  let summary = "";

  if (patientName !== "Not Provided") {
    summary += `The patient ${patientName}`;
  } else {
    summary += "The patient";
  }

  if (
    chiefComplaint !== "Not Provided"
  ) {
    summary += ` reported ${chiefComplaint.toLowerCase()}`;
  } else {
    summary += " reported a health concern";
  }

  summary += ".";

  if (
    duration !== "Not Provided"
  ) {
    summary += ` The symptom was reported as lasting ${duration.toLowerCase()}.`;
  }

  if (
    severity !== "Not Provided"
  ) {
    summary += ` Reported severity was ${severity}.`;
  }

  if (
    associatedSymptoms.length > 0
  ) {
    summary += ` Associated symptoms included ${associatedSymptoms.join(
      ", "
    )}.`;
  }

  return summary;
}

function generateFollowUp(history) {
  const fullConversation =
    history
      .map(
        (message) =>
          message.content || ""
      )
      .join(" ")
      .toLowerCase();

  const seriousSymptoms =
    /severe chest pain|chest pain.*severe|difficulty breathing|cannot breathe|can't breathe|shortness of breath|fainting|unconscious|seizure|heavy bleeding|stroke symptoms/i;

  if (
    seriousSymptoms.test(
      fullConversation
    )
  ) {
    return "Because potentially serious symptoms were mentioned, seek prompt medical attention.";
  }

  return "Please review this information with a qualified healthcare professional if symptoms persist, worsen, or cause concern.";
}

export async function generateReport(
  history
) {
  console.log(
    "📋 Generating local health report..."
  );

  const userMessages =
    getUserMessages(history);

  if (userMessages.length === 0) {
    return {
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
        "The call ended before intake information could be collected.",

      followUp:
        "Please complete the health intake assessment.",
    };
  }

  const patientName =
    extractPatientName(
      userMessages[0].content
    );

  const chiefComplaint =
    findChiefComplaint(
      userMessages
    );

  const duration =
    findDuration(
      userMessages
    );

  const severity =
    findSeverity(
      userMessages
    );

  const associatedSymptoms =
    extractAssociatedSymptoms(
      history
    );

  const complete =
    isAssessmentComplete(
      patientName,
      chiefComplaint,
      duration,
      severity
    );

  const summary =
    generateSummary({
      patientName,
      chiefComplaint,
      duration,
      severity,
      associatedSymptoms,
    });

  const followUp =
    generateFollowUp(
      history
    );

  const report = {
    status: complete
      ? "COMPLETE"
      : "INCOMPLETE",

    patientName,

    chiefComplaint,

    duration,

    severity,

    associatedSymptoms,

    summary,

    followUp,
  };

  console.log(
    "📋 Generated report:",
    report
  );

  return report;
}