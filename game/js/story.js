// story.js — all game data: scenes, hotspots, items, dialogue, objectives.
// No behaviour lives here; engine.js interprets this data.

export const GAME_TITLE = 'The Velvet Key';
export const GAME_SUBTITLE = 'A Nora Vane Mystery';

export const PREMISE =
  'Greyharbor, 1952. Industrialist Aldous Crane vanished from his locked study last night. ' +
  'His will is missing, and his partner Edwin Marsh stands to inherit everything. ' +
  'Private detective Nora Vane has one night to find the truth.';

export const EPILOGUE =
  'Edwin Marsh was arrested that night, and Mrs. Bell told the police everything. ' +
  'The will stood. Greyharbor\u2019s orphans kept their home \u2014 and Nora Vane kept her fee.';

// ---------------------------------------------------------------- items

export const ITEMS = {
  'brass-key': {
    name: 'Brass Key',
    blurb: 'A small brass key, warm from the coat pocket.',
  },
  'burnt-letter': {
    name: 'Burnt Letter',
    blurb: 'A half-burnt letter, rescued from the fireplace.',
    text: '\u201C\u2026the clock keeps the truth\u2026\u201D \u2014 and a time, half-burnt away: 11:40.',
  },
  'cellar-key': {
    name: 'Cellar Key',
    blurb: 'A heavy iron key, tagged in Crane\u2019s hand: \u201Ccellar\u201D.',
  },
  'combo-note': {
    name: 'Combination Note',
    blurb: 'A slip of paper from the clock\u2019s hidden drawer.',
    text: '\u201CThe year it all began \u2014 1947.\u201D',
  },
  'last-will': {
    name: 'Last Will',
    blurb: 'Crane\u2019s will, sealed in wax.',
    text: '\u201CI, Aldous Crane, leave everything to the Greyharbor Seamen\u2019s Orphanage\u2026\u201D Signed, A. Crane.',
  },
  'silver-locket': {
    name: 'Silver Locket',
    blurb: 'A tarnished silver locket.',
    text: 'Inside: a photograph of Aldous Crane with his late wife, Eleanor.',
  },
};

// ---------------------------------------------------------------- scenes

// Hotspot geometry is in the 1280x800 scene space.
// shape: { kind: 'rect', x, y, w, h } | { kind: 'ellipse', cx, cy, rx, ry }
// walkX: where Nora stands to interact. exit: { scene } for scene changes.
export const SCENES = {
  study: {
    name: 'The Study',
    hotspots: [
      {
        id: 'desk-drawer', label: 'Desk Drawer',
        shape: { kind: 'rect', x: 700, y: 470, w: 190, h: 90 }, walkX: 760,
      },
      {
        id: 'fireplace', label: 'Fireplace',
        shape: { kind: 'rect', x: 60, y: 380, w: 190, h: 210 }, walkX: 190,
      },
      {
        id: 'portrait', label: 'Portrait of Aldous Crane',
        shape: { kind: 'rect', x: 105, y: 120, w: 130, h: 170 }, walkX: 190,
      },
      {
        id: 'bookshelf', label: 'Bookshelf',
        shape: { kind: 'rect', x: 300, y: 130, w: 150, h: 330 }, walkX: 380,
      },
      {
        id: 'mrs-bell', label: 'Mrs. Bell',
        shape: { kind: 'ellipse', cx: 560, cy: 470, rx: 70, ry: 150 }, walkX: 640,
      },
      {
        id: 'door-hallway', label: 'Door to the Hallway', exit: 'hallway',
        shape: { kind: 'rect', x: 560, y: 560, w: 160, h: 240 }, walkX: 640,
      },
    ],
  },
  hallway: {
    name: 'The Hallway',
    hotspots: [
      {
        id: 'coat-stand', label: 'Coat Stand',
        shape: { kind: 'rect', x: 90, y: 300, w: 170, h: 330 }, walkX: 210,
      },
      {
        id: 'grandfather-clock', label: 'Grandfather Clock',
        shape: { kind: 'rect', x: 780, y: 130, w: 170, h: 520 }, walkX: 830,
      },
      {
        id: 'telephone', label: 'Telephone',
        shape: { kind: 'rect', x: 420, y: 330, w: 150, h: 130 }, walkX: 480,
      },
      {
        id: 'cellar-door', label: 'Cellar Door',
        shape: { kind: 'rect', x: 1010, y: 220, w: 170, h: 430 }, walkX: 1060,
      },
      {
        id: 'door-study', label: 'Door to the Study', exit: 'study',
        shape: { kind: 'rect', x: 560, y: 560, w: 160, h: 240 }, walkX: 640,
      },
    ],
  },
  cellar: {
    name: 'The Cellar',
    hotspots: [
      {
        id: 'wall-safe', label: 'Wall Safe',
        shape: { kind: 'rect', x: 520, y: 300, w: 240, h: 220 }, walkX: 640,
      },
      {
        id: 'wine-rack', label: 'Wine Rack',
        shape: { kind: 'rect', x: 80, y: 300, w: 220, h: 300 }, walkX: 220,
      },
      {
        id: 'old-trunk', label: 'Eleanor\u2019s Trunk',
        shape: { kind: 'rect', x: 950, y: 480, w: 230, h: 150 }, walkX: 1000,
      },
      {
        id: 'stairs-up', label: 'Stairs Up', exit: 'hallway',
        shape: { kind: 'rect', x: 1150, y: 300, w: 130, h: 500 }, walkX: 1160,
      },
    ],
  },
};

// ---------------------------------------------------------------- examine texts

