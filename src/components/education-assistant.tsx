import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, ShieldAlert } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const guidedTopics = [
  {
    id: "recognising-abuse",
    label: "Understand types of harm",
    description: "Learn what abuse, neglect, and exploitation can look like.",
    slug: "recognising-abuse",
    response:
      "Harm can be physical, emotional, sexual, or involve neglect and exploitation. A child is never responsible for someone choosing to harm them.",
  },
  {
    id: "masculinity-myths",
    label: "Feelings and masculinity",
    description: "Explore kinder alternatives to pressure to stay silent.",
    slug: "masculinity-myths",
    response:
      "Being a boy does not mean hiding feelings. Care, kindness, and asking for support are strengths, not failures.",
  },
  {
    id: "emotional-expression",
    label: "Emotional wellbeing",
    description: "Find gentle ways to name feelings and seek support.",
    slug: "emotional-expression",
    response:
      "There is no single right way to express a feeling. Talking with someone safe can be a helpful first step; you do not need to explain everything at once.",
  },
  {
    id: "safe-peer-support",
    label: "Support a friend",
    description: "Learn how to listen without judgement or taking on more than you can.",
    slug: "safe-peer-support",
    response:
      "Listen without pressing for details, take your friend seriously, and encourage them to speak with a trusted adult. You do not have to investigate or solve the situation yourself.",
  },
  {
    id: "where-to-seek-help",
    label: "Find support",
    description: "See the site’s support guidance and verified information.",
    slug: "where-to-seek-help",
    response:
      "A safe next step can be speaking with a trusted adult who is not involved in the harm. Our support page explains more about available guidance in Uganda.",
  },
] as const;

type TopicId = (typeof guidedTopics)[number]["id"];

export function EducationAssistant() {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<TopicId | "home" | "urgent">("home");
  const selectedTopic = guidedTopics.find((topic) => topic.id === selection);

  function closeAssistant() {
    setOpen(false);
  }

  function resetAssistant() {
    setSelection("home");
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) resetAssistant();
      }}
    >
      <SheetTrigger asChild>
        <Button className="assistant-launcher" variant="help" size="lg">
          <img className="assistant-logo" src="/logo.png" alt="" />
          <span>Learning guide</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="assistant-sheet">
        <SheetHeader className="assistant-header">
          <span className="assistant-mark" aria-hidden="true">
            <img className="assistant-logo" src="/logo.png" alt="" />
          </span>
          <div>
            <SheetTitle className="assistant-title">Learning &amp; Support Guide</SheetTitle>
            <SheetDescription className="assistant-subtitle">
              Guided preview · AI chat is not active
            </SheetDescription>
          </div>
        </SheetHeader>
        <div className="assistant-notice">
          Educational information only—not counselling, diagnosis, investigation, or emergency
          response. Please don’t share names or personal details. This guided preview does not save
          your choices.
        </div>
        <div className="assistant-content">
          {selection === "home" && (
            <section aria-labelledby="assistant-welcome-title">
              <p className="assistant-kicker">Every Boy Deserves a Voice</p>
              <h2 id="assistant-welcome-title" className="assistant-welcome">
                What would you like to explore?
              </h2>
              <p className="assistant-intro">
                Choose a topic to see a short guide and a link to reviewed learning resources.
              </p>
              <div className="assistant-topics" role="group" aria-label="Guided learning topics">
                {guidedTopics.map((topic) => (
                  <Button
                    key={topic.id}
                    className="assistant-topic"
                    variant="outline"
                    onClick={() => setSelection(topic.id)}
                  >
                    <span>
                      <strong>{topic.label}</strong>
                      <small>{topic.description}</small>
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Button>
                ))}
              </div>
            </section>
          )}
          {selectedTopic && (
            <section aria-live="polite" aria-labelledby="assistant-response-title">
              <Button className="assistant-back" variant="ghost" size="sm" onClick={resetAssistant}>
                <ArrowLeft size={15} aria-hidden="true" />
                All topics
              </Button>
              <p className="assistant-kicker">A place to begin</p>
              <h2 id="assistant-response-title" className="assistant-welcome">
                {selectedTopic.label}
              </h2>
              <p className="assistant-response">{selectedTopic.response}</p>
              <Link
                className="assistant-resource-link"
                to="/learn/$slug"
                params={{ slug: selectedTopic.slug }}
                onClick={closeAssistant}
              >
                Read the learning resource
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </section>
          )}
          {selection === "urgent" && (
            <section className="assistant-urgent" aria-live="polite" aria-labelledby="urgent-title">
              <Button className="assistant-back" variant="ghost" size="sm" onClick={resetAssistant}>
                <ArrowLeft size={15} aria-hidden="true" />
                All topics
              </Button>
              <span className="assistant-urgent-icon" aria-hidden="true">
                <ShieldAlert size={22} />
              </span>
              <h2 id="urgent-title" className="assistant-welcome">
                If someone is in immediate danger
              </h2>
              <p>
                If you can, move to a safer place and tell a trusted adult or contact appropriate
                local emergency or child-protection authorities. Do not confront someone who may
                cause harm.
              </p>
              <p>
                If this concerns a child in Uganda, Sauti 116 is the national child helpline. It is
                a child-protection service, not a general crisis line for adults.
              </p>
              <Link className="assistant-resource-link" to="/help" onClick={closeAssistant}>
                View verified support information
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </section>
          )}
        </div>
        <div className="assistant-footer">
          <Button
            className="assistant-urgent-button"
            variant={selection === "urgent" ? "campaign" : "outline"}
            onClick={() => setSelection("urgent")}
          >
            <ShieldAlert size={17} aria-hidden="true" />
            Immediate danger?
          </Button>
          {selection !== "home" && (
            <Button className="assistant-reset" variant="ghost" size="sm" onClick={resetAssistant}>
              Start over
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
