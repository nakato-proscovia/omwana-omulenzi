import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Closing, FeaturedStoryCarousel, ResourceList } from "@/components/editorial";
import { audiences, pageHead } from "@/lib/content";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Every Boy Deserves a Voice",
      "An educational initiative creating safer, more supportive communities for boys in Uganda. Explore resources, fictional stories and pathways to help.",
    ),
  component: Home,
});
function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-panel">
          <div className="hero-content reveal">
            <h1>
              Every Boy
              <br />
              <span className="hero-outline">Deserves</span>
              <br />
              <span>a Voice.</span>
            </h1>
            <p className="hero-copy">
              Silence does not build strength; it hides harm. Focused on boys and young men aged
              18–25 in Uganda, we create communities where they feel safe, heard and supported.
            </p>
            <div className="hero-actions">
              <Button asChild variant="help" size="lg">
                <Link to="/learn">
                  Explore & Learn <ArrowUpRight />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="hero-secondary">
                <Link to="/stories">
                  Discover Our Stories <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <img
            className="hero-art"
            src="/hero.png"
            alt="Young Ugandan men together outdoors, representing the boys and young men supported by OMWANA OMULENZI."
            fetchPriority="high"
          />
          <span className="hero-image-note">A space to be seen. A voice that matters.</span>
        </div>
      </section>
      <section className="section reality-section" aria-labelledby="unseen-reality-title">
        <div className="container-wide">
          <div className="reality-dashboard">
            <div className="reality-heading">
              <div className="eyebrow text-primary">The unseen reality</div>
              <h2 id="unseen-reality-title" className="section-title">
                Behind the silence,
                <br />
                <em>there is a story.</em>
              </h2>
              <p className="section-intro">
                Violence does not only affect girls. Boys experience harm too—but expectations about
                strength and masculinity can make it harder to speak or seek support.
              </p>
              <Link className="text-link mt-6" to="/about">
                Understand the issue <ArrowUpRight size={17} />
              </Link>
            </div>
            <div className="stats">
              <article className="stat">
                <div className="stat-meta">
                  <span>Physical violence</span>
                  <span className="stat-index" aria-hidden="true">
                    01
                  </span>
                </div>
                <h3 className="stat-number">68%</h3>
                <p>of males aged 18–24 reported physical violence during childhood.</p>
              </article>
              <article className="stat">
                <div className="stat-meta">
                  <span>Sexual violence</span>
                  <span className="stat-index" aria-hidden="true">
                    02
                  </span>
                </div>
                <h3 className="stat-number">17%</h3>
                <p>of males aged 18–24 reported sexual violence during childhood.</p>
              </article>
              <article className="stat">
                <div className="stat-meta">
                  <span>What silence can hide</span>
                  <span className="stat-index" aria-hidden="true">
                    03
                  </span>
                </div>
                <h3 className="stat-number small">
                  Too often,
                  <br />
                  unspoken.
                </h3>
                <p>
                  Harmful expectations can make asking for help feel difficult. No boy should have
                  to face harm alone.
                </p>
              </article>
              <article className="stat">
                <div className="stat-meta">
                  <span>A reminder</span>
                  <span className="stat-index" aria-hidden="true">
                    04
                  </span>
                </div>
                <h3 className="stat-number small">
                  Every boy
                  <br />
                  matters.
                </h3>
                <p>
                  Safety and care are not things a child needs to earn. They are things every child
                  deserves.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>
      <section className="section silence-section">
        <div className="container-wide silence-grid">
          <div>
            <div className="eyebrow mb-8">Understanding the silence</div>
            <div className="silence-quote">
              “Omusajja
              <br />
              takaaba.”<span>“A man does not cry.”</span>
            </div>
            <div className="quote-note">
              A familiar phrase. A heavy expectation.
              <br />
              But who listens when a boy needs to speak?
            </div>
          </div>
          <div>
            <h2 className="section-title">
              Being strong shouldn’t
              <br />
              mean being silent.
            </h2>
            <p>
              Boys are often taught to hide fear, sadness and pain. But feelings are not a
              weakness—and asking for help is not a failure.
            </p>
            <p>
              We can replace silence with care. “Be a man” with “I’m listening.” And judgement with
              a safe space to be heard.
            </p>
            <Button asChild variant="help" size="lg" className="mt-5">
              <Link to="/learn/$slug" params={{ slug: "masculinity-myths" }}>
                Rethink the myths <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="section values-section">
        <div className="container-wide">
          <div className="eyebrow">What boys deserve</div>
          <h2 className="section-title">Not a privilege. A promise.</h2>
          <div className="values">
            {["Safety", "Dignity", "Room to feel", "Protection", "To be heard", "Support"].map(
              (v) => (
                <span className="value" key={v}>
                  {v}
                </span>
              ),
            )}
          </div>
        </div>
      </section>
      <section className="section story-feature-section">
        <div className="container-wide">
          <div className="section-heading">
            <div>
              <div className="eyebrow text-primary">Stories that help us understand</div>
              <h2 className="section-title">
                Different stories.
                <br />
                <em>Shared humanity.</em>
              </h2>
            </div>
            <Link className="text-link" to="/stories">
              Explore all stories <ArrowUpRight size={17} />
            </Link>
          </div>
          <FeaturedStoryCarousel />
        </div>
      </section>
      <section className="section resources-section">
        <div className="container-wide">
          <div className="learning-section-heading">
            <div>
              <div className="eyebrow text-primary">Small steps. Meaningful change.</div>
              <h2 className="section-title">
                Learn something.
                <br />
                Start a conversation.
              </h2>
            </div>
          </div>
          <div className="learning-feature-layout">
            <Link to="/learn" className="learning-image-card">
              <img
                src="/hero.png"
                alt="Young Ugandan men together outdoors, representing the community behind these learning resources."
                loading="lazy"
              />
              <span className="learning-image-caption">
                <strong>All learning resources</strong>
                <span aria-hidden="true">
                  <ArrowUpRight size={19} />
                </span>
              </span>
            </Link>
            <ResourceList />
          </div>
        </div>
      </section>
      <section className="section community-section" aria-labelledby="community-heading">
        <div className="container-wide">
          <div className="community-panel community-grid">
            <div>
              <div className="eyebrow text-primary">It takes all of us</div>
              <h2 id="community-heading" className="section-title">
                Safer communities
                <br />
                <em>start with us.</em>
              </h2>
              <p className="section-intro">
                At home, in school, on the playing field—every caring conversation can make a
                difference. Find practical ways to listen, support and protect.
              </p>
            </div>
            <div className="audience-steps">
              {audiences.map((audience, index) => (
                <Link className="audience-step" to="/communities" key={audience.id}>
                  <span className="audience-step-copy">
                    <strong>{audience.label}</strong>
                    <small>{audience.intro}</small>
                  </span>
                  <ArrowUpRight className="audience-step-icon" size={18} aria-hidden="true" />
                  <span className="audience-step-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
      <Closing />
    </>
  );
}
