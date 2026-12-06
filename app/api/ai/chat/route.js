import { NextResponse } from "next/server";
import { stackServerApp } from "@/stack";
import { generateCoachingResponse } from "@/lib/server/ai";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const user = await stackServerApp.getUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    const message = await generateCoachingResponse(body);
    return NextResponse.json(message);
  } catch (error) {
    console.error("AI chat request failed:", error.message);
    const status = error.message?.includes("required") || error.message?.includes("Invalid") ? 400 : 500;
    return NextResponse.json(
      { error: status === 400 ? error.message : "Unable to generate an AI response." },
      { status }
    );
  }
}
