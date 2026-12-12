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

export const AImodel = async (roomId, conversation) => {
  const result = await postJson("/api/ai/chat", {
    roomId,
    conversation,
  });
  return result;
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
