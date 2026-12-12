import "server-only";

import { ConvexHttpClient } from "convex/browser";
import { stackServerApp } from "@/stack";

export async function getConvexClientForUser(user, request) {
  const deploymentUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!deploymentUrl) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is not configured.");
  }
  if (!user?.id || !user?.primaryEmail || !user.primaryEmailVerified) {
    throw new Error("An authenticated user with a verified email is required.");
  }

  const accessToken = await stackServerApp.getConvexHttpClientAuth({
    tokenStore: request,
  });
  if (!accessToken) {
    throw new Error("Stack Auth did not provide a Convex access token.");
  }

  const client = new ConvexHttpClient(deploymentUrl);
  client.setAuth(accessToken);
  return client;
}
