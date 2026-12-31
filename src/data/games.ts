import type { ImageMetadata } from 'astro';
import hearthold from '../assets/games/hearthold.jpg';
import saigonCartClash from '../assets/games/saigon-cart-clash.png';
import islandTycoon from '../assets/games/island-tycoon.jpg';
import prophetix from '../assets/games/prophetix.png';
import jumpeeIsland from '../assets/games/jumpee-island.png';
import legendOfTribes from '../assets/games/legend-of-tribes.png';
import stoneSmash from '../assets/games/stone-smash.png';

export interface Game {
  id: string;
  title: string;
  /** One sentence for the grid. */
  line: string;
  status: string;
  image: ImageMetadata;
  alt: string;
  links?: { label: string; href: string }[];
  /** Large cards sit at the top of the grid. Use landscape art for them, portrait for the rest. */
  large?: boolean;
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
      { label: 'App Store', href: 'https://apps.apple.com/us/app/hearthold/id6832479390' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.nanykalab.hearthold' },
    ],
    large: true,
    stop: 'The lights went out and the Hollows came with the dark. Lead your robots, raise your turrets and hold your street until morning.',
  },
  {
    id: 'saigon-cart-clash',
    title: 'Saigon Cart Clash',
    line: 'Two street vendors fight across the market. Merge your goods, then throw them.',
    status: 'Playable now in your browser',
    image: saigonCartClash,
    alt: 'Saigon Cart Clash: a fruit seller in a conical hat and a coffee seller in a cap square up beside their carts',
    links: [{ label: 'Play now', href: '/play/saigon-cart-clash/' }],
    large: true,
    stop: 'Two street vendors, one market alley. Merge your goods, throw them at the rival cart, and take on a friend online.',
  },
  {
    id: 'island-tycoon',
    title: 'Island Tycoon',
    line: 'Raise land from the sea and build a street people want to live on.',
    status: 'In development for PC and Mac',
    image: islandTycoon,
    alt: 'Island Tycoon: an island town with purple roofs, fields, a fountain and a pier, seen from above',
    large: true,
    stop: 'You land with a tent, a boat and 60 coins. Raise land from the sea, lay a road and build a street worth living on.',
  },
  {
    id: 'prophetix',
    title: 'Prophetix',
    line: 'Will the price go up or down? Trust your sixth sense.',
    status: 'Mobile',
    image: prophetix,
    alt: 'Prophetix: the amber eyes of a black cat in the dark',
  },
  {
    id: 'jumpee-island',
    title: 'Jumpee Island',
    line: 'Turn-based battles that play like chess. Raise your island and guard it from invaders.',
    status: 'Earlier work',
    image: jumpeeIsland,
    alt: 'Jumpee Island: two small knights face a giant shouting cactus',
    links: [{ label: 'Watch the video', href: 'https://youtu.be/9Cml7nT1PkM' }],
  },
  {
    id: 'legend-of-tribes',
    title: 'Legend of Tribes',
    line: 'Lead a small tribe whose people think and plan for themselves.',
    status: 'Earlier work',
    image: legendOfTribes,
    alt: 'Legend of Tribes: low-poly warriors in a wooded camp',
    links: [{ label: 'Watch the trailer', href: 'https://youtu.be/MHIfg0rRk8o' }],
  },
  {
    id: 'stone-smash',
    title: 'Stone Smash Saga',
    line: 'Aim, shoot and shatter elemental stones.',
    status: 'Earlier work',
    image: stoneSmash,
    alt: 'Stone Smash Saga: glowing elemental balls strike a green crystal block on a tray',
    links: [{ label: 'Watch the video', href: 'https://youtu.be/WQcwiJzQTAk' }],
  },
];
