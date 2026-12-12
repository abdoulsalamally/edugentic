import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserByIdentity, requireIdentity } from "./lib/auth";

export const CreateUser = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await requireIdentity(ctx);
        const existingUser = await getUserByIdentity(ctx, identity);
        if (existingUser) {
            if (existingUser.email !== identity.email || existingUser.name !== identity.name) {
                await ctx.db.patch(existingUser._id, {
                    email: identity.email,
                    name: identity.name || existingUser.name,
                });
            }
            return await ctx.db.get(existingUser._id);
        }

        const legacyUser = await ctx.db.query("users")
            .withIndex("by_email", q => q.eq("email", identity.email))
            .first();
        if (legacyUser) {
            await ctx.db.patch(legacyUser._id, { authId: identity.subject });
            return await ctx.db.get(legacyUser._id);
        }

        const id = await ctx.db.insert("users", {
            authId: identity.subject,
            name: identity.name || identity.email,
            email: identity.email,
            credits: 5000,
        });
        return await ctx.db.get(id);
    },
});

export const GetCurrentUser = query({
    args: {},
    handler: async (ctx) => {
        const identity = await requireIdentity(ctx);
        const user = await getUserByIdentity(ctx, identity);
        return user ? { credits: user.credits } : null;
    },
});

export const DebitUserCredits = mutation({
    args: { amount: v.number() },
    handler: async (ctx, { amount }) => {
        const identity = await requireIdentity(ctx);
        if (!Number.isSafeInteger(amount) || amount <= 0) {
            throw new Error("Credit debit amount must be a positive integer.");
        }

        const user = await getUserByIdentity(ctx, identity);
        if (!user) {
            throw new Error("User account not found.");
        }
        if (user.credits < amount) {
            throw new Error("Insufficient credits.");
        }

        const credits = user.credits - amount;
        await ctx.db.patch(user._id, { credits });
        return { credits };
    },
})