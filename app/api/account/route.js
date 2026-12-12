import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { getAuthenticatedUser } from "@/lib/server/auth";
import { getConvexClientForUser } from "@/lib/server/convex";
import { isSameOriginRequest } from "@/lib/server/request-security";

export async function POST(request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const convex = await getConvexClientForUser(user, request);
    const account = await convex.mutation(api.users.CreateUser, {});
    return NextResponse.json({
      credits: account.credits,
      subscriptionId: account.subscriptionId,
    });
  } catch (error) {
    console.error("Account initialization failed:", error.message);
    return NextResponse.json({ error: "Unable to load your account." }, { status: 500 });
  }
}
