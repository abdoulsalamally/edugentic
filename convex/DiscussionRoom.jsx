import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOwnedRoom, getUserByIdentity, requireIdentity } from "./lib/auth";

export const CreateNewRoom = mutation({
  args: {
       coachingOption:v.string(),
       topic:v.string(),
       expertName:v.string(),
       language:v.string()
  },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx);
    const user = await getUserByIdentity(ctx, identity);
    if (!user) {
      throw new Error("User account not found.");
    }

    const result = await ctx.db.insert("DiscussionRoom", {
      coachingOption: args.coachingOption,
      topic: args.topic,
      expertName: args.expertName,
      language: args.language,
      uid: user._id
    });
    return result;
  },
});

export const GetDiscussionRoom = query({
  args: { id: v.id('DiscussionRoom') },
  handler: async (ctx, { id }) => {
    const identity = await requireIdentity(ctx);
    const result = await getOwnedRoom(ctx, id, identity);
    if (!result) {
      return null;
    }
    return result;
  },
});


export const UpdateConversation = mutation({
  args:{
    id:v.id('DiscussionRoom'),
    conversation:v.any()
  },
  handler:async(ctx,args)=>{
    const identity = await requireIdentity(ctx);
    const room = await getOwnedRoom(ctx, args.id, identity);
    if (!room) {
      throw new Error("Discussion room not found.");
    }
    if (!Array.isArray(args.conversation) || args.conversation.length > 500 ||
        args.conversation.some(message =>
          !["user", "assistant"].includes(message?.role) ||
          typeof message?.content !== "string" ||
          message.content.length > 5000
        )) {
      throw new Error("Invalid conversation.");
    }
    await ctx.db.patch(args.id, {
      conversation:args.conversation
    })
  }
})


export const UpdateSummery = mutation({
  args:{
    id:v.id('DiscussionRoom'),
    summery:v.string()
  },
  handler:async(ctx,args)=>{
    const identity = await requireIdentity(ctx);
    const room = await getOwnedRoom(ctx, args.id, identity);
    if (!room) {
      throw new Error("Discussion room not found.");
    }
    await ctx.db.patch(args.id, {
      summery:args.summery
    })
  }
})


export const GetAllDiscussionRooms = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);
    const user = await getUserByIdentity(ctx, identity);
    if (!user) {
      return [];
    }
    const result = await ctx.db.query('DiscussionRoom')
    .filter(q=>q.eq(q.field('uid'),user._id))
    .order('desc')
    .collect()
    return result;
  },
});