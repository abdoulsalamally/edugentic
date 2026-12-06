import { AssemblyAI } from "assemblyai";
import { NextResponse } from "next/server";
import { stackServerApp } from "@/stack";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await stackServerApp.getUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const apiKey = process.env.ASSEMBLY_AI_API_KEY;
    if (!apiKey) {
      throw new Error("ASSEMBLY_AI_API_KEY is not configured.");
    }

    const assemblyAi = new AssemblyAI({ apiKey });
    const token = await assemblyAi.realtime.createTemporaryToken({ expires_in: 3600 });
    return NextResponse.json(token, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("AssemblyAI token generation failed:", error.message);
    return NextResponse.json({ error: "Failed to generate speech recognition token." }, { status: 500 });
  }
}
