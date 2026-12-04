import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { PageOpening, Closing } from "@/components/editorial";
import { Button } from "@/components/ui/button";
import { audiences, pageHead } from "@/lib/content";

export const Route = createFileRoute("/communities")({
  head: () =>
    pageHead(
      "For Communities",
      "Practical conversation guides for parents, teachers, youth mentors, community leaders and peers supporting boys in Uganda.",
    ),
  component: Communities,
});

function Communities() {
  const [selected, setSelected] = useState("parents");
  const audience = audiences.find((item) => item.id === selected) ?? audiences[0];

  if (!audience) return null;

  return (
    <>
      <PageOpening eyebrow="For communities" title="Care is something we practise.">
        Safer homes, schools and communities begin with people willing to listen. Find a
        conversation guide for the role you play in a boy’s life.
      </PageOpening>
      <section className="section">
        <div className="container-wide community-page-content">
          <div className="community-step-column">
            <div className="eyebrow text-primary">Choose your community role</div>
            <div className="audience-steps" role="group" aria-label="Choose your community role">
              {audiences.map((item, index) => (
                <Button
                  key={item.id}
                  className="audience-step community-step"
                  variant={selected === item.id ? "campaign" : "ghost"}
                  aria-pressed={selected === item.id}
                  size="lg"
                  onClick={() => setSelected(item.id)}
                >
                  <span className="audience-step-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="audience-step-copy">
                    <strong>{item.label}</strong>
                  </span>
                  <ArrowUpRight className="audience-step-icon" size={18} aria-hidden="true" />
                </Button>
              ))}
            </div>
          </div>
          <div className="guide-panel community-guide" aria-live="polite">
            <div className="eyebrow text-primary mb-5">Your conversation guide</div>
            <h2>{audience.label}</h2>
            <p>{audience.intro}</p>
            <details open key={`${selected}-questions`}>
              <summary>Begin with a caring question</summary>
              <ul className="py-4 pl-6 list-disc space-y-4 text-sm">
                {audience.questions.map((question) => (
                  <li key={question}>“{question}”</li>
                ))}
              </ul>
              <p>
                Use these prompts for general conversation. Do not ask a child to disclose personal
                harm in a group.
              </p>
            </details>
            <details key={`${selected}-actions`}>
              <summary>Put support into practice</summary>
              <ul className="py-4 pl-6 list-disc space-y-4 text-sm">
                {audience.actions.map((action) => (
                  <li key={action}>{action}</li>
                ))}
              </ul>
            </details>
            <details key={`${selected}-listen`}>
              <summary>If a child tells you about harm</summary>
              <p>
                Listen without judgement, thank them for telling you and reassure them that the harm
                is not their fault. Do not investigate, ask leading questions or promise secrecy.
                Explain that appropriate adults or professionals may need to help keep them safe.
              </p>
              <Link
                className="text-link mt-4"
                to="/learn/$slug"
                params={{ slug: "responding-to-disclosures" }}
              >
                Read the disclosure guide <ArrowUpRight size={16} />
              </Link>
            </details>
            <details key={`${selected}-refer`}>
              <summary>When to seek further support</summary>
              <p>
                When a child may be at risk, seek appropriate child-protection guidance. If there is
                immediate danger, seek immediate help from local emergency or child-protection
                authorities. Sauti 116 can provide child-protection support and guidance in Uganda.
              </p>
              <Button variant="campaign" size="lg" asChild>
                <Link to="/help">
                  Find support <ArrowUpRight />
                </Link>
              </Button>
            </details>
          </div>
        </div>
      </section>
      <Closing />
    </>
  );
}
