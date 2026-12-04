import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Plus,
  ShieldAlert,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { EducationAssistantContext } from "@/components/education-assistant-context";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { sendAssistantChatMessage, type AssistantChatMessage } from "@/lib/assistant-chat";
import type { AssistantResult, AssistantSource } from "@/lib/assistant-chat.server";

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

const conversationStarters = [
  "Why do people say men shouldn't cry?",
  "Can boys experience emotional abuse?",
  "How do I recognise unhealthy behaviour?",
  "How can I support a friend who is struggling?",
  "Why is it difficult for some men to talk about their feelings?",
  "What does healthy masculinity look like?",
];

const welcomeMessage =
  "Hello, welcome.\n\nSometimes it can be difficult to find the right words or understand what we are experiencing.\n\nYou can ask me questions, explore something you have been wondering about, or learn more about topics affecting boys and young men.\n\nThere is no pressure to share personal experiences. We can start wherever you feel comfortable.";

type TopicId = (typeof guidedTopics)[number]["id"];
type GuidedSelection = TopicId | "home" | "urgent";
type Experience = "guided" | "conversation";

type DisplayMessage = AssistantChatMessage & {
  sources?: AssistantSource[];
  showHelpLink?: boolean;
};

function getErrorMessage(result: Extract<AssistantResult, { ok: false }>): string {
  if (result.code === "not_configured") {
    return "The AI connection is not active in this preview yet. Your message was not sent to the AI service. You can still explore the guided topics.";
  }
  if (result.code === "rate_limited") {
    return "The assistant is receiving many requests right now. Please wait a moment before trying again.";
  }
  return "I couldn't get a reply just now. Please try again later. This website does not save conversation history.";
}

