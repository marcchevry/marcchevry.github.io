const $ = (id) => document.getElementById(id),
  icon = (d) => '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
const speaker = icon("M11 4 5 9H2v6h3l6 5ZM15 8q4 4 0 8M18 5q7 7 0 14");
$("play").innerHTML = speaker;
$("settings").innerHTML = icon(
  "M10 2h4l1 3 3 1 2-.4 2 4-2 2v2l2 2-2 4-3-1-2 1-1 2h-4l-1-2-2-1-3 1-2-4 2-2v-3L2 9l2-4 3 1 2-1ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
);
$("notes").innerHTML =
  icon(
    "M9 17V5l12-3v13M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0",
  ) + "Notes";
$("chords").innerHTML =
  icon("M4 3h16v18H4zM4 9h16M4 15h16M9 3v18M15 3v18") + "Chords";
$("filters").innerHTML =
  icon(
    "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  ) + "Filters";
for (const id of ["identify", "build", "findAll"])
  $(id).onclick = () => {
    if ($(id).ariaPressed === "true") return;
    finding = id === "findAll";
    building = id !== "identify";
    $("findAll").ariaPressed = String(finding);
    $("build").ariaPressed = String(id === "build");
    $("identify").ariaPressed = String(!building);
    quiz();
  };
$("play").onclick = () => playAudio();
function soundIcon() {
  $("sound").innerHTML = auto
    ? speaker
    : icon("M11 4 5 9H2v6h3l6 5ZM16 9l6 6m0-6-6 6");
  $("sound").title = "Automatic playback " + (auto ? "on" : "off");
}
$("sound").onclick = () => {
  auto = !auto;
  soundIcon();
  if (auto) playAudio();
};
$("skip").onclick = () => (done ? quiz() : answer(null));
["notes", "chords"].forEach(
  (id, i) =>
    ($(id).onclick = () => {
      if (chord !== !!i) {
        chord = !!i;
        $("filters").lastChild.textContent =
          chord && limited
            ? " " + enabled.map((j) => families[j]).join("")
            : "Filters";
        $("findAll").hidden = chord;
        if (chord && finding) $("build").click();
        else quiz();
      }
    }),
);

// Settings and filters share the same dialog.
function show(settings) {
  let k = +chord,
    box = (label, on) =>
      '<label><input type="checkbox" ' +
      (on ? "checked" : "") +
      ">" +
      label +
      "</label>";
  $("heading").textContent = settings
    ? "Settings"
    : chord
      ? "Chord filters"
      : "Note filters";
  $("options").innerHTML = settings
    ? "<p>Standard tuning · G C E A</p>" +
      '<label for="gTuning">G string <select id="gTuning">' +
      '<option value="high"' + (!lowG ? " selected" : "") + ">High G (G4)</option>" +
      '<option value="low"' + (lowG ? " selected" : "") + ">Low G (G3)</option>" +
      "</select></label>" +
      box("Use flats instead of sharps", flat) +
      box("Automatic playback", auto) +
      '<button id="reset">Reset score</button>'
    : "<p>Select at least one " +
      (chord ? "chord type" : "string") +
      "</p>" +
      (chord ? types : ["A string", "E string", "C string", "G string"])
        .map((l, i) => box(l, selected[k].includes(i)))
        .join("") +
      (chord ? "" : "<hr>" + box("Natural notes only", natural));
  if (!settings && chord) {
    $("options").insertAdjacentHTML(
      "beforeend",
      "<hr>" +
        box("Limit to CAGFD shapes", limited) +
        '<div id="families"></div><small>Practice the lesson CAGFD-derived voicings in any key. Seventh and sixth voicings use A, G, F and D; C remains available for triads.</small>',
    );
    const toggle = $("options").querySelector("label:last-of-type input");
    toggle.onchange = () => ($("families").hidden = !toggle.checked);
    toggle.onchange();
    for (let i = 0; i < 5; i++) {
      const b = document.createElement("button");
      b.textContent = families[i];
      b.setAttribute("aria-pressed", enabled.includes(i));
      b.onclick = () => {
        if (
          b.ariaPressed === "true" &&
          $("families").querySelectorAll("[aria-pressed=true]").length === 1
        )
          return;
        b.ariaPressed = String(b.ariaPressed !== "true");
      };
      $("families").append(b);
    }
  }
  if (settings)
    $("reset").onclick = () => {
      correct = total = streak = 0;
      stats();
      $("reset").textContent = "Score reset";
    };
  $("apply").onclick = () => {
    let a = [...$("options").querySelectorAll("input")].map((e) => e.checked);
    if (settings) {
      [flat, auto] = a;
      lowG = $("gTuning").value === "low";
      tuning[3] = lowG ? 55 : 67;
      soundIcon();
    } else {
      let ids = range(chord ? types.length : 4).filter((i) => a[i]);
      if (!ids.length) {
        $("options").firstChild.style.color = "red";
        return;
      }
      if (chord && a[types.length]) {
        const chosenFamilies=range(5).filter(i=>$("families").children[i].ariaPressed==="true");
        if (ids.some(t=>!chosenFamilies.some(i=>ukeChordShapes.familyIndices(t).includes(i)))) {
          $("options").firstChild.textContent="Select A, G, F or D for seventh and sixth chords.";
          return;
        }
      }
      selected[k] = ids;
      if (!chord) natural = a[4];
      else {
        limited = a[types.length];
        enabled = range(5).filter(
          (i) => $("families").children[i].ariaPressed === "true",
        );
        $("filters").lastChild.textContent = limited
          ? " " + enabled.map((i) => families[i]).join("")
          : "Filters";
      }
    }
    $("modal").close();
    quiz();
  };
  $("modal").showModal();
}
$("settings").onclick = () => show(true);
$("filters").onclick = () => show(false);
$("clear").onclick = () => {
  if (!finding) return resetEntry();
  for (const cell of $("neck").querySelectorAll(".pending")) {
    cell.classList.remove("pending");
    cell.ariaPressed = "false";
  }
  updateSelection();
};
$("listen").onclick = () => playAudio(entry);
$("check").onclick = () => answer(finding || accepts(entry) ? key : "miss");
soundIcon();
quiz(true);
