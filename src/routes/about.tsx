import { createFileRoute } from "@tanstack/react-router";
import { HelpAside, Closing } from "@/components/editorial";
import { pageHead } from "@/lib/content";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About the Initiative",
      "Why OMWANA OMULENZI exists: education, awareness and safer conversations for boys and communities in Uganda.",
    ),
  component: About,
});
function About() {
  return (
    <>
      <section className="about-hero-banner" aria-label="About the initiative">
        <img
          src="/about-banner.png"
          alt="OMWANA OMULENZI — Unseen, Unheard. Every Child Deserves Safety. Every Boy Deserves a Voice."
          fetchPriority="high"
        />
      </section>
      <div className="container-wide article-layout">
        <article className="article-content">
          <h2>A name that brings boys into the conversation</h2>
          <p>
            OMWANA OMULENZI centres boys and young men aged 18–25. “Unseen, Unheard” speaks to the
            experiences that can remain overlooked when boys are expected to be tough, quiet and
            able to cope alone.
          </p>
          <p>
            This is an educational awareness and community-engagement initiative focused on
            violence, abuse, neglect, exploitation and emotional suppression affecting boys and
            young men in Uganda.
          </p>
          <h2>Why this conversation matters</h2>
          <p>
            Boys and young men can experience physical, sexual and emotional harm. Yet harmful
            expectations about masculinity may discourage them from expressing vulnerability or
            asking for support. Silence does not mean that everything is okay.
          </p>
          <p>
            Our focus on boys and young men aged 18–25 does not diminish the safety of children.
            Every child deserves dignity, protection and care.
          </p>
          <h2>Our purpose</h2>
          <ul>
            <li>Help communities recognise the harm boys and young men may experience.</li>
            <li>Challenge expectations that make it difficult to speak.</li>
            <li>Offer accessible educational resources and practical conversation guides.</li>
            <li>Use carefully labelled fictional stories to encourage understanding.</li>
            <li>Point anyone at risk towards appropriate protection and support.</li>
          </ul>
          <h2>Who this is for</h2>
          <p>
            Our primary audience is boys and young men aged 18–25 in Uganda. Parents, caregivers,
            teachers, mentors, peers, religious and community leaders, child-protection
            organisations and policymakers also have a part to play.
          </p>
          <h2>Care shapes our approach</h2>
          <p>
            We do not ask visitors to recount personal harm, submit identifying information or share
            abuse histories. There are no public comments or unmoderated discussion spaces.
          </p>
          <p>
            Our illustrated stories are fictional or composite educational narratives, not real
            survivor testimony. We avoid graphic imagery and sensational descriptions. Educational
            materials and referral information must receive human safeguarding review before public
            launch.
          </p>
          <h2>What this initiative is—and is not</h2>
          <p>
            OMWANA OMULENZI provides education and awareness. It is not an emergency-response or
            counselling service. It does not investigate reports, manage cases or collect sensitive
            disclosures.
          </p>
        </article>
        <HelpAside />
      </div>
      <Closing />
    </>
  );
}
