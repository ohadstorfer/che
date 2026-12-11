// Pancho tier lists. Each item: Pancho introduces it (talk-calm), then reacts (pose)
// while the tile drops into its row. Poses are the Higgsfield clips in public/pancho/t1
// (talk-excited left out on purpose). `icon` is an emoji, or `img` a file under public/.
export const TIERS = [
  {
    id: 'tier-01-learn-in-argentina',
    hook: 'Ranking every way to learn Spanish if you live in Argentina 🇦🇷',
    items: [
      {label: 'Duolingo', icon: '🦉', tier: 'D', intro: 'Duolingo?', pose: 'nod-yes', punch: 'Not Argentine. But daily practice keeps you going and motivated.'},
      {label: 'Translate', icon: '📱', tier: 'C', intro: 'Google Translate?', pose: 'think', punch: 'A lifesaver at the kiosco. Just not for slang.'},
      {label: 'Teachers', icon: '👩‍🏫', tier: 'A', intro: 'A real teacher?', pose: 'thumbs-up', punch: 'So helpful. Ask for an Argentine one.'},
      {label: 'Netflix AR', icon: '🍿', tier: 'A', intro: 'Argentine shows on Netflix?', pose: 'celebrate', punch: 'Buenísimo. Real accents, real slang.'},
      {label: 'Olga & Luzu', icon: '🎙️', tier: 'A', intro: 'Streams like Olga and Luzu?', pose: 'laugh', punch: 'Pure porteño. Hard at first, then you’re hooked.'},
      {label: 'Locals', icon: '🧉', tier: 'S', intro: 'Talking with locals?', pose: 'clap', punch: 'The best. Argentines love to help, che.'},
      {label: 'Posta', img: 'ugc/icon-manteca.png', tier: 'S', intro: 'And Posta?', pose: 'celebrate', punch: 'Made for Argentine Spanish. Vos, che, all of it.'},
    ],

    endTitle: 'There’s an app for learning *Argentinian Spanish!*',
  },
];
