import { NextResponse } from "next/server";
import { stackServerApp } from "@/stack";
import { generateSessionSummary } from "@/lib/server/ai";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const user = await stackServerApp.getUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    const summary = await generateSessionSummary(body);
    return NextResponse.json(summary);
  } catch (error) {
    console.error("Session summary request failed:", error.message);
    const status = error.message?.includes("required") || error.message?.includes("Invalid") || error.message?.includes("empty") ? 400 : 500;
    return NextResponse.json(
      { error: status === 400 ? error.message : "Unable to generate session summary." },
      { status }
    );
  }
}
