// "Story" reels: a short tale told over one cartoon picture per scene, a narrator voice and phrase captions.
// Each scene: img (public/story/<id>/<img>.jpg), prompt (what the picture shows) and lines spoken in order
// (en = narrator, es = a Spanish line, shown in yellow). Pictures: node story-make.mjs <id> images; voice: … voice.
export const STYLE = 'Hand-drawn cartoon illustration in a storybook comic style: thick black ink outlines, warm flat colors with a soft paper texture, '
  + 'simple characters with round heads, small dot eyes, expressive eyebrows and thin stick arms and legs, detailed but simple backgrounds. '
  + 'Vertical 9:16 picture. No text, no letters, no speech bubbles anywhere in the picture.';

export const STORIES = [
  {
    id: 'story-ruso-ba',
    cast: 'Dmitri: a tall young Russian man, pale skin, short blond hair, light stubble, always wearing a grey fur ushanka hat and a thick dark green winter coat.',
    scenes: [
      {img: 'arrive', prompt: 'Dmitri stands with a big suitcase in the middle of sunny Avenida 9 de Julio in Buenos Aires, the Obelisco behind him, sweating in his winter coat, smiling hopefully. Hot summer day.',
        lines: [{en: 'Meet Dmitri.'}, {en: 'He just moved from Moscow to Buenos Aires.'}]},
      {img: 'study', prompt: 'Flashback: Dmitri at a small desk in a snowy Moscow apartment at night, a lamp on, a thick Spanish textbook and a flag of Spain pinned on the wall, snow outside the window, very focused.',
        lines: [{en: 'He studied Spanish for two whole years.'}]},
      {img: 'neighbor', prompt: 'At the door of a Buenos Aires apartment building, a friendly Argentine neighbor with curly dark hair, a mate gourd in one hand, greets Dmitri with a big wave. Dmitri holds his suitcase, polite smile.',
        lines: [{en: 'On day one, his neighbor said:'}, {es: 'Che, ¿todo bien? ¿Qué onda?'}]},
      {img: 'confused', prompt: 'Close-up of Dmitri totally confused, sweat drops, big question marks floating around his head, the neighbor still smiling in the background.',
        lines: [{en: 'Dmitri understood nothing.'}]},
      {img: 'mate', prompt: 'A group of Argentine friends sitting in a circle in a sunny park in Palermo, passing a mate gourd. Dmitri holds the mate, smiles and nods politely while the others look at each other, surprised.',
        lines: [{en: 'Then they passed him a mate.'}, {en: 'He said'}, {es: 'gracias.'}]},
      {img: 'skipped', prompt: 'Same park circle: the friends keep passing the mate to each other, skipping Dmitri, who sits alone with empty hands, sad and confused, a little sweat drop.',
        lines: [{en: 'In Argentina, that means "I\'m done."'}, {en: 'He never got another one.'}]},
      {img: 'local', prompt: 'Six months later: Dmitri, now in a light shirt but still wearing the ushanka hat, laughs with the Argentine friends at an asado, holding a mate proudly, everyone happy, warm sunset light.',
        lines: [{en: 'Six months later, he speaks like a local.'}, {es: '¡Dale, che!'}, {en: 'Learn the Spanish they really speak, with Posta.'}]},
    ],
  },
];
