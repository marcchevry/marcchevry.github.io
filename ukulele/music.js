// MIDI pitches in display order, from the top string to the bottom.
// Chord qualities, suffixes, intervals and shape rows share the same index.
const tuning = [69, 64, 60, 67],
  types = [
    "Major",
    "Minor",
    "7th",
    "Major 7th",
    "Minor 7th",
    "Diminished",
    "Sus4",
  ],
  suffix = ["", "m", "7", "maj7", "m7", "dim", "sus4"],
  intervals = [
    [0, 4, 7],
    [0, 3, 7],
    [0, 4, 7, 10],
    [0, 4, 7, 11],
    [0, 3, 7, 10],
    [0, 3, 6],
    [0, 5, 7],
  ];
const pick = (a) => a[Math.floor(Math.random() * a.length)],
  range = (n) => Array.from({ length: n }, (_, i) => i);
const frets = 15,
  families = "CAGFD",
  roots = [0, 9, 7, 5, 2];
// GCEA fingerings, one row per chord quality and one column per family.
const templates = [
  ["0003", "2100", "0232", "2010", "2220"],
  ["0333", "2000", "0231", "1013", "2210"],
  ["0001", "0100", "0212", "2313", "2223"],
  ["0002", "1100", "0222", "2413", "2224"],
  ["3333", "0000", "0211", "1313", "2213"],
  ["5323", "2353", "0131", "4542", "1215"],
  ["0013", "2200", "0233", "3011", "0230"],
];
function movable(type, index, offset) {
  return templates[type][index]
    .split("")
    .reverse()
    .map((n) => Number(n) + offset);
}

// Enumerate complete voicings within a four-fret reach. Open strings
// contribute a pitch but do not count toward the finger stretch.
const voicings = intervals.map((steps, type) =>
  range(12).map((root) => {
    const tones = steps.map((i) => (root + i) % 12),
      results = [];
    function visit(a) {
      if (a.length === 4) {
        if (
          new Set(a.map((f, i) => (f + tuning[i]) % 12)).size === tones.length
        )
          results.push(a);
        return;
      }
      for (let f = 0; f <= frets; f++) {
        if (!tones.includes((tuning[a.length] + f) % 12)) continue;
        const next = [...a, f],
          pressed = next.filter(Boolean);
        if (Math.max(...pressed) - Math.min(...pressed) <= 3) visit(next);
      }
    }
    visit([]);
    return results;
  }),
);
