export async function requireIdentity(ctx) {
  const identity = await ctx.auth.getUserIdentity();
  const emailVerified =
    identity?.emailVerified === true || identity?.email_verified === true;
  if (!identity?.subject || !identity.email || !emailVerified) {
    throw new Error("Authentication required.");
  }
  return identity;
}

export function getUserByIdentity(ctx, identity) {
  return ctx.db.query("users")
    .withIndex("by_authId", q => q.eq("authId", identity.subject))
    .unique();
}

export async function getOwnedRoom(ctx, id, identity) {
  const room = await ctx.db.get(id);
  if (!room) {
    return null;
  }

  const user = await getUserByIdentity(ctx, identity);
  return user && room.uid === user._id ? room : null;
}
