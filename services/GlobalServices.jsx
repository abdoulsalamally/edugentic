async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "The request could not be completed.");
  }
  return result;
}

const postJson = (url, payload) => requestJson(url, {
  method: "POST",
  body: JSON.stringify(payload),
});

export const getAccount = () => postJson("/api/account", {});
export const getDiscussionRooms = () => requestJson("/api/rooms");
export const createDiscussionRoom = (room) => postJson("/api/rooms", room);
export const getDiscussionRoom = (roomId) =>
  requestJson(`/api/rooms/${encodeURIComponent(roomId)}`);
export const saveDiscussionConversation = (roomId, conversation) =>
  requestJson(`/api/rooms/${encodeURIComponent(roomId)}`, {
    method: "PATCH",
    body: JSON.stringify({ conversation }),
  });

export const getToken = async () => {
  return requestJson("/api/getToken");
};

export const AImodel = async (roomId, conversation, voiceId, handlers = {}) => {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({ roomId, conversation, voiceId }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Unable to generate an AI response.");
  }
  if (!response.body) {
    throw new Error("The AI response stream is unavailable.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let content = "";
  let credits;
  let serverTiming;
  let completed = false;

  const processFrame = frame => {
    const dataLine = frame.split(/\r?\n/).find(line => line.startsWith("data:"));
    if (!dataLine) return;

    let event;
    try {
      event = JSON.parse(dataLine.slice(5).trim());
    } catch {
      throw new Error("Unable to read the AI response stream.");
    }

    if (event.type === "delta" && typeof event.content === "string") {
      content += event.content;
      handlers.onToken?.(event.content);
    } else if (event.type === "audio" && typeof event.audio === "string") {
      handlers.onAudio?.(event.audio);
    } else if (event.type === "speech_error") {
      handlers.onSpeechError?.(event.error);
    } else if (event.type === "done") {
      credits = event.credits;
      serverTiming = event.serverTiming;
      completed = true;
    } else if (event.type === "error") {
      serverTiming = event.serverTiming;
      throw new Error(event.error || "Unable to generate an AI response.");
    }
  };

  try {
    let streamDone = false;
    while (!streamDone) {
      const result = await reader.read();
      streamDone = result.done;
      buffer += decoder.decode(result.value, { stream: !streamDone });
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() || "";
      frames.forEach(processFrame);
    }

    if (buffer.trim()) {
      processFrame(buffer);
    }
  } finally {
    if (!completed) {
      await reader.cancel().catch(() => {});
    }
    reader.releaseLock();
  }

  if (!completed) {
    throw new Error("The AI response stream ended before completion.");
  }

  if (serverTiming) {
    console.info("AI response server timing:", serverTiming);
  }

  return {
    message: { role: "assistant", content },
    credits,
    serverTiming,
  };
};

export const AImodelToGenerateFeedbackAndNotes = async (roomId) => {
  return postJson("/api/ai/summary", {
    roomId,
  });
};

export const ConvertTextToSpeech = async (roomId, text, voiceId) => {
  const response = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roomId, text, voiceId }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Unable to synthesize speech.");
  }

  const audioBlob = await response.blob();
  return {
    url: URL.createObjectURL(audioBlob),
    credits: Number(response.headers.get("X-Credits-Remaining")),
  };
};