export function EducationAssistantProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [experience, setExperience] = useState<Experience>("guided");
  const [selection, setSelection] = useState<GuidedSelection>("home");
  const [messages, setMessages] = useState<DisplayMessage[]>([
    { role: "assistant", content: welcomeMessage },
  ]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestSession = useRef(0);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const selectedTopic = guidedTopics.find((topic) => topic.id === selection);

  const resetConversation = useCallback(() => {
    requestSession.current += 1;
    setMessages([{ role: "assistant", content: welcomeMessage }]);
    setDraft("");
    setPending(false);
    setError(null);
  }, []);

  const startConversation = useCallback(() => {
    resetConversation();
    setSelection("home");
    setExperience("conversation");
    setOpen(true);
  }, [resetConversation]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [experience, messages, pending]);

  function closeAssistant(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetConversation();
      setSelection("home");
      setExperience("guided");
    }
  }

  function beginNewConversation() {
    resetConversation();
  }

  async function sendMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed || pending) return;

    const userMessage: AssistantChatMessage = { role: "user", content: trimmed };
    const nextMessages = [...messages, userMessage];
    const activeSession = requestSession.current;
    setMessages(nextMessages.slice(-40));
    setDraft("");
    setError(null);
    setPending(true);

    const requestMessages = nextMessages
      .filter(
        (message, index) =>
          !(index === 0 && message.role === "assistant" && message.content === welcomeMessage),
      )
      .slice(-12)
      .map(({ role, content: messageContent }) => ({ role, content: messageContent }));

    try {
      const result = await sendAssistantChatMessage({
        data: { messages: requestMessages },
      });
      if (requestSession.current !== activeSession) return;

      if (result.ok) {
        const assistantMessage: DisplayMessage = {
          role: "assistant",
          content: result.reply,
          sources: result.sources,
          showHelpLink: result.showHelpLink,
        };
        setMessages((current) => [...current, assistantMessage].slice(-40));
      } else {
        setError(getErrorMessage(result));
      }
    } catch {
      if (requestSession.current === activeSession) {
        setError("I couldn't reach the assistant just now. Please try again later.");
      }
    } finally {
      if (requestSession.current === activeSession) setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(draft);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void sendMessage(draft);
    }
  }

  function switchToGuidedLearning() {
    setSelection("home");
    setExperience("guided");
  }

  function switchToConversation() {
    setSelection("home");
    setExperience("conversation");
  }

  function showImmediateDanger() {
    requestSession.current += 1;
    setPending(false);
    setDraft("");
    setError(null);
    setExperience("guided");
    setSelection("urgent");
  }

  return (
    <EducationAssistantContext.Provider value={{ startConversation }}>
      {children}
      <Sheet open={open} onOpenChange={closeAssistant}>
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
              <SheetTitle className="assistant-title">
                {experience === "conversation" ? "Let's Talk" : "Learning & Support Guide"}
              </SheetTitle>
              <SheetDescription className="assistant-subtitle">
                {experience === "conversation"
                  ? "A space to ask, learn and explore without judgement."
                  : "Guided learning and reviewed resources"}
              </SheetDescription>
              {experience === "conversation" && (
                <span className="assistant-ai-badge">AI-powered educational assistant</span>
              )}
            </div>
          </SheetHeader>
          <div className="assistant-notice">
            {experience === "conversation" ? (
              <p>
                Messages go to Lovable’s AI Gateway. If AI App context is enabled, prompts and
                replies may be retained for up to 90 days. This website doesn’t save chats. Please
                don’t include identifying details.
              </p>
            ) : (
              <p>
                Educational information only—not counselling, diagnosis, investigation, or emergency
                response. Please don’t share names or personal details. Guided choices are not
                saved.
              </p>
            )}
          </div>

          {experience === "guided" ? (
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
                  <div
                    className="assistant-topics"
                    role="group"
                    aria-label="Guided learning topics"
                  >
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
                  <Button
                    className="assistant-back"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelection("home")}
                  >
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
                    onClick={() => closeAssistant(false)}
                  >
                    Read the learning resource
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </section>
              )}
              {selection === "urgent" && (
                <section
                  className="assistant-urgent"
                  aria-live="polite"
                  aria-labelledby="urgent-title"
                >
                  <Button
                    className="assistant-back"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelection("home")}
                  >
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
                    If you can, move to a safer place and tell a trusted adult or contact
                    appropriate local emergency or child-protection authorities. Do not confront
                    someone who may cause harm.
                  </p>
                  <p>
                    If this concerns a child in Uganda, Sauti 116 is the national child helpline. It
                    is a child-protection service, not a general crisis line for adults.
                  </p>
                  <Link
                    className="assistant-resource-link"
                    to="/help"
                    onClick={() => closeAssistant(false)}
                  >
                    View verified support information
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </section>
              )}
            </div>
          ) : (
            <div className="assistant-conversation">
              <div
                className="assistant-messages"
                role="log"
                aria-label="Conversation"
                aria-live="polite"
                aria-relevant="additions text"
              >
                {messages.map((message, index) => (
                  <article
                    className={`assistant-message assistant-message-${message.role}`}
                    key={`${index}-${message.role}`}
                  >
                    <p className="assistant-message-label">
                      {message.role === "user" ? "You" : "AI learning guide"}
                    </p>
                    <p className="assistant-message-body">{message.content}</p>
                    {(message.sources?.length || message.showHelpLink) && (
                      <div className="assistant-message-links">
                        {message.sources?.map((source) => (
                          <Link
                            key={source.slug}
                            to="/learn/$slug"
                            params={{ slug: source.slug }}
                            onClick={() => closeAssistant(false)}
                          >
                            {source.title}
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </Link>
                        ))}
                        {message.showHelpLink && (
                          <Link to="/help" onClick={() => closeAssistant(false)}>
                            Verified support information
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    )}
                  </article>
                ))}
                {pending && (
                  <div className="assistant-typing" role="status">
                    <span className="assistant-message-label">AI learning guide</span>
                    <span>Thinking…</span>
                  </div>
                )}
                <div ref={messageEndRef} />
              </div>
              {messages.length === 1 && (
                <div className="assistant-starters" aria-label="Suggested questions">
                  <p className="assistant-kicker">A few ways to begin</p>
                  {conversationStarters.map((starter) => (
                    <button
                      className="assistant-suggestion"
                      key={starter}
                      type="button"
                      onClick={() => setDraft(starter)}
                    >
                      {starter}
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
              {error && (
                <p className="assistant-error" role="alert">
                  {error}
                </p>
              )}
              <form className="assistant-composer" onSubmit={handleSubmit}>
                <label className="sr-only" htmlFor="assistant-message-input">
                  Your question
                </label>
                <textarea
                  id="assistant-message-input"
                  value={draft}
                  maxLength={1500}
                  rows={2}
                  placeholder="Ask a question…"
                  onChange={(event) => setDraft(event.currentTarget.value)}
                  onKeyDown={handleInputKeyDown}
                  disabled={pending}
                />
                <div className="assistant-composer-footer">
                  <span>Enter to send · Shift + Enter for a new line</span>
                  <Button
                    className="assistant-send"
                    variant="campaign"
                    size="icon"
                    type="submit"
                    aria-label="Send message"
                    disabled={pending || !draft.trim()}
                  >
                    <ArrowUp size={18} aria-hidden="true" />
                  </Button>
                </div>
              </form>
            </div>
          )}

          <div className="assistant-footer">
            <Button
              className="assistant-urgent-button"
              variant={selection === "urgent" ? "campaign" : "outline"}
              onClick={showImmediateDanger}
            >
              <ShieldAlert size={17} aria-hidden="true" />
              Immediate danger?
            </Button>
            {experience === "conversation" ? (
              <div className="assistant-footer-actions">
                <Button
                  className="assistant-reset"
                  variant="ghost"
                  size="sm"
                  onClick={beginNewConversation}
                  disabled={pending}
                >
                  <Plus size={15} aria-hidden="true" />
                  New conversation
                </Button>
                <Button
                  className="assistant-reset"
                  variant="ghost"
                  size="sm"
                  onClick={switchToGuidedLearning}
                >
                  <BookOpen size={15} aria-hidden="true" />
                  Guided Learning
                </Button>
              </div>
            ) : (
              <div className="assistant-footer-actions">
                {selection !== "home" && (
                  <Button
                    className="assistant-reset"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelection("home")}
                  >
                    Start over
                  </Button>
                )}
                <Button
                  className="assistant-reset"
                  variant="ghost"
                  size="sm"
                  onClick={switchToConversation}
                >
                  Start a Conversation
                  <ArrowRight size={15} aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </EducationAssistantContext.Provider>
  );
}
