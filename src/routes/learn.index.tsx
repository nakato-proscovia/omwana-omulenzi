import { createFileRoute } from '@tanstack/react-router';
import { PageOpening, ResourceList, Closing } from '@/components/editorial';
import { pageHead } from '@/lib/content';
export const Route = createFileRoute('/learn/')({ head: () => pageHead('Learning Resources', 'Accessible guidance on recognising harm, emotional expression, safe peer support, responding to disclosures and finding help in Uganda.'), component: Learn });
function Learn() { return <><PageOpening eyebrow="Explore & learn" title="Understanding is a beginning.">Clear, practical resources for boys and the people who stand beside them. Learn at your own pace, and take what helps you start a safer conversation.</PageOpening><section className="section resources-section"><div className="container-wide"><ResourceList/></div></section><Closing/></>; }
