// Session state shared by the controls, quiz and fretboard.
// selected[0] holds string indices and selected[1] holds chord quality indices.
let lowG = false;
let chord = false,
  auto = false,
  flat = false,
  total = 0,
  correct = 0,
  streak = 0,
  done,
  shape,
  key,
  choices,
  ctx;
let selected = [
    [0, 1, 2, 3],
    [0, 1, 2],
  ],
  natural = false;
let limited = true,
  enabled = range(5),
  family = "";
let finding = false,
  building = false,
  entry = [],
  quality,
  root;
let chosenChord, chosenShape;
