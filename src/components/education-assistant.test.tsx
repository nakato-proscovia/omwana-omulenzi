import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EducationAssistantProvider } from "@/components/education-assistant";
import { Closing } from "@/components/editorial";
import { sendAssistantChatMessage } from "@/lib/assistant-chat";
import type { AssistantResult } from "@/lib/assistant-chat.server";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    children,
  }: {
    to: string;
    params?: { slug: string };
    children: ReactNode;
  }) => <a href={params ? to.replace("$slug", params.slug) : to}>{children}</a>,
}));

vi.mock("@/lib/assistant-chat", () => ({
  sendAssistantChatMessage: vi.fn(),
}));

const sendAssistantChatMessageMock = vi.mocked(sendAssistantChatMessage);

function renderAssistant() {
  return render(
    <EducationAssistantProvider>
      <Closing />
    </EducationAssistantProvider>,
  );
}

describe("Education assistant preview", () => {
  beforeEach(() => {
    sendAssistantChatMessageMock.mockReset();
  });

  it("opens with privacy guidance and guided topics, without a text input", () => {
    renderAssistant();

    const launcher = screen.getByRole("button", { name: "Learning guide" });
    expect(launcher.querySelector(".assistant-logo")).toHaveAttribute("src", "/logo.png");
    fireEvent.click(launcher);

    expect(screen.getByRole("dialog")).toHaveTextContent("Guided learning and reviewed resources");
    expect(screen.getByRole("dialog").querySelector(".assistant-logo")).toHaveAttribute(
      "src",
      "/logo.png",
    );
    expect(screen.getByText(/Please don’t share names or personal details/)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Guided learning topics" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("shows a curated answer and an approved resource when a topic is chosen", () => {
    renderAssistant();

    fireEvent.click(screen.getByRole("button", { name: "Learning guide" }));
    fireEvent.click(screen.getByRole("button", { name: /Understand types of harm/ }));

    expect(screen.getByRole("heading", { name: "Understand types of harm" })).toBeInTheDocument();
    expect(screen.getByText(/A child is never responsible/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Read the learning resource/ })).toHaveAttribute(
      "href",
      "/learn/recognising-abuse",
    );
  });

  it("shows deterministic urgent guidance and clearly scopes Sauti 116 to children", () => {
    renderAssistant();

    fireEvent.click(screen.getByRole("button", { name: "Learning guide" }));
    fireEvent.click(screen.getByRole("button", { name: "Immediate danger?" }));

    expect(
      screen.getByRole("heading", { name: "If someone is in immediate danger" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/not a general crisis line for adults/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View verified support information/ })).toHaveAttribute(
      "href",
      "/help",
    );
  });

  it("clears the current selection when closed and reopened", () => {
    renderAssistant();

    fireEvent.click(screen.getByRole("button", { name: "Learning guide" }));
    fireEvent.click(screen.getByRole("button", { name: /Understand types of harm/ }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "Learning guide" }));

    expect(
      screen.getByRole("heading", { name: "What would you like to explore?" }),
    ).toBeInTheDocument();
  });

  it("opens the conversational mode from the existing Start a Conversation CTA", () => {
    renderAssistant();

    fireEvent.click(screen.getByRole("button", { name: /Start a Conversation/ }));

    expect(screen.getByRole("heading", { name: "Let's Talk" })).toBeInTheDocument();
    expect(screen.getByText("AI-powered educational assistant")).toBeInTheDocument();
    expect(
      screen.getByText(/There is no pressure to share personal experiences/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/prompts and replies may be retained for up to 90 days/),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Your question" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guided Learning" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Immediate danger?" })).toBeInTheDocument();
    expect(sendAssistantChatMessageMock).not.toHaveBeenCalled();
  });

  it("sends a question, preserves temporary follow-up context, and shows approved sources", async () => {
    sendAssistantChatMessageMock
      .mockResolvedValueOnce({
        ok: true,
        reply: "Feelings do not make someone less worthy of respect.",
        sources: [{ slug: "masculinity-myths", title: "Harmful Masculinity Myths" }],
        showHelpLink: false,
      })
      .mockResolvedValueOnce({
        ok: true,
        reply: "Supportive words can make room for honest conversation.",
        sources: [{ slug: "masculinity-myths", title: "Harmful Masculinity Myths" }],
        showHelpLink: false,
      });

    renderAssistant();
    fireEvent.click(screen.getByRole("button", { name: /Start a Conversation/ }));

    const starter = screen.getByRole("button", {
      name: /Why do people say men shouldn't cry/,
    });
    fireEvent.click(starter);

    const input = screen.getByRole("textbox", { name: "Your question" });
    expect(input).toHaveValue("Why do people say men shouldn't cry?");
    fireEvent.keyDown(input, { key: "Enter" });

    expect(
      await screen.findByText("Feelings do not make someone less worthy of respect."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Harmful Masculinity Myths" })).toHaveAttribute(
      "href",
      "/learn/masculinity-myths",
    );

    fireEvent.change(input, { target: { value: "How can we change that?" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => expect(sendAssistantChatMessageMock).toHaveBeenCalledTimes(2));
    expect(
      await screen.findByText("Supportive words can make room for honest conversation."),
    ).toBeInTheDocument();

    const followUpRequest = sendAssistantChatMessageMock.mock.calls[1]?.[0];
    expect(followUpRequest?.data.messages).toEqual(
      expect.arrayContaining([
        { role: "user", content: "Why do people say men shouldn't cry?" },
        { role: "assistant", content: "Feelings do not make someone less worthy of respect." },
        { role: "user", content: "How can we change that?" },
      ]),
    );
  });

  it("shows a clear setup error instead of a simulated answer when AI is not configured", async () => {
    sendAssistantChatMessageMock.mockResolvedValue({
      ok: false,
      code: "not_configured",
    });

    renderAssistant();
    fireEvent.click(screen.getByRole("button", { name: /Start a Conversation/ }));
    fireEvent.change(screen.getByRole("textbox", { name: "Your question" }), {
      target: { value: "What does healthy masculinity look like?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /AI connection is not active in this preview yet/,
    );
    expect(screen.queryByText(/Here is a helpful answer/)).not.toBeInTheDocument();
  });

  it("clears temporary messages when the user starts a new conversation", async () => {
    sendAssistantChatMessageMock.mockResolvedValue({
      ok: true,
      reply: "A brief answer for this conversation.",
      sources: [],
      showHelpLink: false,
    });

    renderAssistant();
    fireEvent.click(screen.getByRole("button", { name: /Start a Conversation/ }));
    fireEvent.change(screen.getByRole("textbox", { name: "Your question" }), {
      target: { value: "What does healthy masculinity mean?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("A brief answer for this conversation.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "New conversation" }));

    expect(screen.getByRole("log", { name: "Conversation" })).toHaveTextContent("Hello, welcome.");
    expect(screen.getByRole("log", { name: "Conversation" })).not.toHaveTextContent(
      "A brief answer for this conversation.",
    );
    expect(screen.getByRole("textbox", { name: "Your question" })).toHaveValue("");
  });

  it("cancels a pending AI reply when immediate-danger guidance is opened", async () => {
    let resolveResponse!: (result: AssistantResult) => void;
    sendAssistantChatMessageMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveResponse = resolve;
        }),
    );

    renderAssistant();
    fireEvent.click(screen.getByRole("button", { name: /Start a Conversation/ }));
    fireEvent.change(screen.getByRole("textbox", { name: "Your question" }), {
      target: { value: "What does healthy masculinity mean?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(screen.getByRole("status")).toHaveTextContent("Thinking");

    fireEvent.click(screen.getByRole("button", { name: "Immediate danger?" }));
    expect(
      screen.getByRole("heading", { name: "If someone is in immediate danger" }),
    ).toBeInTheDocument();

    await act(async () => {
      resolveResponse({
        ok: true,
        reply: "This answer should not appear after choosing danger guidance.",
        sources: [],
        showHelpLink: false,
      });
    });
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Start a Conversation",
      }),
    );

    expect(screen.getByRole("log", { name: "Conversation" })).not.toHaveTextContent(
      "This answer should not appear",
    );
  });
});
