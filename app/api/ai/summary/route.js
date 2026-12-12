import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { getAuthenticatedUser } from "@/lib/server/auth";
import { getConvexClientForUser } from "@/lib/server/convex";
import { isSameOriginRequest } from "@/lib/server/request-security";
import { generateSessionSummary } from "@/lib/server/ai";

export const runtime = "nodejs";

export async function POST(request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    if (typeof body.roomId !== "string") {
      return NextResponse.json({ error: "A room ID is required." }, { status: 400 });
    }

    const convex = await getConvexClientForUser(user, request);
    const room = await convex.query(api.DiscussionRoom.GetDiscussionRoom, { id: body.roomId });
    if (!room) {
      return NextResponse.json({ error: "Discussion room not found." }, { status: 404 });
    }

    await convex.mutation(api.users.DebitUserCredits, { amount: 1 });
    const summary = await generateSessionSummary({
      coachingOption: room.coachingOption,
      language: room.language,
      conversation: room.conversation,
    });
    const amount = summary.content.trim().split(/\s+/).length;
    const account = await convex.mutation(api.users.DebitUserCredits, { amount });
    await convex.mutation(api.DiscussionRoom.UpdateSummery, {
      id: body.roomId,
      summery: summary.content,
    });
    return NextResponse.json({ summary, credits: account.credits });
  } catch (error) {
    console.error("Session summary request failed:", error.message);
    const insufficientCredits = error.message?.includes("Insufficient credits.");
    const status = insufficientCredits
      ? 402
      : error.message?.includes("required") || error.message?.includes("Invalid") || error.message?.includes("empty")
        ? 400
        : 500;
    return NextResponse.json(
      {
        error: insufficientCredits
          ? "Insufficient credits."
          : status === 400
            ? error.message
            : "Unable to generate session summary.",
      },
      { status }
    );
  }
}
