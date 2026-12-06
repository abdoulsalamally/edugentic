import "server-only";

import OpenAI from "openai";
import { CoachingOptions, CoachingOptionsFrench } from "@/services/Options";

function getOpenAIClient() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured.");
  }

  return new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
  });
}

function getCoachingOption(name, language) {
  const options = language === "French" ? CoachingOptionsFrench : CoachingOptions;
  return options.find((option) => option.name === name);
}

function normalizeConversation(conversation, maxMessages = 20) {
  if (!Array.isArray(conversation)) {
    throw new Error("Conversation must be an array.");
  }

  return conversation.slice(-maxMessages).map((message) => {
    if (!["user", "assistant"].includes(message?.role) || typeof message?.content !== "string") {
      throw new Error("Invalid conversation message.");
    }

    return {
      role: message.role,
      content: message.content.trim().slice(0, 5000),
    };
  }).filter((message) => message.content);
}

export async function generateCoachingResponse({ topic, coachingOption, language, conversation }) {
  if (typeof topic !== "string" || !topic.trim() || topic.length > 500) {
    throw new Error("A valid topic is required.");
  }

  const option = getCoachingOption(coachingOption, language);
  if (!option) {
    throw new Error("The selected coaching option or language is not supported.");
  }

  const messages = normalizeConversation(conversation);
  const prompt = option.prompt.replace("{user_topic}", topic.trim());

  const completion = await getOpenAIClient().chat.completions.create({
    model: "google/gemini-2.0-flash-001",
    messages: [{ role: "system", content: prompt }, ...messages],
  });

  const response = completion.choices?.[0]?.message;
  if (!response?.content) {
    throw new Error("The AI provider returned an empty response.");
  }

  return response;
}

export async function generateSessionSummary({ coachingOption, language, conversation }) {
  const option = getCoachingOption(coachingOption, language);
  if (!option) {
    throw new Error("The selected coaching option or language is not supported.");
  }

  const messages = normalizeConversation(conversation, 100);
  if (!messages.length) {
    throw new Error("Conversation is empty.");
  }

  const systemPrompt = language === "French"
    ? "Vous êtes un assistant IA chargé d'analyser et de résumer la conversation. Fournissez un résumé détaillé selon le format demandé."
    : "You are an AI assistant tasked with analyzing and summarizing the conversation. Provide a detailed summary following the requested format.";

  const instruction = language === "French"
    ? `Veuillez analyser la conversation ci-dessus et fournir un résumé selon ce format:\n${option.summeryPrompt}`
    : `Please analyze the conversation above and provide a summary following this format:\n${option.summeryPrompt}`;

  const completion = await getOpenAIClient().chat.completions.create({
    model: "google/gemini-2.0-flash-001",
    messages: [
      { role: "system", content: systemPrompt },
      ...messages,
      { role: "user", content: instruction },
    ],
    temperature: 0.7,
    max_tokens: 1000,
    presence_penalty: 0.6,
    frequency_penalty: 0.2,
  });

  const content = completion.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("The AI provider returned an empty summary.");
  }

  return { role: "assistant", content };
}
