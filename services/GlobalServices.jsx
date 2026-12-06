import { toast } from "sonner";

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "The request could not be completed.");
  }
  return result;
}

export const getToken = async () => {
  const response = await fetch("/api/getToken");
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "Unable to obtain a speech recognition token.");
  }
  return result;
};

export const AImodel = async (topic, coachingOption, language, lastTwoConveration) => {
  if (language !== "English" && language !== "French") {
    toast.error("Language not supported yet!");
    throw new Error("Language not supported yet.");
  }

  return postJson("/api/ai/chat", {
    topic,
    coachingOption,
    language,
    conversation: lastTwoConveration,
  });
};

export const AImodelToGenerateFeedbackAndNotes = async (coachingOption, conversation, language) => {
  if (language !== "English" && language !== "French") {
    throw new Error("Language not supported yet.");
  }

  return postJson("/api/ai/summary", {
    coachingOption,
    conversation,
    language,
  });
};

export const ConvertTextToSpeech = async (text, expertName) => {
  const response = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voiceId: expertName }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Unable to synthesize speech.");
  }

  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
};
