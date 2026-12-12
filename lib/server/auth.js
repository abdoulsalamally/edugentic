import "server-only";

import { stackServerApp } from "@/stack";

export async function getAuthenticatedUser(request) {
  const user = await stackServerApp.getUser({ tokenStore: request });
  return user?.primaryEmailVerified ? user : null;
}
