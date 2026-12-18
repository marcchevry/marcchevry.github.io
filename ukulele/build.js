// Compare pitch classes so inversions and octave changes can be valid.
// In CAGFD mode every string must also match the same transposition.
function accepts(fingering) {
  const pitches = new Set();
  fingering.forEach((f, i) => {
    if (f !== null) pitches.add((tuning[i] + f) % 12);
  });
  if (!chord) return pitches.size === 1 && pitches.has(root);
  const required = intervals[quality].map((n) => (root + n) % 12);
  if (
    pitches.size !== required.length ||
    !required.every((n) => pitches.has(n))
  )
    return false;
  if (!limited) return true;
  return matchesFamily(fingering, family);
}
function matchesFamily(fingering, name) {
  const index = families.indexOf(name);
  if (!ukeChordShapes.familyIndices(quality).includes(index)) return false;
  const base = movable(quality, index, 0),
    shift = fingering[0] - base[0];
  return (
    (roots[index] + shift + 12) % 12 === root &&
    base.every((f, i) => f + shift === fingering[i])
  );
}

// An open string is 0. An unselected note string is null.
function drawEntry() {
  const neck = $("neck");
  neck.querySelectorAll(".dot").forEach((el) => el.remove());
  entry.forEach((f, i) => {
    if (f === null) return;
    const dot = document.createElement("span");
    dot.className = "dot " + (f === 0 ? "open" : "");
    dot.style.top = 12.5 + i * 25 + "%";
    if (f) dot.style.left = ((f - 0.5) * 100) / frets + "%";
    dot.style.pointerEvents = "none";
    neck.append(dot);
  });
  for (const b of neck.querySelectorAll("button")) {
    b.disabled = done;
    b.ariaPressed = String(entry[b.dataset.string] === Number(b.dataset.fret));
  }
  const empty = entry.every((f) => f === null);
  $("listen").disabled = empty;
  $("check").disabled = empty || done;
  $("clear").disabled = done;
}
function resetEntry() {
  entry = Array(4).fill(chord ? 0 : null);
  drawEntry();
}
function setupBuild() {

  $("promptText").textContent = chord
    ? "Build " +
      key +
      (quality === 0 ? " major" : "") +
      (limited ? " · " + family + " shape" : "")
    : "Find " + key;
  $("guide").textContent = chord
    ? "Tap a fret to place a finger, then tap it again to release. Tap a string letter to play it open."
    : "Select any matching position. Tap a string letter for an open note.";
  $("neck")
    .querySelectorAll(".string")
    .forEach((line, i) => {
      if (!chord && !selected[0].includes(i)) {
        line.classList.add("inactive");
        return;
      }
      for (let f = 0; f <= frets; f++) {
        const b = document.createElement("button");
        b.className = "cell" + (f ? "" : " nut");
        b.dataset.string = i;
        b.dataset.fret = f;
        b.style.top = i * 25 + "%";
        if (f) b.style.left = ((f - 1) * 100) / frets + "%";
        b.setAttribute(
          "aria-label",
          "AECG"[i] +
            " string " +
            (f ? "fret " + f : "open"),
        );
        if (finding) b.ariaPressed = "false";
        b.onclick = () => {
          if (done) return;
          if (finding) {
            const active = b.classList.toggle("pending");
            b.ariaPressed = String(active);
            updateSelection();
            if (auto && active) playAudio(range(4).map(j => j === i ? f : null));
            return;
          }
          if (!chord) entry.fill(null);
          entry[i] = chord && entry[i] === f ? 0 : f;
          drawEntry();
          if (auto && entry[i] !== null)
            playAudio(entry.map((v, j) => (j === i ? v : null)));
        };
        $("neck").append(b);
      }
    });
  if (finding) {
    $("promptText").textContent = "Find every " + key;
    updateSelection();
  } else resetEntry();
}

function updateSelection() {
  const count = $("neck").querySelectorAll(".pending").length;
  $("guide").textContent = count + " selected · Tap a fret or string letter to select or undo.";
  $("clear").disabled = $("check").disabled = !count;
}

function gradePositions(skip) {
  let hits = 0, missing = 0, extra = 0;
  for (const cell of $("neck").querySelectorAll(".cell")) {
    const { string, fret } = cell.dataset;
    const target = (tuning[string] + Number(fret)) % 12 === root;
    const chosen = !skip && cell.ariaPressed === "true";
    cell.disabled = true;
    cell.classList.remove("pending");
    if (skip) cell.ariaPressed = "false";
    if (chosen && target) {
      cell.classList.add("found");
      hits++;
    } else if (chosen) {
      cell.classList.add("missed");
      extra++;
    } else if (target) {
      cell.classList.add("revealed");
      missing++;
    }
  }
  $("clear").disabled = $("check").disabled = true;
  $("guide").textContent = skip ? "Orange circles show all matching positions."
    : hits + " correct · " + missing + " missing · " + extra + " extra";
  return !missing && !extra;
}
