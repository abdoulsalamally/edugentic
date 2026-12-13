import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { getAuthenticatedUser } from "@/lib/server/auth";
import { getConvexClientForUser } from "@/lib/server/convex";
import { isSameOriginRequest } from "@/lib/server/request-security";
import { streamCoachingResponse } from "@/lib/server/ai";
import { createServerTimer } from "@/lib/server/server-timing";
import { requestPollySpeech } from "@/lib/server/polly";

export const runtime = "nodejs";

const MAX_RESPONSE_TOKENS = 100;
const MAX_SPEECH_CHUNK_LENGTH = 64;

function takeReadySpeechChunks(text, flush = false) {
  const chunks = [];
  let remainder = text;

  while (remainder.trim()) {
    let boundary = -1;
    const sentenceEnd = /[.!?](?=\s|$)/.exec(remainder);
    if (sentenceEnd && sentenceEnd.index + 1 <= MAX_SPEECH_CHUNK_LENGTH) {
      boundary = sentenceEnd.index + 1;
    } else {
      const clauseEnds = /[,;:](?=\s)/g;
      let clauseEnd;
      while ((clauseEnd = clauseEnds.exec(remainder)) !== null) {
        const candidate = clauseEnd.index + 1;
        if (candidate >= 30 && candidate <= MAX_SPEECH_CHUNK_LENGTH) {
          boundary = candidate;
        }
      }
    }

    if (boundary < 0 && (remainder.length >= MAX_SPEECH_CHUNK_LENGTH || flush)) {
      const limit = Math.min(MAX_SPEECH_CHUNK_LENGTH, remainder.length);
      const beforeLimit = remainder.lastIndexOf(" ", limit);
      const afterLimit = remainder.indexOf(" ", limit);
      if (beforeLimit >= 30) {
        boundary = beforeLimit;
      } else if (afterLimit >= 0 && afterLimit <= limit + 20) {
        boundary = afterLimit;
      } else {
        boundary = limit;
      }
    }

    if (boundary < 0) break;
    const chunk = remainder.slice(0, boundary).trim();
    if (chunk) chunks.push(chunk);
    remainder = remainder.slice(boundary).trimStart();
  }

  return { chunks, remainder };
}

export async function POST(request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const timer = createServerTimer();
  try {
    const user = await timer.measure("stack_auth", () => getAuthenticatedUser(request));
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    if (
      typeof body.roomId !== "string" ||
      typeof body.voiceId !== "string" ||
      !Array.isArray(body.conversation)
    ) {
      return NextResponse.json(
        { error: "A room ID, voice ID, and conversation are required." },
        { status: 400 }
      );
    }

    const convex = await timer.measure(
      "convex_auth",
      () => getConvexClientForUser(user, request)
    );
    const room = await timer.measure(
      "room_lookup",
      () => convex.query(api.DiscussionRoom.GetDiscussionRoom, { id: body.roomId })
    );
    if (!room || room.expertName !== body.voiceId) {
      return NextResponse.json({ error: "Discussion room not found." }, { status: 404 });
    }
    const latestMessage = body.conversation[body.conversation.length - 1];
    if (latestMessage?.role !== "user" ||
        typeof latestMessage.content !== "string" ||
        !latestMessage.content.trim() ||
        latestMessage.content.length > 5000) {
      return NextResponse.json({ error: "A valid user message is required." }, { status: 400 });
    }

    const reservation = await timer.measure("credit_reservation", () =>
      convex.mutation(api.users.ReserveResponseCredits, {
        inputAmount: latestMessage.content.trim().split(/\s+/).length,
        maxResponseAmount: MAX_RESPONSE_TOKENS,
      })
    );

    const encoder = new TextEncoder();
    const abortController = new AbortController();
    let clientDisconnected = false;
    const responseStream = new ReadableStream({
      async start(controller) {
        let pendingSpeech = "";
        let speechQueue = Promise.resolve();
        let speechFailed = false;
        let audioChunksGenerated = 0;
        let generationError;
        let message;

        const sendEvent = event => {
          if (clientDisconnected) return;
          try {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
          } catch {
            clientDisconnected = true;
            abortController.abort();
          }
        };

        const queueSpeechChunk = text => {
          speechQueue = speechQueue.then(async () => {
            if (speechFailed || clientDisconnected) return;
            try {
              const result = await timer.measure(
                "polly_chunk",
                () => requestPollySpeech(text, room.expertName)
              );
              if (!result.AudioStream) {
                throw new Error("Amazon Polly returned no audio.");
              }
              const audio = await timer.measure(
                "polly_audio_buffer",
                () => result.AudioStream.transformToByteArray()
              );
              if (!audio.byteLength) {
                throw new Error("Amazon Polly returned an empty audio chunk.");
              }
              audioChunksGenerated += 1;
              sendEvent({
                type: "audio",
                audio: Buffer.from(audio).toString("base64"),
              });
            } catch (error) {
              speechFailed = true;
              console.error("Speech chunk synthesis failed:", error.message);
              sendEvent({
                type: "speech_error",
                error: "Speech could not be generated for this response.",
              });
            }
          });
        };

        const queueReadySpeech = (text, flush = false) => {
          const ready = takeReadySpeechChunks(text, flush);
          pendingSpeech = ready.remainder;
          ready.chunks.forEach(queueSpeechChunk);
        };

        try {
          try {
            message = await timer.measure("openai", () =>
              streamCoachingResponse({
                topic: room.topic,
                coachingOption: room.coachingOption,
                language: room.language,
                conversation: body.conversation,
                maxTokens: reservation.responseCredits,
                signal: abortController.signal,
                onToken: content => {
                  sendEvent({ type: "delta", content });
                  queueReadySpeech(pendingSpeech + content);
                },
              })
            );
            queueReadySpeech(pendingSpeech, true);
          } catch (error) {
            generationError = error;
          }

          await speechQueue;
          const responseAmount = message
            ? message.content.trim().split(/\s+/).length
            : 0;
          const account = await timer.measure(
            "credit_settlement",
            () => convex.mutation(api.users.SettleResponseCredits, {
              reservationId: reservation.reservationId,
              responseAmount,
              speechGenerated: audioChunksGenerated > 0,
            })
          );

          if (generationError) {
            if (!clientDisconnected) {
              console.error("AI chat stream failed:", generationError.message);
              sendEvent({
                type: "error",
                error: "Unable to generate an AI response.",
                serverTiming: timer.header(),
              });
            }
          } else {
            sendEvent({
              type: "done",
              credits: account.credits,
              speechGenerated: audioChunksGenerated > 0,
              serverTiming: timer.header(),
            });
          }
        } catch (error) {
          console.error("AI response settlement failed:", error.message);
          sendEvent({
            type: "error",
            error: "Unable to complete the AI response.",
            serverTiming: timer.header(),
          });
        } finally {
          if (!clientDisconnected) controller.close();
        }
      },
      cancel() {
        clientDisconnected = true;
        abortController.abort();
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Server-Timing": timer.header(),
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    console.error("AI chat request failed:", error.message);
    const insufficientCredits = error.message?.includes("Insufficient credits.");
    const status = insufficientCredits
      ? 402
      : error.message?.includes("required") || error.message?.includes("Invalid")
        ? 400
        : 500;
    return NextResponse.json(
      {
        error: insufficientCredits
          ? "Insufficient credits."
          : status === 400
            ? error.message
            : "Unable to generate an AI response.",
      },
      { status, headers: { "Server-Timing": timer.header() } }
    );
  }
}
