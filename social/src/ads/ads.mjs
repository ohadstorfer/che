// Static image ads, 1080×1350 (4:5). Five formats copied from a "S-tier ads" round-up:
// 0-star review, Instagram story reply, iPhone Notes breakup, "5 reasons why" table, before/after meme.
// Render: node render-ads.mjs [id-prefix …] -> out/ads/<id>.png
// No competitor app is named anywhere (user rule); the review is a fictional suegra, said so on the card.
export const ADS = [
  {
    id: 'ad-01-zero-star',
    kind: 'review',
    photo: 'ads/cafe.png',
    name: 'Mónica',
    who: 'his Argentine mom',
    stars: 1,
    text: 'Absolute disaster, unfortunately 😤 My son’s gringa girlfriend used to smile and nod at every asado. Then she found this app. Now she understands EVERYTHING. Yesterday she answered me in vos… in front of the whole family. One star. Thanks a lot, Posta.',
    note: 'A fictional suegra. A very real problem.',
  },
  {
    id: 'ad-02-story',
    kind: 'story',
    photo: 'ads/plaza-mate.png',
    question: 'How do I survive my first asado with his family?',
    answer: 'Start with this.',
    screen: 'store/screen-04.png',
  },
  {
    id: 'ad-03-notes',
    kind: 'notes',
    title: 'It’s over between us. Seriously.',
    paras: [
      'Dear textbook Spanish,',
      'For three years I conjugated “tú tienes” and “vosotros tenéis” exactly like you told me to.',
      'Then I landed in Buenos Aires. Nobody says any of it. Everyone says “vos tenés”, “che” and “dale”, and they talk twice as fast as your audio.',
      'I deserve better. My brain is tired and my boyfriend’s family thinks I’m shy.',
      '**I’ve found Posta. It teaches the Spanish Argentines actually speak: vos, the slang, the real accent. I even practice calls with a capybara before the asado.**',
      'I wish you well. Please don’t text me. Actually, you can’t. You’d write “tú”.',
    ],
  },
  {
    id: 'ad-04-reasons',
    kind: 'reasons',
    photo: 'ads/caminito.png',
    us: 'Posta',
    them: 'Generic Spanish apps',
    rows: [
      'Teaches “vos”, like Argentines talk',
      'Argentine slang: che, dale, boludo',
      'Real porteño voices',
      'Practice calls with Pancho',
      'Culture: mate, asado, fútbol',
    ],
  },
  {
    id: 'ad-05-meme',
    kind: 'meme',
    left: {head: 'Generic Spanish app', img: 'pancho/sideeye.png', label: 'Me before Posta:', points: ['Says “tú tienes”', 'Lost at “che”', 'Smiles and nods']},
    right: {head: 'Posta', img: 'pancho/laughing-hard.png', label: 'Me after Posta:', points: ['“Vos tenés”', 'Gets every joke', 'Asks for more vacío']},
  },
];
