import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/server/auth";

export const runtime = "nodejs";

export async function GET(request) {
  let user;

  try {
    user = await getAuthenticatedUser(request);
  } catch (error) {
    console.error("Speech token authentication failed:", error.message);
    return NextResponse.json(
      { error: "Unable to verify your sign-in. Please try again." },
      { status: 503 },
    );
  }

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const apiKey = process.env.ASSEMBLY_AI_API_KEY;
  if (!apiKey) {
    console.error("Speech token generation failed: ASSEMBLY_AI_API_KEY is not configured.");
    return NextResponse.json(
      { error: "Speech recognition is not configured." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch("https://token.assemblyai.com/v1/token", {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        product: "streaming",
        expires_in_seconds: 60,
        access: {
          tts: { enabled: false },
          speech_to_speech: { enabled: false },
          sync: { enabled: false },
          dictation: { enabled: false },
          llm_gateway: { enabled: false },
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    const result = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("AssemblyAI temporary-token request failed:", response.status);
      return NextResponse.json(
        { error: `Speech provider could not issue a token (HTTP ${response.status}).` },
        { status: 502 },
      );
    }

    if (typeof result?.token !== "string" || !result.token) {
      console.error("AssemblyAI temporary-token response did not contain a token.");
      return NextResponse.json(
        { error: "Speech provider returned an invalid token response." },
        { status: 502 },
      );
    }

    return NextResponse.json(result.token, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("AssemblyAI temporary-token request failed:", error.message);
    return NextResponse.json(
      { error: "Unable to reach the speech provider. Please try again." },
      { status: 502 },
    );
  }
}
