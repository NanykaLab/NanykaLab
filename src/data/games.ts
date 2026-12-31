import type { ImageMetadata } from 'astro';
import hearthold from '../assets/games/hearthold.jpg';
import saigonCartClash from '../assets/games/saigon-cart-clash.png';
import islandTycoon from '../assets/games/island-tycoon.jpg';

export interface Game {
  id: string;
  title: string;
  /** One sentence for the grid. */
  line: string;
  status: string;
  image: ImageMetadata;
  alt: string;
  links?: { label: string; href: string; icon: 'apple' | 'google' | 'play' }[];
  /** Words for the opening. Only the three games shown there need them. */
  stop?: string;
}

/** To add a game: drop its art in src/assets/games and add an entry here. */
export const games: Game[] = [
  {
    id: 'hearthold',
    title: 'Hearthold',
    line: 'Tower defence with robots. Build your town, survive the night and raid rival streets.',
    status: 'Out now, free to play',
    image: hearthold,
    alt: 'Hearthold: a masked Keeper and a crew of small robots run from a giant purple Hollow',
    links: [
      { label: 'App Store', href: 'https://apps.apple.com/app/id6832479390', icon: 'apple' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.nanykalab.hearthold', icon: 'google' },
    ],
    stop: 'The lights went out and the Hollows came with the dark. Lead your robots, raise your turrets and hold your street until morning.',
  },
  {
    id: 'saigon-cart-clash',
    title: 'Saigon Cart Clash',
    line: 'Two street vendors fight across the market. Merge your goods, then throw them.',
    status: 'Playable now in your browser',
    image: saigonCartClash,
    alt: 'Saigon Cart Clash: a fruit seller in a conical hat and a coffee seller in a cap square up beside their carts',
    links: [{ label: 'Play now', href: '/play/saigon-cart-clash/', icon: 'play' }],
    stop: 'Two street vendors, one market alley. Merge your goods, throw them at the rival cart, and take on a friend online.',
  },
  {
    id: 'island-tycoon',
    title: 'Island Tycoon',
    line: 'Raise land from the sea and build a street people want to live on.',
    status: 'Coming soon to PC and Mac',
    image: islandTycoon,
    alt: 'Island Tycoon: an island town with purple roofs, fields, a fountain and a pier, seen from above',
    stop: 'You land with a tent, a boat and 60 coins. Raise land from the sea, lay a road and build a street worth living on.',
  },
];
