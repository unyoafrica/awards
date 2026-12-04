// Cards for "Na Your Year (Qart)". t = start time in seconds (sung onset).
// rows: small line then big line. *word* = emphasis (bigger, accent colour).
// bg: green | cream | yellow | dark | brown
// st (letter motion): pop | drop | slide | scatter | grow
// tr (entry transition): cut | basket | basketL | blob | wave | punch | circle
// fx: confetti | swoosh | burst | bubbles | sparkle | steps
// type 'logo' = Qart wordmark assembling in 3D; 'hero' = puffy word; 'count' = puffy counter
window.QART_CARDS = [
  // ---------- Intro ----------
  { t: 0.0, bg: 'green', st: 'drop', fx: ['bubbles'], rows: [{ tx: 'Oh na na *na...*', sz: 120 }] },
  { t: 2.3, bg: 'cream', tr: 'basket', st: 'scatter', fx: ['confetti'], rows: [{ tx: 'Yeah, *yeah...*', sz: 130 }] },
  { t: 5.0, sing: 'Qart ooo', beatW: [0, 0, 0], subW: 1,  type: 'logo', bg: 'green', tr: 'punch', beats: [0, 0.3, 0.65], sub: 'ooo...', subAt: 0.9, subSz: 90 },
  { t: 6.8, bg: 'dark', tr: 'blob', from: 'bl', st: 'pop', fx: ['sparkle'], rows: [{ tx: "It's been a", sz: 70 }, { tx: '*beautiful* year...', sz: 120 }] },
  { t: 9.3, bg: 'yellow', tr: 'basket', st: 'pop', fx: ['swoosh'], rows: [{ tx: 'Omo, see how far', sz: 70 }, { tx: "we've *come!*", sz: 130 }] },
  { t: 12.9, bg: 'brown', st: 'grow', fx: ['steps', 'bubbles'], rows: [{ tx: 'Oh oh *oh!*', sz: 140 }] },

  // ---------- Verse 1 ----------
  { t: 15.6, bg: 'cream', tr: 'basket', st: 'pop', fx: ['confetti'], rows: [{ tx: 'From the first sale', sz: 70 }, { tx: 'to the big-time *numbers*', sz: 110 }] },
  { t: 18.8, bg: 'green', st: 'pop', tilt: -4, fx: ['steps'], rows: [{ tx: 'Small beginnings,', sz: 70, arc: 30 }, { tx: 'now we dey go *higher*', sz: 115, arc: 50 }] },
  { t: 20.6, bg: 'yellow', tr: 'punch', st: 'scatter', rows: [{ tx: 'Every order,', sz: 70 }, { tx: 'every single *customer*', sz: 115 }] },
  { t: 23.0, bg: 'dark', st: 'slide', fx: ['burst'], rows: [{ tx: 'See the way your', sz: 70 }, { tx: '*hustle* dey inspire', sz: 120 }] },
  { t: 24.8, bg: 'cream', tr: 'blob', from: 'tr', st: 'pop', fx: ['swoosh'], rows: [{ tx: 'You put in the work,', sz: 70 }, { tx: 'you deserve the *glory*', sz: 115 }] },
  { t: 27.2, bg: 'green', st: 'drop', fx: ['sparkle'], rows: [{ tx: 'Every little win', sz: 70 }, { tx: 'na part of your *story*', sz: 115, wave: 18 }] },
  { t: 29.4, bg: 'brown', tr: 'basketL', st: 'slide', rows: [{ tx: 'From *January*', sz: 95 }, { tx: 'down to *December*', sz: 95 }] },
  { t: 31.6, bg: 'yellow', tr: 'wave', st: 'pop', fx: ['confetti'], rows: [{ tx: 'Omo, this year', sz: 70 }, { tx: 'we no go *forget* am!', sz: 120 }] },

  // ---------- Pre-chorus ----------
  { t: 34.0, bg: 'green', tr: 'basket', st: 'drop', rows: [{ tx: 'Oya tell me,', sz: 70 }, { tx: 'how many *orders?*', sz: 130 }] },
  { t: 35.9, sing: 'How many customers', topW: 0, cW: [2, 2],  type: 'count', bg: 'cream', from: 0, to: 999, post: '+', size: 250, cAt: 0.15, cDur: 1.0, top: 'How many customers?', topSz: 76 },
  { t: 37.0, bg: 'dark', tr: 'punch', st: 'scatter', fx: ['sparkle'], rows: [{ tx: 'How many blessings', sz: 75 }, { tx: 'wey enter your *corner?*', sz: 115 }] },
  { t: 40.8, bg: 'brown', tr: 'blob', from: 'bl', st: 'slide', rows: [{ tx: 'All the sleepless nights,', sz: 70 }, { tx: 'all the *dedication*', sz: 120 }] },
  { t: 42.4, bg: 'yellow', st: 'pop', tilt: -3, fx: ['confetti', 'steps'], rows: [{ tx: "Now it's time to celebrate", sz: 70, arc: 25 }, { tx: 'your *elevation!*', sz: 135, arc: 40 }] },

  // ---------- Chorus ----------
  { t: 44.2, sing: 'Na your year ooo na your time ooo', beatW: [0, 1, 2], subW: 3,  type: 'hero', bg: 'green', tr: 'basket', word: 'Na your year', size: 210, beats: [0, 0.3, 0.6], sub: 'ooo, na your time ooo', subAt: 0.95, subSz: 80 },
  { t: 46.0, bg: 'dark', st: 'pop', fx: ['sparkle'], rows: [{ tx: 'See as you *shine*,', sz: 95 }, { tx: 'see as you *glow* ooo', sz: 95 }] },
  { t: 48.3, sing: 'From one to a hundred you dey go higher', topW: 0, cW: [1, 4], subW: 5,  type: 'count', bg: 'cream', tr: 'basket', from: 1, to: 100, size: 290, cAt: 0.2, cDur: 1.3, top: 'From one to a hundred,', sub: 'you dey go higher!', subSz: 70 },
  { t: 51.0, sing: 'Qart dey your side taking you higher', beatW: [0, 0, 0], subW: 1,  type: 'logo', bg: 'yellow', tr: 'punch', size: 200, beats: [0, 0.25, 0.5], oy: -40, sub: 'dey your side, taking you higher!', subAt: 0.55, subSz: 72 },
  { t: 52.8, bg: 'green', tr: 'blob', from: 'br', st: 'drop', fx: ['swoosh'], rows: [{ tx: 'Omo, you don', sz: 75 }, { tx: 'do *well* ooo', sz: 140 }] },
  { t: 54.8, bg: 'brown', st: 'scatter', fx: ['burst'], rows: [{ tx: 'You don', sz: 75 }, { tx: 'try *well* ooo', sz: 140 }] },
  { t: 57.1, bg: 'cream', tr: 'basket', st: 'pop', fx: ['confetti'], rows: [{ tx: 'All of your *wins*,', sz: 85 }, { tx: 'we dey celebrate *you*', sz: 115 }] },
  { t: 59.9, sing: 'Na your year ooo na your year', beatW: [0, 1, 2], subW: 3,  type: 'hero', bg: 'green', tr: 'wave', word: 'Na your year!', size: 210, beats: [0, 0.3, 0.6], sub: 'ooo, na your year!', subAt: 1.0, subSz: 80 },

  // ---------- Post-chorus x2 ----------
  { t: 62.8, sing: 'Qart Qart oya show me your numbers', beatW: [0, 1, 1], subW: 2,  type: 'logo', bg: 'yellow', tr: 'basket', size: 210, beats: [0, 0.45, 0.9], oy: -40, sub: 'Oya show me your numbers', subAt: 1.0, subSz: 76 },
  { t: 64.9, sing: 'Qart Qart we dey count your blessings', beatW: [0, 1, 1], subW: 2,  type: 'logo', bg: 'dark', tr: 'punch', size: 210, beats: [0, 0.4, 0.8], oy: -40, sub: 'We dey count your blessings', subAt: 0.95, subSz: 76 },
  { t: 67.2, bg: 'green', tr: 'blob', from: 'tl', st: 'drop', fx: ['confetti'], gap: 0.05, rows: [{ tx: 'More *sales*,', sz: 95 }, { tx: 'more *wins*,', sz: 95 }, { tx: 'more *money*', sz: 95 }] },
  { t: 69.3, bg: 'cream', st: 'pop', fx: ['sparkle'], rows: [{ tx: 'Omo, this your journey', sz: 75 }, { tx: 'sweet like *honey!*', sz: 130, wave: 20 }] },
  { t: 72.2, sing: 'Qart Qart oya show me your numbers', beatW: [0, 1, 1], subW: 2,  type: 'logo', bg: 'green', tr: 'basketL', size: 210, beats: [0, 0.45, 0.9], oy: -40, sub: 'Oya show me your numbers', subAt: 1.0, subSz: 76 },
  { t: 74.3, sing: 'Qart Qart we dey count your blessings', topW: 0, cW: [2, 6], subW: 2,  type: 'count', bg: 'dark', tr: 'punch', from: 0, to: 365, size: 280, cAt: 0.25, cDur: 1.3, top: 'Qart! Qart!', topSz: 80, sub: 'We dey count your blessings', subSz: 72 },
  { t: 76.4, bg: 'brown', tr: 'basket', st: 'scatter', fx: ['confetti', 'steps'], rows: [{ tx: 'More *sales*, more *wins*,', sz: 95 }, { tx: 'more *money*', sz: 140 }] },
  { t: 78.5, bg: 'yellow', st: 'pop', fx: ['swoosh'], rows: [{ tx: 'Omo, this your journey', sz: 75 }, { tx: 'sweet like *honey!*', sz: 130 }] },

  // ---------- Verse 2 ----------
  { t: 80.4, bg: 'green', tr: 'basket', st: 'pop', fx: ['steps'], rows: [{ tx: 'Your storefront dey shine,', sz: 70 }, { tx: 'your business dey *move*', sz: 115 }] },
  { t: 82.6, bg: 'cream', tr: 'punch', st: 'scatter', fx: ['confetti'], rows: [{ tx: 'Every order wey drop,', sz: 70 }, { tx: 'na another big *groove*', sz: 115 }] },
  { t: 84.8, bg: 'dark', st: 'slide', rows: [{ tx: 'Inventory ready,', sz: 75 }, { tx: 'deliveries on the *way*', sz: 115 }] },
  { t: 87.2, bg: 'yellow', tr: 'blob', from: 'br', st: 'pop', tilt: -4, fx: ['steps'], rows: [{ tx: 'See your business growing', sz: 70, arc: 30 }, { tx: 'every single *day*', sz: 125, arc: 40 }] },
  { t: 89.4, bg: 'green', st: 'drop', rows: [{ tx: 'From the first customer', sz: 70 }, { tx: 'to the *loyal* ones', sz: 125 }] },
  { t: 92.3, bg: 'brown', tr: 'punch', st: 'scatter', fx: ['burst'], rows: [{ tx: 'From the little wins', sz: 70 }, { tx: 'to the *major* ones', sz: 125 }] },
  { t: 94.6, bg: 'cream', tr: 'basket', st: 'pop', fx: ['swoosh'], rows: [{ tx: 'No be by mouth,', sz: 70 }, { tx: 'na the *work* wey you do', sz: 115 }] },
  { t: 96.5, sing: 'And Qart Wrapped dey tell your story too', beatW: [1, 1, 1], subW: 2,  type: 'logo', bg: 'green', tr: 'punch', size: 190, beats: [0, 0.2, 0.4], oy: -50, sub: 'Wrapped dey tell your story too!', subAt: 0.5, subSz: 72 },

  // ---------- Bridge (softer) ----------
  { t: 98.9, bg: 'dark', tr: 'wave', st: 'grow', fx: ['bubbles'], rows: [{ tx: 'If you look back,', sz: 70 }, { tx: 'you go see the *difference*', sz: 105 }] },
  { t: 101.0, bg: 'brown', st: 'pop', fx: ['steps'], rows: [{ tx: 'All those little steps,', sz: 70 }, { tx: 'now they make a *difference*', sz: 105 }] },
  { t: 103.3, bg: 'green', tr: 'blob', from: 'tr', st: 'drop', rows: [{ tx: 'You started somewhere,', sz: 70 }, { tx: 'now see where you *are*', sz: 115 }] },
  { t: 105.4, bg: 'dark', tr: 'circle', st: 'grow', fx: ['sparkle'], rows: [{ tx: 'And this is just the beginning', sz: 66 }, { tx: 'of your *star...*', sz: 135 }] },

  // ---------- Final chorus ----------
  { t: 108.3, sing: 'Na your year ooo na your time ooo', beatW: [0, 1, 2], subW: 3,  type: 'hero', bg: 'yellow', tr: 'basket', word: 'Na your year', size: 210, beats: [0, 0.3, 0.6], sub: 'ooo, na your time ooo', subAt: 0.95, subSz: 80 },
  { t: 110.2, bg: 'green', st: 'pop', fx: ['sparkle'], rows: [{ tx: 'See as you *shine*,', sz: 95 }, { tx: 'see as you *glow* ooo', sz: 95 }] },
  { t: 112.4, sing: 'From one to a hundred you dey go higher', topW: 0, cW: [1, 4], subW: 5,  type: 'count', bg: 'dark', tr: 'basket', from: 1, to: 100, size: 290, cAt: 0.2, cDur: 1.3, top: 'From one to a hundred,', sub: 'you dey go higher!', subSz: 70 },
  { t: 114.6, sing: 'Qart dey your side taking you higher', beatW: [0, 0, 0], subW: 1,  type: 'logo', bg: 'cream', tr: 'punch', size: 200, beats: [0, 0.25, 0.5], oy: -40, sub: 'dey your side, taking you higher!', subAt: 0.55, subSz: 72 },
  { t: 116.8, bg: 'yellow', tr: 'blob', from: 'bl', st: 'drop', fx: ['swoosh'], rows: [{ tx: 'Omo, you don', sz: 75 }, { tx: 'do *well* ooo', sz: 140 }] },
  { t: 119.2, bg: 'green', st: 'scatter', fx: ['burst'], rows: [{ tx: 'You don', sz: 75 }, { tx: 'try *well* ooo', sz: 140 }] },
  { t: 121.3, bg: 'brown', tr: 'basket', st: 'pop', fx: ['confetti', 'sparkle'], rows: [{ tx: "Here's to the wins and", sz: 75 }, { tx: 'the *dreams* coming true', sz: 110 }] },
  { t: 124.6, sing: 'Na your year ooo na your year', beatW: [0, 1, 2], subW: 3,  type: 'hero', bg: 'green', tr: 'wave', word: 'Na your year!', size: 210, beats: [0, 0.3, 0.6], sub: 'ooo, na your year!', subAt: 1.0, subSz: 80 },

  // ---------- Post-chorus x2 ----------
  { t: 126.6, sing: 'Qart Qart oya show me your numbers', beatW: [0, 1, 1], subW: 2,  type: 'logo', bg: 'dark', tr: 'basket', size: 210, beats: [0, 0.45, 0.9], oy: -40, sub: 'Oya show me your numbers', subAt: 1.0, subSz: 76 },
  { t: 128.8, sing: 'Qart Qart we dey count your blessings', beatW: [0, 1, 1], subW: 2,  type: 'logo', bg: 'yellow', tr: 'punch', size: 210, beats: [0, 0.4, 0.8], oy: -40, sub: 'We dey count your blessings', subAt: 0.95, subSz: 76 },
  { t: 131.0, bg: 'cream', tr: 'blob', from: 'br', st: 'drop', fx: ['confetti'], gap: 0.05, rows: [{ tx: 'More *sales*,', sz: 95 }, { tx: 'more *wins*,', sz: 95 }, { tx: 'more *money*', sz: 95 }] },
  { t: 133.1, bg: 'green', st: 'pop', fx: ['sparkle'], rows: [{ tx: 'Omo, this your journey', sz: 75 }, { tx: 'sweet like *honey!*', sz: 130, wave: 20 }] },
  { t: 136.2, sing: 'Qart Qart oya show me your numbers', beatW: [0, 1, 1], subW: 2,  type: 'logo', bg: 'brown', tr: 'basketL', size: 210, beats: [0, 0.45, 0.9], oy: -40, sub: 'Oya show me your numbers', subAt: 1.0, subSz: 76 },
  { t: 138.4, sing: 'Qart Qart we dey count your blessings', topW: 0, cW: [2, 6], subW: 2,  type: 'count', bg: 'green', tr: 'punch', from: 0, to: 365, size: 280, cAt: 0.25, cDur: 1.3, top: 'Qart! Qart!', topSz: 80, sub: 'We dey count your blessings', subSz: 72 },
  { t: 140.5, bg: 'yellow', tr: 'basket', st: 'scatter', fx: ['confetti', 'steps'], rows: [{ tx: 'More *sales*, more *wins*,', sz: 95 }, { tx: 'more *money*', sz: 140 }] },
  { t: 142.7, bg: 'dark', st: 'pop', fx: ['swoosh'], rows: [{ tx: 'Omo, this your journey', sz: 75 }, { tx: 'sweet like *honey!*', sz: 130 }] },

  // ---------- Outro ----------
  { t: 145.6, sing: 'Qart Wrapped', beatW: [0, 0, 0], subW: 1,  type: 'logo', bg: 'green', tr: 'basket', size: 230, beats: [0, 0.4, 0.8], oy: -40, sub: 'Wrapped!', subAt: 1.1, subSz: 110 },
  { t: 148.0, bg: 'yellow', tr: 'punch', st: 'drop', fx: ['confetti'], rows: [{ tx: 'Omo, you did *that!*', sz: 130 }] },
  { t: 152.0, bg: 'cream', tr: 'basket', st: 'pop', fx: ['sparkle'], rows: [{ tx: 'Your hustle, your story,', sz: 80 }, { tx: 'your *glory!*', sz: 150 }] },
  { t: 153.9, bg: 'dark', tr: 'blob', from: 'tr', st: 'scatter', fx: ['steps'], rows: [{ tx: 'And we just', sz: 80 }, { tx: 'dey *start...*', sz: 150 }] },
  { t: 155.7, sing: 'Qart ooo', beatW: [0, 0, 0], subW: 1,  type: 'logo', bg: 'green', tr: 'wave', size: 260, beats: [0, 0.4, 0.8], oy: -50, sub: 'ooo!', subAt: 1.0, subSz: 110 },
  { t: 159.0, type: 'logo', bg: 'yellow', tr: 'basket', size: 220, beats: [0, 0.4, 0.8], oy: -70, top: 'Na your year!', topSz: 90, topAt: 0.1, sub: 'Wrapped 2026', subAt: 1.2, subSz: 90, noBadge: true, fx: ['steps'] },
  { t: 165.5, bg: 'dark', tr: 'basket', st: 'pop', fx: ['sparkle'], noBadge: true, rows: [{ tx: 'Your entire business,', sz: 90 }, { tx: 'right in your *pocket.*', sz: 120 }] },
  { t: 170.5, type: 'logo', bg: 'green', tr: 'basketL', size: 220, beats: [0, 0.35, 0.7], oy: -40, sub: 'usequart.shop', subAt: 1.0, subSz: 70, noBadge: true },
  { t: 175.58, bg: 'green', noBadge: true, rows: [{ tx: ' ', sz: 10 }] },
];
