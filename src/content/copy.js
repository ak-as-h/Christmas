/**
 * @typedef {Object} ChapterMeta
 * @property {1|2|3|4|5|6|7|8} id
 * @property {string} numeral
 * @property {string} title
 * @property {string} anchor
 */

/**
 * @typedef {Object} AdventSurprise
 * @property {number} day
 * @property {string} motif
 * @property {string} note
 */

export const COPY = {
  siteTitle: 'Midnight at the North Pole',
  wordmark: 'North Pole · Night Post',

  preloader: {
    label: 'LIGHTING THE CANDLES',
  },

  header: {
    soundOnLabel: 'Mute winter soundscape',
    soundOffLabel: 'Enable winter soundscape',
  },

  chapters: [
    { id: 1, numeral: 'I', title: 'The Snow Globe', anchor: 'chapter-globe' },
    { id: 2, numeral: 'II', title: 'The Sleeping Village', anchor: 'chapter-village' },
    { id: 3, numeral: 'III', title: 'Twenty-Four Doors', anchor: 'chapter-advent' },
    { id: 4, numeral: 'IV', title: 'The Workshop', anchor: 'chapter-workshop' },
    { id: 5, numeral: 'V', title: 'The Letter', anchor: 'chapter-letter' },
    { id: 6, numeral: 'VI', title: 'The Sleigh', anchor: 'chapter-sleigh' },
    { id: 7, numeral: 'VII', title: 'The Tree', anchor: 'chapter-tree' },
    { id: 8, numeral: 'VIII', title: 'Midnight Post', anchor: 'chapter-finale' },
  ],

  snowGlobe: {
    kicker: '66°33′ N · MIDNIGHT',
    headlineLines: ['The longest,', 'quietest,', 'brightest night.'],
    scrollCue: 'SCROLL TO FALL IN',
    shakeButton: 'Shake the globe',
    globeAriaLabel: 'Glass snow globe containing a lit winter village. Activate to shake the snow.',
    cursorLabel: 'SHAKE',
  },

  village: {
    heading: 'The Sleeping Village',
    lines: [
      'Every window has a wish behind it.',
      'Every chimney is a door, tonight.',
      'Somebody is still awake.',
    ],
  },

  advent: {
    headingLines: ['Twenty-four', 'small doors.'],
    previewLabel: 'OUTSIDE DECEMBER · PREVIEW MODE ACTIVE',
    /** @param {number} nights */
    lockedTemplate: (nights) =>
      `NOT YET. COME BACK IN ${nights} ${nights === 1 ? 'NIGHT' : 'NIGHTS'}.`,
    cursorLabel: 'OPEN',
    surprises: [
      { day: 1, motif: 'mitten', note: 'One woollen mitten found its match under the radiator.' },
      { day: 2, motif: 'candle', note: 'Beeswax burns slower when nobody is watching the clock.' },
      { day: 3, motif: 'robin', note: 'A winter robin inspected the windowsill and approved.' },
      { day: 4, motif: 'cocoa', note: 'First mug of cinnamon cocoa. Marshmallows optional, recommended.' },
      { day: 5, motif: 'star', note: 'A stray star leaned slightly closer to the eaves.' },
      { day: 6, motif: 'gingerbread', note: 'He escaped the cooling rack. He regrets nothing.' },
      { day: 7, motif: 'bell', note: 'Brass polished to a whisper; rings once for good luck.' },
      { day: 8, motif: 'sled', note: 'Fresh wax on the runners. The hill is waiting.' },
      { day: 9, motif: 'pine', note: 'A cedar bough tucked behind the hall mirror.' },
      { day: 10, motif: 'lantern', note: 'Storm lantern trimmed for the late post.' },
      { day: 11, motif: 'owl', note: 'The barn owl keeps the night shift without complaint.' },
      { day: 12, motif: 'scarf', note: 'Six feet of knitted stripes, mostly straight.' },
      { day: 13, motif: 'snowflake', note: 'No two match, though several tried very hard.' },
      { day: 14, motif: 'letter', note: 'The ink dried silver under a cold window.' },
      { day: 15, motif: 'acorn', note: 'Kept from October. Gold-leafed for the mantelpiece.' },
      { day: 16, motif: 'train', note: 'Tin wheels oiled; the carpet loop is open.' },
      { day: 17, motif: 'moon', note: 'Half-moon tonight—room enough for a sleigh.' },
      { day: 18, motif: 'sock', note: 'Hung by a small brass nail with unreasonable optimism.' },
      { day: 19, motif: 'compass', note: 'Every needle here points homeward.' },
      { day: 20, motif: 'wreath', note: 'Holly leaves sharp enough to keep the frost polite.' },
      { day: 21, motif: 'key', note: 'Opens the attic box where the old glass stars live.' },
      { day: 22, motif: 'chimney', note: 'Swept clean. Soot brushed neatly to the sides.' },
      { day: 23, motif: 'reindeer', note: 'Eight harnesses checked twice. One nose tested bright.' },
      { day: 24, motif: 'crown', note: 'Everything is ready. Leave one lamp in the hall.' },
    ],
  },

  workshop: {
    heading: 'The Workshop',
    kicker: 'NORTH WING · SHIFT 04',
    ledger: [
      { label: 'Toys finished tonight', value: 1204388, kind: 'counter' },
      { label: 'Cocoa consumed', value: 'An alarming amount', kind: 'text' },
      { label: 'Elves on break', value: '0 (allegedly)', kind: 'text' },
    ],
    toys: [
      { id: 'train', name: 'CEDAR LOCOMOTIVE' },
      { id: 'horse', name: 'ROCKING MARE' },
      { id: 'top', name: 'BRASS SPINNING TOP' },
      { id: 'drum', name: 'TIN PARADE DRUM' },
      { id: 'gift', name: 'PARCEL NO. 12' },
    ],
    closingLine: 'Tied with double linen ribbon. Next stop: the post desk.',
  },

  letter: {
    heading: 'The Letter',
    salutation: 'Dear Santa,',
    placeholder: 'Write one true wish, a small thank-you, or a polite reminder...',
    nameLabel: 'Signed',
    namePlaceholder: 'Your name (optional)',
    submitLabel: 'Seal & Send',
    cursorLabel: 'WRITE',
    emptyError: 'Even one word counts.',
    receivedBanner: "Received. Filed under 'Nice'.",
    counterLabel: 'LETTERS SENT FROM THIS DEVICE',
    archiveLabel: 'RECENT SEALED DISPATCHES',
    replies: [
      'A careful note has been added beside the mince pies.',
      'Stamps are drying; the sleigh crew has been briefed.',
      'Filed in the warm drawer, right next to the peppermint tin.',
      'Your handwriting survived the snowstorm remarkably well.',
      'Read aloud by lantern light. Two reindeer nodded.',
      'Marked urgent in gold ink. Expect a quiet landing.',
      'We checked the list twice; your corner looked very tidy.',
      'A spare ribbon was set aside for this exact request.',
      'Logged by the Night Post. No further paperwork required.',
      'Delivered before the ink cooled. Leave the porch light low.',
    ],
  },

  sleigh: {
    heading: 'The Sleigh',
    kicker: 'LATITUDE 66° N · CLEAR SKY',
    caption: 'Right on time.',
  },

  tree: {
    heading: 'The Tree',
    kicker: 'COURTYARD PINE · 00:00',
    lightButton: 'Light the tree',
    litBadge: 'ALL 300 BULBS LIT',
    decoratePrompt: 'Decorate it.',
    decorateHint: 'Choose an ornament, then click the pine branches.',
    hangRandom: 'Hang at random',
    shakeOff: 'Shake it off',
    cursorLight: 'LIGHT',
    cursorHang: 'HANG',
    maxReached: 'Every branch is full (40/40).',
    ornamentNames: {
      ball: 'Glass Bauble',
      bell: 'Brass Bell',
      cane: 'Candy Cane',
      pinecone: 'Gilded Cone',
      star: 'Pocket Star',
    },
  },

  finale: {
    heading: 'Midnight Post',
    signature: 'MADE BY AKASH · NORTH POLE, 2026',
    reduceMotionOn: 'Motion reduced',
    reduceMotionOff: 'Reduce motion',
    webglStatusOk: 'WebGL2 active',
    webglStatusFallback: 'Illustration mode',
  },
};
