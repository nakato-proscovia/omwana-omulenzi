import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import {
  ArticleSections,
  PageOpening,
  HelpAside,
  StoryArtwork,
  storyImagePaths,
} from "@/components/editorial";
import { pageHead, stories } from "@/lib/content";
export const Route = createFileRoute("/stories/$slug")({
  loader: ({ params }) => {
    const story = stories.find((s) => s.slug === params.slug);
    if (!story) throw notFound();
    return story;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title ?? "Story unavailable",
      loaderData?.intro ?? "This fictional educational story could not be found.",
    ),
  component: Story,
});
function Story() {
  const s = Route.useLoaderData();
  return (
    <>
      <PageOpening eyebrow="Fictional story" title={s.title}>
        {s.intro}
      </PageOpening>
      <div className="container-wide article-layout">
        <article className="article-content">
          <Link to="/stories" className="text-link mb-6">
            <ArrowLeft size={16} />
            All stories
          </Link>
          <StoryArtwork
            className="story-cover"
            src={storyImagePaths[s.imageIndex]}
            alt={`Original fictional illustration for ${s.title}`}
            title={s.title}
          />
          <div className="fiction-note">
            <strong>Fictional story.</strong> Characters and events are invented for learning and
            conversation; this is not a real survivor’s account.
          </div>
          <ArticleSections sections={s.sections} />
          <section className="mt-10 border-t border-border pt-5">
            <div className="eyebrow text-primary">A moment to reflect</div>
            <h2>What can we take from this?</h2>
            <p>{s.reflection}</p>
            <p>
              You do not need to share your own experiences here. If this story brings up worries
              about your safety or someone else’s, speak with a safe, trusted adult or explore the
              Need Help? page.
            </p>
          </section>
        </article>
        <HelpAside related={s.related} />
      </div>
    </>
  );
}
