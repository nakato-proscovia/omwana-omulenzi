import { createFileRoute } from '@tanstack/react-router';
import { PageOpening, StoryList, Closing } from '@/components/editorial';
import { pageHead } from '@/lib/content';
export const Route = createFileRoute('/stories/')({ head: () => pageHead('Fictional Stories', 'Four original fictional educational stories about listening, care, emotional expression and safe support for boys in Uganda.'), component: Stories });
function Stories() { return <><PageOpening eyebrow="Our story collection" title="A story can open a door.">Small moments. Meaningful conversations. Explore fictional stories that help us think about what it means to listen, care and stand beside a boy.</PageOpening><section className="section"><div className="container-wide"><div className="fiction-note">These illustrated stories are fictional; they are not accounts from real survivors.</div><StoryList/></div></section><Closing/></>; }
