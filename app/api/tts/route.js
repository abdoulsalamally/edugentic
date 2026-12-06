import { NextResponse } from "next/server";
import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";
import { stackServerApp } from "@/stack";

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
  try {
    const user = await stackServerApp.getUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { text, voiceId } = await request.json();
    if (typeof text !== "string" || !text.trim() || text.length > 6000) {
      return NextResponse.json({ error: "Text must be between 1 and 6000 characters." }, { status: 400 });
    }
    if (typeof voiceId !== "string" || !/^[A-Za-z]{2,30}$/.test(voiceId)) {
      return NextResponse.json({ error: "A valid Polly voice ID is required." }, { status: 400 });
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
    return new Response(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Text-to-speech request failed:", error.message);
    return NextResponse.json({ error: "Unable to synthesize speech." }, { status: 500 });
  }
}
