export interface SponsoredContent {
  id: string;
  title: string;
  description: string;
  link: string;
  tags: string[];
}

const APPROVED_CONTENT: SponsoredContent[] = [
  {
    id: '1',
    title: 'FlowState Meditation',
    description: 'A 5-minute reset for high-stress moments.',
    link: 'https://example.com/flowstate',
    tags: ['stressed', 'low-energy', 'evening'],
  },
  {
    id: '2',
    title: 'PureHydrate Bottle',
    description: 'Stay focused with simple hydration tracking.',
    link: 'https://example.com/hydrate',
    tags: ['high-energy', 'tasks-heavy'],
  },
  {
    id: '3',
    title: 'Gravity Weighted Blanket',
    description: 'Reduce cortisol and improve sleep quality.',
    link: 'https://example.com/gravity',
    tags: ['stressed', 'evening', 'low-energy'],
  },
  {
    id: '4',
    title: 'DeepWork Headphones',
    description: 'Block out the noise and find your clarity.',
    link: 'https://example.com/deepwork',
    tags: ['tasks-heavy', 'high-energy'],
  },
  {
    id: '5',
    title: 'Lumina Herbal Tea',
    description: 'Calm your mind after a long brain dump.',
    link: 'https://example.com/lumina',
    tags: ['evening', 'stressed', 'okay'],
  },
];

export const adService = {
  getFilteredContent(contextTags: string[]): SponsoredContent | null {
    if (contextTags.length === 0) {
      // Return a random approved item if no context provided
      return APPROVED_CONTENT[Math.floor(Math.random() * APPROVED_CONTENT.length)];
    }

    // Filter items that match at least one context tag
    const matches = APPROVED_CONTENT.filter((item) =>
      item.tags.some((tag) => contextTags.includes(tag))
    );

    if (matches.length === 0) {
      return APPROVED_CONTENT[Math.floor(Math.random() * APPROVED_CONTENT.length)];
    }

    // Return a random match from the filtered list
    return matches[Math.floor(Math.random() * matches.length)];
  },
};