export const EXAMINE = {
  'desk-drawer-locked':
    'Locked. The key must be somewhere in the house.',
  'desk-drawer-open':
    'The drawer stands open. Inside: an iron key, and a letter in Crane\u2019s hand.',
  'fireplace':
    'A half-burnt letter in the embers\u2026 \u201Cthe clock keeps the truth\u201D \u2014 and a time: 11:40.',
  'fireplace-empty':
    'Cold ash. Whatever else Crane burned here is gone.',
  'portrait':
    'A portrait of Aldous Crane, painted the year he founded the company \u2014 1947.',
  'bookshelf':
    'Rows of ledgers. One spine reads: \u201CCrane & Marsh, 1947\u201D.',
  'coat-stand':
    'Crane\u2019s coat, still hanging by the door. Something clinks in the pocket.',
  'coat-stand-empty':
    'The coat hangs empty now. Just the smell of rain and pipe smoke.',
  'grandfather-clock':
    'The old clock. Its hands read 8:05 \u2014 wrong. It stopped keeping proper time the night Crane vanished.',
  'telephone-early':
    'No one to call. Not yet.',
  'cellar-door-locked':
    'Locked. The keyhole is old and stiff.',
  'cellar-door-open':
    'The cellar door stands open. Cold air rises from below.',
  'wine-rack':
    'Dusty bottles. One label reads \u201C1947\u201D \u2014 the year it all began.',
  'old-trunk':
    'A trunk of Eleanor Crane\u2019s dresses, carefully folded. Someone loved her very much.',
  'wall-safe':
    'A wall safe, set into the stone. Four brass dials. A small plate reads: \u201CThe year it all began.\u201D',
  'wall-safe-open':
    'The safe hangs open. The will was inside \u2014 and Eleanor\u2019s locket.',
};

// ---------------------------------------------------------------- refusals

export const REFUSALS = {
  generic: 'That won\u2019t help here.',
  'brass-key': 'No keyhole here for a brass key.',
  'burnt-letter': 'The drawer doesn\u2019t want a letter, it wants a key.',
  'cellar-key': 'That key belongs to a heavier door than this.',
  'combo-note': 'A note won\u2019t turn a lock.',
  'last-will': 'The will is evidence, not a key.',
  'silver-locket': 'The locket is a keepsake, not a tool.',
};

// ---------------------------------------------------------------- Mrs. Bell dialogue

export const BELL = {
  intro:
    'Miss Vane? Thank heavens. Mr. Crane vanished from his study last night \u2014 the door was locked from the inside.',
  intro2:
    'Gone, miss. Mr. Marsh says there\u2019s no will at all \u2014 says everything comes to him. But Mr. Crane told me he\u2019d made one.',
  choices: [
    {
      id: 'coat', label: 'Ask about the coat',
      reply: 'His coat? Still hanging by the door, miss. He always kept his keys in the pocket.',
    },
    {
      id: 'clock', label: 'Ask about the clock',
      reply: 'That old clock? It hasn\u2019t kept proper time since the night he vanished. He used to wind it every evening at twenty to twelve.',
    },
    {
      id: 'marsh', label: 'Ask about Marsh',
      reply: 'Mr. Marsh was here last night, miss. Late. He says he wasn\u2019t, but I saw his motor car.',
    },
  ],
  afterLetter:
    'You found something in the fireplace? \u2026He burned his papers the night he vanished. Whatever it was, he wanted no one to read it.',
  afterDrawer:
    'The cellar key? He never let anyone down there. Not even me.',
  afterWill:
    'Is that\u2026 the will? Miss Vane, I\u2014',
  willChoices: [
    { id: 'show', label: 'Show her the will' },
    { id: 'notyet', label: 'Not yet' },
  ],
  confession:
    'Mr. Marsh paid me to hide it. He said the company would fail without him. And yes \u2014 he was here that night. I heard the study door.',
  confession2:
    'I\u2019m sorry, miss. Call the police. I\u2019ll tell them everything.',
  locket:
    'Eleanor\u2019s locket. He kept her picture in the safe, close to his heart. He was a good man, miss. Whatever Mr. Marsh says.',
  afterConfession:
    'The police, miss. Quickly \u2014 before Mr. Marsh hears we found it.',
};

// ---------------------------------------------------------------- objectives & hints

export const OBJECTIVES = [
  'Find Aldous Crane\u2019s missing will.',
  'The desk drawer is locked. Find the key.',
  'Set the hall clock to the time in the burnt letter.',
  'Open the cellar and see what Crane hid below.',
  'Open the wall safe.',
  'Show the will to Mrs. Bell.',
  'Call the police.',
  'Case Closed.',
];

export const HINTS = {
  start:
    'Mrs. Bell knows this house. Talk to her \u2014 and look for anything Crane tried to burn.',
  drawer:
    'The desk drawer is locked \u2014 the key must be somewhere in the house. Crane always kept his keys in his coat pocket.',
  letter:
    'The burnt letter mentions a time. Clocks keep times.',
  clock:
    'The clock stopped the night Crane vanished. Set it to 11:40 \u2014 the time in the letter.',
  cellar:
    'The cellar key was in the desk drawer. The cellar door is in the hallway.',
  safe:
    '1947. The year it all began. Four digits, on the safe.',
  will:
    'Show the will to Mrs. Bell. She knows more than she\u2019s saying.',
  police:
    'Use the hallway telephone to call the police.',
  done:
    'Case closed, Miss Vane.',
};

export const NARRATION_INTRO =
  'The study smells of rain and old paper. Somewhere below, the house ticks.';
