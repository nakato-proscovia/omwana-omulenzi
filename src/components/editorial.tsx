import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useEducationAssistant } from "@/components/education-assistant-context";
import { resources, stories, type ContentSection } from "@/lib/content";

export const storyImagePaths = [
  "/the-things-kept.png",
  "/more-than-strong.png",
  "/when-someone-noticed.png",
  "/friend-who-listened.png",
];

export function StoryArtwork({
  src,
  alt,
  title,
  className,
  loading = "eager",
}: {
  src: string | undefined;
  alt: string;
  title: string;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  const [unavailable, setUnavailable] = useState(!src);
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth === 0) {
      setUnavailable(true);
    }
  }, []);

  if (unavailable) {
    return (
      <div
        className={`story-artwork-fallback${className ? ` ${className}` : ""}`}
        role="img"
        aria-label={`${alt}. Illustration unavailable in this preview.`}
      >
        <span>Illustration unavailable in this preview</span>
        <strong>{title}</strong>
      </div>
    );
  }

  return (
    <img
      ref={image}
      className={className}
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setUnavailable(true)}
    />
  );
}

export function PageOpening({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="page-opening">
      <div className="container-wide reveal">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </section>
  );
}

export function ResourceList() {
  return (
    <div className="resource-grid">
      {resources.map((resource, index) => (
        <Link
          className="resource-row"
          to="/learn/$slug"
          params={{ slug: resource.slug }}
          key={resource.slug}
        >
          <span className="resource-number">{String(index + 1).padStart(2, "0")}</span>
          <div>
            <h3>{resource.title}</h3>
            <p>{resource.intro}</p>
          </div>
          <ArrowUpRight size={22} />
        </Link>
      ))}
    </div>
  );
}

export function StoryList() {
  return (
    <div className="story-grid">
      {stories.map((story, index) => (
        <Link
          className="story-item"
          to="/stories/$slug"
          params={{ slug: story.slug }}
          key={story.slug}
        >
          <div className="story-media">
            <StoryArtwork
              src={storyImagePaths[story.imageIndex]}
              alt={`Fictional illustrated scene for ${story.title}`}
              title={story.title}
              loading="lazy"
            />
            <span className="story-sequence" aria-hidden="true">
              0{index + 1}
            </span>
          </div>
          <h3>{story.title}</h3>
          <p>{story.intro}</p>
          <span className="text-link">
            Read the story <ArrowRight size={14} />
          </span>
        </Link>
      ))}
    </div>
  );
}

export function FeaturedStoryCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStory = stories[activeIndex];
  const previousStory = stories[(activeIndex - 1 + stories.length) % stories.length];
  const nextStory = stories[(activeIndex + 1) % stories.length];
  const visibleStories = [
    { story: previousStory, position: "previous" },
    { story: activeStory, position: "active" },
    { story: nextStory, position: "next" },
  ];

  return (
    <div
      className="story-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured stories"
    >
      <div className="story-carousel-stage">
        {visibleStories.map(({ story, position }) => (
          <Link
            key={`${position}-${story.slug}`}
            className={`story-carousel-card story-carousel-card--${position}`}
            to="/stories/$slug"
            params={{ slug: story.slug }}
            aria-label={`Read story: ${story.title}`}
            tabIndex={position === "active" ? 0 : -1}
          >
            <StoryArtwork
              className="story-carousel-artwork"
              src={storyImagePaths[story.imageIndex]}
              alt={`Story cover for ${story.title}`}
              title={story.title}
              loading="lazy"
            />
          </Link>
        ))}
      </div>
      <article className="story-carousel-copy" aria-live="polite" aria-atomic="true">
        <div className="story-carousel-kicker">
          <span>Featured story</span>
          <span>
            {String(activeIndex + 1).padStart(2, "0")} / {String(stories.length).padStart(2, "0")}
          </span>
        </div>
        <h3>{activeStory.title}</h3>
        <p>{activeStory.intro}</p>
        <div className="story-carousel-footer">
          <div className="story-carousel-controls" role="group" aria-label="Choose a story">
            <button
              className="story-carousel-arrow"
              type="button"
              aria-label="Previous story"
              onClick={() =>
                setActiveIndex((index) => (index - 1 + stories.length) % stories.length)
              }
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              className="story-carousel-arrow"
              type="button"
              aria-label="Next story"
              onClick={() => setActiveIndex((index) => (index + 1) % stories.length)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
          <Link
            className="story-carousel-read"
            to="/stories/$slug"
            params={{ slug: activeStory.slug }}
          >
            Read the story <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </article>
    </div>
  );
}

export function ArticleSections({ sections }: { sections: ContentSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.points && (
            <ul>
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}

export function HelpAside({ related }: { related?: string }) {
  const resource = resources.find((item) => item.slug === related);

  return (
    <aside className="article-aside">
      <div className="eyebrow">A safe next step</div>
      <h2 className="mt-4">You deserve support.</h2>
      <p>
        Talk to a safe, trusted adult. If someone is in immediate danger, seek help from appropriate
        local emergency or child-protection authorities.
      </p>
      <Button asChild variant="help" size="lg">
        <Link to="/help">
          Find help <ArrowUpRight />
        </Link>
      </Button>
      {resource && (
        <div className="mt-10">
          <div className="eyebrow">Related reading</div>
          <Link to="/learn/$slug" params={{ slug: resource.slug }} className="text-link mt-5">
            {resource.title} <ArrowRight size={16} />
          </Link>
        </div>
      )}
      <p className="mt-8">You do not need to share personal details on this website.</p>
    </aside>
  );
}

export function Closing() {
  const { startConversation } = useEducationAssistant();

  return (
    <section className="closing">
      <div className="container-wide">
        <div className="eyebrow justify-center mb-5">A conversation can be a beginning</div>
        <h2>Let’s make it easier for every boy to speak, and safer for every boy to be heard.</h2>
        <div className="hero-actions">
          <Button variant="paper" size="lg" onClick={startConversation}>
            Start a Conversation <ArrowUpRight />
          </Button>
          <Button variant="campaign" size="lg" asChild>
            <Link to="/learn">
              Explore Resources <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
