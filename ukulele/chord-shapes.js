// Shared GCEA fingerings for both the game and learning diagrams.
// Rows: major, minor, dominant 7, major 7, minor 7, diminished, sus4.
// Columns follow C, A, G, F, D families; roots are pitch classes.
const ukeChordShapes = {
  families: "CAGFD",
  roots: [0, 9, 7, 5, 2],
  templates: [
  ["0003", "2100", "0232", "2010", "2220"],
  ["0333", "2000", "0231", "1013", "2210"],
  ["0001", "0100", "0212", "2313", "2223"],
  ["0002", "1100", "0222", "2413", "2224"],
  ["3333", "0000", "0211", "1313", "2213"],
  ["5323", "2353", "0131", "4542", "1215"],
  ["0013", "2200", "0233", "3011", "0230"],
]
};

// Add the lesson's sixth and half-diminished voicings without changing
// existing quality indices (including diminished and sus4).
const derivedVoicingChanges = [
  {base:2, changes:{10:9}},
  {base:2, changes:{4:3,10:9}},
  {base:4, changes:{7:6}}
];
for (const {base,changes} of derivedVoicingChanges) {
  ukeChordShapes.templates.push(ukeChordShapes.templates[base].map((grip,family)=>
    [...grip].map((f,i)=>{
      const fret=Number(f);
      const degree=([7,0,4,9][i]+fret-ukeChordShapes.roots[family]+12)%12;
      return fret+(changes[degree]??degree)-degree;
    })
  ));
}

// Extended lesson voicings use four distinct families; C duplicates A or D.
ukeChordShapes.isExtended = type => [2,3,4,7,8,9].includes(type);
ukeChordShapes.familyIndices = type =>
  [...ukeChordShapes.families].map((_,i)=>i).filter(i=>i!==0 || !ukeChordShapes.isExtended(type));
