const fs=require('fs'),vm=require('vm'),assert=require('assert');
const shared=fs.readFileSync('ukulele/chord-shapes.js','utf8');
const game=vm.createContext({});vm.runInContext(shared+fs.readFileSync('ukulele/music.js','utf8')+'\nglobalThis.data={templates,intervals,roots,families};',game);
const source=fs.readFileSync('ukulele/learn/learn.js','utf8');const learning=vm.createContext({});
vm.runInContext(shared+source.slice(0,source.lastIndexOf('\ndrawMap();'))+'\nglobalThis.data={shapes,triads,four,positions};',learning);
const {shapes,triads,four,positions}=learning.data;let checked=0;
for(const group of [triads,four]) for(const option of group) {
 const changes=option[2];
 const type=group===triads?(changes[4]===3?1:0):option[0]==='maj7'?3:option[0]==='Dominant 7'?2:option[0]==='m7'?4:null;
 const expected=group===triads?(changes[4]===3?[0,3,7]:[0,4,7]):[0,changes[4]===3?3:4,changes[7]===6?6:7,changes[10]??10];
 for(const [index,shape] of shapes.entries()) {
  const grip=positions(shape,group,changes);
  assert.deepEqual([...new Set(grip.map(p=>p.degree))].sort((a,b)=>a-b),expected.sort((a,b)=>a-b),option[0]+' '+shape[0]+' chord tones');
  grip.forEach((p,i)=>assert.equal(([7,0,4,9][i]+p.fret)%12,p.degree));
  if(type!==null) assert.deepEqual(grip.map(p=>p.fret),[...game.data.templates[type][index]].map(n=>Number(n)+shape[1]),option[0]+' '+shape[0]+' game parity');
  checked++;
 }
}
for(let type=0;type<7;type++)for(let index=0;index<5;index++) {
 const tones=[...new Set([...game.data.templates[type][index]].map((f,i)=>([7,0,4,9][i]+Number(f)-game.data.roots[index]+12)%12))].sort((a,b)=>a-b);
 assert.deepEqual(tones,Array.from(game.data.intervals[type]).sort((a,b)=>a-b));
}
console.log(`Passed ${checked} learning grips: chord tones, degree labels and exact game fingering parity. All 35 game templates contain the required chord tones.`);
console.log('C minor:',positions(shapes[0],triads,triads[1][2]).map(p=>p.fret).join('-'));
console.log('C minor 7:',positions(shapes[0],four,four[4][2]).map(p=>p.fret).join('-'));
