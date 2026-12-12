import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { getAuthenticatedUser } from "@/lib/server/auth";
import { getConvexClientForUser } from "@/lib/server/convex";
import { isSameOriginRequest } from "@/lib/server/request-security";
import { CoachingExpert, CoachingOptions } from "@/services/Options";

export async function GET(request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const convex = await getConvexClientForUser(user, request);
    const rooms = await convex.query(
      api.DiscussionRoom.GetAllDiscussionRooms,
      {}
    );
    return NextResponse.json(rooms.map(({ uid, ...room }) => room));
  } catch (error) {
    console.error("Discussion room list failed:", error.message);
    return NextResponse.json({ error: "Unable to load discussion rooms." }, { status: 500 });
  }
}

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
    const option = CoachingOptions.find(item => item.name === body.coachingOption);
    const expert = CoachingExpert.find(item => item.name === body.expertName);
    if (!option || !expert || typeof body.topic !== "string" ||
        !body.topic.trim() || body.topic.length > 500) {
      return NextResponse.json({ error: "A valid topic, coaching option, and expert are required." }, { status: 400 });
    }

    const convex = await getConvexClientForUser(user, request);
    const id = await convex.mutation(
      api.DiscussionRoom.CreateNewRoom,
      {
        coachingOption: option.name,
        topic: body.topic.trim(),
        expertName: expert.name,
        language: expert.language,
      }
    );
    return NextResponse.json({ id });
  } catch (error) {
    console.error("Discussion room creation failed:", error.message);
    return NextResponse.json({ error: "Unable to create a discussion room." }, { status: 500 });
  }
}
