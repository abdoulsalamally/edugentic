import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, mutation, query } from "./_generated/server";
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

export const ReserveResponseCredits = mutation({
    args: {
        inputAmount: v.number(),
        maxResponseAmount: v.number(),
    },
    handler: async (ctx, { inputAmount, maxResponseAmount }) => {
        const identity = await requireIdentity(ctx);
        if (!Number.isSafeInteger(inputAmount) || inputAmount <= 0 ||
            !Number.isSafeInteger(maxResponseAmount) || maxResponseAmount < 1 ||
            maxResponseAmount > 100) {
            throw new Error("Invalid response credit reservation.");
        }

        const user = await getUserByIdentity(ctx, identity);
        if (!user) {
            throw new Error("User account not found.");
        }

        const now = Date.now();
        const existingReservations = await ctx.db.query("creditReservations")
            .withIndex("by_user", q => q.eq("userId", user._id))
            .collect();
        let releasedCredits = 0;
        for (const reservation of existingReservations) {
            if (reservation.expiresAt <= now) {
                releasedCredits += reservation.responseCredits + reservation.speechCredits;
                await ctx.db.delete(reservation._id);
            }
        }

        const availableCredits = user.credits + releasedCredits;
        const availableForResponse = availableCredits - inputAmount - 1;
        if (availableForResponse < 1) {
            throw new Error("Insufficient credits.");
        }

        const responseCredits = Math.min(maxResponseAmount, availableForResponse);
        const credits = availableCredits - inputAmount - responseCredits - 1;
        await ctx.db.patch(user._id, { credits });

        const expiresAt = now + 10 * 60 * 1000;
        const reservationId = await ctx.db.insert("creditReservations", {
            userId: user._id,
            responseCredits,
            speechCredits: 1,
            expiresAt,
        });
        await ctx.scheduler.runAfter(
            expiresAt - now,
            internal.users.ExpireResponseCredits,
            { reservationId }
        );

        return { reservationId, responseCredits, credits };
    },
});

export const SettleResponseCredits = mutation({
    args: {
        reservationId: v.id("creditReservations"),
        responseAmount: v.number(),
        speechGenerated: v.boolean(),
    },
    handler: async (ctx, { reservationId, responseAmount, speechGenerated }) => {
        const identity = await requireIdentity(ctx);
        if (!Number.isSafeInteger(responseAmount) || responseAmount < 0) {
            throw new Error("Invalid response credit settlement.");
        }

        const user = await getUserByIdentity(ctx, identity);
        const reservation = await ctx.db.get(reservationId);
        if (!user || !reservation || reservation.userId !== user._id) {
            throw new Error("Credit reservation not found.");
        }
        if (responseAmount > reservation.responseCredits) {
            throw new Error("Response exceeded its reserved credits.");
        }

        const refund = reservation.responseCredits - responseAmount +
            (speechGenerated ? 0 : reservation.speechCredits);
        const credits = user.credits + refund;
        await ctx.db.patch(user._id, { credits });
        await ctx.db.delete(reservationId);
        return { credits };
    },
});

export const ExpireResponseCredits = internalMutation({
    args: { reservationId: v.id("creditReservations") },
    handler: async (ctx, { reservationId }) => {
        const reservation = await ctx.db.get(reservationId);
        if (!reservation || reservation.expiresAt > Date.now()) {
            return null;
        }

        const user = await ctx.db.get(reservation.userId);
        if (user) {
            await ctx.db.patch(user._id, {
                credits: user.credits + reservation.responseCredits + reservation.speechCredits,
            });
        }
        await ctx.db.delete(reservationId);
        return null;
    },
});