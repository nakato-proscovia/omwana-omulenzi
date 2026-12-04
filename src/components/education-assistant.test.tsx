import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { EducationAssistant } from "@/components/education-assistant";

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

function renderAssistant() {
  return render(<EducationAssistant />);
}

describe("Education assistant preview", () => {
  it("opens with privacy guidance and guided topics, without a text input", () => {
    renderAssistant();

    const launcher = screen.getByRole("button", { name: "Learning guide" });
    expect(launcher.querySelector(".assistant-logo")).toHaveAttribute("src", "/logo.png");
    fireEvent.click(launcher);

    expect(screen.getByRole("dialog")).toHaveTextContent("AI chat is not active");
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
});
