import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { getAuthenticatedUser } from "@/lib/server/auth";
import { getConvexClientForUser } from "@/lib/server/convex";
import { isSameOriginRequest } from "@/lib/server/request-security";

export async function GET(request, { params }) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { roomid } = await params;
    const convex = await getConvexClientForUser(user, request);
    const room = await convex.query(
      api.DiscussionRoom.GetDiscussionRoom,
      { id: roomid }
    );
    if (!room) {
      return NextResponse.json({ error: "Discussion room not found." }, { status: 404 });
    }
    const { uid, ...safeRoom } = room;
    return NextResponse.json(safeRoom);
  } catch (error) {
    console.error("Discussion room lookup failed:", error.message);
    return NextResponse.json({ error: "Unable to load discussion room." }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { roomid } = await params;
    const body = await request.json();
    if (!Array.isArray(body.conversation)) {
      return NextResponse.json({ error: "A conversation array is required." }, { status: 400 });
    }

    const convex = await getConvexClientForUser(user, request);
    await convex.mutation(
      api.DiscussionRoom.UpdateConversation,
      { id: roomid, conversation: body.conversation }
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Discussion conversation update failed:", error.message);
    return NextResponse.json({ error: "Unable to save the conversation." }, { status: 500 });
  }
}
