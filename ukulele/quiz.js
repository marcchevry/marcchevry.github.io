function stats() {
  $("score").textContent = correct + "/" + total;
  $("run").textContent = streak;
}

// Wait for both parts before scoring a CAGFD identification.
function choosePart(button, isShape) {
  if (done) return;
  for (const option of button.parentElement.children)
    option.ariaPressed = String(option === button);
  if (isShape) chosenShape = button.textContent;
  else chosenChord = button.textContent;
  if (chosenChord && chosenShape) answer(chosenChord);
}

// Choose a question, draw the neck and prepare the answer controls.
function quiz(first = false) {
  chosenChord = chosenShape = null;
  const askShape = chord && limited && !building;
  $("shapeQuiz").hidden = !askShape;
  $("shapeChoices").replaceChildren();
  const previousKey = key;
  $("controls").hidden = !building;
  $("build").textContent = chord ? "Build" : "Find one";
  $("listen").hidden = finding;
  $("check").textContent = finding ? "Submit answer" : "Check answer";
  $("answers").hidden = building;
  done = false;
  $("status").textContent = "";
  $("skip").innerHTML = "Skip " + icon("M4 12h16m-6-6 6 6-6 6");
  $("notes").className = chord ? "" : "active";
  $("chords").className = chord ? "active" : "";
  $("promptText").textContent =
    "What " + (chord ? "chord" : "note") + " is this?";
  let names = (
      flat ? "C D♭ D E♭ E F G♭ G A♭ A B♭ B" : "C C♯ D D♯ E F F♯ G G♯ A A♯ B"
    ).split(" "),
    prev = String(shape);
  do {
    if (chord) {
      let t = pick(selected[1]),
        r = pick(range(12));
      if (limited) {
        const index = pick(enabled.filter(i=>ukeChordShapes.familyIndices(t).includes(i))),
          base = movable(t, index, 0),
          low = Math.min(...base);
        const offset = pick(range(frets + 1 - Math.max(...base) + low)) - low;
        shape = movable(t, index, offset);
        r = (roots[index] + offset + 12) % 12;
        family = families[index];
      } else shape = pick(voicings[t][r]);
      quality = t;
      root = r;
      key = names[r] + suffix[t];
      let pool = selected[1].flatMap((i) => names.map((n) => n + suffix[i]));
      choices = [key];
      while (choices.length < 12) {
        let n = pick(pool);
        if (!choices.includes(n)) choices.push(n);
      }
      choices.sort(() => Math.random() - 0.5);
    } else {
      let s = first ? 1 : pick(selected[0]),
        f = first ? 5 : 1 + pick(range(frets));
      shape = range(4).map((i) => (i === s ? f : null));
      root = (tuning[s] + f) % 12;
      key = names[root];
      choices = names.filter((n) => !natural || n.length === 1);
    }
  } while (
    (building && key === previousKey) ||
    !shape ||
    String(shape) === prev ||
    !choices.includes(key)
  );
  if (askShape)
    for (const index of ukeChordShapes.familyIndices(quality)) {
      const b = document.createElement("button");
      const name=families[index];
      b.textContent = name;
      b.ariaPressed = "false";
      b.onclick = () => choosePart(b, true);
      $("shapeChoices").append(b);
    }
  let board = "",
    x = (f) => (100 * f) / frets,
    mid = (f) => (x(f) + x(f - 1)) / 2;
  for (let f = 1; f <= frets; f++) {
    board += '<div class="num" style="left:' + mid(f) + '%">' + f + "</div>";
    if (f < frets)
      board += '<div class="wire" style="left:' + x(f) + '%"></div>';
    if ([5, 7, 10, 12, 15].includes(f))
      board += '<div class="inlay" style="left:' + mid(f) + '%"></div>';
  }
  shape.forEach(
    (f, i) =>
      (board +=
        '<div class="string" style="top:' +
        (12.5 + i * 25) +
        "%;height:" +
        [2, 3, 4, lowG ? 5 : 2][i] +
        'px"><b>' +
        "AECG"[i] +
        "</b></div>"),
  );
  shape.forEach((f, i) => {
    if (!building && f !== null)
      board +=
        '<div class="dot ' +
        (f ? "" : "open") +
        '" style="top:' +
        (12.5 + i * 25) +
        "%;" +
        (f ? "left:" + mid(f) + "%" : "") +
        '"></div>';
  });
  $("neck").innerHTML = board;
  $("answers").replaceChildren();
  if (building) setupBuild();
  else
    choices.forEach((n) => {
      let b = document.createElement("button");
      b.textContent = n;
      b.onclick = () => (askShape ? choosePart(b, false) : answer(n));
      $("answers").append(b);
    });
  if (auto) playAudio();
}

// Score each round once, including skipped questions.
function answer(n) {
  if (done) return;
  done = true;
  total++;
  let ok = finding ? gradePositions(n === null) : n === key;
  if (chord && limited && !building) {
    const valid = chosenShape && matchesFamily(shape, chosenShape);
    ok = ok && valid;
    if (valid) family = chosenShape;
    for (const b of $("shapeChoices").children) {
      b.disabled = true;
      b.className = matchesFamily(shape, b.textContent)
        ? "right"
        : b.textContent === chosenShape
          ? "wrong"
          : "";
    }
  }
  if (ok) {
    correct++;
    streak++;
  } else streak = 0;
  stats();
  for (let b of $("answers").children) {
    b.disabled = true;
    b.className =
      b.textContent === key ? "right" : b.textContent === n ? "wrong" : "";
  }
  $("status").textContent = ok
    ? "Correct!"
    : (n ? "Answer is " : "Skipped · ") + key;
  if (finding) {
    if (n && !ok) $("status").textContent = "Incorrect";
  } else if (building) {
    if (!ok) {
      entry = shape.slice();
      $("status").textContent =
        (n ? "Incorrect" : "Skipped") + " · One possible answer shown";
    }
    drawEntry();
  } else if (chord && limited)
    $("status").textContent += " · " + family + " shape";
  $("skip").innerHTML = "Next →";
  $("skip").focus();
}
