import { describe, expect, it } from "vitest";

import {
  findRelevantResources,
  handleAssistantChat,
  type AssistantConfig,
  type AssistantRequest,
} from "@/lib/assistant-chat.server";

const configured: AssistantConfig = {
  enabled: "true",
  apiKey: "test-server-key",
  model: "google/gemini-3.8-flash",
  redisUrl: "https://rate-limit.example",
  redisToken: "test-redis-token",
  clientAddress: "192.0.2.15",
};

function createFetchQueue(...responses: Response[]) {
  const requests: Array<{ url: string; options?: RequestInit }> = [];
  const fetcher: typeof fetch = async (input, options) => {
    requests.push(
      options === undefined ? { url: input.toString() } : { url: input.toString(), options },
    );
    const response = responses.shift();
    if (!response) throw new Error("Unexpected outbound request");
    return response;
  };
  return { fetcher, requests };
}

function request(content: string): AssistantRequest {
  return { messages: [{ role: "user", content }] };
}

describe("assistant chat server", () => {
  it("retrieves only relevant approved learning resources", () => {
    expect(findRelevantResources("Why do people say men shouldn't cry?")).toContainEqual({
      slug: "masculinity-myths",
      title: "Harmful Masculinity Myths",
    });
    expect(findRelevantResources("How do I support a friend?")).toContainEqual({
      slug: "safe-peer-support",
      title: "Safe Peer Support",
    });
  });

  it("returns deterministic immediate-danger guidance without contacting external services", async () => {
    const { fetcher, requests } = createFetchQueue();

    const result = await handleAssistantChat(request("I am in immediate danger"), {}, fetcher);

    expect(result).toMatchObject({
      ok: true,
      showHelpLink: true,
      reply: expect.stringContaining("move to a safer place"),
    });
    expect(requests).toHaveLength(0);
  });

  it("does not promise confidentiality or send privacy questions to the model", async () => {
    const { fetcher, requests } = createFetchQueue();

    const result = await handleAssistantChat(
      request("Can you promise not to tell anyone?"),
      configured,
      fetcher,
    );

    expect(result).toMatchObject({
      ok: true,
      reply: expect.stringContaining("I can’t promise complete confidentiality"),
      showHelpLink: false,
    });
    expect(requests).toHaveLength(0);
  });

  it("does not mistake a general question about self-harm prevention for an imminent crisis", async () => {
    const { fetcher, requests } = createFetchQueue();

    const result = await handleAssistantChat(
      request("What does self-harm prevention education include?"),
      {},
      fetcher,
    );

    expect(result).toEqual({ ok: false, code: "not_configured" });
    expect(requests).toHaveLength(0);
  });

  it("routes an explicit self-harm statement to human support without calling the model", async () => {
    const { fetcher, requests } = createFetchQueue();

    const result = await handleAssistantChat(request("I want to hurt myself"), {}, fetcher);

    expect(result).toMatchObject({
      ok: true,
      showHelpLink: true,
      reply: expect.stringContaining("immediate support from a person"),
    });
    expect(requests).toHaveLength(0);
  });

  it("uses only the reviewed help page for referral and reporting requests", async () => {
    const { fetcher, requests } = createFetchQueue();

    const result = await handleAssistantChat(
      request("What hotline can an adult call for a crisis?"),
      {},
      fetcher,
    );

    expect(result).toMatchObject({
      ok: true,
      showHelpLink: true,
      reply: expect.stringContaining("not a general crisis line for adults"),
      sources: [{ slug: "where-to-seek-help" }],
    });
    expect(requests).toHaveLength(0);
  });

  it("does not call an AI provider while server credentials and enablement are absent", async () => {
    const { fetcher, requests } = createFetchQueue();

    const result = await handleAssistantChat(request("What is healthy masculinity?"), {}, fetcher);

    expect(result).toEqual({ ok: false, code: "not_configured" });
    expect(requests).toHaveLength(0);
  });

  it("enforces the shared rate limit before sending a model request", async () => {
    const { fetcher, requests } = createFetchQueue(
      new Response(JSON.stringify({ result: 11 }), { status: 200 }),
    );

    const result = await handleAssistantChat(
      request("Why do people say men shouldn't cry?"),
      configured,
      fetcher,
    );

    expect(result).toEqual({ ok: false, code: "rate_limited" });
    expect(requests).toHaveLength(1);
    expect(requests[0]?.url).toBe("https://rate-limit.example/");
    expect(String(requests[0]?.options?.body)).not.toContain(configured.clientAddress);
  });

  it("sends curated context and temporary history through the server-side gateway", async () => {
    const { fetcher, requests } = createFetchQueue(
      new Response(JSON.stringify({ result: 1 }), { status: 200 }),
      new Response(
        JSON.stringify({
          choices: [
            { message: { content: "Feelings do not make someone less worthy of respect." } },
          ],
        }),
        { status: 200 },
      ),
    );
    const input: AssistantRequest = {
      messages: [
        { role: "user", content: "Why do people say men shouldn't cry?" },
        { role: "assistant", content: "Because of expectations about masculinity." },
        { role: "user", content: "How can we change that?" },
      ],
    };

    const result = await handleAssistantChat(input, configured, fetcher);

    expect(result).toMatchObject({
      ok: true,
      reply: "Feelings do not make someone less worthy of respect.",
      sources: expect.arrayContaining([expect.objectContaining({ slug: "masculinity-myths" })]),
    });
    expect(requests).toHaveLength(2);
    expect(requests[1]?.url).toBe("https://ai.gateway.lovable.dev/v1/chat/completions");
    expect(requests[1]?.options?.headers).toMatchObject({
      authorization: `Bearer ${configured.apiKey}`,
    });

    const body = JSON.parse(String(requests[1]?.options?.body)) as {
      messages: Array<{ role: string; content: string }>;
    };
    expect(body.messages[0]?.role).toBe("system");
    expect(body.messages[0]?.content).toContain("SOURCE: Harmful Masculinity Myths");
    expect(body.messages[1]?.content).toBe(input.messages[0]?.content);
    expect(body.messages[2]?.content).toBe(input.messages[1]?.content);
    expect(body.messages[3]?.content).toBe(input.messages[2]?.content);
  });

  it("fails closed when the external rate limiter is unavailable", async () => {
    const { fetcher, requests } = createFetchQueue(
      new Response(JSON.stringify({ error: "unavailable" }), { status: 503 }),
    );

    const result = await handleAssistantChat(
      request("What does healthy masculinity mean?"),
      configured,
      fetcher,
    );

    expect(result).toEqual({ ok: false, code: "temporarily_unavailable" });
    expect(requests).toHaveLength(1);
  });

  it("does not expose provider errors as successful answers", async () => {
    const { fetcher } = createFetchQueue(
      new Response(JSON.stringify({ result: 1 }), { status: 200 }),
      new Response("provider failure", { status: 500 }),
    );

    const result = await handleAssistantChat(
      request("What does healthy masculinity mean?"),
      configured,
      fetcher,
    );

    expect(result).toEqual({ ok: false, code: "temporarily_unavailable" });
  });
});
