import { NextResponse } from "next/server";
import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";
import { api } from "@/convex/_generated/api";
import { getAuthenticatedUser } from "@/lib/server/auth";
import { getConvexClientForUser } from "@/lib/server/convex";
import { isSameOriginRequest } from "@/lib/server/request-security";

export const runtime = "nodejs";

const pollyClient = new PollyClient({
  region: process.env.AWS_REGION || "us-east-2",
  ...(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? {
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      }
    : {}),
});

export async function POST(request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { roomId, text, voiceId } = await request.json();
    if (typeof text !== "string" || !text.trim() || text.length > 6000) {
      return NextResponse.json({ error: "Text must be between 1 and 6000 characters." }, { status: 400 });
    }
    if (typeof roomId !== "string" || typeof voiceId !== "string") {
      return NextResponse.json({ error: "A room ID and voice ID are required." }, { status: 400 });
    }

    const convex = await getConvexClientForUser(user, request);
    const room = await convex.query(
      api.DiscussionRoom.GetDiscussionRoom,
      { id: roomId }
    );
    if (!room || room.expertName !== voiceId) {
      return NextResponse.json({ error: "Discussion room not found." }, { status: 404 });
    }

    const userAccount = await convex.query(api.users.GetCurrentUser, {});
    if (!userAccount || userAccount.credits < 1) {
      return NextResponse.json({ error: "Insufficient credits." }, { status: 402 });
    }

    const result = await pollyClient.send(new SynthesizeSpeechCommand({
      Text: text,
      OutputFormat: "mp3",
      VoiceId: voiceId,
    }));

    if (!result.AudioStream) {
      throw new Error("Amazon Polly returned no audio.");
    }

    const audio = await result.AudioStream.transformToByteArray();
    const account = await convex.mutation(api.users.DebitUserCredits, { amount: 1 });
    return new Response(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
        "X-Credits-Remaining": String(account.credits),
      },
    });
  } catch (error) {
    if (error.message?.includes("Insufficient credits.")) {
      return NextResponse.json({ error: "Insufficient credits." }, { status: 402 });
    }
    console.error("Text-to-speech request failed:", error.message);
    return NextResponse.json({ error: "Unable to synthesize speech." }, { status: 500 });
  }
}
