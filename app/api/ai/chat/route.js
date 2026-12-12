import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { getAuthenticatedUser } from "@/lib/server/auth";
import { getConvexClientForUser } from "@/lib/server/convex";
import { isSameOriginRequest } from "@/lib/server/request-security";
import { generateCoachingResponse } from "@/lib/server/ai";
import { createServerTimer } from "@/lib/server/server-timing";

export const runtime = "nodejs";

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
    if (typeof body.roomId !== "string" || !Array.isArray(body.conversation)) {
      return NextResponse.json({ error: "A room ID and conversation are required." }, { status: 400 });
    }

    const convex = await timer.measure(
      "convex_auth",
      () => getConvexClientForUser(user, request)
    );
    const room = await timer.measure(
      "room_lookup",
      () => convex.query(api.DiscussionRoom.GetDiscussionRoom, { id: body.roomId })
    );
    if (!room) {
      return NextResponse.json({ error: "Discussion room not found." }, { status: 404 });
    }
    const latestMessage = body.conversation[body.conversation.length - 1];
    if (latestMessage?.role !== "user" ||
        typeof latestMessage.content !== "string" ||
        !latestMessage.content.trim() ||
        latestMessage.content.length > 5000) {
      return NextResponse.json({ error: "A valid user message is required." }, { status: 400 });
    }

    await timer.measure("input_credit_debit", () =>
      convex.mutation(api.users.DebitUserCredits, {
        amount: latestMessage.content.trim().split(/\s+/).length,
      })
    );

    const message = await timer.measure("openai", () =>
      generateCoachingResponse({
        topic: room.topic,
        coachingOption: room.coachingOption,
        language: room.language,
        conversation: body.conversation,
      })
    );
    const amount = message.content.trim().split(/\s+/).length;
    const account = await timer.measure(
      "response_credit_debit",
      () => convex.mutation(api.users.DebitUserCredits, { amount })
    );
    return NextResponse.json(
      { message, credits: account.credits },
      { headers: { "Server-Timing": timer.header() } }
    );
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
