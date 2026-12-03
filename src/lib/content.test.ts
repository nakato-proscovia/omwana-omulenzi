import { describe, expect, it } from 'vitest';
import { sauti, storyDisclosure, stories, resources } from './content';
describe('Safeguarding rules', () => {
 it('keeps fictional stories fictional', () => { expect(storyDisclosure.fictional).toBe(true); expect(stories).toHaveLength(4); });
 it('does not collect sensitive disclosures', () => { expect(storyDisclosure.collectsDisclosures).toBe(false); });
 it('does not allow public comments on stories', () => { expect(storyDisclosure.commentsEnabled).toBe(false); });
 it('provides the requested six educational topics', () => { expect(resources).toHaveLength(6); expect(new Set(resources.map(r => r.slug)).size).toBe(6); });
 it('uses Uganda child helpline 116', () => { expect(sauti.number).toBe('116'); });
 it('identifies the official service as toll-free', () => { expect(sauti.tollFree).toBe(true); });
 it('identifies official 24/7 operating arrangements', () => { expect(sauti.hours).toBe('24/7'); });
 it('has valid related support resources for all educational content', () => { for (const item of [...resources,...stories]) expect(resources.some(r => r.slug === item.related)).toBe(true); });
});
