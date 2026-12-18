const strings = "GCEA", tuning = [7,0,4,9];
const natural = ["C","","D","","E","F","","G","","A","","B"];
const range = n => Array.from({length:n}, (_,i)=>i);
const label = (x,y,t) => `<text x="${x}" y="${y+5}">${t}</text>`;
const line = (x,y,X,Y,w=1) => `<path d="M${x} ${y}L${X} ${Y}" stroke="#77746c" stroke-width="${w}"/>`;
function dot(x,y,t,orange) {
  return `<circle cx="${x}" cy="${y}" r="14" fill="${orange?'#ed9c36':'#b8d7ad'}" stroke="${orange?'#78420c':'#428154'}" stroke-width="1.5"/><g font-weight="bold" fill="#27221b">${label(x,y,t)}</g>`;
}
function svg(w,h,title,body) {
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${body}</svg>`;
}
function drawMap() {
  const rows = matchMedia("(max-width: 700px)").matches ? [[0,7],[7,6]] : [[0,13]];
  let html = "";
  for(const [start,size] of rows) {
    let grid="", notes="", description=[];
    const width=42+rows[0][1]*52;
    for(const i of range(size)) {
      const fret=start+i, x=68+i*52;
      if(fret===0 || fret===12) grid+=`<rect x="${x-25}" y="3" width="50" height="190" rx="8" fill="#dae4d6"/>`;
      grid+=label(x,20,fret)+line(x+26,37,x+26,189,fret===0?4:1);
    }
    for(const i of [3,2,1,0]) {
      const y=56+(3-i)*38;
      grid+=label(19,y,strings[i])+line(42,y,42+size*52,y,2);
      for(const j of range(size)) {
        const f=start+j, note=natural[(tuning[i]+f)%12];
        if(!note) continue;
        notes+=dot(68+j*52,y,note,note==="C");
        description.push(strings[i]+" string fret "+f+" "+note);
      }
    }
    html+=svg(width+8,200,description.join(", "),grid+notes);
  }
  document.getElementById("notesMap").innerHTML=html;
}

// Each family is transposed to C. C is shown one octave higher.
const shapeColors = ["#226ba0", "#ae3c38", "#21805d", "#8b50a0", "#ab6b12"];
const shapes = [...ukeChordShapes.families].map((name, i) => [
  name, i === 0 ? 12 : (12 - ukeChordShapes.roots[i]) % 12,
  ukeChordShapes.templates[0][i], ukeChordShapes.templates[2][i], shapeColors[i]
]);
const degrees = ["1","","2","♭3","3","4","♭5","5","♭6","6","♭7","7"];
const variantQualities = [
  ["Major","C",{}],
  ["Augmented","Caug",{7:8}],
  ["Minor","Cm",{4:3}],
  ["Diminished","Cdim",{4:3,7:6}]
];
const triads = variantQualities.filter(([,name])=>name==="C" || name==="Cm");
function degreeLabel(n,changes) {
  return n===8 && changes[7]===8 ? "♯5" : degrees[n];
}
const four = [
  ["maj7","Cmaj7",{10:11}],["Dominant 7","C7",{}],["6","C6",{10:9}],["m6","Cm6",{4:3,10:9}],
  ["m7","Cm7",{4:3}],["m7♭5","Cm7♭5",{4:3,7:6}]
];
function positions(shape,group,changes) {
  const index = ukeChordShapes.families.indexOf(shape[0]);
  let type, remaining = {};
  if (group === triads) {
    type = changes[4] === 3 ? 1 : 0;
  } else if (changes[10] === 11) {
    type = 3;
  } else if (changes[4] === 3 && changes[10] !== 9) {
    type = 4;
    if (changes[7] === 6) remaining[7] = 6;
  } else {
    type = 2;
    remaining = changes;
  }
  return [...ukeChordShapes.templates[type][index]].map((digit,i)=>{
    const fret = Number(digit) + shape[1];
    const degree = (tuning[i] + fret) % 12;
    const next = remaining[degree] ?? degree;
    return {fret: fret + next - degree, degree: next};
  });
}

const scales = [
  ["Major","C major",{},[0,2,4,5,7,9,11]],
  ["Natural minor","C natural minor",{4:3},[0,2,3,5,7,8,10]]
];
function scaleLayers(changes,scale) {
  const minor=changes[4]===3;
  return [minor?[0,3,7]:[0,4,7], minor?[0,3,5,7,10]:[0,2,4,7,9], scale];
}
// MIDI pitches for G3, C4, E4, A4. Reserve the grip before adding scale notes.
const lowGOpen = [55,60,64,69];
function diagram(shape,group,changes,scale,stage=2) {
  const layers=scale && scaleLayers(changes,scale);
  const [name,,,,color]=shape;
  const all=(scale ? scales : group).flatMap(option=>positions(shape,group,option[2]).map(p=>p.fret));
  const top=Math.max(1,Math.floor((Math.min(...all)+Math.max(...all)-4)/2));
  return drawGrip(name+" shape",color,positions(shape,group,changes),top,changes,layers,stage);
}
function drawGrip(title,color,grip,top,changes,layers,stage) {
  let grid="",notes="",points=[],description=[];
  for(const i of range(6)) grid+=line(40,40+40*i,172,40+40*i,top+i===1?4:1);
  for(const i of range(5)) grid+=label(14,60+i*40,top+i);
  const used=layers && new Set(grip.map(({fret},i)=>lowGOpen[i]+fret));
  grip.forEach(({fret,degree},i)=>{
    const x=40+i*44,y=60+(fret-top)*40;
    grid+=label(x,19,strings[i])+line(x,40,x,240,1.6);
    if (layers) {
      for (let f=top; f<top+5; f++) {
        const midi=lowGOpen[i]+f;
        const pitch=midi%12;
        if (used.has(midi) || !layers[stage].includes(pitch)) continue;
        used.add(midi);
        const kind=layers[0].includes(pitch) ? "tone" : layers[1].includes(pitch) ? "pentatonic" : "passing";
        notes+='<g class="'+kind+'">'+dot(x,60+(f-top)*40,degrees[pitch],kind==="tone")+'</g>';
        description.push(strings[i]+" fret "+f+" scale degree "+degrees[pitch]);
      }
    }
    points.push(x+","+y);
    notes+=dot(x,y,degreeLabel(degree,changes),true);
    description.push(strings[i]+" fret "+fret+" degree "+degreeLabel(degree,changes));
  });
  const path=`<polyline points="${points.join(" ")}" fill="none" stroke-linejoin="round" stroke-linecap="round"`;
  const outline=path+` stroke="${color}" stroke-width="37"/>`+path+` stroke="#fffbee" stroke-width="33"/>`;
  return `<figure><figcaption style="color:${color}">${title}</figcaption>${svg(200,254,description.join(", "),grid+outline+notes)}</figure>`;
}
function movableGrip(root,changes) {
  const third=changes[4]??4, fifth=changes[7]??7;
  const offset=root==="G"?0:5;
  return [third,fifth,0,third].map((degree,i)=>({
    degree, fret:(7+degree-tuning[i]+12)%12+offset
  }));
}
function setupVariants() {
  const [roots,qualities]=document.querySelectorAll("#variants .options");
  let root="C", quality=variantQualities.find(t=>t[1]==="Cdim");
  function render() {
    const [,name,changes]=quality;
    for(const b of roots.children) b.ariaPressed=String(b.textContent===root);
    for(const b of qualities.children) b.ariaPressed=String(b.textContent===quality[0]);
    document.querySelector("#variants .summary").textContent=root+name.slice(1)+" · G C E A";
    const grip=movableGrip(root,changes);
    const frets=grip.map(p=>p.fret);
    const title=degreeLabel(grip[0].degree,changes)+" doubled<span>"+frets.join(" – ")+"</span>";
    document.querySelector("#variants .shapes").innerHTML=drawGrip(title,"#28593e",grip,Math.max(1,Math.min(...frets)-1),changes);
  }
  for(const b of roots.children) b.onclick=()=>{root=b.textContent;render();};
  for(const option of variantQualities) {
    if (triads.includes(option)) continue;
    const b=document.createElement("button");
    b.textContent=option[0];
    b.onclick=()=>{quality=option;render();};
    qualities.append(b);
  }
  render();
}
function setup(id,group) {
  const section=document.getElementById(id);
  section.innerHTML='<div class="options" role="group" aria-label="Chord quality"></div><div class="summary" aria-live="polite"></div><div class="shapes"></div>';
  const [controls,summary,charts]=section.children;
  let stage=2;
  if (group===scales) {
    controls.setAttribute("aria-label","Scale");
    const levels=document.createElement("div");
    levels.className="options levels";
    levels.setAttribute("role","group");
    levels.setAttribute("aria-label","Learning stage");
    controls.after(levels);
    ["Chord","Pentatonic","Full scale"].forEach((name,i)=>{
      const level=document.createElement("button");
      level.textContent=name;
      level.setAttribute("aria-pressed",String(i===stage));
      level.onclick=()=>{
        stage=i;
        for(const b of levels.children) b.setAttribute("aria-pressed",String(b===level));
        controls.querySelector('[aria-pressed="true"]').click();
      };
      levels.append(level);
    });
  }
  group.forEach(option=>{
    const button=document.createElement("button");
    button.textContent=option[0];
    button.onclick=()=>{
      for(const b of controls.children) b.setAttribute("aria-pressed",String(b===button));
      const steps=option[3] ? scaleLayers(option[2],option[3])[stage] : positions(shapes[0],group,option[2]).map(p=>p.degree);
      summary.textContent=option[1]+"   ·   "+[...new Set(steps)].sort((a,b)=>a-b).map(n=>degreeLabel(n,option[2])).join("   –   ");
      // Keep D omitted from this section as requested.
      const visibleShapes=group===four ? shapes.filter(shape=>shape[0]!=="D") : shapes;
      charts.innerHTML=visibleShapes.map(shape=>diagram(shape,group===scales ? triads : group,option[2],option[3],stage)).join("");
    };
    controls.append(button);
  });
  controls.children[group === four ? 1 : 0].click();
}
drawMap();
matchMedia("(max-width: 700px)").addEventListener("change",drawMap);
setup("triads",triads);
setupVariants();
setup("four",four);

setup("scales",scales);
