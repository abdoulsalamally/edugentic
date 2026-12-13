import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users:defineTable({
        name:v.string(),
        email:v.string(),
        credits:v.number(),
        authId:v.optional(v.string()),
        subscriptionId:v.optional(v.string())
    }).index("by_authId", ["authId"]).index("by_email", ["email"]),
    
    DiscussionRoom:defineTable({
        coachingOption:v.string(),
        topic:v.string(),
        expertName:v.string(),
        language:v.optional(v.any()),
        conversation:v.optional(v.any()),
        summery:v.optional(v.any()),
        uid:v.optional(v.id('users'))
    }),

    creditReservations: defineTable({
        userId: v.id("users"),
        responseCredits: v.number(),
        speechCredits: v.number(),
        expiresAt: v.number(),
    }).index("by_user", ["userId"])
})