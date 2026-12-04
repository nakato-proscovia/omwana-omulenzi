import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";

import { handleAssistantChat, type AssistantMessage } from "@/lib/assistant-chat.server";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1500),
});

export const assistantChatRequestSchema = z
  .object({
    messages: z
      .array(messageSchema)
      .min(1)
      .max(12)
      .refine((messages) => messages[messages.length - 1]?.role === "user")
      .refine(
        (messages) =>
          messages.reduce((total, message) => total + message.content.length, 0) <= 6000,
      ),
  })
  .strict();

export type AssistantChatMessage = AssistantMessage;

export const sendAssistantChatMessage = createServerFn({ method: "POST" })
  .validator(assistantChatRequestSchema)
  .handler(({ data }) => {
    const forwardedFor = getRequestHeader("x-forwarded-for");
    const clientAddress =
      forwardedFor?.split(",").at(-1)?.trim() ||
      (process.env["NODE_ENV"] === "production" ? undefined : "local-development");

    return handleAssistantChat(data, {
      enabled: process.env["LOVABLE_CHAT_ENABLED"],
      apiKey: process.env["LOVABLE_API_KEY"],
      model: process.env["LOVABLE_CHAT_MODEL"],
      redisUrl: process.env["UPSTASH_REDIS_REST_URL"],
      redisToken: process.env["UPSTASH_REDIS_REST_TOKEN"],
      clientAddress,
    });
  });
